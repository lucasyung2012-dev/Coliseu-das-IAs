# Aula 1: Como a tela aparece (React e componentes)

## A ideia: a tela é feita de LEGO

Olhe a tela da luta. Tem a barra de vida, a barra de fôlego, a barra do especial, os botões, o gladiador,
os inimigos, o placar... Se alguém tivesse que escrever tudo isso num arquivo só, seria uma bagunça.

O **React** resolve assim: cada pedaço da tela é uma **peça de LEGO** chamada **componente**. Você monta a
peça uma vez (por exemplo, a barra) e usa quantas vezes quiser (a barra de vida, a de fôlego e a do especial
são **a mesma peça** com cores diferentes).

Um componente é uma **função** que devolve um desenho da tela. No projeto, os arquivos de componente
terminam em `.tsx` (o "x" quer dizer que dentro tem pedaços parecidos com HTML).

## O componente mais simples do jogo: o botão do som

Abra `src/ui/BotaoSom.tsx`. É o botão "SOM / MUDO" no canto da tela:

```tsx
1  import { useEffect } from 'react';
2  import { useLocation } from 'react-router-dom';
3  import { alternarSom, tocar, useSomLigado, type NomeSom } from './som';
4  import Icone from './pixel/Icones';
5
6  /** Botão fixo no canto para ligar e desligar todos os sons. */
7  export default function BotaoSom() {
8    const ligado = useSomLigado();
9    // na tela inicial o som fica no alto, junto da engrenagem
10   if (useLocation().pathname === '/') return null;
11   return (
12     <button
13       type="button"
14       onClick={() => {
15         alternarSom();
16         tocar('clique');
17       }}
18       aria-label={ligado ? 'Desligar sons' : 'Ligar sons'}
19       aria-pressed={ligado}
20       className="botao-som fixed z-40 inline-flex items-center gap-1.5 bg-black/70 ..."
21       style={{ right: 'max(12px, env(safe-area-inset-right, 0px))', bottom: '...' }}
22     >
23       <Icone nome="som" className={`inline-block w-[1.2em] ${ligado ? '' : 'opacity-35'}`} />
24       {ligado ? 'SOM' : 'MUDO'}
25     </button>
26   );
27 }
```

(arquivo `src/ui/BotaoSom.tsx`, linhas 1 a 27; encurtei as linhas 20 e 21 com `...`)

Linha por linha:

- **Linhas 1 a 4 (`import`)**: "pegue emprestado" coisas de outros arquivos. Da linha 3 vêm as funções do
  som (`alternarSom`, `tocar`, `useSomLigado`). Da linha 4 vem o `Icone`, outro componente (o desenho de
  pixel do alto-falante). Componente usando componente: LEGO em cima de LEGO.
- **Linha 6**: um **comentário**. Tudo entre `/**` e `*/` (ou depois de `//`) o computador ignora. É um
  bilhete para os humanos. O seu projeto tem MUITOS comentários, e muitos citam você ("o Lucas: ...").
- **Linha 7**: `export default function BotaoSom()` cria o componente. `function` = "isto é uma função".
  `export default` = "outros arquivos podem usar isto". O nome começa com letra **maiúscula** (`BotaoSom`):
  no React, todo componente começa com maiúscula.
- **Linha 8**: `const ligado = useSomLigado();` pergunta "o som está ligado?" e guarda a resposta
  (`true` = sim, `false` = não) numa **variável** chamada `ligado`. `const` quer dizer "uma caixinha com
  nome". Funções que começam com `use` são **hooks** (ganchos): elas "prendem" o componente numa
  informação. Quando o som muda, o React **redesenha** o botão sozinho.
- **Linha 10**: `if (...) return null;` = "se estivermos na tela inicial (`/`), não desenhe nada".
  `null` quer dizer "nada". Na tela inicial o som fica em outro lugar.
- **Linhas 11 a 26**: o desenho em si. Parece HTML, mas é **JSX** (HTML dentro do JavaScript).
- **Linha 12**: `<button>` é um botão de verdade do navegador.
- **Linhas 14 a 17**: `onClick` = "quando clicar, faça isto": troca o som (liga/desliga) e toca o clique.
  O `() => { ... }` é uma **função sem nome** (chamada de "arrow function", função flecha, por causa do `=>`).
- **Linha 18**: `ligado ? 'Desligar sons' : 'Ligar sons'` é uma **pergunta curta**: "está ligado? Então
  'Desligar sons'; senão, 'Ligar sons'". O `?` pergunta e o `:` é o "senão". Esse texto é lido em voz alta
  para quem usa leitor de tela (acessibilidade).
- **Linha 20**: `className` são as classes do **Tailwind** (a roupa): `fixed` (preso na tela),
  `bg-black/70` (fundo preto 70%), `z-40` (fica por cima das outras coisas).
- **Linha 21**: `style` é CSS direto. `env(safe-area-inset-right)` desvia do "entalhe" do iPhone.
- **Linha 23**: o `<Icone>` desenha o alto-falante de pixel; se estiver mudo, fica meio apagado (`opacity-35`).
- **Linha 24**: entre chaves `{ }` vai JavaScript no meio do desenho: mostra "SOM" ou "MUDO".

## Componentes recebem "props" (as configurações da peça)

A barra de vida, de fôlego e do especial é um componente só: `BarraPixel`. Quem usa diz qual barra quer:

