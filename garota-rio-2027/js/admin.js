import { candidatas } from "./data/candidatas.js";
import {
  loginAdmin,
  obterResultados,
  atualizarConfiguracao,
} from "./services/api.js";

const LOGO_FALLBACK = "assets/img/logo-garota-rio.png";
const STORAGE_TOKEN_KEY = "garota_rio_admin_token";

const elEstadoTexto = document.getElementById("estado-texto");
const elLoginBox = document.getElementById("login-box");
const elFormLogin = document.getElementById("form-login-admin");
const elInputEmail = document.getElementById("admin-email");
const elInputSenha = document.getElementById("admin-senha");
const elBtnLogin = document.getElementById("btn-login-admin");
const elLoginErro = document.getElementById("login-erro");

const elControlesBox = document.getElementById("controles-box");
const elBtnAlternarVotacao = document.getElementById("btn-alternar-votacao");
const elBtnAlternarResultado = document.getElementById("btn-alternar-resultado");
const elBtnAtualizar = document.getElementById("btn-atualizar-ranking");
const elBtnSair = document.getElementById("btn-sair-admin");

const elPodio = document.getElementById("podio");
const elLista = document.getElementById("lista");

let tokenAtual = sessionStorage.getItem(STORAGE_TOKEN_KEY) || null;
let estadoAtual = { votacaoAberta: false, resultadoRevelado: false };

const mapaCandidatas = new Map(candidatas.map((c) => [String(c.id), c]));

function escaparHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function resolverFoto(item) {
  const id = String(item?.id ?? item?.candidata_id ?? item?.candidataId ?? "");
  const local = mapaCandidatas.get(id);
  return (
    item?.fotoPrincipal ||
    item?.foto_principal ||
    local?.fotoPrincipal ||
    local?.fotoSecundaria ||
    LOGO_FALLBACK
  );
}

function resolverNome(item) {
  const id = String(item?.id ?? item?.candidata_id ?? item?.candidataId ?? "");
  const local = mapaCandidatas.get(id);
  return item?.nome || local?.nome || `Candidata ${id || "—"}`;
}

function definirEstado(texto) {
  if (elEstadoTexto) elEstadoTexto.textContent = texto;
}

function mostrarErroLogin(mensagem) {
  if (elLoginErro) elLoginErro.textContent = mensagem || "";
}

function alternarSessaoUI(autenticado) {
  if (elLoginBox) elLoginBox.hidden = autenticado;
  if (elControlesBox) elControlesBox.hidden = !autenticado;
}

function aplicarFallbackImagens(container, seletor) {
  container?.querySelectorAll(seletor).forEach((img) => {
    img.addEventListener("error", () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "1";
      img.src = LOGO_FALLBACK;
    });
  });
}

function renderizarPodio(ranking) {
  if (!elPodio) return;

  const ordemVisual = [
    { pos: 2, classe: "podio__lugar--2" },
    { pos: 1, classe: "podio__lugar--1" },
    { pos: 3, classe: "podio__lugar--3" },
  ];

  elPodio.innerHTML = ordemVisual
    .map(({ pos, classe }) => {
      const item = ranking[pos - 1];
      if (!item) {
        return `<li class="podio__lugar ${classe}"><span class="podio__pos">${pos}º</span><span class="podio__nome">—</span><span class="podio__votos"></span></li>`;
      }
      const nome = escaparHtml(resolverNome(item));
      const foto = escaparHtml(resolverFoto(item));
      const votos = Number(item.votos ?? item.total_votos ?? 0);

      return `
        <li class="podio__lugar ${classe}">
          <span class="podio__pos">${pos}º</span>
          <img class="podio__foto" src="${foto}" alt="${nome}" loading="lazy">
          <span class="podio__nome">${nome}</span>
          <span class="podio__votos">${votos} ${votos === 1 ? "voto" : "votos"}</span>
        </li>
      `;
    })
    .join("");

  aplicarFallbackImagens(elPodio, "img.podio__foto");
}

function renderizarLista(ranking) {
  if (!elLista) return;

  if (!ranking.length) {
    elLista.innerHTML = `<li class="adm-lista__item"><span class="adm-lista__nome">Nenhum voto registrado até o momento.</span></li>`;
    return;
  }

  elLista.innerHTML = ranking
    .map((item, idx) => {
      const pos = idx + 1;
      const nome = escaparHtml(resolverNome(item));
      const foto = escaparHtml(resolverFoto(item));
      const votos = Number(item.votos ?? item.total_votos ?? 0);

      return `
        <li class="adm-lista__item">
          <div class="adm-lista__info">
            <span class="adm-lista__pos">${pos}º</span>
            <img class="adm-lista__foto" src="${foto}" alt="${nome}" loading="lazy">
            <span class="adm-lista__nome">${nome}</span>
          </div>
          <span class="adm-lista__votos">${votos} ${votos === 1 ? "voto" : "votos"}</span>
        </li>
      `;
    })
    .join("");

  aplicarFallbackImagens(elLista, "img.adm-lista__foto");
}

