/* Carrossel pequeno de patrocinadores */
import { esc } from "../utils.js";

export function criarPatrocinadores({ trilho, btnAnterior, btnProximo, lista }) {
  trilho.innerHTML = lista.map((p) => {
    const conteudo = p.logo
      ? `<img src="${esc(p.logo)}" alt="${esc(p.nome)}" loading="lazy">`
      : `<span class="patro__vazio">Logo aqui</span>`;
    return `<li class="patro__item">${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${conteudo}</a>` : conteudo}</li>`;
  }).join("");

  const passo = () => trilho.clientWidth + 16;
  btnAnterior.addEventListener("click", () => trilho.scrollBy({ left: -passo() }));
  btnProximo.addEventListener("click", () => trilho.scrollBy({ left: passo() }));

  const atualizar = () => {
    btnAnterior.disabled = trilho.scrollLeft < 4;
    btnProximo.disabled = trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4;
  };
  trilho.addEventListener("scroll", atualizar, { passive: true });
  const observador = new ResizeObserver(atualizar);
  observador.observe(trilho);
}
