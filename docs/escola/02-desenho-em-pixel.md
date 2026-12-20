# Aula 2: O desenho em pixel (letras que viram sprites)

## A ideia: um desenho é uma planilha de cores

Já reparou que no jogo quase não tem imagem (arquivo `.png`)? Os gladiadores, os ícones, os bichos, as
casas... quase tudo é desenhado **pelo código**. Como?

Pegue uma folha quadriculada. Pinte alguns quadradinhos de vermelho, outros de amarelo. Pronto: isso é
pixel art. Cada quadradinho é um **pixel**. Agora imagine que, em vez de pintar, você escreve uma **letra**
em cada quadradinho: `R` para vermelho, `Y` para amarelo, `.` para vazio. A folha vira **texto**! E texto o
computador entende muito bem.

Esse desenho feito de letras, no jogo, chama **grade**. E o desenho pronto que aparece na tela chama
**sprite** (palavra dos videogames antigos para "figurinha que se mexe").

## Jeito 1: a grade escrita à mão

O jeito mais direto: escrever cada linha. Olhe o ramo de louros (aquela folhinha de vencedor):

```ts
346 export const LOUROS = [
347   '....G.....',
348   '...GG.....',
349   '..GG.G....',
350   '.GG..GG...',
351   '.G..GG....',
352   'GG.GG.....',
353   'G..G......',
354   'GGG.......',
355   '.GG.......',
356   '..G.......',
357 ];
```

(arquivo `src/ui/pixel/sprites.ts`, linhas 346 a 357)

- Cada texto entre aspas `'...'` é **uma linha** do desenho, de cima para baixo.
- Cada letra é **um pixel**. `G` = ouro (gold), `.` = vazio.
- Os colchetes `[ ]` fazem uma **lista** (em programação, "array"). Uma lista de 10 linhas = desenho de 10 de altura.
- Afaste o rosto da tela e aperte os olhos: dá para ver o raminho curvado!

Mas como o `G` vira dourado? Com uma **paleta**: uma tabela que diz qual cor cada letra é. A do arquivo
`sprites.ts` tem `G: '#f2c14e'` (linha 365): G é o amarelo-ouro.

## Jeito 2: o "pincel" (desenhar com retângulos)

Escrever 44 x 50 letras à mão para cada gladiador seria cansativo. Então o projeto tem um **pincel**: em vez
de cada pixel, você diz "pinte um retângulo desta cor, aqui, deste tamanho". Veja o ícone do escudo:

```ts
44   escudo: [['R', 2, 1, 10, 12], ['r', 2, 1, 1, 12], ['Y', 2, 1, 10, 1], ['Y', 2, 12, 10, 1], ['Y', 6, 4, 2, 6], ['Y', 4, 6, 6, 2], ['W', 6, 6, 2, 2]],
```

(arquivo `src/ui/pixel/Icones.tsx`, linha 44)

Cada pedaço `['R', 2, 1, 10, 12]` é um **passo** do pincel: `[cor, x, y, largura, altura]`.

1. `['R', 2, 1, 10, 12]`: um retângulo **vermelho** (R), começando na coluna 2, linha 1, com 10 de largura e
   12 de altura. É o corpo do escudo.
2. `['r', 2, 1, 1, 12]`: uma faixa de **vermelho escuro** (r minúsculo), 1 de largura: a sombra da esquerda.
3. `['Y', 2, 1, 10, 1]` e `['Y', 2, 12, 10, 1]`: as bordas **douradas** de cima e de baixo.
4. `['Y', 6, 4, 2, 6]` e `['Y', 4, 6, 6, 2]`: uma cruz dourada no meio (uma faixa em pé e uma deitada).
5. `['W', 6, 6, 2, 2]`: um quadradinho **branco** no centro: o brilho do "umbo" (a bola de metal do escudo).

As cores vêm da paleta do mesmo arquivo (linhas 10 a 29): `R: '#d0383c'` (vermelho), `r: '#8a1c24'`
(vermelho escuro), `Y: '#f2c14e'` (dourado), `W: '#f4f0e8'` (branco) e `K: '#140c08'` (quase preto).

## O pincel por dentro: a função `desenhar`

Quem transforma os passos em grade é a função `desenhar`:

```ts
 8 export function desenhar(largura: number, altura: number, passos: Passo[], margem = 1): string[] {
 9   const tela = Array.from({ length: altura }, () => Array<string>(largura).fill('.'));
10   for (const [cor, x, y, w = 1, h = 1] of passos) {
11     for (let j = 0; j < h; j++) {
12       for (let i = 0; i < w; i++) {
13         const px = x + i + margem;
14         const py = y + j + margem;
15         if (py >= 0 && py < altura && px >= 0 && px < largura) tela[py]![px] = cor;
16       }
17     }
18   }
19   // Contorno: todo pixel vazio encostado (em cruz) num pixel pintado vira K.
20   const cheio = (x: number, y: number) => tela[y]?.[x] !== undefined && tela[y]![x] !== '.';
21   const contorno: [number, number][] = [];
22   tela.forEach((linha, y) =>
23     linha.forEach((c, x) => {
24       if (c === '.' && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) contorno.push([x, y]);
25     }),
26   );
27   for (const [x, y] of contorno) tela[y]![x] = 'K';
28   return tela.map((l) => l.join(''));
29 }
```

(arquivo `src/ui/pixel/desenho.ts`, linhas 8 a 29)

- **Linha 8**: recebe o tamanho da folha (`largura`, `altura`), a lista de `passos` e uma `margem` (1 pixel
  de folga em volta, para caber o contorno). Devolve `string[]`: uma lista de textos, ou seja, uma grade!
