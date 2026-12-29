/* =====================================================================
   CONTEÚDO INSTITUCIONAL — premiações e organizadoras
   ---------------------------------------------------------------------
   Edite só este arquivo para atualizar valores, brindes e contatos.
   ===================================================================== */

/* PREMIAÇÕES
   O site NÃO mostra os valores: só que há prêmio em dinheiro + brindes
   para 1º, 2º e 3º lugar (os valores ficam em segredo).
   Para mostrar os valores um dia: mude MOSTRAR_VALORES para true.
   Os valores abaixo ainda estão A CONFIRMAR pela organização. */
export const MOSTRAR_VALORES = false;
export const VALORES_CONFIRMADOS = false;

export const premios = [
  { lugar: 1, valor: "R$ 1.000,00", aproximado: false },
  { lugar: 2, valor: "R$ 800,00",   aproximado: true },
  { lugar: 3, valor: "R$ 500,00",   aproximado: true },
];

/* Brindes (podem mudar a cada edição)
   imagem → ilustração em assets/premios/ (pode trocar por PNG com fundo transparente) */
export const brindes = [
  { nome: "Perfumes",           imagem: "assets/premios/perfume.svg" },
  { nome: "Hidratantes",        imagem: "assets/premios/hidratante.svg" },
  { nome: "Produtos de beleza", imagem: "assets/premios/beleza.svg" },
];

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
