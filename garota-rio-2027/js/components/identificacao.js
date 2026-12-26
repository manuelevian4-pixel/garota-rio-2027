/* =====================================================================
   TELA DE IDENTIFICAÇÃO (nome antes de votar)
   Funciona como um formulário rápido: só o nome, sem CPF, telefone ou senha.
   ===================================================================== */
import { salvarNome, jaVotou } from "../services/participacao.js";
import { esc } from "../utils.js";

let tela, form, campo, erro, aoContinuarAtual, focoAnterior;

export function criarIdentificacao() {
  tela = document.getElementById("identificacao");
  form = tela.querySelector("form");
  campo = form.querySelector("#nome-participante");
  erro = form.querySelector(".ident__erro");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = campo.value.trim().replace(/\s+/g, " ");
    if (nome.length < 2) {
      erro.textContent = "Digite seu nome para continuar.";
      campo.setAttribute("aria-invalid", "true");
      campo.focus();
      return;
    }
    salvarNome(nome);
    const depois = aoContinuarAtual;
    fecharIdentificacao();
    depois?.(nome);
  });
  campo.addEventListener("input", () => { erro.textContent = ""; campo.removeAttribute("aria-invalid"); });
  tela.querySelectorAll("[data-fechar]").forEach((b) => b.addEventListener("click", () => fecharIdentificacao()));
  tela.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharIdentificacao(); });
}

/* Abre a tela. aoContinuar roda depois que o nome for salvo. */
export function abrirIdentificacao({ aoContinuar } = {}) {
  if (jaVotou()) return;
  aoContinuarAtual = aoContinuar;
  focoAnterior = document.activeElement;
  tela.hidden = false;
  document.body.classList.add("sem-rolagem");
  requestAnimationFrame(() => campo.focus());
}

export function fecharIdentificacao() {
  if (!tela || tela.hidden) return;
  tela.hidden = true;
  aoContinuarAtual = null;
  document.body.classList.remove("sem-rolagem");
  focoAnterior?.focus?.({ preventScroll: true });
}

export const saudacao = (nome) => `Olá, ${esc(nome)}!`;
