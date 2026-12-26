/* =====================================================================
   PONTO DE ENTRADA — liga os componentes às seções da página
   ===================================================================== */
import { candidatas } from "./data/candidatas.js";
import { patrocinadores } from "./data/patrocinadores.js";
import { criarCabecalho } from "./components/cabecalho.js";
import { criarCarrossel } from "./components/carrossel.js";
import { abrirConfirmacao, cartaoMudou, configurarConfirmacao } from "./components/confirmacaoVoto.js";
import { criarIdentificacao, abrirIdentificacao } from "./components/identificacao.js";
import { criarPatrocinadores } from "./components/patrocinadores.js";
import { nomeParticipante, jaVotou, esquecerNome } from "./services/participacao.js";
import { emModoTeste } from "./services/api.js";
import { esc, toast } from "./utils.js";

criarCabecalho();
criarIdentificacao();

criarCarrossel({
  raiz: document.getElementById("carrossel"),
  pontos: document.getElementById("pontos"),
  btnAnterior: document.querySelector('[data-carrossel="anterior"]'),
  btnProxima: document.querySelector('[data-carrossel="proxima"]'),
  candidatas,
  onEscolher: abrirConfirmacao,
  onMudarAtivo: cartaoMudou,
});

/* Linha de status acima do carrossel: quem está votando / já votou */
const status = document.getElementById("status-participacao");
function atualizarStatus() {
  if (jaVotou()) {
    status.innerHTML = "<b>✓ Você já participou da votação.</b> Obrigado!";
  } else if (nomeParticipante()) {
    status.innerHTML = `Votando como <b>${esc(nomeParticipante())}</b> · <button type="button" class="link-btn" id="trocar-nome">Não é você?</button>`;
    document.getElementById("trocar-nome").addEventListener("click", () => {
      esquecerNome();
      atualizarStatus();
      abrirIdentificacao({ aoContinuar: depoisDoNome });
    });
  } else {
    status.innerHTML = "";
  }
  status.hidden = !status.innerHTML;
}
configurarConfirmacao({ depoisDoVoto: atualizarStatus });

function depoisDoNome(nome) {
  atualizarStatus();
  document.getElementById("candidatas").scrollIntoView({ behavior: "smooth" });
  toast(`Olá, ${nome}! Toque na foto da sua candidata.`);
}

/* Entrada pelo QR Code (…/#votar) e botão "Vote agora" */
function irParaVotacao() {
  document.getElementById("candidatas").scrollIntoView();
  if (!jaVotou() && !nomeParticipante()) abrirIdentificacao({ aoContinuar: depoisDoNome });
}
document.querySelectorAll('a[href="#votar"]').forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  history.replaceState(null, "", "#votar");
  irParaVotacao();
}));
if (location.hash === "#votar") requestAnimationFrame(irParaVotacao);

atualizarStatus();

/* Aviso de modo de teste (sem backend) */
document.getElementById("aviso-teste").hidden = !emModoTeste();

/* Aviso honesto enquanto o cadastro oficial não estiver completo */
if (candidatas.some((c) => !c.fotoPrincipal)) {
  const aviso = document.getElementById("aviso-dados");
  aviso.textContent = "Cartões de exemplo. Nomes e fotos oficiais das candidatas serão publicados em breve.";
  aviso.hidden = false;
}

criarPatrocinadores({
  trilho: document.getElementById("patro-trilho"),
  btnAnterior: document.querySelector('[data-patro="anterior"]'),
  btnProximo: document.querySelector('[data-patro="proximo"]'),
  lista: patrocinadores,
});
