/* =====================================================================
   SEÇÃO INSTITUCIONAL — monta premiações e organizadoras a partir de
   js/data/institucional.js. Não interfere na votação.
   ===================================================================== */
import { premios, brindes, organizadoras, MENSAGEM_WHATSAPP } from "../data/institucional.js";
import { esc } from "../utils.js";

/* Ilustrações das premiações (desenhadas em código, sem arquivos de imagem) */
const ILUSTRACOES = {
  beleza: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><linearGradient id="beleza-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f1c862"/><stop offset=".7" stop-color="#c8902e"/><stop offset="1" stop-color="#8a5a16"/></linearGradient><linearGradient id="beleza-gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e3ad45"/><stop offset="1" stop-color="#9a6619"/></linearGradient><linearGradient id="beleza-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd4ff"/><stop offset=".4" stop-color="#3d8bf0"/><stop offset="1" stop-color="#0c3184"/></linearGradient><radialGradient id="beleza-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="beleza-glow"><stop offset="0" stop-color="#7fc0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#2f7fe0" stop-opacity=".18"/><stop offset="1" stop-color="#2f7fe0" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="112" r="88" fill="url(#beleza-glow)"/><ellipse cx="100" cy="184" rx="70" ry="9" fill="url(#beleza-s)"/><linearGradient id="beleza-bat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8fa6"/><stop offset=".5" stop-color="#e0466a"/><stop offset="1" stop-color="#9c1f42"/></linearGradient><g transform="rotate(10 70 120)"><path d="M52 64 L84 50 V100 H52 Z" fill="url(#beleza-bat)"/><rect x="56" y="58" width="6" height="40" rx="3" fill="#fff" opacity=".45"/><rect x="48" y="96" width="40" height="18" rx="3" fill="url(#beleza-gv)"/><rect x="44" y="112" width="48" height="68" rx="8" fill="url(#beleza-g)"/><rect x="50" y="118" width="8" height="56" rx="4" fill="#fff" opacity=".5"/></g><ellipse cx="138" cy="160" rx="46" ry="20" fill="url(#beleza-gv)"/><ellipse cx="138" cy="152" rx="46" ry="20" fill="url(#beleza-g)"/><ellipse cx="138" cy="152" rx="36" ry="14" fill="url(#beleza-b)"/><ellipse cx="126" cy="147" rx="14" ry="4" fill="#fff" opacity=".5"/><g transform="rotate(-28 150 92)"><ellipse cx="150" cy="92" rx="40" ry="17" fill="url(#beleza-gv)"/><ellipse cx="150" cy="88" rx="32" ry="12" fill="#cfe6ff"/><ellipse cx="140" cy="84" rx="12" ry="3.5" fill="#fff" opacity=".8"/></g><path d="M36 40 Q37.44 46.56 44 48 Q37.44 49.44 36 56 Q34.56 49.44 28 48 Q34.56 46.56 36 40Z" fill="#fff6d2"/><path d="M176 34 Q177.08 38.92 182 40 Q177.08 41.08 176 46 Q174.92 41.08 170 40 Q174.92 38.92 176 34Z" fill="#fff6d2" opacity="0.8"/></svg>',
  dinheiro: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><linearGradient id="dinheiro-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f1c862"/><stop offset=".7" stop-color="#c8902e"/><stop offset="1" stop-color="#8a5a16"/></linearGradient><linearGradient id="dinheiro-gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e3ad45"/><stop offset="1" stop-color="#9a6619"/></linearGradient><radialGradient id="dinheiro-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="dinheiro-glow"><stop offset="0" stop-color="#7fc0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#2f7fe0" stop-opacity=".18"/><stop offset="1" stop-color="#2f7fe0" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="110" r="88" fill="url(#dinheiro-glow)"/><ellipse cx="100" cy="184" rx="72" ry="9" fill="url(#dinheiro-s)"/><g transform="rotate(-12 90 120)"><rect x="28" y="96" width="110" height="58" rx="8" fill="#1f6f4a"/><rect x="28" y="90" width="110" height="58" rx="8" fill="#2fa56d"/><rect x="36" y="98" width="94" height="42" rx="5" fill="none" stroke="#c9f2d9" stroke-width="2" opacity=".7"/><circle cx="83" cy="119" r="13" fill="#c9f2d9" opacity=".55"/></g><ellipse cx="128" cy="178" rx="40" ry="13" fill="url(#dinheiro-gv)"/><ellipse cx="128" cy="173" rx="40" ry="13" fill="url(#dinheiro-g)"/><ellipse cx="128" cy="166" rx="40" ry="13" fill="url(#dinheiro-gv)"/><ellipse cx="128" cy="161" rx="40" ry="13" fill="url(#dinheiro-g)"/><ellipse cx="128" cy="154" rx="40" ry="13" fill="url(#dinheiro-gv)"/><ellipse cx="128" cy="149" rx="40" ry="13" fill="url(#dinheiro-g)"/><ellipse cx="128" cy="142" rx="40" ry="13" fill="url(#dinheiro-gv)"/><ellipse cx="128" cy="137" rx="40" ry="13" fill="url(#dinheiro-g)"/><circle cx="146" cy="84" r="36" fill="url(#dinheiro-gv)"/><circle cx="146" cy="84" r="30" fill="url(#dinheiro-g)"/><circle cx="146" cy="84" r="24" fill="none" stroke="#fff3c4" stroke-width="2" opacity=".7"/><text x="146" y="94" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#8a5a16">R$</text><ellipse cx="134" cy="66" rx="10" ry="4" fill="#fff" opacity=".6" transform="rotate(-30 134 66)"/><path d="M48 43 Q49.62 50.38 57 52 Q49.62 53.62 48 61 Q46.38 53.62 39 52 Q46.38 50.38 48 43Z" fill="#fff6d2"/><path d="M190 132 Q191.08 136.92 196 138 Q191.08 139.08 190 144 Q188.92 139.08 184 138 Q188.92 136.92 190 132Z" fill="#fff6d2" opacity="0.8"/></svg>',
  hidratante: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><linearGradient id="hidratante-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f1c862"/><stop offset=".7" stop-color="#c8902e"/><stop offset="1" stop-color="#8a5a16"/></linearGradient><linearGradient id="hidratante-gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e3ad45"/><stop offset="1" stop-color="#9a6619"/></linearGradient><linearGradient id="hidratante-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd4ff"/><stop offset=".4" stop-color="#3d8bf0"/><stop offset="1" stop-color="#0c3184"/></linearGradient><linearGradient id="hidratante-bv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa8ff"/><stop offset="1" stop-color="#123e9c"/></linearGradient><radialGradient id="hidratante-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="hidratante-glow"><stop offset="0" stop-color="#7fc0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#2f7fe0" stop-opacity=".18"/><stop offset="1" stop-color="#2f7fe0" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="112" r="88" fill="url(#hidratante-glow)"/><ellipse cx="100" cy="184" rx="66" ry="9" fill="url(#hidratante-s)"/><g transform="rotate(-14 140 110)"><rect x="118" y="44" width="40" height="112" rx="14" fill="url(#hidratante-b)"/><rect x="124" y="52" width="7" height="90" rx="3.5" fill="#fff" opacity=".4"/><rect x="122" y="150" width="32" height="26" rx="5" fill="url(#hidratante-gv)"/></g><path d="M36 112 h112 v50 a20 20 0 0 1 -20 20 h-72 a20 20 0 0 1 -20 -20z" fill="#eaf4ff"/><path d="M36 112 h112 v50 a20 20 0 0 1 -20 20 h-72 a20 20 0 0 1 -20 -20z" fill="url(#hidratante-bv)" opacity=".55"/><rect x="46" y="122" width="10" height="46" rx="5" fill="#fff" opacity=".6"/><rect x="62" y="138" width="60" height="18" rx="4" fill="none" stroke="url(#hidratante-g)" stroke-width="2.5"/><rect x="30" y="86" width="124" height="32" rx="12" fill="url(#hidratante-g)"/><ellipse cx="92" cy="90" rx="58" ry="5" fill="#fff" opacity=".45"/><path d="M40 50 Q41.44 56.56 48 58 Q41.44 59.44 40 66 Q38.56 59.44 32 58 Q38.56 56.56 40 50Z" fill="#fff6d2"/><path d="M170 34 Q171.08 38.92 176 40 Q171.08 41.08 170 46 Q168.92 41.08 164 40 Q168.92 38.92 170 34Z" fill="#fff6d2" opacity="0.8"/></svg>',
  medalha1: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><radialGradient id="medalha1-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><linearGradient id="medalha1-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#e6b24a"/><stop offset="1" stop-color="#8a5a16"/></linearGradient><ellipse cx="100" cy="186" rx="44" ry="7" fill="url(#medalha1-s)"/><path d="M70 14 H96 L112 86 H86Z" fill="#123e9c"/><path d="M130 14 H104 L88 86 H114Z" fill="#2f7fe0"/><circle cx="100" cy="126" r="54" fill="url(#medalha1-m)"/><circle cx="100" cy="126" r="42" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><text x="100" y="146" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="54" fill="#8a5a16">1</text><ellipse cx="80" cy="100" rx="16" ry="6" fill="#fff" opacity=".55" transform="rotate(-35 80 100)"/></svg>',
  medalha2: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><radialGradient id="medalha2-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><linearGradient id="medalha2-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c3ccd8"/><stop offset="1" stop-color="#5f6b7c"/></linearGradient><ellipse cx="100" cy="186" rx="44" ry="7" fill="url(#medalha2-s)"/><path d="M70 14 H96 L112 86 H86Z" fill="#123e9c"/><path d="M130 14 H104 L88 86 H114Z" fill="#2f7fe0"/><circle cx="100" cy="126" r="54" fill="url(#medalha2-m)"/><circle cx="100" cy="126" r="42" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><text x="100" y="146" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="54" fill="#5f6b7c">2</text><ellipse cx="80" cy="100" rx="16" ry="6" fill="#fff" opacity=".55" transform="rotate(-35 80 100)"/></svg>',
  medalha3: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><radialGradient id="medalha3-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><linearGradient id="medalha3-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0c2"/><stop offset=".5" stop-color="#d08a4e"/><stop offset="1" stop-color="#7a4218"/></linearGradient><ellipse cx="100" cy="186" rx="44" ry="7" fill="url(#medalha3-s)"/><path d="M70 14 H96 L112 86 H86Z" fill="#123e9c"/><path d="M130 14 H104 L88 86 H114Z" fill="#2f7fe0"/><circle cx="100" cy="126" r="54" fill="url(#medalha3-m)"/><circle cx="100" cy="126" r="42" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><text x="100" y="146" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="54" fill="#7a4218">3</text><ellipse cx="80" cy="100" rx="16" ry="6" fill="#fff" opacity=".55" transform="rotate(-35 80 100)"/></svg>',
  perfume: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><linearGradient id="perfume-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f1c862"/><stop offset=".7" stop-color="#c8902e"/><stop offset="1" stop-color="#8a5a16"/></linearGradient><linearGradient id="perfume-gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e3ad45"/><stop offset="1" stop-color="#9a6619"/></linearGradient><linearGradient id="perfume-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd4ff"/><stop offset=".4" stop-color="#3d8bf0"/><stop offset="1" stop-color="#0c3184"/></linearGradient><radialGradient id="perfume-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="perfume-glow"><stop offset="0" stop-color="#7fc0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#2f7fe0" stop-opacity=".18"/><stop offset="1" stop-color="#2f7fe0" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="110" r="88" fill="url(#perfume-glow)"/><ellipse cx="100" cy="184" rx="60" ry="9" fill="url(#perfume-s)"/><rect x="46" y="84" width="108" height="98" rx="28" fill="url(#perfume-b)"/><rect x="56" y="114" width="88" height="60" rx="20" fill="#bfe2ff" opacity=".28"/><rect x="58" y="94" width="13" height="72" rx="6.5" fill="#fff" opacity=".45"/><rect x="132" y="104" width="6" height="50" rx="3" fill="#fff" opacity=".2"/><rect x="74" y="128" width="52" height="24" rx="5" fill="none" stroke="url(#perfume-g)" stroke-width="2.5"/><rect x="84" y="68" width="32" height="20" rx="4" fill="url(#perfume-gv)"/><rect x="72" y="26" width="56" height="46" rx="12" fill="url(#perfume-g)"/><rect x="80" y="32" width="9" height="34" rx="4.5" fill="#fff" opacity=".55"/><path d="M162 43 Q163.62 50.38 171 52 Q163.62 53.62 162 61 Q160.38 53.62 153 52 Q160.38 50.38 162 43Z" fill="#fff6d2"/><path d="M40 66 Q41.08 70.92 46 72 Q41.08 73.08 40 78 Q38.92 73.08 34 72 Q38.92 70.92 40 66Z" fill="#fff6d2" opacity="0.8"/></svg>',
  presente: '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 200 200"><defs><linearGradient id="presente-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f1c862"/><stop offset=".7" stop-color="#c8902e"/><stop offset="1" stop-color="#8a5a16"/></linearGradient><linearGradient id="presente-gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e3ad45"/><stop offset="1" stop-color="#9a6619"/></linearGradient><linearGradient id="presente-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd4ff"/><stop offset=".4" stop-color="#3d8bf0"/><stop offset="1" stop-color="#0c3184"/></linearGradient><linearGradient id="presente-bv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa8ff"/><stop offset="1" stop-color="#123e9c"/></linearGradient><radialGradient id="presente-s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="presente-glow"><stop offset="0" stop-color="#7fc0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#2f7fe0" stop-opacity=".18"/><stop offset="1" stop-color="#2f7fe0" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="104" r="96" fill="url(#presente-glow)"/><ellipse cx="100" cy="188" rx="68" ry="9" fill="url(#presente-s)"/><path d="M40 112 L100 128 L160 112 V170 L100 188 L40 170Z" fill="url(#presente-bv)"/><path d="M100 128 L160 112 V170 L100 188Z" fill="#0c2e7a" opacity=".45"/><path d="M40 112 L100 96 L160 112 L100 128Z" fill="#1c4fb8"/><path d="M62 106 L74 103 V176 L62 173Z" fill="url(#presente-gv)"/><path d="M126 120 L138 117 V174 L126 177Z" fill="url(#presente-gv)"/><circle cx="92" cy="92" r="16" fill="url(#presente-g)"/><circle cx="92" cy="92" r="11.52" fill="none" stroke="#fff3c4" stroke-width="1.5" opacity=".7"/><circle cx="118" cy="72" r="13" fill="url(#presente-g)"/><circle cx="118" cy="72" r="9.36" fill="none" stroke="#fff3c4" stroke-width="1.5" opacity=".7"/><circle cx="78" cy="62" r="11" fill="url(#presente-g)"/><circle cx="78" cy="62" r="7.92" fill="none" stroke="#fff3c4" stroke-width="1.5" opacity=".7"/><g transform="rotate(-20 140 66)"><rect x="88" y="58" width="100" height="30" rx="6" fill="#0c2e7a"/><rect x="88" y="50" width="100" height="30" rx="6" fill="url(#presente-b)"/><rect x="94" y="55" width="88" height="5" rx="2.5" fill="#fff" opacity=".35"/><rect x="131" y="50" width="14" height="38" fill="url(#presente-gv)"/><path d="M137 52 C120 26, 100 34, 118 50 Z M137 52 C152 22, 176 34, 156 50 Z" fill="url(#presente-g)"/></g><path d="M40 55 Q41.62 62.38 49 64 Q41.62 65.62 40 73 Q38.38 65.62 31 64 Q38.38 62.38 40 55Z" fill="#fff6d2"/><path d="M172 117 Q173.26 122.74 179 124 Q173.26 125.26 172 131 Q170.74 125.26 165 124 Q170.74 122.74 172 117Z" fill="#fff6d2" opacity="0.8"/><path d="M60 25 Q60.9 29.1 65 30 Q60.9 30.9 60 35 Q59.1 30.9 55 30 Q59.1 29.1 60 25Z" fill="#fff6d2" opacity="0.7"/></svg>',
};