- **Linha 9**: cria a folha em branco: `altura` linhas, cada uma com `largura` pontinhos `'.'`.
- **Linha 10**: `for (... of passos)` = "para cada passo da lista, faça...". Isso é um **laço** (loop):
  repete o mesmo trabalho para cada item. Já separa o passo em `cor, x, y, w, h`. O `w = 1` quer dizer: se
  não disser a largura, é 1.
- **Linhas 11 e 12**: dois laços, um dentro do outro. `j` anda pelas linhas do retângulo, `i` pelas
  colunas. `j++` quer dizer "some 1 no j". É como pintar o retângulo quadradinho por quadradinho.
- **Linhas 13 e 14**: a posição de verdade na folha (somando a margem).
- **Linha 15**: só pinta se estiver **dentro** da folha (senão daria erro). Os `&&` querem dizer "E": tem
  que ser verdade tudo junto.
- **Linhas 19 a 27**: o **contorno automático**! Todo pixel vazio que encosta (em cima, embaixo, esquerda
  ou direita) num pixel pintado vira `K` (preto). Por isso todos os personagens do jogo têm aquela borda
  escura de pixel art, sem ninguém desenhar a borda. Os `||` querem dizer "OU".
- **Linha 28**: junta cada linha num texto só (`join('')`) e devolve a grade pronta.

O resultado do escudo, depois do pincel, fica assim (16 x 16):

```
................
...KKKKKKKKKK...
..KYYYYYYYYYYK..
..KrRRRRRRRRRK..
..KrRRRRRRRRRK..
..KrRRRYYRRRRK..
..KrRRRYYRRRRK..
..KrRYYWWYYRRK..
..KrRYYWWYYRRK..
..KrRRRYYRRRRK..
..KrRRRYYRRRRK..
..KrRRRRRRRRRK..
..KrRRRRRRRRRK..
..KYYYYYYYYYYK..
...KKKKKKKKKK...
................
```

Viu a borda de `K` em volta? Ninguém escreveu, o pincel fez sozinho. E repare: o `Y` de cima foi pintado
**depois** do `r`, então ele ficou por cima. **A ordem dos passos importa**, igual a pintar de verdade.

## Da grade para a tela: o componente `Sprite`

A grade é só texto. Quem desenha de verdade é o componente `Sprite`. Ele usa **SVG**, um tipo de imagem
feita de formas (retângulos, círculos) que o navegador desenha. Primeiro ele faz uma esperteza:

```ts
20 // Junta pixels vizinhos da mesma cor numa faixa só: bem menos retângulos no SVG.
21 function faixas(grade: string[], paleta: Paleta) {
```

(arquivo `src/ui/pixel/Sprite.tsx`, linhas 20 e 21)

Em vez de desenhar 10 retângulos vermelhos lado a lado, ele desenha **1 retângulo comprido**. Menos
retângulos = o iPad trabalha menos = o jogo fica mais leve. Depois:

```tsx
52       {faixas(grade, paleta).map((f) => (
53         <rect key={`${f.x}-${f.y}`} x={f.x} y={f.y} width={f.w + 0.02} height={1.02} fill={f.cor} />
54       ))}
```

(arquivo `src/ui/pixel/Sprite.tsx`, linhas 52 a 54)

- `.map(...)` = "para cada faixa, crie um `<rect>`" (um retângulo).
- `x` e `y` = onde fica. `width` = largura. `fill` = a cor.
- O `+ 0.02` e o `1.02` deixam cada retângulo um tiquinho maior, para não aparecer uma linha fininha
  entre eles (um truque contra "frestas").
- E na linha 45 tem `shapeRendering="crispEdges"`: "bordas nítidas", sem borrar. Pixel art tem que ser
  quadradinho!

## E os gladiadores grandes?

Os três (Cassius, Octavius e Helios) são desenhados numa grade de **44 x 50** (o arquivo
`src/ui/pixel/gladiadoresHD.ts`), com o mesmo pincel. E na luta o braço da arma **gira**: a função
`girarBraco` (arquivo `src/ui/pixel/sprites.ts`, linha 43) pega os pixels da arma, gira em volta do ombro
e coloca de volta na grade, quadro a quadro. É matemática de girar pontos (seno e cosseno), feita em letras!

---

## Experimente você mesmo

Mude a cor do escudo.

1. Abra `src/ui/pixel/Icones.tsx`, linha 44.
2. Troque os dois primeiros passos de `'R'`/`'r'` (vermelho e vermelho escuro) por `'C'`/`'c'` (azul claro
   e azul escuro da paleta: veja as linhas 22 e 23). Fica: `escudo: [['C', 2, 1, 10, 12], ['c', 2, 1, 1, 12], ...`.
3. Rode o jogo e procure o ícone do escudo (no botão de defesa da luta ou na aba EQUIPAMENTO da mochila).
4. Desfaça com `git checkout -- src/ui/pixel/Icones.tsx`.

Desafio extra: no papel quadriculado, desenhe um ícone seu de 16 x 16 e escreva os passos dele.

---

## Perguntas de revisão

1. No passo `['Y', 4, 6, 6, 2]`, o que é cada número?
2. Por que nenhum personagem precisa ter a borda preta desenhada à mão?
3. Por que o `Sprite` junta pixels vizinhos da mesma cor numa faixa?

<details>
<summary>Respostas</summary>

1. Cor `Y` (dourado), começa na coluna `4`, linha `6`, com `6` de largura e `2` de altura.
2. Porque a função `desenhar` faz o **contorno automático**: todo pixel vazio encostado num pintado vira `K`.
3. Para desenhar **menos retângulos**: o iPad trabalha menos e o jogo fica mais leve.

</details>

---

[Aula anterior](01-react-e-componentes.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 3](03-animacao.md)
