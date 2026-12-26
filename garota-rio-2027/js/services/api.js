/* =====================================================================
   SERVIÇO DE COMUNICAÇÃO COM O BACKEND
   ---------------------------------------------------------------------
   O resto do site nunca fala com o servidor diretamente: tudo passa por
   aqui. Assim, trocar de tecnologia no backend muda só este arquivo.
   ===================================================================== */
import { CONFIG } from "../config.js";

export const temBackend = () => Boolean(CONFIG.API_BASE_URL);
export const emModoTeste = () => !temBackend() && CONFIG.MODO_TESTE === true;

/* Erro específico: não existe backend configurado */
export class VotacaoIndisponivelError extends Error {
  constructor() {
    super("A votação online ainda não está aberta.");
    this.name = "VotacaoIndisponivelError";
  }
}

/* Erro devolvido pelo servidor (candidata inválida, já votou, encerrada…) */
export class VotoRecusadoError extends Error {
  constructor(mensagem, codigo) {
    super(mensagem || "Não foi possível registrar o voto.");
    this.name = "VotoRecusadoError";
    this.codigo = codigo;
  }
}

/* Registra um voto.
   Contrato esperado da API (a ser implementado no backend):
     POST {API_BASE_URL}/votos
     corpo: { "candidataId": "c01", "nome": "Maria", "aparelhoId": "..." }
     200 → { "ok": true, "votoId": "..." }
     409 → { "ok": false, "codigo": "JA_VOTOU", "mensagem": "..." }
     4xx → { "ok": false, "codigo": "...", "mensagem": "..." }            */
export async function registrarVoto({ candidataId, nome, aparelhoId }) {
  if (!temBackend()) {
    if (emModoTeste()) {
      // Protótipo: nada é enviado. Pequena espera só para o fluxo parecer real.
      await new Promise((r) => setTimeout(r, 700));
      return { votoId: `teste-${Date.now()}`, modoTeste: true };
    }
    throw new VotacaoIndisponivelError();
  }

  const dados = await chamar("/votos", { method: "POST", body: JSON.stringify({ candidataId, nome, aparelhoId }) });
  if (!dados.votoId) throw new VotoRecusadoError();
  return { votoId: dados.votoId, modoTeste: false };
}

/* Resultados para o painel administrativo (rota protegida no backend).
   GET {API_BASE_URL}/admin/resultados  (com login do administrador)
   200 → { "ok": true, "votacaoAberta": true, "total": 123,
           "ranking": [ { "candidataId": "c01", "votos": 50 }, … ] }      */
export async function obterResultados(token) {
  if (!temBackend()) throw new VotacaoIndisponivelError();
  return chamar("/admin/resultados", { headers: { Authorization: `Bearer ${token}` } });
}

async function chamar(rota, opcoes = {}) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), CONFIG.TEMPO_LIMITE_MS);
  try {
    const resp = await fetch(`${CONFIG.API_BASE_URL}${rota}`, {
      ...opcoes,
      headers: { "Content-Type": "application/json", ...(opcoes.headers || {}) },
      signal: controle.signal,
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok || dados.ok !== true) throw new VotoRecusadoError(dados.mensagem, dados.codigo);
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
