# Aula 7: O 3D da cidade (cena, câmera, malhas e modelagem)

## A ideia: um teatro de bonecos dentro do computador

Fazer 3D no computador é como montar um **teatro**:

- o **palco** é a **cena** (`Scene`): o lugar onde as coisas ficam;
- os **bonecos e cenários** são as **malhas** (`Mesh`): cada prédio, cada móvel, cada barril;
- a **plateia** olha por uma **câmera** (`Camera`): de onde você está vendo;
- e alguém **tira uma foto** da cena pela câmera, 60 vezes por segundo: o **renderizador** (`Renderer`).

Toda essa parte usa a biblioteca **three.js** (o nome vem de "3D"). No código, ela é chamada de `THREE`.

E as coordenadas? No 3D tem **três** direções:

- **x**: esquerda e direita (no jogo, oeste e leste);
- **y**: para cima e para baixo (altura);
- **z**: para frente e para trás (no jogo, norte e sul).

Na Roma 3D, **1 = um quadradinho do mapa**. A parede de uma casa tem 2,4 de altura (o comentário das linhas
13 e 14 de `src/features/roma/moveis3d/pecas.ts` diz isso).

## Montando o teatro

Abra `src/features/roma/Mundo3D.tsx`. Este trecho monta tudo, uma vez só, quando a cidade aparece:

```tsx
646       r = new THREE.WebGLRenderer({ antialias: false, alpha: false });
```

```tsx
650     r.setPixelRatio(1);
```

```tsx
656     r.domElement.style.imageRendering = 'pixelated';
```

```tsx
661     const cena = new THREE.Scene();
662     cena.background = new THREE.Color(embaixo ? '#08070a' : naSala ? '#0e0a08' : '#cddcec');
663     cena.fog = embaixo ? new THREE.Fog('#08070a', 12, 30) : naSala ? new THREE.Fog('#0e0a08', 40, 90) : new THREE.Fog('#cddcec', 34, 72);
664     const cam = new THREE.PerspectiveCamera(CAMPO, 1, 1, 400);
```

(arquivo `src/features/roma/Mundo3D.tsx`, linhas 646, 650, 656 e 661 a 664)

- **Linha 646**: cria o **renderizador** (o fotógrafo). `WebGL` é o jeito do navegador usar a **placa de
  vídeo** (a parte do iPad feita para desenhar rápido). `antialias: false` = **não suavizar as bordas**:
  queremos os serrilhados do pixel art, não um 3D liso.
- **Linha 650**: `setPixelRatio(1)`: a tela do iPad tem pixels minúsculos (2 ou 3 por "ponto"). Pedindo 1, o
  jogo desenha **menos pixels** (mais leve!) e eles ficam maiores (mais cara de pixel).
- **Linha 656**: `imageRendering = 'pixelated'`: quando a foto é esticada para caber na tela, o navegador
  aumenta cada pixel como um quadradinho, sem borrar.
- **Linha 661**: o **palco** (a cena).
- **Linha 662**: a cor do céu (o fundo). Tem três: embaixo (o esgoto, quase preto), na sala (escuro) e na rua
  (azul clarinho `#cddcec`). O `? :` encadeado escolhe uma das três.
- **Linha 663**: a **névoa** (`Fog`). As coisas longe vão sumindo na cor do céu. Na rua, a névoa começa a
  34 de distância e cobre tudo a 72. Isso deixa bonito **e** leve: o que está na névoa nem precisa de detalhe.
- **Linha 664**: a **câmera**. `PerspectiveCamera` é uma câmera como o seu olho: o longe fica pequeno. O
  `CAMPO` (linha 266: `const CAMPO = 28;`) é o **ângulo de visão** em graus. 28 é bem fechado, como uma
  teleobjetiva: a cidade parece uma maquete vista de longe. Dentro de casa ela abre para 48
  (`CAMPO_DENTRO`, linha 278), para caber o cômodo. O `1` e o `400` são o mais perto e o mais longe que a
  câmera enxerga.

## Malha = forma + material

Toda coisa 3D é uma **malha**, e toda malha tem duas partes:

