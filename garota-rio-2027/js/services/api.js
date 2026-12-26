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