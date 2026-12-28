/* =====================================================================
   SERVIÇO DE COMUNICAÇÃO COM O BACKEND (SUPABASE)
   ===================================================================== */
import { CONFIG } from "../config.js";

const urlBase = () => (CONFIG.SUPABASE_URL || CONFIG.API_BASE_URL || "").replace(/\/+$/, "");
const chavePublica = () => CONFIG.SUPABASE_PUBLISHABLE_KEY || "";

export const temBackend = () => Boolean(urlBase() && chavePublica());
export const emModoTeste = () => !temBackend() && CONFIG.MODO_TESTE === true;

export class VotacaoIndisponivelError extends Error {
  constructor() {
    super("A votação online ainda não está aberta.");
    this.name = "VotacaoIndisponivelError";
  }
}

export class VotoRecusadoError extends Error {
  constructor(mensagem, codigo) {
    super(mensagem || "Não foi possível registrar o voto.");
    this.name = "VotoRecusadoError";
    this.codigo = codigo;
  }
}

/* Registra um voto usando a função segura (RPC) no Supabase */
export async function registrarVoto({ candidataId, nome, aparelhoId }) {
  if (!temBackend()) {
    if (emModoTeste()) {
      await new Promise((r) => setTimeout(r, 700));
      return { votoId: `teste-${Date.now()}`, modoTeste: true };
    }
    throw new VotacaoIndisponivelError();
  }

  const dados = await chamarRpc("registrar_voto_seguro", {
    p_candidata_id: candidataId,
    p_nome_eleitor: nome,
    p_aparelho_id: aparelhoId,
  });

  if (!dados || dados.ok !== true || !dados.votoId) {
    throw new VotoRecusadoError(dados?.mensagem, dados?.codigo);
  }
  return { votoId: dados.votoId, modoTeste: false };
}

/* Resultados para o painel administrativo (exige login do administrador) */
export async function obterResultados(token) {
  if (!temBackend()) throw new VotacaoIndisponivelError();
  return chamarRpc("obter_resultados_admin", {}, token);
}

/* Login do administrador via Supabase Auth */
export async function loginAdmin(email, password) {
  if (!temBackend()) throw new VotacaoIndisponivelError();
  const resp = await fetch(`${urlBase()}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: chavePublica(),
    },
    body: JSON.stringify({ email, password }),
  });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok || !dados.access_token) {
    throw new VotoRecusadoError(dados.error_description || dados.msg || "E-mail ou senha inválidos.");
  }
  return dados.access_token;
}

/* ---------------------------------------------------------------------
   SESSÃO DO ADMINISTRADOR (painel)
   O login do Supabase vale ~1 hora. A sessão guarda também o
   refresh_token para renovar sozinha, sem derrubar o painel no evento.
   --------------------------------------------------------------------- */
async function pedirToken(tipo, corpo) {
  if (!temBackend()) throw new VotacaoIndisponivelError();
  let resp;
  try {
    resp = await fetch(`${urlBase()}/auth/v1/token?grant_type=${tipo}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: chavePublica() },
      body: JSON.stringify(corpo),
    });
  } catch {
    throw new VotoRecusadoError("Sem conexão com o servidor. Confira a internet.");
  }
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok || !dados.access_token) {
    const msg = dados.error_description || dados.msg || "";
    throw new VotoRecusadoError(
      tipo === "password" && /invalid/i.test(msg) ? "E-mail ou senha incorretos." : (msg || "Não foi possível entrar."),
      "LOGIN"
    );
  }
  return {
    accessToken: dados.access_token,
    refreshToken: dados.refresh_token,
    expiraEm: Date.now() + (Number(dados.expires_in) || 3600) * 1000,
    email: dados.user?.email || "",
  };
}

export const entrarAdmin = (email, senha) => pedirToken("password", { email, password: senha });
export const renovarSessaoAdmin = (refreshToken) => pedirToken("refresh_token", { refresh_token: refreshToken });

/* Ranking + estado da votação. O servidor só responde se a conta
   estiver na lista de administradores (função painel_admin). */
export async function obterPainelAdmin(token) {
  if (!temBackend()) throw new VotacaoIndisponivelError();
  try {
    return await chamarRpc("painel_admin", {}, token);
  } catch (erro) {
    if (erro.codigo === "42501") throw new VotoRecusadoError("Esta conta não tem permissão para ver o painel.", "SEM_PERMISSAO");
    if (erro.codigo === "PGRST202") throw new VotoRecusadoError("O painel ainda não foi liberado no Supabase (falta rodar supabase/admin-seguro.sql).", "SEM_FUNCAO");
    throw erro;
  }
}

/* Igual a atualizarConfiguracao, mas avisa quando o banco recusou
   (sem permissão, o Supabase responde 200 com lista vazia). */
export async function alterarVotacaoAdmin(token, campos) {
  const linhas = await atualizarConfiguracao(token, campos);
  if (!Array.isArray(linhas) || linhas.length === 0) {
    throw new VotoRecusadoError("O servidor não aceitou a alteração. Esta conta tem permissão de administrador?", "SEM_PERMISSAO");
  }
  return linhas[0];
}

/* Atualiza o estado da votação (aberta/encerrada e revelada) */
export async function atualizarConfiguracao(token, campos) {
  if (!temBackend()) throw new VotacaoIndisponivelError();
  const resp = await fetch(`${urlBase()}/rest/v1/configuracao?id=eq.1`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      apikey: chavePublica(),
      Authorization: `Bearer ${token}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(campos),
  });
  if (!resp.ok) {
    throw new VotoRecusadoError("Não foi possível atualizar a configuração.");
  }
  return resp.json();
}

async function chamarRpc(nomeFuncao, corpo = {}, token = null) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), CONFIG.TEMPO_LIMITE_MS || 10000);
  try {
    const headers = {
      "Content-Type": "application/json",
      apikey: chavePublica(),
      Authorization: `Bearer ${token || chavePublica()}`,
    };
    const resp = await fetch(`${urlBase()}/rest/v1/rpc/${nomeFuncao}`, {
      method: "POST",
      headers,
      body: JSON.stringify(corpo),
      signal: controle.signal,
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new VotoRecusadoError(dados.message || dados.mensagem, dados.code || dados.codigo);
    }
    return dados;
  } catch (erro) {
    if (erro instanceof VotoRecusadoError) throw erro;
    throw new VotoRecusadoError(
      erro.name === "AbortError"
        ? "O servidor demorou para responder. Seu voto não foi registrado."
        : "Sem conexão com o servidor. Seu voto não foi registrado."
    );
  } finally {
    clearTimeout(limite);
  }
}