- a **forma** (*geometria*): os pontos e triângulos. Uma caixa, um cilindro, uma esfera;
- o **material**: a "pele": a cor e a textura.

O jogo tem um "pincel 3D" para isso, parecido com o pincel de pixel da Aula 2. A peça mais usada é a caixa:

```ts
72 export const GEO_CAIXA = fixar(new THREE.BoxGeometry(1, 1, 1));
73 GEO_CAIXA.translate(0, 0.5, 0);
74 /** Uma caixa: largura (x), altura (y), fundura (z); (x, y, z) é o meio do fundo dela. */
75 export function cx(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, cor: string, t: Tex = 'liso') {
76   const m = new THREE.Mesh(GEO_CAIXA, matsCaixa(cor, t));
77   m.scale.set(w, h, d);
78   m.position.set(x, y, z);
79   g.add(m);
80   return m;
81 }
```

(arquivo `src/features/roma/moveis3d/pecas.ts`, linhas 72 a 81)

- **Linha 72**: cria **uma** caixa de tamanho 1 x 1 x 1 que **todos os móveis do jogo dividem**. Para que
  criar mil caixas, se dá para usar a mesma e só esticar? Economiza memória.
- **Linha 73**: sobe a caixa meio quadradinho. Assim o "pé" dela fica no chão (y = 0), e não o meio.
- **Linha 75**: `cx(g, largura, altura, fundura, x, y, z, cor, textura)`. O `g` é o **grupo** onde a peça
  vai (o móvel inteiro).
- **Linha 76**: `new THREE.Mesh(forma, material)`: a malha!
- **Linha 77**: `scale` **estica** a caixa de 1 x 1 x 1 para o tamanho pedido.
- **Linha 78**: `position` coloca no lugar.
- **Linha 79**: `g.add(m)` junta a peça no móvel.

## Modelagem: um móvel é LEGO de caixas

Lembra quando você pediu "os objetos, móveis, tudo 3D também e mais detalhado" (o comentário das linhas 5 a
11 de `pecas.ts`)? Foi assim que nasceram os móveis 3D. **Modelar** um objeto é decidir de quais peças ele é
feito. Olhe o beliche:

```ts
56   beliche: (g) => {
57     for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.07, 1.6, 0.07, sx * 0.42, 0, sz * 0.44, MAD_ESC, 'madeira');
58     for (const y of [0.2, 0.95]) {
59       cx(g, 0.88, 0.1, 0.94, 0, y, 0, MAD, 'madeira');
60       cx(g, 0.8, 0.12, 0.86, 0, y + 0.1, 0, CREME, 'pano');
61       cx(g, 0.84, 0.05, 0.5, 0, y + 0.22, 0.2, y < 0.5 ? '#6a4a8a' : '#4a7a4a', 'pano');
62     }
63   },
```

(arquivo `src/features/roma/moveis3d/base.ts`, linhas 56 a 63)

- **Linha 57**: as **4 pernas**. A lista `[[-1, -1], [1, -1], [-1, 1], [1, 1]]` são os 4 cantos (esquerda/
  direita, frente/trás). Para cada canto, uma caixa bem fininha (0,07) e alta (1,6) de madeira escura.
  `sx * 0.42` põe a perna 0,42 para a esquerda (`sx = -1`) ou para a direita (`sx = 1`).
- **Linha 58**: um laço com **duas alturas**: 0,2 (a cama de baixo) e 0,95 (a de cima). O que está dentro
  roda duas vezes: duas camas pelo preço de uma!
- **Linha 59**: o estrado de madeira.
- **Linha 60**: o colchão, cor creme, com textura de pano.
- **Linha 61**: a coberta: roxa embaixo (`y < 0.5`) e verde em cima. Uma cama para cada irmão!

Só 4 linhas de código e um beliche 3D inteiro. E o barril (linha 347 do `pecas.ts`) é feito de
**cilindros**: o corpo, a barriga mais gorda no meio, e três aros de ferro.

## A "luz" que não é luz

