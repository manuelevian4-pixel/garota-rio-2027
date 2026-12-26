/* =====================================================================
   PÁGINA DO QR CODE (qrcode.html) — uso da organização
   - Lê o endereço oficial de js/qrcode-config.js
   - Valida o endereço antes de gerar
   - Desenha o QR Code em <canvas> (biblioteca qrcode-generator, local)
   - Baixa em PNG: só o código (1024/2048/4096 px) ou cartaz 2400×3200 px
   Nada aqui toca na votação: o QR Code contém apenas o endereço do site.
   ===================================================================== */
import { QR_CONFIG } from "./qrcode-config.js";
import { validarEndereco } from "./qrcode-validacao.js";

const COR = {
  modulo: "#061634",      // azul-marinho do site (contraste alto sobre branco)
  fundoQR: "#ffffff",
  navy: "#061634", navy2: "#0a2250", navyDeep: "#030c20",
  ouro: "#d4a64a", ouroClaro: "#f6dc95", ouroEscuro: "#9c7324",
  texto: "#f4f1ea", textoSuave: "#b8c3d9",
};
const NIVEL_CORRECAO = "Q";   // ~25% de recuperação: aguenta cartaz amassado ou reflexo
const MARGEM = 4;             // zona de silêncio padrão (4 módulos)

const $ = (id) => document.getElementById(id);
const campo = $("qr-url");
const msg = $("qr-msg");
const origem = $("qr-origem");
const preview = $("qr-preview");
const btnCodigo = $("baixar-codigo");
const btnCartaz = $("baixar-cartaz");
const tamanho = $("qr-tamanho");
const linkTeste = $("qr-abrir");
const codificado = $("qr-codificado");
let atual = null;     // { url, host, qr }
let vista = "cartaz";

// UTF-8 para qualquer endereço (domínios com acento etc.)
if (window.qrcode) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];

function criarQR(texto) {
  const qr = qrcode(0, NIVEL_CORRECAO);
  qr.addData(texto, "Byte");
  qr.make();
  return qr;
}

/* Desenha os módulos sem frestas entre eles (bordas arredondadas ao pixel) */
function desenharModulos(ctx, qr, x, y, lado) {
  const n = qr.getModuleCount();
  const m = lado / n;
  ctx.fillStyle = COR.modulo;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.isDark(r, c)) continue;
      const x0 = Math.round(x + c * m), y0 = Math.round(y + r * m);
      ctx.fillRect(x0, y0, Math.round(x + (c + 1) * m) - x0, Math.round(y + (r + 1) * m) - y0);
    }
  }
}

/* PNG só com o código: fundo branco + zona de silêncio */
function canvasCodigo(qr, px) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = px;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = COR.fundoQR;
  ctx.fillRect(0, 0, px, px);
  const n = qr.getModuleCount();
  const m = px / (n + MARGEM * 2);
  desenharModulos(ctx, qr, MARGEM * m, MARGEM * m, n * m);
  return cv;
}

function retanguloArredondado(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function gradienteOuro(ctx, x0, x1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, COR.ouroClaro);
  g.addColorStop(0.45, COR.ouro);
  g.addColorStop(0.7, COR.ouroEscuro);
  g.addColorStop(1, "#f0d084");
  return g;
}

/* Cartaz 2400×3200 px (≈ 20×27 cm a 300 dpi) na identidade azul e dourado */
function canvasCartaz(qr, host) {
  const W = 2400, H = 3200;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const cx = W / 2;

  // Fundo azul-marinho com luz azul
  const fundo = ctx.createLinearGradient(0, 0, 0, H);
  fundo.addColorStop(0, COR.navy2);
  fundo.addColorStop(0.55, COR.navy);
  fundo.addColorStop(1, COR.navyDeep);
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, W, H);
  const luz = ctx.createRadialGradient(cx, 1600, 100, cx, 1600, 1500);
  luz.addColorStop(0, "rgba(47,127,224,.28)");
  luz.addColorStop(1, "rgba(47,127,224,0)");
  ctx.fillStyle = luz;
  ctx.fillRect(0, 0, W, H);

  // Molduras douradas
  ctx.strokeStyle = gradienteOuro(ctx, 0, W);
  ctx.lineWidth = 8;
  retanguloArredondado(ctx, 70, 70, W - 140, H - 140, 40); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.6;
  retanguloArredondado(ctx, 104, 104, W - 208, H - 208, 28); ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Título
  ctx.font = '700 230px "Cinzel", Georgia, serif';
  ctx.fillStyle = gradienteOuro(ctx, cx - 900, cx + 900);
  ctx.fillText("GAROTA RIO", cx, 500);

  // 2027 com fios dourados dos lados
  ctx.font = '600 120px "Cinzel", Georgia, serif';
  ctx.fillStyle = COR.texto;
  ctx.fillText("2027", cx, 680);
  const larg = ctx.measureText("2027").width / 2 + 50;
  ctx.fillStyle = COR.ouro;
  ctx.fillRect(cx - larg - 380, 636, 380, 4);
  ctx.fillRect(cx + larg, 636, 380, 4);

  // Caixa branca do QR (a própria caixa é a zona de silêncio)
  const caixa = 1520, bx = cx - caixa / 2, by = 820;
  ctx.strokeStyle = COR.ouro;
  ctx.lineWidth = 6;
  retanguloArredondado(ctx, bx - 26, by - 26, caixa + 52, caixa + 52, 70); ctx.stroke();
  ctx.fillStyle = COR.fundoQR;
  retanguloArredondado(ctx, bx, by, caixa, caixa, 50); ctx.fill();
  const n = qr.getModuleCount();
  const m = caixa / (n + MARGEM * 2);
  desenharModulos(ctx, qr, bx + MARGEM * m, by + MARGEM * m, n * m);

  // Chamada
  ctx.font = '600 92px "Montserrat", system-ui, sans-serif';
  ctx.fillStyle = COR.texto;
  ctx.fillText("Aponte a câmera do celular", cx, 2620);
  ctx.font = '600 118px "Cinzel", Georgia, serif';
  ctx.fillStyle = gradienteOuro(ctx, cx - 700, cx + 700);
  ctx.fillText("e vote na sua favorita", cx, 2790);

  // Endereço por extenso (para quem não tiver câmera)
  ctx.font = '500 60px "Montserrat", system-ui, sans-serif';
  ctx.fillStyle = COR.textoSuave;
  ctx.fillText(host, cx, 2970);
  return cv;
}