function normalizarRanking(dados) {
  const bruto = Array.isArray(dados?.ranking)
    ? dados.ranking
    : Array.isArray(dados)
      ? dados
      : [];

  return [...bruto].sort(
    (a, b) =>
      Number(b?.votos ?? b?.total_votos ?? 0) -
      Number(a?.votos ?? a?.total_votos ?? 0)
  );
}

async function carregarPainel() {
  if (!tokenAtual) {
    alternarSessaoUI(false);
    definirEstado("Aguardando login do administrador.");
    return;
  }

  definirEstado("Carregando ranking…");

  try {
    const dados = await obterResultados(tokenAtual);
    const ranking = normalizarRanking(dados);

    estadoAtual = {
      votacaoAberta: Boolean(dados?.votacaoAberta ?? dados?.votacao_aberta),
      resultadoRevelado: Boolean(dados?.resultadoRevelado ?? dados?.resultado_revelado),
    };

    const total = Number(
      dados?.total ??
        ranking.reduce((acc, i) => acc + Number(i?.votos ?? i?.total_votos ?? 0), 0)
    );

    alternarSessaoUI(true);
    definirEstado(
      `Conectado — votação ${estadoAtual.votacaoAberta ? "aberta" : "encerrada"}, resultado ${estadoAtual.resultadoRevelado ? "revelado" : "oculto para o público"}, total de ${total} votos.`
    );
    renderizarPodio(ranking);
    renderizarLista(ranking);
  } catch (erro) {
    console.error("Erro ao carregar painel admin:", erro);
    tokenAtual = null;
    sessionStorage.removeItem(STORAGE_TOKEN_KEY);
    alternarSessaoUI(false);
    definirEstado(`Falha ao carregar o ranking: ${erro?.message || "verifique a sessão ou o Supabase."}`);
  }
}

elFormLogin?.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mostrarErroLogin("");

  const email = elInputEmail?.value?.trim() || "";
  const senha = elInputSenha?.value || "";

  if (!email || !senha) {
    mostrarErroLogin("Preencha e-mail e senha.");
    return;
  }

  if (elBtnLogin) elBtnLogin.disabled = true;
  definirEstado("Autenticando…");

  try {
    const token = await loginAdmin(email, senha);
    if (!token) throw new Error("Token de sessão não retornado.");

    tokenAtual = token;
    sessionStorage.setItem(STORAGE_TOKEN_KEY, token);
    if (elInputSenha) elInputSenha.value = "";
    await carregarPainel();
  } catch (erro) {
    console.error("Erro no login admin:", erro);
    tokenAtual = null;
    sessionStorage.removeItem(STORAGE_TOKEN_KEY);
    alternarSessaoUI(false);
    mostrarErroLogin(erro?.message || "Não foi possível entrar. Confira e-mail e senha.");
    definirEstado("Falha na autenticação.");
  } finally {
    if (elBtnLogin) elBtnLogin.disabled = false;
  }
});

elBtnAtualizar?.addEventListener("click", () => carregarPainel());

elBtnAlternarVotacao?.addEventListener("click", async () => {
  if (!tokenAtual) return;
  try {
    await atualizarConfiguracao(tokenAtual, {
      votacao_aberta: !estadoAtual.votacaoAberta,
    });
    await carregarPainel();
  } catch (erro) {
    console.error("Erro ao alternar votação:", erro);
    definirEstado(`Erro ao alterar votação: ${erro?.message || "falha na requisição."}`);
  }
});

elBtnAlternarResultado?.addEventListener("click", async () => {
  if (!tokenAtual) return;
  try {
    await atualizarConfiguracao(tokenAtual, {
      resultado_revelado: !estadoAtual.resultadoRevelado,
    });
    await carregarPainel();
  } catch (erro) {
    console.error("Erro ao alternar resultado:", erro);
    definirEstado(`Erro ao alterar resultado: ${erro?.message || "falha na requisição."}`);
  }
});

elBtnSair?.addEventListener("click", () => {
  tokenAtual = null;
  sessionStorage.removeItem(STORAGE_TOKEN_KEY);
  alternarSessaoUI(false);
  renderizarPodio([]);
  renderizarLista([]);
  definirEstado("Sessão encerrada.");
});

if (tokenAtual) {
  carregarPainel();
} else {
  alternarSessaoUI(false);
  definirEstado("Aguardando login do administrador.");
}