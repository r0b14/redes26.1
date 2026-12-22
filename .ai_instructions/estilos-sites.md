# Estilos dos sites interativos (explicações visuais por capítulo)

Este repositório tem páginas interativas, uma por capítulo do Kurose & Ross,
publicadas na VPS. Existem **dois estilos visuais**. Quando o pedido disser
**"estilo 1"** ou **"estilo 2"**, siga a seção correspondente. Se não disser,
pergunte qual estilo usar.

Regras que valem para os dois estilos:

- Todo texto visível em **português do Brasil**.
- O conteúdo vem **do PDF do capítulo**: leia os slides inteiros antes de escrever.
  Confira o assunto real do PDF, e não só o nome do arquivo. Exemplo: o arquivo
  `Chapter_4_v9.0 - Camada Enlace.pdf` é, na verdade, o Cap. 4 *Camada de Rede: Plano de Dados*.
- Cada site fica numa pasta própria `site-<assunto>/`, sem build, com estes arquivos:
  - `index.html`;
  - `styles.css`;
  - `app.js` (e `base.js` no estilo 2);
  - `favicon.svg`;
  - `vendor/d3.min.js` (D3 v7 servido localmente; nunca por CDN).
- Inclua scrollytelling (gráfico fixo enquanto o texto rola), widgets interativos,
  glossário com dicas (`<span class="term" data-g="chave">`), quiz e links para os
  outros capítulos.
- Inicialize **à prova de falhas**: cada visualização ou widget roda isolado em `try/catch`,
  para que um erro não derrube as outras animações.
- **Cache da Cloudflare**: JS e CSS ficam 4 h no navegador. Ao alterar um arquivo,
  aumente o `?v=N` correspondente no `index.html`.
- Respeite `prefers-reduced-motion`.
- Antes de publicar, teste com Playwright em desktop (1440 px) e celular (390 px),
  sem erros no console.

## Estilo 1: "editorial quente" (referência: mlu-explain.github.io/decision-tree)

Implementações: `site-camada-aplicacao/` (Cap. 2) e `site-camada-transporte/` (Cap. 3).

- **Visual**:
  - Fundo papel creme `#fbf9f4` e tinta `#1d1d27`.
  - Paleta: teal `#13a49b`, coral `#f2665a`, dourado `#eba92a`, violeta `#6c5ce7`.
  - Fontes: Fraunces (títulos, serifada), IBM Plex Sans (texto) e IBM Plex Mono (código).
  - Cartões arredondados com sombra suave e cores vivas.
- **Layout**:
  - Hero com fundo animado e título com uma palavra destacada (`hl-coral`).
  - Seções "PARTE N" com título serifado centralizado.
  - Scrollytelling com os **passos à esquerda e o gráfico fixo à direita**, mais pontos
    clicáveis (`.fig-dots`) embaixo da figura.
- **Componentes**: os widgets ficam em cartões `.widget` com título e controles em
  pílulas (`.seg`) e botões arredondados. O glossário usa cartões que viram ao clicar.
- **Código**: um único `app.js` (IIFE). O começo dele traz os helpers que se reaproveitam:
  `C`, `mk`, `icon`, `drawArrow`, `setupScrolly`, `runner`, `segment`, `onVisible`,
  `glossary`, `reveal`, `progress` e `quiz`. Para um capítulo novo, copie esse prólogo
  de `site-camada-transporte/app.js` e o `styles.css` inteiro.

## Estilo 2: "caderno técnico" (referência: mlu-explain.github.io/roc-auc)

Implementação: `site-camada-rede-dados/` (Cap. 4). **Kit reaproveitável**: copie
`styles.css` e `base.js` sem alterar e escreva só o `index.html` e o `app.js`.

