/* =====================================================================
   CONFIGURAÇÕES GERAIS
   ===================================================================== */
export const CONFIG = {
  /* Endereço da API de votação (backend).
     Enquanto for null, nenhum voto vai para um servidor.
     Quando o backend existir, coloque aqui a URL, por exemplo:
     API_BASE_URL: "https://SEU-PROJETO.supabase.co/functions/v1"           */
  API_BASE_URL: null,

  /* MODO DE TESTE (protótipo)
     true  → sem backend, o voto fica salvo SÓ neste navegador, para testar
             o fluxo completo (nome → voto → bloqueio). Aparece um aviso no
             site dizendo que é teste. Esses votos NÃO são contados.
     false → sem backend, o site avisa que a votação ainda não está aberta.
     Quando API_BASE_URL estiver preenchida, este modo é ignorado.          */
  MODO_TESTE: true,

  /* Tempo máximo de espera pela resposta do servidor (ms) */
  TEMPO_LIMITE_MS: 10000,
};
