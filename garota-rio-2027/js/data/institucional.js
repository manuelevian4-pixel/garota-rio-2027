/* =====================================================================
   CONTEÚDO INSTITUCIONAL — premiações e organizadoras
   ---------------------------------------------------------------------
   Edite só este arquivo para atualizar brindes e contatos.
   ===================================================================== */

/* PREMIAÇÕES
   O site mostra só que o 1º, o 2º e o 3º lugar ganham prêmio em
   dinheiro . Os valores NÃO ficam neste arquivo, porque
   qualquer pessoa consegue abrir os arquivos .js do site. */
export const premios = [{ lugar: 1 }, { lugar: 2 }, { lugar: 3 }];

/* Brindes (podem mudar a cada edição)
   foto   → foto real do produto (ex.: "assets/img/brinde-perfume.jpg")
   imagem → sem foto, usa a ilustração (perfume, hidratante ou beleza)
   Use foto OU imagem em cada linha. */
export const brindes = [
  { nome: "Perfumes",           foto: "assets/img/perfumes.png" },
  { nome: "Hidratantes",        foto: "assets/img/hidratandes.png" },
  { nome: "Brindes",            foto: "assets/img/brindes.png" },
   { nome: "maquiagens",        foto: "assets/img/maquiagens.png" },
];

/* ORGANIZADORAS (5)
   nome     → como deve aparecer no site
   whatsapp → só números, com DDD (ex.: "98912345678"); "" para não mostrar o botão
   foto     → caminho da foto (ex.: "assets/organizacao/nome.jpg") ou null
   Quem estiver com o nome vazio NÃO aparece no site. */
export const organizadoras = [
  { nome: "Tatiana 1", whatsapp: "98900000000", foto: "assets/img/org-1.jpg" },
  { nome: "Julia 2", whatsapp: "", foto: "assets/img/org-2.jpg" },
  { nome: "NOME 3", whatsapp: "", foto: "assets/img/org-3.jpg" },
  { nome: "NOME 4", whatsapp: "", foto: "assets/img/org-4.jpg" },
  { nome: "NOME 5", whatsapp: "", foto: "assets/img/org-5.jpg" },
];

/* Mensagem que já vem escrita quando a pessoa abre o WhatsApp */
export const MENSAGEM_WHATSAPP = "Olá! Vim pelo site do Garota Rio 2027 e gostaria de mais informações.";