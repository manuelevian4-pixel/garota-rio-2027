/* =====================================================================
   PARTICIPAÇÃO DO VISITANTE (guardada no navegador)
   ---------------------------------------------------------------------
   Guarda o nome digitado e se a pessoa já votou, usando o localStorage
   do navegador.

   ATENÇÃO: isto é um controle de PROTÓTIPO. Quem limpar os dados do
   navegador, usar aba anônima ou outro aparelho consegue passar por ele.
   O bloqueio real de votos repetidos tem que ser feito no backend.
   ===================================================================== */
const CHAVE = "gr2027_participacao_v1";

function ler() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; }
}
function gravar(dados) {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch { /* navegador sem armazenamento */ }
}

/* Código aleatório deste aparelho. Vai junto com o voto para o backend
   poder reconhecer o mesmo aparelho no futuro. Não identifica a pessoa. */
export function aparelhoId() {
  const dados = ler();
  if (!dados.aparelhoId) {
    dados.aparelhoId = (crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2));
    gravar(dados);
  }
  return dados.aparelhoId;
}

export function nomeParticipante() { return ler().nome || ""; }

export function salvarNome(nome) {
  const dados = ler();
  dados.nome = nome.trim().replace(/\s+/g, " ");
  gravar(dados);
}

export function esquecerNome() {
  const dados = ler();
  if (dados.votou) return;          // depois de votar, não troca mais
  delete dados.nome;
  gravar(dados);
}

export function jaVotou() { return ler().votou === true; }

export function marcarVotou({ candidataId, votoId, modoTeste }) {
  const dados = ler();
  Object.assign(dados, { votou: true, candidataId, votoId, modoTeste: !!modoTeste, em: new Date().toISOString() });
  gravar(dados);
}