function mostrarMensagem(tipo, texto, avisos = []) {
  msg.className = `qr-msg qr-msg--${tipo}`;
  msg.innerHTML = "";
  const p = document.createElement("p");
  p.textContent = texto;
  msg.append(p);
  avisos.forEach((a) => { const q = document.createElement("p"); q.className = "qr-msg__aviso"; q.textContent = a; msg.append(q); });
}

function desativar() {
  atual = null;
  btnCodigo.disabled = btnCartaz.disabled = true;
  linkTeste.hidden = true;
  codificado.textContent = "—";
  preview.innerHTML = '<p class="qr-vazio">O QR Code aparece aqui depois que o endereço oficial for validado.</p>';
}

function atualizarPreview() {
  if (!atual) return;
  const cv = vista === "cartaz" ? canvasCartaz(atual.qr, atual.host) : canvasCodigo(atual.qr, 1024);
  cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", `QR Code que abre ${atual.url}`);
  preview.replaceChildren(cv);
  preview.dataset.vista = vista;
}

function gerar(texto, deOndeVeio) {
  const v = validarEndereco(texto);
  if (!v.ok) {
    desativar();
    mostrarMensagem(v.vazio ? "info" : "erro", v.vazio
      ? "O endereço oficial da Vercel ainda não foi configurado em js/qrcode-config.js. Você pode testar digitando o endereço acima."
      : v.erro);
    return;
  }
  atual = { url: v.url, host: v.host, qr: criarQR(v.url) };
  btnCodigo.disabled = btnCartaz.disabled = false;
  linkTeste.hidden = false;
  linkTeste.href = v.url;
  codificado.textContent = v.url;
  mostrarMensagem("ok",
    deOndeVeio === "config"
      ? "Endereço oficial validado. O QR Code abre a página pública de votação."
      : "Endereço validado (teste). Para o material oficial, coloque este endereço em js/qrcode-config.js.",
    v.avisos);
  atualizarPreview();
}

function baixar(cv, nome) {
  cv.toBlob((blob) => {
    if (!blob) { mostrarMensagem("erro", "Não foi possível criar o PNG neste navegador."); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = nome;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, "image/png");
}

/* ---------- eventos ---------- */
$("qr-form").addEventListener("submit", (e) => { e.preventDefault(); gerar(campo.value, "campo"); });

document.querySelectorAll("[data-vista]").forEach((b) => b.addEventListener("click", () => {
  vista = b.dataset.vista;
  document.querySelectorAll("[data-vista]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
  atualizarPreview();
}));

btnCodigo.addEventListener("click", () => {
  if (!atual) return;
  const px = Number(tamanho.value) || 2048;
  baixar(canvasCodigo(atual.qr, px), `qrcode-garota-rio-2027-${px}px.png`);
});
btnCartaz.addEventListener("click", () => {
  if (atual) baixar(canvasCartaz(atual.qr, atual.host), "cartaz-qrcode-garota-rio-2027.png");
});

/* ---------- início ---------- */
async function iniciar() {
  if (!window.qrcode) { mostrarMensagem("erro", "A biblioteca do QR Code (js/vendor/qrcode-generator.js) não carregou."); return; }
  // Garante as fontes do site antes de desenhar o cartaz
  try {
    await Promise.all(['700 100px "Cinzel"', '600 100px "Cinzel"', '600 60px "Montserrat"', '500 60px "Montserrat"'].map((f) => document.fonts.load(f)));
  } catch { /* segue com as fontes de reserva */ }

  const config = QR_CONFIG.URL_PUBLICA;
  if (config) {
    campo.value = config;
    origem.textContent = "Endereço lido de js/qrcode-config.js";
    gerar(config, "config");
  } else {
    origem.textContent = "js/qrcode-config.js ainda está sem endereço (URL_PUBLICA: null)";
    gerar("", "config");
  }
}
iniciar();