/* Imagens fixas da seção (presente e dinheiro) */
document.querySelectorAll("[data-ilustracao]").forEach((el) => {
  el.innerHTML = ILUSTRACOES[el.dataset.ilustracao] || "";
});

/* Premiações: 2º, 1º, 3º (o 1º lugar no centro). Sem valores. */
const listaPremios = document.getElementById("premios-lista");
if (listaPremios) {
  const ordem = [2, 1, 3].map((l) => premios.find((p) => p.lugar === l)).filter(Boolean);
  listaPremios.innerHTML = ordem.map((p) => `<li class="premio premio--${p.lugar}">
      <span class="premio__medalha">${ILUSTRACOES["medalha" + p.lugar] || ""}</span>
      <span class="premio__lugar">${p.lugar}º lugar</span>
      <span class="premio__desc">Prêmio em dinheiro</span>
    </li>`).join("");
}

/* Brindes: com "foto", mostra a foto do produto; sem foto, usa a
   ilustração do "icone" (perfume, hidratante, beleza) */
const listaBrindes = document.getElementById("brindes-lista");
if (listaBrindes) {
  listaBrindes.innerHTML = brindes.map((b) => {
    const nome = typeof b === "string" ? b : b.nome;
    if (b.foto) {
      return `<li class="brinde brinde--foto"><span class="brinde__img"><img src="${esc(b.foto)}" alt="${esc(nome)}" loading="lazy"></span><span>${esc(nome)}</span></li>`;
    }
    const chave = b.icone || String(b.imagem || "").match(/([a-z0-9-]+)\.svg$/)?.[1]?.replace("-", "") || "";
    return `<li class="brinde"><span class="brinde__img">${ILUSTRACOES[chave] || ""}</span><span>${esc(nome)}</span></li>`;
  }).join("");
}

