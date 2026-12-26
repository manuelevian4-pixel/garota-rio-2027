/* Pequenas funções reutilizáveis */

/* Escapa texto antes de colocá-lo dentro de HTML (evita injeção de código) */
export function esc(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Foto da candidata OU espaço reservado (nunca um rosto inventado) */
export function htmlFoto(src, alt, numero, { lazy = true } = {}) {
  if (src) {
    return `<img src="${esc(src)}" alt="${esc(alt)}" ${lazy ? 'loading="lazy"' : ""} decoding="async">`;
  }
  return `<div class="card__vazio" role="img" aria-label="${esc(alt)} — foto oficial em breve"><b>${esc(numero)}</b><span>Foto oficial em breve</span></div>`;
}

/* Mensagem rápida no rodapé da tela */
let timerToast;
export function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-on");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => el.classList.remove("is-on"), 3800);
}
