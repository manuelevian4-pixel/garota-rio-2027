/* =====================================================================
   PAINEL ADMINISTRATIVO
   Mostra o ranking real SOMENTE com backend ativo. Sem backend, explica
   o que falta e não exibe nenhum número (nada é inventado).
   ===================================================================== */
import { candidatas } from "./data/candidatas.js";
import { obterResultados, temBackend } from "./services/api.js";
import { esc } from "./utils.js";

const estado = document.getElementById("estado-texto");
const lista = document.getElementById("lista");
const nomeDe = (id) => candidatas.find((c) => c.id === id)?.nome || id;

function listar(ranking) {
  lista.innerHTML = ranking.map((r, i) =>
    `<li><span class="pos">${i + 1}º</span><span>${esc(nomeDe(r.candidataId))}</span><span class="vz">${r.votos ?? "—"} votos</span></li>`
  ).join("");
}

if (!temBackend()) {
  estado.textContent = "O servidor de votação (backend) ainda não está ativo. O ranking e o login do administrador vão funcionar quando ele for configurado. Nenhum resultado é exibido até lá.";
  lista.innerHTML = candidatas.map((c) => `<li><span class="pos">·</span><span>${esc(c.nome)}</span><span class="vz">aguardando</span></li>`).join("");
} else {
  // Login do administrador: será feito pelo backend (ex.: Supabase Auth).
  const token = sessionStorage.getItem("gr2027_admin_token");
  if (!token) {
    estado.textContent = "Faça login como administrador para ver os resultados. (Tela de login a ser criada junto com o backend.)";
  } else {
    obterResultados(token).then((dados) => {
      const r = [...dados.ranking].sort((a, b) => b.votos - a.votos);
      estado.textContent = `${dados.votacaoAberta ? "Votação aberta" : "Votação encerrada"} · ${dados.total} votos no total.`;
      [1, 2, 3].forEach((pos) => {
        const el = document.querySelector(`.podio__lugar--${pos}`);
        const item = r[pos - 1];
        el.querySelector(".podio__nome").textContent = item ? nomeDe(item.candidataId) : "—";
        el.querySelector(".podio__votos").textContent = item ? `${item.votos} votos` : "";
      });
      listar(r);
    }).catch((e) => { estado.textContent = e.message; });
  }
}
