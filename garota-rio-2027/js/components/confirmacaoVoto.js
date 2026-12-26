/* =====================================================================
   CONFIRMAÇÃO DE VOTO (sobre o próprio cartão)
   Fluxo: [nome] → escolha → confirmação → enviando → sucesso | erro
   - Sem nome salvo, abre antes a tela de identificação.
   - Quem já votou neste navegador vê o aviso de participação concluída.
   ===================================================================== */
import { esc, htmlFoto, toast } from "../utils.js";
import { registrarVoto, VotacaoIndisponivelError } from "../services/api.js";
import { nomeParticipante, jaVotou, marcarVotou, aparelhoId } from "../services/participacao.js";
import { abrirIdentificacao } from "./identificacao.js";

let aberto = null;      // { cartao, painel, origem }
let enviando = false;   // trava contra clique duplo
let aoVotar = () => {}; // avisa o resto da página que o voto terminou

export function configurarConfirmacao({ depoisDoVoto }) { aoVotar = depoisDoVoto || aoVotar; }

export function abrirConfirmacao(candidata, cartao) {
  if (enviando) return;
  if (aberto?.cartao === cartao) return;

  // Precisa do nome antes de escolher
  if (!jaVotou() && !nomeParticipante()) {
    abrirIdentificacao({ aoContinuar: () => abrirConfirmacao(candidata, cartao) });
    return;
  }

  fecharConfirmacao({ devolverFoco: false });
  const painel = document.createElement("div");
  painel.className = "voto";
  painel.setAttribute("role", "dialog");
  painel.setAttribute("aria-modal", "false");
  painel.setAttribute("aria-label", `Votação: ${candidata.nome}`);
  cartao.querySelector(".card__frame").append(painel);
  aberto = { cartao, painel, origem: cartao.querySelector(".card__foto") };
  painel.addEventListener("keydown", (e) => { if (e.key === "Escape" && !enviando) fecharConfirmacao(); });

  if (jaVotou()) mostrarJaParticipou();
  else mostrarPergunta(candidata);
}

export function fecharConfirmacao({ devolverFoco = true } = {}) {
  if (!aberto || enviando) return;
  const { painel, origem } = aberto;
  painel.remove();
  aberto = null;
  if (devolverFoco) origem?.focus({ preventScroll: true });
}

/* Fecha se o visitante arrastar o carrossel para outra candidata */
export function cartaoMudou(cartaoAtivo) {
  if (aberto && aberto.cartao !== cartaoAtivo && !enviando) fecharConfirmacao({ devolverFoco: false });
}

function mostrarPergunta(c) {
  const { painel } = aberto;
  painel.className = "voto";
  painel.innerHTML = `
    <div class="voto__thumb">${htmlFoto(c.fotoPrincipal, "", c.numero, { lazy: false })}</div>
    <p class="voto__etiqueta">Candidata selecionada</p>
    <p class="voto__nome">${esc(c.nome)}</p>
    <p class="voto__msg">Você confirma seu voto nesta candidata? Depois de confirmar, não é possível votar de novo.</p>
    <div class="voto__acoes">
      <button type="button" class="voto__btn voto__btn--confirmar">CONFIRMAR VOTO</button>
      <button type="button" class="voto__btn voto__btn--voltar">VOLTAR</button>
    </div>`;
  painel.querySelector(".voto__btn--voltar").addEventListener("click", () => fecharConfirmacao());
  painel.querySelector(".voto__btn--confirmar").addEventListener("click", () => confirmar(c));
  painel.querySelector(".voto__btn--confirmar").focus({ preventScroll: true });
}

async function confirmar(c) {
  if (enviando || jaVotou()) return;
  enviando = true;
  const { painel } = aberto;
  painel.innerHTML = `<div class="voto__spinner" aria-hidden="true"></div><p class="voto__msg">Registrando seu voto…</p>`;

  try {
    const resultado = await registrarVoto({ candidataId: c.id, nome: nomeParticipante(), aparelhoId: aparelhoId() });
    marcarVotou({ candidataId: c.id, votoId: resultado.votoId, modoTeste: resultado.modoTeste });
    enviando = false;
    mostrarSucesso(c, resultado.modoTeste);
    aoVotar();
  } catch (erro) {
    enviando = false;
    if (erro.codigo === "JA_VOTOU") { marcarVotou({ candidataId: null, votoId: null }); aoVotar(); mostrarJaParticipou(); return; }
    mostrarErro(c, erro);
  }
}

function mostrarSucesso(c, modoTeste) {
  const { painel, cartao } = aberto;
  painel.className = "voto voto--sucesso";
  painel.innerHTML = `
    <div class="voto__icone" aria-hidden="true">✓</div>
    <p class="voto__nome">Seu voto foi registrado com sucesso!</p>
    <p class="voto__msg">Obrigado por participar do Garota Rio 2027.</p>
    ${modoTeste ? '<p class="voto__teste">Modo de teste: voto salvo só neste aparelho, não contado oficialmente.</p>' : ""}
    <div class="voto__acoes"><button type="button" class="voto__btn voto__btn--voltar">FECHAR</button></div>`;
  if (!cartao.querySelector(".card__check")) {
    cartao.querySelector(".card__frame").insertAdjacentHTML("beforeend", '<span class="card__check" aria-label="Seu voto">✓</span>');
  }
  toast("Seu voto foi registrado com sucesso!");
  const fechar = painel.querySelector("button");
  fechar.addEventListener("click", () => fecharConfirmacao());
  fechar.focus({ preventScroll: true });
}

function mostrarJaParticipou() {
  const { painel } = aberto;
  painel.className = "voto voto--info";
  painel.innerHTML = `
    <div class="voto__icone" aria-hidden="true">✓</div>
    <p class="voto__nome">Você já participou da votação</p>
    <p class="voto__msg">Seu voto já foi registrado. Obrigado por participar do Garota Rio 2027!</p>
    <div class="voto__acoes"><button type="button" class="voto__btn voto__btn--voltar">FECHAR</button></div>`;
  const fechar = painel.querySelector("button");
  fechar.addEventListener("click", () => fecharConfirmacao());
  fechar.focus({ preventScroll: true });
}

function mostrarErro(c, erro) {
  const { painel } = aberto;
  const indisponivel = erro instanceof VotacaoIndisponivelError;
  painel.className = "voto voto--erro";
  painel.innerHTML = `
    <div class="voto__icone" aria-hidden="true">!</div>
    <p class="voto__nome">${indisponivel ? "Votação ainda não aberta" : "Voto não registrado"}</p>
    <p class="voto__msg">${indisponivel
      ? "O sistema de votação online ainda não está ativo. Nenhum voto foi registrado."
      : esc(erro.message)}</p>
    <div class="voto__acoes">
      ${indisponivel ? "" : '<button type="button" class="voto__btn voto__btn--confirmar">TENTAR NOVAMENTE</button>'}
      <button type="button" class="voto__btn voto__btn--voltar">VOLTAR</button>
    </div>`;
  painel.querySelector(".voto__btn--voltar").addEventListener("click", () => fecharConfirmacao());
  painel.querySelector(".voto__btn--confirmar")?.addEventListener("click", () => confirmar(c));
  painel.querySelector("button").focus({ preventScroll: true });
}