- **Visual**:
  - Fundo cinza-azulado `#d5dbdb` e tinta azul-marinho `#232f3e`.
  - Dois destaques: magenta `#d6409f` e azul-claro `#7fd0e6`; o dourado `#f0b232`
    só aparece como terceira classe.
  - Fonte Fira Sans (300 a 900) e Fira Mono.
  - **Cantos retos e bordas grossas** (`2.5px solid` na cor da tinta), sem sombras suaves.
    Ao passar o mouse, os botões ganham uma sombra deslocada (`2px 2px 0`).
- **Topo**:
  - Marca pequena "REDES · EXPLICADO".
  - Título empilhado com as palavras dentro de **blocos de cor levemente girados**
    (`.title-stack .blk-pink`, `.blk-blue`).
  - Subtítulo em peso light e uma linha de crédito.
  - Uma faixa animada em SVG logo abaixo.
- **Texto**:
  - Coluna estreita (~640 px) centralizada.
  - Títulos de seção com o rótulo "PARTE N" em magenta.
  - Divisor: um traço magenta curto (`<hr class="divider">`).
  - Definições destacadas com `.def` (barra magenta) e citações com `.quote` (barra azul).
- **Scrollytelling**: o **gráfico fica fixo à esquerda (≈2/3 da largura) e os passos à
  direita**, em caixas `.step` com fundo `#eef1f1` e borda grossa. Os passos inativos
  ficam esmaecidos.
- **Gráficos**:
  - Eixos com rótulos em CAIXA ALTA (`.cap`) e grade pontilhada.
  - Anotações com **traço "à mão"**: `rough()` e `annotArrow()` do `base.js`.
  - Ícones chapados com contorno marinho: `icon(g, 'router' | 'host' | 'server' | 'switch' | 'cloud')`.
- **Interação**: prefira **arrastar** (como o limiar no ROC). Por exemplo, a barra `/x`
  do CIDR e os pacotes do escalonador. Mantenha tudo atualizado ao vivo.
- **Widgets**:
  - Cada widget é um `.card` com `.card-title` (título e uma `.tag` magenta à direita).
  - Botões `.btn` e `.btn.primary`, seleção com `.seg`, sliders com `.slider`.
  - Números em `.stats`, tabelas em `.tbl`, bits em `.bits` e cabeçalhos clicáveis
    com `.hdr` e `headerWidget()`.
- **Fim da página**: glossário (`.gloss`, cartões que viram), quiz e um **rodapé azul-marinho**
  com as referências.
- **Código**: o `app.js` define as visualizações e os widgets e termina com
  `boot({ makers: { <data-viz>: fn }, widgets: [...], G, Q })`.
- Use a referência só como inspiração de estilo: não copie marca, logotipo nem textos dela.

## Publicação (os dois estilos)

1. Copie o padrão de `~/apps/redes-camada-transporte/`: `compose.yml` (nginx:stable-alpine,
   somente leitura, porta `127.0.0.1:<porta>`) e `nginx.conf` (sem cache). Use uma porta livre
   na faixa 12300–12399 e copie o site para `~/apps/<nome>/site/`.
2. Em `/etc/caddy/routes/robson.caddy`, acrescente um bloco
   `<sub>.r0b14.com, <sub>.189-24-29-107.sslip.io { encode zstd gzip; reverse_proxy 127.0.0.1:<porta> }`.
   **Sempre valide antes** com `caddy adapt --adapter caddyfile --config <cópia>`: um erro
   bloqueia a recarga de todas as rotas.
3. O usuário cria na Cloudflare o registro A `<sub>` → `189.24.29.107` (proxy ligado). O
   curinga `*` aponta para um túnel (erro 1033), então cada subdomínio precisa de um registro próprio.
   Depois que o registro existir, se a Cloudflare der **525**, é porque o Caddy está em espera
   após as tentativas de certificado que falharam. Remova o alias `sslip.io` do bloco (validando
   antes): a mudança recarrega a configuração e o certificado sai em segundos.
4. Commits sem a linha `Co-Authored-By`.
