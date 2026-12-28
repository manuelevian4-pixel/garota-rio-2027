/* =====================================================================
   PAINEL ADMINISTRATIVO — Garota Rio 2027
   - Login individual (Supabase Auth). Só entra quem está na tabela
     "administradores" (ver supabase/admin-seguro.sql).
   - A sessão renova sozinha: o painel não cai no meio do evento.
   - Ranking com empates, porcentagem, vantagem da líder e atualização
     automática.
   - Modo telão: revelação de baixo para cima, pódio por último.
   ===================================================================== */
import { candidatas } from "./data/candidatas.js";
import { entrarAdmin, renovarSessaoAdmin, obterPainelAdmin, alterarVotacaoAdmin, temBackend } from "./services/api.js";
import { esc } from "./utils.js";

const CHAVE_SESSAO = "gr2027_admin_sessao";
const INTERVALO_MS = 10000;
const FOTO_RESERVA = "assets/img/logo-garota-rio.png";

const $ = (id) => document.getElementById(id);
const el = {
  aviso: $("aviso"), loginBox: $("login-box"), form: $("form-login"), email: $("admin-email"), senha: $("admin-senha"),
  verSenha: $("btn-ver-senha"), entrar: $("btn-entrar"), loginErro: $("login-erro"),
  painel: $("painel"), conta: $("conta"), contaNome: $("conta-nome"), sair: $("btn-sair"),
  total: $("r-total"), lider: $("r-lider"), vantagem: $("r-vantagem"), votacao: $("r-votacao"), revelado: $("r-revelado"),
  btnVotacao: $("btn-votacao"), btnRevelar: $("btn-revelar"), btnTelao: $("btn-telao"), btnAtualizar: $("btn-atualizar"),
  auto: $("auto"), atualizadoEm: $("atualizado-em"), podio: $("podio"), lista: $("lista"),
  telao: $("telao"), palco: $("telao-palco"), tVoltar: $("telao-voltar"), tProximo: $("telao-proximo"), tSair: $("telao-sair"), tDica: $("telao-dica"),
};

const cadastro = new Map(candidatas.map((c) => [String(c.id), c]));
let sessao = lerSessao();
let estado = null;          // último painel carregado
let timer = null;
let carregando = false;

/* ---------------- sessão ---------------- */
function lerSessao() {
  try { return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO)) || null; } catch { return null; }
}
function gravarSessao(s) {
  sessao = s;
  try { s ? sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(s)) : sessionStorage.removeItem(CHAVE_SESSAO); } catch { /* sem armazenamento */ }
  try { sessionStorage.removeItem("garota_rio_admin_token"); } catch { /* chave da versão antiga */ }
}

async function tokenValido() {
  if (!sessao) throw Object.assign(new Error("Entre novamente."), { codigo: "SEM_SESSAO" });
  if (sessao.expiraEm - Date.now() > 120000) return sessao.accessToken;
  const nova = await renovarSessaoAdmin(sessao.refreshToken);
  gravarSessao({ ...nova, email: nova.email || sessao.email, nome: sessao.nome });
  return sessao.accessToken;
}

const ehErroDeToken = (e) => /PGRST30[13]/.test(e?.codigo || "") || /jwt/i.test(e?.message || "");

/* Executa uma chamada com o token; se ele venceu, renova e tenta de novo */
async function comToken(acao) {
  try {
    return await acao(await tokenValido());
  } catch (erro) {
    if (!ehErroDeToken(erro) || !sessao) throw erro;
    sessao.expiraEm = 0;
    return acao(await tokenValido());
  }
}

/* ---------------- dados ---------------- */
const numero = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

function normalizar(dados) {
  const bruto = Array.isArray(dados?.ranking) ? dados.ranking : Array.isArray(dados) ? dados : [];
  const votosPorId = new Map();
  bruto.forEach((i) => {
    const id = String(i?.candidata_id ?? i?.candidataId ?? i?.id ?? "");
    if (id) votosPorId.set(id, { item: i, votos: numero(i?.votos ?? i?.total_votos ?? i?.total) });
  });

  // Todas as candidatas do cadastro aparecem, mesmo com 0 voto
  const ids = new Set([...cadastro.keys(), ...votosPorId.keys()]);
  const lista = [...ids].map((id) => {
    const local = cadastro.get(id);
    const remoto = votosPorId.get(id);
    return {
      id,
      numero: local?.numero || remoto?.item?.numero || "",
      nome: local?.nome || remoto?.item?.nome || `Candidata ${id}`,
      foto: local?.fotoPrincipal || remoto?.item?.foto_principal || FOTO_RESERVA,
      votos: remoto?.votos || 0,
    };
  });

  lista.sort((a, b) => b.votos - a.votos || String(a.numero).localeCompare(String(b.numero)));
  const total = lista.reduce((s, c) => s + c.votos, 0);
  lista.forEach((c, i) => {
    c.pos = i > 0 && c.votos === lista[i - 1].votos ? lista[i - 1].pos : i + 1;   // empate divide a posição
    c.pct = total ? (c.votos / total) * 100 : 0;
  });

  return {
    ranking: lista,
    total,
    votacaoAberta: Boolean(dados?.votacaoAberta ?? dados?.votacao_aberta),
    resultadoRevelado: Boolean(dados?.resultadoRevelado ?? dados?.resultado_revelado),
    admin: dados?.admin || null,
  };
}

