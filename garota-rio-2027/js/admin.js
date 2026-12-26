/* =====================================================================
   PAINEL ADMINISTRATIVO — GAROTA RIO 2027
   ===================================================================== */
import {
  temBackend,
  loginAdmin,
  obterResultados,
  atualizarConfiguracao,
  VotoRecusadoError,
} from "./services/api.js";
import { candidatas } from "./data/candidatas.js";

const STORAGE_TOKEN_KEY = "garota_rio_2027_admin_token";
const FOTO_PADRAO = "assets/img/logo-garota-rio.png";

const CANDIDATAS_POR_ID = new Map(
  candidatas.map((c) => [String(c.id).trim().toLowerCase(), c])
);

const elEstadoTexto = document.getElementById("estado-texto");
const elLoginBox = document.getElementById("login-box");
const elFormLogin = document.getElementById("form-login-admin");
const elEmail = document.getElementById("admin-email");
const elSenha = document.getElementById("admin-senha");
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
let estadoAtual = { votacaoAberta: true, resultadoRevelado: false };
let timerAtualizacao = null;

function escapeHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function obterInfoCandidata(item) {
  const idBruto = item?.candidataId ?? item?.candidata_id ?? item?.id ?? "";
  const chave = String(idBruto).trim().toLowerCase();
  const local = CANDIDATAS_POR_ID.get(chave);

  const nome =
    item?.nome ||
    item?.candidata_nome ||
    local?.nome ||
    (idBruto || "—");

  const foto =
    item?.fotoprincipal ||
    item?.foto ||
    local?.fotoprincipal ||
    FOTO_PADRAO;

  return {
    id: idBruto,
    nome: String(nome),
    foto: String(foto),
  };
}

function definirEstado(texto) {
  if (elEstadoTexto) elEstadoTexto.textContent = texto;
}

function mostrarErroLogin(msg) {
  if (elLoginErro) elLoginErro.textContent = msg || "";
}

function alternarInterfaceAutenticada(autenticado) {
  if (elLoginBox) elLoginBox.hidden = autenticado;
  if (elControlesBox) elControlesBox.hidden = !autenticado;
}

function limparPainel() {
  if (elPodio) {
    elPodio.innerHTML = `
      <li class="podio__lugar podio__lugar--2"><span class="podio__pos">2º</span><span class="podio__nome">—</span><span class="podio__votos"></span></li>
      <li class="podio__lugar podio__lugar--1"><span class="podio__pos">1º</span><span class="podio__nome">—</span><span class="podio__votos"></span></li>
      <li class="podio__lugar podio__lugar--3"><span class="podio__pos">3º</span><span class="podio__nome">—</span><span class="podio__votos"></span></li>
    `;
  }
  if (elLista) elLista.innerHTML = "";
}

function renderizarRanking(ranking = []) {
  const votosPorId = new Map(
    ranking.map((item) => {
      const id = String(item?.candidataId ?? item?.candidata_id ?? item?.id ?? "")
        .trim()
        .toLowerCase();
      return [id, Number(item?.votos ?? item?.total ?? 0) || 0];
    })
  );

  // Garante que todas as candidatas de candidatas.js apareçam, mesmo com 0 votos
  const combinados = candidatas.map((c) => {
    const chave = String(c.id).trim().toLowerCase();
    return {
      candidataId: c.id,
      nome: c.nome,
      fotoprincipal: c.fotoprincipal || FOTO_PADRAO,
      votos: votosPorId.get(chave) ?? 0,
    };
  });

  // Inclui algum ID extra que venha do banco e não esteja no arquivo local
  for (const item of ranking) {
    const idBruto = item?.candidataId ?? item?.candidata_id ?? item?.id ?? "";
    const chave = String(idBruto).trim().toLowerCase();
    if (!chave || CANDIDATAS_POR_ID.has(chave)) continue;
    combinados.push({
      candidataId: idBruto,
      nome: item?.nome || idBruto,
      fotoprincipal: FOTO_PADRAO,
      votos: Number(item?.votos ?? item?.total ?? 0) || 0,
    });
  }

  const ordenados = combinados.sort((a, b) => b.votos - a.votos || a.nome.localeCompare(b.nome, "pt-BR"));
  const top3 = [ordenados[0], ordenados[1], ordenados[2]];

  const montarLugar = (pos, item) => {
    if (!item) {
      return `<span class="podio__pos">${pos}º</span><span class="podio__nome">—</span><span class="podio__votos"></span>`;
    }
    const info = obterInfoCandidata(item);
    const votosTexto = `${item.votos} ${item.votos === 1 ? "voto" : "votos"}`;
    return `
      <span class="podio__pos">${pos}º</span>
      <img class="podio__foto" src="${escapeHtml(info.foto)}" alt="${escapeHtml(info.nome)}" loading="lazy" onerror="this.onerror=null;this.src='${FOTO_PADRAO}';">
      <span class="podio__nome">${escapeHtml(info.nome)}</span>
      <span class="podio__votos">${escapeHtml(votosTexto)}</span>
    `;
  };

  if (elPodio) {
    elPodio.innerHTML = `
      <li class="podio__lugar podio__lugar--2">${montarLugar(2, top3[1])}</li>
      <li class="podio__lugar podio__lugar--1">${montarLugar(1, top3[0])}</li>
      <li class="podio__lugar podio__lugar--3">${montarLugar(3, top3[2])}</li>
    `;
  }

  if (elLista) {
    elLista.innerHTML = ordenados
      .map((item, idx) => {
        const info = obterInfoCandidata(item);
        const votosTexto = `${item.votos} ${item.votos === 1 ? "voto" : "votos"}`;
        return `
          <li class="adm-lista__item">
            <span class="adm-lista__info">
              <strong class="adm-lista__pos">${idx + 1}.</strong>
              <img class="adm-lista__foto" src="${escapeHtml(info.foto)}" alt="${escapeHtml(info.nome)}" loading="lazy" onerror="this.onerror=null;this.src='${FOTO_PADRAO}';">
              <span class="adm-lista__nome">${escapeHtml(info.nome)}</span>
            </span>
            <strong class="adm-lista__votos">${escapeHtml(votosTexto)}</strong>
          </li>
        `;
      })
      .join("");
  }
}

