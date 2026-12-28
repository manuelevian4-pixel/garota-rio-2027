# Garota Rio 2027 — Arquitetura do projeto

## 1. Estrutura de pastas

```
garota-rio-2027/
├── index.html                  → estrutura da página (6 seções, na ordem pedida)
├── css/
│   ├── fontes.css              → Cinzel (títulos) e Montserrat (textos), hospedadas no projeto
│   ├── tokens.css              → DESIGN SYSTEM: cores, fontes, raios, espaçamentos
│   ├── base.css                → reset, tipografia, botões e setas reutilizáveis
│   ├── header.css              → cabeçalho + menu do celular
│   ├── hero.css                → painel principal com a foto de Parati
│   ├── candidatas.css          → carrossel editorial
│   ├── voto.css                → janela de confirmação sobre o cartão
│   ├── passos.css              → instruções de votação
│   ├── patrocinadores.css      → carrossel pequeno de patrocinadores
│   └── footer.css              → rodapé
├── js/
│   ├── main.js                 → ponto de entrada: liga dados aos componentes
│   ├── config.js               → URL da API (null = votação desligada)
│   ├── utils.js                → escape de texto, foto/espaço reservado, toast
│   ├── data/
│   │   ├── candidatas.js       → CADASTRO das candidatas
│   │   └── patrocinadores.js   → CADASTRO dos patrocinadores
│   ├── services/
│   │   └── api.js              → única camada que fala com o backend
│   └── components/
│       ├── cabecalho.js        → menu, fundo ao rolar, link ativo
│       ├── carrossel.js        → cartões, cartão central, setas, toque, teclado
│       ├── confirmacaoVoto.js  → fluxo escolha → confirmação → resultado
│       └── patrocinadores.js   → carrossel de logos
└── assets/
    ├── img/                    → logo oficial (fundo preto removido) e foto de Parati
    └── fonts/
```

Tecnologia do frontend: **HTML + CSS + JavaScript puro com módulos (ES Modules)**.
Não precisa instalar nada nem compilar: abre em qualquer servidor estático.
A divisão em componentes já segue a lógica do React, então migrar depois é direto
(cada arquivo de `components/` vira um componente `.jsx`).

## 2. Como cadastrar candidatas

Edite `js/data/candidatas.js`. Cada candidata:

```js
{ id: "c07", numero: "07", nome: "Nome Oficial",
  fotoPrincipal: "assets/candidatas/c07-principal.jpg",
  fotoSecundaria: "assets/candidatas/c07-secundaria.jpg", info: {} }
```

O carrossel se monta sozinho. Enquanto `fotoPrincipal` for `null`, o cartão mostra o
número e "Foto oficial em breve" — nunca um rosto inventado.
Sugestão de fotos: principal em 3:4 (ex.: 1200×1600), secundária em 3:4 menor (600×800), JPG.

## 3. Fluxo de votação no frontend

```
toque na foto → [confirmação sobre o cartão] → CONFIRMAR VOTO → api.registrarVoto(id)
                     │                                  ├── servidor confirmou → "Seu voto foi registrado com sucesso!" + selo ✓
                     └── VOLTAR (fecha)                 └── falhou / sem backend → aviso claro: voto NÃO registrado
```

- O selo dourado ✓ só aparece depois da confirmação do **servidor**.
- Enquanto `CONFIG.API_BASE_URL` for `null`, nenhum voto é simulado: o visitante vê
  "Votação ainda não aberta — nenhum voto foi registrado".
- Clique duplo é bloqueado durante o envio.

## 4. Contrato da API (o que o backend precisa oferecer)

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| POST | `/votos` | `{ "candidataId": "c01" }` | `{ "ok": true, "votoId": "..." }` |
| GET | `/candidatas` *(futuro)* | — | lista de candidatas ativas |
| GET | `/admin/resultados` *(futuro, protegido)* | — | total por candidata |

Erros: `{ "ok": false, "codigo": "CANDIDATA_INVALIDA" | "VOTACAO_ENCERRADA" | ..., "mensagem": "..." }`

## 5. Modelo de dados proposto

```
candidatas      id (texto, PK) · numero · nome · foto_principal · foto_secundaria · ativa (bool) · criado_em
patrocinadores  id (PK) · nome · logo · link · ordem · ativo (bool)
votos           id (uuid, PK) · candidata_id (FK → candidatas) · criado_em
                + campos de controle a definir (ver seção 7)
configuracao    votacao_aberta (bool) · inicio · fim
```

"Impedir registros inconsistentes" no banco:
- `candidata_id` com chave estrangeira → não existe voto em candidata inexistente;
- o servidor recusa voto se `votacao_aberta = false` ou candidata inativa;
- o servidor gera `id` e `criado_em` (o navegador não decide nada disso).

## 6. Opções de backend

| Opção | Como é | Prós | Contras |
|---|---|---|---|
| **Supabase** (recomendada) | Banco PostgreSQL pronto na nuvem + funções + painel | Plano gratuito; SQL de verdade; painel para ver votos; regras de segurança no banco; sem servidor para manter | Depende de um serviço externo |
| Firebase (Google) | Banco NoSQL + funções | Muito usado, bom tempo real | Regras menos intuitivas; contagem/relatórios mais trabalhosos |
| Node.js + Express + PostgreSQL próprio | Você escreve e hospeda a API | Controle total; ótimo para aprender | Precisa hospedar, manter e proteger o servidor |

**Recomendação:** Supabase. Votação é essencialmente "gravar linhas e contar", o que um
banco SQL faz muito bem, e o painel já serve como área administrativa inicial.
A troca acontece só em `js/services/api.js`.