```tsx
<BarraPixel tipo="vida" valor={80} max={100} />
```

Essas configurações (`tipo`, `valor`, `max`) se chamam **props** (de "propriedades"). Veja como a barra
escolhe a cor:

```ts
16 export function corDaBarra(tipo: TipoBarra, frac: number, cansado = false): string {
17   if (tipo === 'vida') return frac < 0.25 ? '#e0402c' : frac < 0.5 ? '#e8c040' : '#4ad46a';
18   if (tipo === 'folego') return cansado ? '#e0402c' : frac < 0.25 ? '#ff9a3a' : '#5ab0ff';
19   return frac >= 1 ? '#f2c14e' : '#b8902a';
20 }
```

(arquivo `src/ui/pixel/BarraPixel.tsx`, linhas 16 a 20)

- **Linha 16**: a função recebe o `tipo` da barra, a `frac` (fração: quanto está cheia, de 0 a 1) e se o
  gladiador está `cansado`. O `: string` no fim é o TypeScript dizendo "esta função devolve um texto".
- **Linha 17**: se for a vida: menos de 25% (`0.25`) fica **vermelha** (`#e0402c`), menos de 50% fica
  **amarela**, senão **verde**. Essas coisas com `#` são **cores** escritas em código: `#ff0000` é vermelho
  puro, `#00ff00` verde puro, `#0000ff` azul puro. São 3 pares: quanto de vermelho, verde e azul.
- **Linha 18**: o fôlego fica vermelho cansado, laranja no fim, e azul normal.
- **Linha 19**: o especial cheio (`>= 1`, maior ou igual a 1) fica dourado brilhante.

E a fração é calculada lá embaixo, na linha 69:

```ts
69   const frac = Math.max(0, Math.min(1, max > 0 ? valor / max : 0));
```

`valor / max` = 80 / 100 = 0,8. O `Math.min(1, ...)` não deixa passar de 1, e o `Math.max(0, ...)` não deixa
ficar abaixo de 0. Isso é uma "trava" que aparece no jogo inteiro: assim a barra nunca sai para fora.

## Quando o desenho muda? O "estado"

O React redesenha um componente quando o **estado** dele muda. Estado é a "memória" do componente. Na tela
da luta, o estado é a luta inteira: a vida de todo mundo, onde cada um está... A cada quadro (60 vezes por
segundo!) o estado muda e o React redesenha (Aula 3).

O hook mais famoso é o `useState`:

```tsx
const [abertura, setAbertura] = useState(precisaAbertura);
```

(arquivo `src/App.tsx`, linha 26)

- `abertura` é o valor agora (mostrar a abertura do jogo? sim ou não).
- `setAbertura` é o botão para mudar. Quando alguém chama `setAbertura(false)`, o React redesenha o `App`
  sem a abertura.

## O truque do "nunca emoji"

Sua regra é: nunca emoji no jogo, tudo em pixel. O projeto tem um truque esperto para isso. Todo o JSX do
projeto passa por um "porteiro" antes de virar tela:

```ts
10 export function jsx(tipo: Parameters<typeof jsxReact>[0], props: Parameters<typeof jsxReact>[1], chave?: Parameters<typeof jsxReact>[2]) {
11   return jsxReact(tipo, trocarEmoji(tipo, props), chave);
12 }
```

(arquivo `src/pixeljsx/jsx-runtime.ts`, linhas 10 a 12)

O porteiro chama `trocarEmoji`, que procura emojis nos textos e troca pelo ícone de pixel do mesmo
assunto (a lista fica em `src/pixeljsx/emoji.ts`, a partir da linha 9: o emoji de escudo vira o ícone `'escudo'`, o
de espadas vira `'gladio'`...). Mesmo que alguém
esqueça e escreva um emoji, ele vira pixel. O `vite.config.ts` liga esse porteiro na linha 38
(`jsxImportSource: '@/pixeljsx'`).

---

## Experimente você mesmo

Troque as cores da barra de vida.

1. Abra `src/ui/pixel/BarraPixel.tsx` e vá para a linha 17.
2. Troque o verde `'#4ad46a'` por roxo: `'#a04ad4'`.
3. Rode `npm run dev`, entre numa luta e veja a barra de vida cheia roxa.
4. Para voltar ao normal: `git checkout -- src/ui/pixel/BarraPixel.tsx` (Aula 14).

Desafio extra: na linha 24 do `BotaoSom.tsx`, troque `'MUDO'` por `'QUIETO'` e veja o botão mudar.

---

## Perguntas de revisão

1. Por que a barra de vida, a de fôlego e a do especial podem ser o mesmo componente?
2. O que quer dizer `ligado ? 'SOM' : 'MUDO'`?
3. O que faz o React desenhar de novo um componente?

<details>
<summary>Respostas</summary>

1. Porque o componente recebe **props** (`tipo`, `valor`, `max`) e muda a cor e o ícone conforme o `tipo`.
   Uma peça, três usos.
2. "Se `ligado` for verdadeiro, mostre 'SOM'; senão, mostre 'MUDO'." O `?` pergunta e o `:` é o senão.
3. Uma mudança no **estado** (por exemplo, `setAbertura(...)`) ou numa informação que um hook (`use...`) vigia.

</details>

---

[Aula anterior](00-COMECE-AQUI.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 2](02-desenho-em-pixel.md)
