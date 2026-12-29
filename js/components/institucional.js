/* =====================================================================
   SEÇÃO INSTITUCIONAL — monta premiações e organizadoras a partir de
   js/data/institucional.js. Não interfere na votação.
   ===================================================================== */
import { premios, brindes, MOSTRAR_VALORES, VALORES_CONFIRMADOS, organizadoras, MENSAGEM_WHATSAPP } from "../data/institucional.js";
import { esc } from "../utils.js";

/* Premiações: 2º, 1º, 3º (o 1º lugar no centro). Sem valores, a menos
   que MOSTRAR_VALORES seja true. */
const listaPremios = document.getElementById("premios-lista");
if (listaPremios) {
  const ordem = [2, 1, 3].map((l) => premios.find((p) => p.lugar === l)).filter(Boolean);
  listaPremios.innerHTML = ordem.map((p) => {
    const valor = MOSTRAR_VALORES
      ? `${p.aproximado && !VALORES_CONFIRMADOS ? "aprox. " : ""}${esc(p.valor)} + brindes`
      : "Prêmio em dinheiro + brindes";
    return `<li class="premio premio--${p.lugar}">
      <img class="premio__medalha" src="assets/premios/medalha-${p.lugar}.svg" alt="" width="200" height="200" loading="lazy">
      <span class="premio__lugar">${p.lugar}º lugar</span>
      <span class="premio__desc">${valor}</span>
    </li>`;
  }).join("");
}

const listaBrindes = document.getElementById("brindes-lista");
if (listaBrindes) {
  listaBrindes.innerHTML = brindes.map((b) => {
    const nome = typeof b === "string" ? b : b.nome;
    const img = typeof b === "string" ? null : b.imagem;
    return `<li class="brinde">${img ? `<img src="${esc(img)}" alt="" width="200" height="200" loading="lazy">` : ""}<span>${esc(nome)}</span></li>`;
  }).join("");
}

const aviso = document.getElementById("premios-aviso");
if (aviso) aviso.hidden = !MOSTRAR_VALORES || VALORES_CONFIRMADOS;

/* Organizadoras: só aparecem as que já têm nome */
const grade = document.getElementById("org-lista");
if (grade) {
  const preenchidas = organizadoras.filter((o) => o.nome && o.nome.trim());
  const iniciais = (nome) => nome.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
  const linkZap = (numero) => {
    let n = String(numero || "").replace(/\D/g, "");
    if (!n) return "";
    if (n.length <= 11) n = `55${n}`;
    return `https://wa.me/${n}?text=${encodeURIComponent(MENSAGEM_WHATSAPP)}`;
  };

  if (!preenchidas.length) {
    grade.innerHTML = `<li class="org__breve">Em breve, os contatos da organização.</li>`;
  } else {
    grade.innerHTML = preenchidas.map((o) => {
      const zap = linkZap(o.whatsapp);
      const foto = o.foto
        ? `<img src="${esc(o.foto)}" alt="" loading="lazy">`
        : `<span aria-hidden="true">${esc(iniciais(o.nome))}</span>`;
      return `<li class="org">
        <div class="org__foto">${foto}</div>
        <p class="org__nome">${esc(o.nome.trim())}</p>
        <p class="org__papel">Organização</p>
        ${zap ? `<a class="org__zap" href="${esc(zap)}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a15 15 0 0 1-1.5-.6 11.9 11.9 0 0 1-4.6-4c-.3-.5-.9-1.3-.9-2.6 0-1.2.6-1.8.9-2.1.2-.2.5-.3.6-.3h.5c.2 0 .4 0 .6.4l.8 1.9c.1.1.1.3 0 .5l-.3.4-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.2.5.1.6 0l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3 0 .2 0 .7-.2 1.2Z"/></svg>
          Falar no WhatsApp</a>` : ""}
      </li>`;
    }).join("");
  }
}
