/* =====================================================================
   CARROSSEL DAS CANDIDATAS
   - Monta os cartões a partir dos dados
   - Detecta o cartão central (destaque)
   - Setas, toque (rolagem nativa) e teclado (← →)
   - Ao tocar na foto, chama onEscolher(candidata, cartao)
   ===================================================================== */
import { esc, htmlFoto } from "../utils.js";

export function criarCarrossel({ raiz, pontos, btnAnterior, btnProxima, candidatas, onEscolher, onMudarAtivo }) {
  raiz.innerHTML = candidatas.map(cartaoHTML).join("");
  pontos.innerHTML = candidatas.map(() => "<i></i>").join("");

  const cartoes = [...raiz.querySelectorAll(".card")];
  let indiceAtivo = -1;

  /* Cartão mais próximo do centro do carrossel = ativo */
  function atualizarAtivo() {
    const centro = raiz.scrollLeft + raiz.clientWidth / 2;
    let melhor = 0, menorDist = Infinity;
    cartoes.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - centro);
      if (d < menorDist) { menorDist = d; melhor = i; }
    });
    if (melhor === indiceAtivo) return;
    indiceAtivo = melhor;
    cartoes.forEach((c, i) => c.classList.toggle("is-ativo", i === melhor));
    [...pontos.children].forEach((p, i) => p.classList.toggle("is-on", i === melhor));
    btnAnterior.disabled = melhor === 0;
    btnProxima.disabled = melhor === cartoes.length - 1;
    onMudarAtivo?.(cartoes[melhor]);
  }

  function irPara(i) {
    const alvo = cartoes[Math.max(0, Math.min(cartoes.length - 1, i))];
    raiz.scrollTo({ left: alvo.offsetLeft + alvo.offsetWidth / 2 - raiz.clientWidth / 2 });
  }

  let quadro;
  raiz.addEventListener("scroll", () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(atualizarAtivo); }, { passive: true });
  const observador = new ResizeObserver(atualizarAtivo);
  observador.observe(raiz);

  btnAnterior.addEventListener("click", () => irPara(indiceAtivo - 1));
  btnProxima.addEventListener("click", () => irPara(indiceAtivo + 1));
  raiz.addEventListener("keydown", (e) => {
    if (e.target.closest(".voto")) return; // dentro da confirmação, setas não mudam de cartão
    if (e.key === "ArrowLeft") { e.preventDefault(); irPara(indiceAtivo - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); irPara(indiceAtivo + 1); }
  });

  /* A foto é o elemento de escolha */
  raiz.addEventListener("click", (e) => {
    const botao = e.target.closest(".card__foto");
    if (!botao) return;
    const cartao = botao.closest(".card");
    const i = cartoes.indexOf(cartao);
    if (i !== indiceAtivo) irPara(i);
    onEscolher(candidatas[i], cartao);
  });

  // começa no segundo cartão (como na referência), se houver
  requestAnimationFrame(() => { raiz.style.scrollBehavior = "auto"; irPara(cartoes.length > 2 ? 1 : 0); raiz.style.scrollBehavior = ""; atualizarAtivo(); });

  return { irPara };
}

function cartaoHTML(c) {
  return `
  <article class="card" data-id="${esc(c.id)}" aria-label="${esc(c.nome)}">
    <div class="card__frame">
      <button class="card__foto" type="button" aria-label="Escolher ${esc(c.nome)} para votar">
        ${htmlFoto(c.fotoPrincipal, `Foto de ${c.nome}`, c.numero)}
      </button>
    </div>
    <div class="card__mini" aria-hidden="true">${htmlFoto(c.fotoSecundaria, "", c.numero)}</div>
    <p class="card__nome">${esc(c.nome)}${detalhes(c) ? `<small>${esc(detalhes(c))}</small>` : ""}</p>
  </article>`;
}

/* "21 anos · 1,72 m" — só mostra o que estiver preenchido no cadastro */
function detalhes(c) {
  const partes = [];
  if (c.idade) partes.push(/^\d+$/.test(String(c.idade)) ? `${c.idade} anos` : String(c.idade));
  if (c.altura) partes.push(String(c.altura));
  return partes.join(" · ");
}
