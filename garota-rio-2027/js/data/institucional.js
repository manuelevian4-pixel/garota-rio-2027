/* =====================================================================
   CONTEÚDO INSTITUCIONAL — premiações e organizadoras
   ---------------------------------------------------------------------
   Edite só este arquivo para atualizar valores, brindes e contatos.
   ===================================================================== */

/* PREMIAÇÕES
   ATENÇÃO: valores informados pela organização AINDA A CONFIRMAR.
   Enquanto VALORES_CONFIRMADOS for false, o site mostra o aviso
   "Valores sujeitos à confirmação da organização".
   Quando confirmar: corrija os valores, troque aproximado para false
   e mude VALORES_CONFIRMADOS para true. */
export const VALORES_CONFIRMADOS = false;

export const premios = [
  { lugar: 1, valor: "R$ 1.000,00", aproximado: false },
  { lugar: 2, valor: "R$ 800,00",   aproximado: true },
  { lugar: 3, valor: "R$ 500,00",   aproximado: true },
];

/* Brindes complementares (podem mudar a cada edição) */
export const brindes = ["Perfumes", "Hidratantes", "Produtos de beleza", "Outros brindes e presentes"];

/* ORGANIZADORAS (5)
   nome     → como deve aparecer no site
   whatsapp → só números, com DDD (ex.: "98912345678"); "" para não mostrar o botão
   foto     → caminho da foto (ex.: "assets/organizacao/nome.jpg") ou null
   Quem estiver com o nome vazio NÃO aparece no site. */
export const organizadoras = [
  { nome: "", whatsapp: "", foto: null },
  { nome: "", whatsapp: "", foto: null },
  { nome: "", whatsapp: "", foto: null },
  { nome: "", whatsapp: "", foto: null },
  { nome: "", whatsapp: "", foto: null },
];

/* Mensagem que já vem escrita quando a pessoa abre o WhatsApp */
export const MENSAGEM_WHATSAPP = "Olá! Vim pelo site do Garota Rio 2027 e gostaria de mais informações.";
