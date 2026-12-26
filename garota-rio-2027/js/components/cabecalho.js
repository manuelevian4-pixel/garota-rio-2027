/* Cabeçalho: menu do celular, fundo ao rolar e link da seção atual */
export function criarCabecalho() {
  const topo = document.getElementById("topo");
  const botao = topo.querySelector(".topo__menu-btn");
  const nav = document.getElementById("menu");
  const links = [...nav.querySelectorAll("a:not(.btn-vote)")];

  const abrir = (sim) => {
    nav.classList.toggle("is-open", sim);
    botao.setAttribute("aria-expanded", String(sim));
    botao.setAttribute("aria-label", sim ? "Fechar menu" : "Abrir menu");
  };
  botao.addEventListener("click", () => abrir(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { abrir(false); botao.focus(); } });

  const aoRolar = () => topo.classList.toggle("is-solid", window.scrollY > 40);
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* Destaca no menu a seção que está na tela */
  const secoes = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const observadorSecoes = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === `#${en.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  secoes.forEach((s) => observadorSecoes.observe(s));
}