function atualizarBotoesControle() {
  if (elBtnAlternarVotacao) {
    elBtnAlternarVotacao.textContent = estadoAtual.votacaoAberta
      ? "Encerrar votação"
      : "Reabrir votação";
  }
  if (elBtnAlternarResultado) {
    elBtnAlternarResultado.textContent = estadoAtual.resultadoRevelado
      ? "Ocultar resultado ao público"
      : "Revelar resultado ao público";
  }
}

async function carregarPainel() {
  if (!temBackend()) {
    alternarInterfaceAutenticada(false);
    definirEstado("Backend Supabase não configurado.");
    return;
  }

  if (!tokenAtual) {
    alternarInterfaceAutenticada(false);
    limparPainel();
    definirEstado("Faça login como administrador para ver os resultados.");
    return;
  }

  try {
    const dados = await obterResultados(tokenAtual);
    estadoAtual = {
      votacaoAberta: Boolean(dados.votacaoAberta),
      resultadoRevelado: Boolean(dados.resultadoRevelado),
    };
    alternarInterfaceAutenticada(true);
    atualizarBotoesControle();
    definirEstado(
      `Conectado • Votação ${estadoAtual.votacaoAberta ? "ABERTA" : "ENCERRADA"} • Resultado ${
        estadoAtual.resultadoRevelado ? "REVELADO" : "OCULTO"
      } • Total: ${dados.total ?? 0} votos`
    );
    renderizarRanking(dados.ranking || []);
  } catch (erro) {
    if (erro instanceof VotoRecusadoError && /acesso negado|jwt|unauthorized|401|403/i.test(erro.message)) {
      tokenAtual = null;
      sessionStorage.removeItem(STORAGE_TOKEN_KEY);
      alternarInterfaceAutenticada(false);
      limparPainel();
      definirEstado("Sessão expirada ou sem permissão de administrador.");
      mostrarErroLogin("Este usuário não tem permissão na tabela admins ou a sessão expirou.");
      return;
    }
    definirEstado(`Erro ao carregar resultados: ${erro.message}`);
  }
}

elFormLogin?.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mostrarErroLogin("");
  const email = elEmail?.value?.trim() || "";
  const senha = elSenha?.value || "";

  if (!email || !senha) {
    mostrarErroLogin("Preencha e-mail e senha.");
    return;
  }

  if (elBtnLogin) elBtnLogin.disabled = true;
  definirEstado("Autenticando administrador…");

  try {
    const token = await loginAdmin(email, senha);
    tokenAtual = token;
    sessionStorage.setItem(STORAGE_TOKEN_KEY, token);
    if (elSenha) elSenha.value = "";
    await carregarPainel();
    iniciarAtualizacaoAutomatica();
  } catch (erro) {
    mostrarErroLogin(erro.message || "Falha no login.");
    definirEstado("Faça login como administrador para ver os resultados.");
  } finally {
    if (elBtnLogin) elBtnLogin.disabled = false;
  }
});

elBtnAlternarVotacao?.addEventListener("click", async () => {
  if (!tokenAtual) return;
  try {
    await atualizarConfiguracao(tokenAtual, { votacao_aberta: !estadoAtual.votacaoAberta });
    await carregarPainel();
  } catch (erro) {
    definirEstado(`Erro ao alterar votação: ${erro.message}`);
  }
});

elBtnAlternarResultado?.addEventListener("click", async () => {
  if (!tokenAtual) return;
  try {
    await atualizarConfiguracao(tokenAtual, { resultado_revelado: !estadoAtual.resultadoRevelado });
    await carregarPainel();
  } catch (erro) {
    definirEstado(`Erro ao alterar resultado: ${erro.message}`);
  }
});

elBtnAtualizar?.addEventListener("click", carregarPainel);

elBtnSair?.addEventListener("click", () => {
  tokenAtual = null;
  sessionStorage.removeItem(STORAGE_TOKEN_KEY);
  pararAtualizacaoAutomatica();
  limparPainel();
  alternarInterfaceAutenticada(false);
  definirEstado("Sessão encerrada. Faça login para ver os resultados.");
});

function iniciarAtualizacaoAutomatica() {
  pararAtualizacaoAutomatica();
  timerAtualizacao = setInterval(() => {
    if (tokenAtual) carregarPainel();
  }, 15000);
}

function pararAtualizacaoAutomatica() {
  if (timerAtualizacao) {
    clearInterval(timerAtualizacao);
    timerAtualizacao = null;
  }
}

carregarPainel();
if (tokenAtual) iniciarAtualizacaoAutomatica();