Repare na linha 59 do `pecas.ts`: os materiais são `MeshBasicMaterial`. "Basic" quer dizer **sem luz**: a cor
aparece sempre igual, não importa de onde vem o sol. Luz de verdade pesa muito no iPhone. Então como os
móveis parecem iluminados? Com um truque de pintor:

```ts
53 /** Os 6 materiais da caixa (+x, -x, +y, -y, +z, -z): topo claro, frente normal, lados e fundo escuros. */
54 export function matsCaixa(cor: string, t: Tex): THREE.Material[] {
55   const ch = `${cor}|${t}`;
56   const tem = MATS.get(ch);
57   if (tem) return tem;
58   const map = texDe(t);
59   const m = (k: number) => fixar(new THREE.MeshBasicMaterial({ color: tom(cor, k), map }));
60   const lado = m(0.78);
61   const r = [lado, lado, m(1.12), m(0.5), m(0.95), m(0.66)];
62   MATS.set(ch, r);
63   return r;
64 }
```

(arquivo `src/features/roma/moveis3d/pecas.ts`, linhas 53 a 64)

- Uma caixa tem **6 faces**, e cada face ganha um tom diferente da mesma cor (linha 61):
  - o **topo** fica 12% mais claro (`1.12`): o sol bate de cima;
  - a **frente** quase normal (`0.95`);
  - os **lados** 78% (`0.78`);
  - o **fundo** e as costas bem escuros (`0.5` e `0.66`).
- O olho acredita que tem um sol em cima! É o que pintores fazem há séculos.
- **Linhas 55 a 57 e 62**: os materiais são **guardados** numa tabela (`MATS`) pela cor e textura. Se mil
  móveis usam madeira marrom, todos dividem os mesmos 6 materiais. Isso se chama **cache**.

E a sombra no chão e a cor da hora (manhã clara, tarde dourada, noite azulada) são outro truque: um filtro
de cor por cima da foto inteira (o arquivo `src/features/roma/sombras3d.ts` explica nas linhas 6 a 9).

## As texturas de pixel

Textura é a "estampa" da pele. O jogo **desenha** as texturas no código, num quadradinho de 16 x 16:

```ts
 5 export function textura(c: HTMLCanvasElement) {
 6   const t = new THREE.CanvasTexture(c);
 7   t.magFilter = THREE.NearestFilter;
 8   t.minFilter = THREE.NearestFilter;
 9   t.generateMipmaps = false;
10   t.colorSpace = THREE.SRGBColorSpace;
11   return t;
12 }
```

(arquivo `src/features/roma/pixel3d.ts`, linhas 5 a 12)

- **Linha 6**: pega um desenho feito num `canvas` (uma tela de pintar do navegador) e vira textura.
- **Linhas 7 e 8**: **`NearestFilter`**, o segredo do pixel 3D. Quando a textura aumenta ou diminui, o
  three.js normalmente **borra** (mistura as cores vizinhas). Com `Nearest` ("o mais perto"), ele pega a cor
  do pixel mais perto, sem misturar: os quadradinhos continuam nítidos.
- **Linha 9**: "mipmaps" são versões menores e borradas da textura para ver de longe. Desligado: sem borrão.

E as texturas de madeira, pedra, pano, palha e metal são pintadas pixel por pixel na função `texDe` (linhas
21 a 48 do `pecas.ts`). Por exemplo, a madeira tem uma linha mais escura a cada 4 linhas (`y % 4 === 0`): os
veios da tábua!

## Desenho em pé (o "billboard")

Nem tudo é 3D de verdade. As **pessoas** (e algumas coisas da rua) são **desenhos de pixel em pé**, como
recortes de papelão. Para não aparecerem finos como papel de lado, elas **viram para a câmera** o tempo todo.
Isso se chama *billboard* (outdoor). O arquivo `src/features/roma/emPe3d.ts` decide o jeito de cada um:

```ts
35 export function jeitoDoEnfeite(tipo: string): JeitoEmPe {
36   if (PLANTA_CRUZADA.has(tipo)) return 'cruz';
37   if (CHATO_DE_VERDADE.has(tipo)) return 'fixo';
38   return 'vira';
39 }
```