/* Organizadoras: carrossel 3D (cartão do meio em destaque) */
const palco = document.getElementById("orgc");
if (palco) {
  const lista = organizadoras.filter((o) => (o.nome && o.nome.trim()) || o.foto);
  const atual = document.getElementById("orgc-atual");
  const pontos = document.getElementById("orgc-pontos");
  const linkZap = (numero) => {
    let n = String(numero || "").replace(/\D/g, "");
    if (!n) return "";
    if (n.length <= 11) n = `55${n}`;
    return `https://wa.me/${n}?text=${encodeURIComponent(MENSAGEM_WHATSAPP)}`;
  };
  let ativo = Math.floor(lista.length / 2);

  palco.innerHTML = lista.map((o, i) => {
    const zap = linkZap(o.whatsapp);
    return `<article class="orgc__card" data-i="${i}">
      ${o.foto ? `<img src="${esc(o.foto)}" alt="${esc(o.nome || "Organizadora")}" loading="lazy">` : ""}
      <div class="orgc__info">
        <span class="orgc__papel">Organização</span>
        <h3>${esc((o.nome || "").trim())}</h3>
        ${zap ? `<a class="orgc__zap" href="${esc(zap)}" target="_blank" rel="noopener">Falar no WhatsApp</a>` : ""}
      </div>
    </article>`;
  }).join("");
  pontos.innerHTML = lista.map(() => "<i></i>").join("");
  const cards = [...palco.children];

  const mostrar = (i) => {
    ativo = (i + lista.length) % lista.length;
    cards.forEach((c, j) => {
      let d = j - ativo;
      if (d > lista.length / 2) d -= lista.length;
      if (d < -lista.length / 2) d += lista.length;
      const a = Math.abs(d);
      c.style.setProperty("--d", d);
      c.style.setProperty("--a", a);
      c.classList.toggle("is-ativo", d === 0);
      c.style.zIndex = String(10 - a);
      c.style.opacity = a > 2 ? "0" : "1";
      c.setAttribute("aria-hidden", d === 0 ? "false" : "true");
    });
    [...pontos.children].forEach((p, j) => p.classList.toggle("is-on", j === ativo));
    atual.textContent = (lista[ativo].nome || "").trim() || "Organização";
  };

  document.querySelector('[data-orgc="anterior"]').addEventListener("click", () => mostrar(ativo - 1));
  document.querySelector('[data-orgc="proxima"]').addEventListener("click", () => mostrar(ativo + 1));
  cards.forEach((c) => c.addEventListener("click", (e) => {
    const i = Number(c.dataset.i);
    if (i !== ativo) { e.preventDefault(); mostrar(i); }
  }));
  palco.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") mostrar(ativo - 1);
    if (e.key === "ArrowRight") mostrar(ativo + 1);
  });
  let x0 = null;
  palco.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
  palco.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) mostrar(ativo + (dx < 0 ? 1 : -1));
  });
  mostrar(ativo);
}