const fmtVotos = (n) => `${n.toLocaleString("pt-BR")} ${n === 1 ? "voto" : "votos"}`;
const fmtPct = (p) => `${p.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
const imgFoto = (c, cls) => `<img class="${cls}" src="${esc(c.foto)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${FOTO_RESERVA}'">`;

/* ---------------- tela ---------------- */
function avisar(texto, tipo = "info") {
  el.aviso.textContent = texto || "";
  el.aviso.dataset.tipo = tipo;
  el.aviso.hidden = !texto;
}

function mostrarLogin(mensagem) {
  pararAuto();
  estado = null;
  el.painel.hidden = true;
  el.conta.hidden = true;
  el.loginBox.hidden = false;
  el.loginErro.textContent = mensagem || "";
}

function mostrarPainel() {
  el.loginBox.hidden = true;
  el.painel.hidden = false;
  el.conta.hidden = false;
  el.contaNome.textContent = estado?.admin?.nome || estado?.admin?.email || sessao?.email || "";
}

function renderizar() {
  const { ranking, total, votacaoAberta, resultadoRevelado } = estado;
  const [primeira, segunda] = ranking;

  el.total.textContent = total.toLocaleString("pt-BR");
  if (!total) {
    el.lider.textContent = "Ainda sem votos";
    el.vantagem.textContent = "";
  } else if (segunda && segunda.votos === primeira.votos) {
    el.lider.textContent = "Empate no 1º lugar";
    el.vantagem.textContent = ranking.filter((c) => c.pos === 1).map((c) => c.nome).join(" e ");
  } else {
    el.lider.textContent = primeira.nome;
    el.vantagem.textContent = segunda ? `${fmtVotos(primeira.votos - segunda.votos)} à frente da 2ª` : "";
  }
  el.votacao.textContent = votacaoAberta ? "Aberta" : "Encerrada";
  el.votacao.dataset.estado = votacaoAberta ? "aberta" : "encerrada";
  el.revelado.textContent = resultadoRevelado ? "Resultado revelado ao público" : "Resultado oculto do público";

  rotular(el.btnVotacao, votacaoAberta ? "Encerrar votação" : "Abrir votação");
  rotular(el.btnRevelar, resultadoRevelado ? "Ocultar resultado" : "Revelar resultado");

  // Pódio: 2º, 1º, 3º (ordem visual)
  const top = ranking.slice(0, 3);
  el.podio.innerHTML = [1, 0, 2].map((i) => {
    const c = top[i];
    const lugar = i + 1;
    if (!c) return `<li class="podio__lugar podio__lugar--${lugar}"><span class="podio__pos">${lugar}º</span><span class="podio__nome">—</span></li>`;
    return `<li class="podio__lugar podio__lugar--${lugar}">
      ${imgFoto(c, "podio__foto")}
      <span class="podio__pos">${c.pos}º</span>
      <span class="podio__nome">${esc(c.nome)}</span>
      <span class="podio__votos">${fmtVotos(c.votos)} · ${fmtPct(c.pct)}</span>
    </li>`;
  }).join("");

  el.lista.innerHTML = ranking.map((c, i) => {
    const prox = ranking[i - 1];
    const d = prox && prox.votos > c.votos ? prox.votos - c.votos + 1 : 0;
    const falta = d ? `${d === 1 ? "falta 1 voto" : `faltam ${d.toLocaleString("pt-BR")} votos`} para passar a ${prox.pos}ª colocada` : "";
    return `<li class="adm-lista__item${c.pos === 1 && total ? " is-lider" : ""}">
      <span class="adm-lista__pos">${c.pos}º</span>
      ${imgFoto(c, "adm-lista__foto")}
      <div class="adm-lista__corpo">
        <div class="adm-lista__linha">
          <span class="adm-lista__nome">${esc(c.nome)}${c.numero ? ` <small>nº ${esc(c.numero)}</small>` : ""}</span>
          <span class="adm-lista__votos"><b>${c.votos.toLocaleString("pt-BR")}</b> · ${fmtPct(c.pct)}</span>
        </div>
        <div class="adm-barra" aria-hidden="true"><i style="width:${c.pct.toFixed(2)}%"></i></div>
        ${falta ? `<span class="adm-lista__falta">${falta}</span>` : ""}
      </div>
    </li>`;
  }).join("");

  el.atualizadoEm.textContent = `Atualizado às ${new Date().toLocaleTimeString("pt-BR")}`;
}

/* ---------------- carregar ---------------- */
async function carregar({ silencioso = false } = {}) {
  if (carregando) return;
  carregando = true;
  if (!silencioso) avisar("Carregando…");
  try {
    estado = normalizar(await comToken((t) => obterPainelAdmin(t)));
    if (estado.admin?.nome && sessao) gravarSessao({ ...sessao, nome: estado.admin.nome });
    mostrarPainel();
    renderizar();
    avisar("");
    iniciarAuto();
  } catch (erro) {
    tratarErro(erro);
  } finally {
    carregando = false;
  }
}

function tratarErro(erro) {
  console.error(erro);
  const cod = erro?.codigo;
  if (cod === "SEM_PERMISSAO" || cod === "SEM_SESSAO" || cod === "LOGIN" || ehErroDeToken(erro)) {
    gravarSessao(null);
    mostrarLogin(cod === "SEM_PERMISSAO" ? erro.message : cod === "LOGIN" ? "Sua sessão expirou. Entre novamente." : "");
    avisar("");
    return;
  }
  // Falha de rede ou do servidor: mantém o painel com os últimos números
  avisar(`${erro?.message || "Falha ao falar com o servidor."}${estado ? " Mostrando os últimos números carregados." : ""}`, "erro");
}

function iniciarAuto() {
  pararAuto();
  if (el.auto.checked) timer = setInterval(() => { if (!document.hidden && el.telao.hidden) carregar({ silencioso: true }); }, INTERVALO_MS);
}
function pararAuto() { clearInterval(timer); timer = null; }

/* ---------------- ações com confirmação ---------------- */
function rotular(botao, texto) {
  if (botao.dataset.confirmando) return;
  botao.textContent = texto;
  botao.dataset.rotulo = texto;
}

function comConfirmacao(botao, acao) {
  botao.addEventListener("click", async () => {
    if (!estado) return;
    if (!botao.dataset.confirmando) {
      botao.dataset.confirmando = "1";
      botao.textContent = `Confirmar: ${botao.dataset.rotulo.toLowerCase()}?`;
      botao.classList.add("is-confirmando");
      botao._t = setTimeout(() => desarmar(botao), 5000);
      return;
    }
    desarmar(botao);
    botao.disabled = true;
    try {
      await comToken((t) => alterarVotacaoAdmin(t, acao()));
      await carregar();
    } catch (erro) {
      tratarErro(erro);
    } finally {
      botao.disabled = false;
    }
  });
}
function desarmar(botao) {
  clearTimeout(botao._t);
  delete botao.dataset.confirmando;
  botao.classList.remove("is-confirmando");
  botao.textContent = botao.dataset.rotulo || botao.textContent;
}

comConfirmacao(el.btnVotacao, () => ({ votacao_aberta: !estado.votacaoAberta }));
comConfirmacao(el.btnRevelar, () => ({ resultado_revelado: !estado.resultadoRevelado }));

/* ---------------- login / sair ---------------- */
el.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  el.loginErro.textContent = "";
  const email = el.email.value.trim();
  const senha = el.senha.value;
  if (!email || !senha) { el.loginErro.textContent = "Preencha e-mail e senha."; return; }
  el.entrar.disabled = true;
  el.entrar.textContent = "Entrando…";
  try {
    gravarSessao(await entrarAdmin(email, senha));
    el.senha.value = "";
    await carregar();
  } catch (erro) {
    gravarSessao(null);
    el.loginErro.textContent = erro?.message || "Não foi possível entrar.";
  } finally {
    el.entrar.disabled = false;
    el.entrar.textContent = "Entrar";
  }
});

el.verSenha.addEventListener("click", () => {
  const mostrar = el.senha.type === "password";
  el.senha.type = mostrar ? "text" : "password";
  el.verSenha.textContent = mostrar ? "Ocultar" : "Mostrar";
  el.verSenha.setAttribute("aria-pressed", String(mostrar));
});

el.sair.addEventListener("click", () => { gravarSessao(null); mostrarLogin(""); avisar("Você saiu do painel."); });
el.btnAtualizar.addEventListener("click", () => carregar());
el.auto.addEventListener("change", iniciarAuto);
document.addEventListener("visibilitychange", () => { if (!document.hidden && estado) carregar({ silencioso: true }); });

/* =====================================================================
   MODO TELÃO — revelação passo a passo
   Passo 0: total de votos. Depois, do último lugar até o 4º, uma por vez
   (cada nova aparece no topo). Por fim o pódio: 3º, 2º e 1º.
   Os números ficam congelados ao abrir o telão.
   ===================================================================== */
let foto = null;   // ranking congelado
let passo = 0;

const passosLista = () => Math.max(foto.length - 3, 0);
const totalPassos = () => 1 + passosLista() + Math.min(foto.length, 3);

function abrirTelao() {
  if (!estado) return;
  foto = estado.ranking.map((c) => ({ ...c }));
  passo = 0;
  el.telao.hidden = false;
  document.body.classList.add("com-telao");
  el.telao.requestFullscreen?.().catch(() => {});
  desenharTelao();
  el.tProximo.focus();
}

function fecharTelao() {
  el.telao.hidden = true;
  document.body.classList.remove("com-telao");
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  el.btnTelao.focus();
}

function cartaoTelao(c, extra = "") {
  return `<li class="telao__item ${extra}">
    <span class="telao__pos">${c.pos}º</span>
    ${imgFoto(c, "telao__foto")}
    <span class="telao__nome">${esc(c.nome)}</span>
    <span class="telao__votos">${fmtVotos(c.votos)}</span>
  </li>`;
}

function desenharTelao() {
  const total = foto.reduce((s, c) => s + c.votos, 0);
  const nLista = passosLista();
  const fim = passo >= totalPassos() - 1;

  if (passo === 0) {
    el.palco.innerHTML = `<div class="telao__intro">
      <p>Total de votos do público</p>
      <b>${total.toLocaleString("pt-BR")}</b>
      <p>${foto.length} candidatas</p>
    </div>`;
  } else if (passo <= nLista) {
    // Do último lugar para cima: a mais recente fica no topo
    const reveladas = foto.slice(foto.length - passo);
    el.palco.innerHTML = `<ol class="telao__lista">${reveladas.map((c, i) => cartaoTelao(c, i === 0 ? "is-nova" : "")).join("")}</ol>`;
  } else {
    const noPodio = passo - nLista;               // 1 = 3º, 2 = 2º, 3 = 1º
    const top = foto.slice(0, 3);
    const visivel = (lugar) => lugar > top.length - noPodio;
    el.palco.innerHTML = `<ol class="telao__podio">${[1, 0, 2].map((i) => {
      const c = top[i];
      if (!c) return `<li class="telao__degrau telao__degrau--${i + 1} is-vazio"></li>`;
      const mostra = visivel(i + 1);
      const nova = mostra && i + 1 === top.length - noPodio + 1;
      return `<li class="telao__degrau telao__degrau--${i + 1}${mostra ? "" : " is-oculto"}${nova ? " is-nova" : ""}">
        ${mostra ? `${imgFoto(c, "telao__foto")}<span class="telao__nome">${esc(c.nome)}</span><span class="telao__votos">${fmtVotos(c.votos)}</span>` : `<span class="telao__misterio">?</span>`}
        <span class="telao__base">${mostra ? c.pos : i + 1}º</span>
      </li>`;
    }).join("")}</ol>`;
  }

  el.tVoltar.disabled = passo === 0;
  el.tProximo.disabled = fim;
  el.tProximo.textContent = fim ? "Fim" : passo === nLista ? "Revelar pódio ›" : "Revelar ›";
  el.tDica.textContent = fim ? "Parabéns à campeã!" : `Passo ${passo + 1} de ${totalPassos()} · Espaço ou → para revelar`;
}

el.btnTelao.addEventListener("click", abrirTelao);
el.tProximo.addEventListener("click", () => { if (passo < totalPassos() - 1) { passo++; desenharTelao(); } });
el.tVoltar.addEventListener("click", () => { if (passo > 0) { passo--; desenharTelao(); } });
el.tSair.addEventListener("click", fecharTelao);
document.addEventListener("keydown", (e) => {
  if (el.telao.hidden) return;
  if (e.key === "Escape") fecharTelao();
  else if (e.key === " " || e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); el.tProximo.click(); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); el.tVoltar.click(); }
});

/* ---------------- início ---------------- */
if (!temBackend()) {
  mostrarLogin("");
  avisar("O Supabase não está configurado em js/config.js.", "erro");
} else if (sessao) {
  carregar();
} else {
  mostrarLogin("");
}