(arquivo `src/features/roma/emPe3d.ts`, linhas 35 a 39)

- `'cruz'`: as plantas são **dois desenhos cruzados** em X. De qualquer lado parecem uma planta.
- `'fixo'`: coisas chatas de verdade (portão, cartaz) ficam paradas.
- `'vira'`: o resto **gira junto com a câmera**.

É por isso que, quando você gira a câmera, uma banca de feira ou uma fonte que ainda é desenho parece **virar
junto**: é um billboard. O jeito de resolver é o que você pediu: transformar essas coisas em **modelos 3D de
caixas e cilindros** (como o beliche e o barril), que ficam paradas de verdade. Já tem muita coisa assim: o
código da linha 696 do `Mundo3D.tsx` usa o modelo 3D quando o enfeite tem um (`MODELO_DO_ENFEITE`).

## Deixar leve: juntar as peças

Cada caixa com 6 materiais é trabalho para o iPad. Uma estante com 40 livros = 40 caixas = 240 pedaços para
desenhar. O comentário do `src/features/roma/juntar3d.ts` (linhas 5 a 8) conta o que aconteceu: você disse
"Quando eu entro na biblioteca, olha quão travado tá ficando", e a Biblioteca tinha **uns 47 mil desenhos por
quadro**! A solução: depois de montar o móvel, **juntar todas as peças numa malha só**. A estante inteira
virou 2 ou 3 desenhos. A cara não muda nada, mas o iPad respira.

## As casas: a planta baixa

As casas por dentro começam como uma **planta baixa** (aquele desenho de arquiteto visto de cima), escrita em
números. Olhe um pedaço da casa do relojoeiro:

```ts
72         {
73           nome: 'átrio',
74           r: [16, 14, 24, 32],
75           piso: MOSAICO,
```

(arquivo `src/game/roma/plantaCasaRelojoeiro.ts`, linhas 72 a 75)

- `r: [16, 14, 24, 32]` é o **retângulo** do cômodo no mapa: de x = 16, y = 14 até x = 24, y = 32.
- `piso: MOSAICO` é o chão (o mosaico romano).
- Logo depois vem `moveis: [...]`, com cada móvel na forma `[x, y, 'tipo', 'para onde olha']`, tipo
  `[16, 15, 'banco-marmore', 'leste']`.

O jogo lê essa planta e constrói: chão, paredes, portas e coloca os móveis 3D. Para fazer uma casa nova,
**não precisa programar 3D nenhum**: só escrever a planta! Cada casa pode ter cômodos, tamanhos e móveis
diferentes, com a personalidade da família que mora lá.

---

## Experimente você mesmo

Faça um beliche de três andares!

1. Abra `src/features/roma/moveis3d/base.ts`, linha 58.
2. Troque `for (const y of [0.2, 0.95])` por `for (const y of [0.2, 0.95, 1.7])`.
3. Na linha 57, a perna tem altura `1.6`. Aumente para `2.4` (senão a cama de cima flutua!).
4. Rode o jogo, vá numa casa que tenha beliche (as casas do Ludus têm, veja `src/game/roma/plantasLudusCasas.ts`) e veja o beliche triplo.
5. Volte com `git checkout -- src/features/roma/moveis3d/base.ts`.

---

## Perguntas de revisão

1. Quais são as quatro peças do "teatro" do 3D?
2. Por que as texturas usam `NearestFilter`?
3. Se o jogo não usa luz de verdade, por que os móveis parecem iluminados de cima?

<details>
<summary>Respostas</summary>

1. A cena (o palco), as malhas (os bonecos e cenários), a câmera (a plateia) e o renderizador (o fotógrafo).
2. Para os pixels da textura não ficarem borrados quando aumentam ou diminuem: cada um continua um
   quadradinho nítido.
3. Porque cada face da caixa tem um tom diferente: o topo mais claro, os lados e o fundo mais escuros.
   O olho entende como se tivesse um sol em cima.

</details>

---

[Aula anterior](06-as-ondas.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 8](08-andar-colisao-camera.md)