## 7. Regras ainda NÃO definidas (decidir antes de implementar)

1. Limite de votos: um por pessoa? um por dia? ilimitado?
2. Identificação: sem cadastro, por telefone/código, por login?
3. Bloqueio: por aparelho, por rede, por código impresso/QR?
4. Período: quando abre e fecha a votação online? Ela coexiste com a votação ao vivo no evento?
5. Resultados: quem vê, quando, e se o público vê parcial.

A arquitetura já reserva lugar para isso: a tabela `votos` ganha os campos de controle
e a rota `POST /votos` passa a validar a regra escolhida, sem mudar o frontend.

---

# Etapa 2 — Identificação, bloqueio de voto e painel (dez/2026)

## Fluxo do visitante

```
QR Code → site/#votar → tela "Antes de votar" (só o nome) → carrossel
→ toca na foto → CONFIRMAR VOTO → "Seu voto foi registrado com sucesso!
  Obrigado por participar do Garota Rio 2027." → participação concluída
→ voltou ao site no mesmo navegador → "Você já participou da votação"
```

- O link do QR Code deve terminar em **`#votar`** (ex.: `https://garota-rio-2027.vercel.app/#votar`).
- Ninguém precisa de CPF, telefone, senha ou conta.

## O que é protótipo (e o que não é)

| Parte | Hoje | Com backend |
|---|---|---|
| Nome antes de votar | ✅ funciona | igual, e o nome vai junto com o voto |
| Bloqueio de 2º voto | ⚠️ só no mesmo navegador (`localStorage`) | o servidor recusa votos repetidos |
| Contagem dos votos | ❌ não existe (modo de teste: nada é enviado) | banco de dados |
| Painel administrativo | só a estrutura (`admin.html`) | ranking real + login |

O bloqueio de hoje some com: limpar os dados do navegador, aba anônima, outro navegador ou outro aparelho.
**Não é segurança.** Serve para testar a experiência.

`CONFIG.MODO_TESTE` (em `js/config.js`):
- `true` → testa o fluxo inteiro; o site mostra um aviso de "Modo de teste".
- `false` → sem backend, o site diz que a votação ainda não está aberta. **Use `false` se o site for publicado antes do backend existir.**

## Bloqueio real: o que o backend consegue fazer sem CPF nem telefone

Sem um dado que identifique a pessoa de verdade, nenhum sistema garante 100% "um voto por pessoa".
O que dá para combinar no servidor:

1. **Código do aparelho** (`aparelhoId`, já enviado com o voto): o banco aceita um voto por código.
2. **Limite por rede (IP)**: no evento, muita gente usa o mesmo Wi-Fi, então o limite tem que ser alto (ex.: 50 votos por IP por hora) — serve só contra robôs.
3. **Janela de votação**: o servidor só aceita votos entre a abertura e o fechamento definidos pela organização.
4. **Opcional, mais forte:** código de uso único impresso na pulseira/ingresso. Continua sem CPF ou telefone.

## Publicação na Vercel

O projeto já é um site estático: a Vercel publica sem configuração extra.
1. Suba a pasta para um repositório no GitHub.
2. Em vercel.com → *Add New Project* → escolha o repositório → *Deploy*.
3. O `vercel.json` deixa as URLs sem `.html` (ex.: `/admin`) e pede que o painel não apareça no Google.

O backend (Supabase) roda separado; o site só precisa da URL em `CONFIG.API_BASE_URL`.

## Arquivos desta etapa

Novos: `admin.html`, `vercel.json`, `css/identificacao.css`, `css/admin.css`, `js/admin.js`,
`js/services/participacao.js`, `js/components/identificacao.js`.
Alterados: `index.html`, `css/base.css`, `css/voto.css`, `js/config.js`, `js/main.js`,
`js/services/api.js`, `js/components/carrossel.js`, `js/components/confirmacaoVoto.js`, este documento.
Cadastro (`js/data/candidatas.js`): ganhou os campos `idade` e `altura`.

---

# Etapa 3 — Login individual e ranking do painel (dez/2026)

## Quem entra no painel

Cada pessoa da organização tem **o próprio e-mail e senha** (Supabase Auth).
Ter uma conta não basta: só entra quem está na tabela **`administradores`**.

1. Rode **uma vez** `supabase/admin-seguro.sql` no SQL Editor do Supabase.
2. Para cada pessoa: *Authentication → Users → Add user* (marque *Auto Confirm User*)
   e depois rode `supabase/adicionar-admin.sql` com o e-mail e o nome dela.
3. Em *Authentication → Sign In / Providers*, desligue **Allow new users to sign up**.

O servidor confere a permissão em tudo: ver o ranking (`painel_admin()`),
abrir/encerrar a votação e revelar o resultado (regra na tabela `configuracao`).
A antiga `obter_resultados_admin()` não pode mais ser chamada direto pelo site.

## Painel

- A sessão renova sozinha (o login do Supabase vence em 1 hora).
- Ranking com empate dividindo a posição, porcentagem, barra e quantos votos faltam
  para passar a colocada de cima. Candidatas sem voto também aparecem.
- Atualiza sozinho a cada 10 s. Abrir/encerrar e revelar pedem um segundo clique.
- **Modo telão:** total de votos → do último lugar até o 4º → pódio (3º, 2º, 1º).
  Espaço ou → avança, ← volta, Esc sai. Os números ficam congelados ao abrir.

Arquivos: novos `supabase/admin-seguro.sql`, `supabase/adicionar-admin.sql`;
alterados `admin.html`, `css/admin.css`, `js/admin.js`, `js/services/api.js` (só funções novas).
