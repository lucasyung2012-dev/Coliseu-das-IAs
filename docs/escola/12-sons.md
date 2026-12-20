# Aula 12: Os sons e a música

## A ideia: o jogo tem um teclado de sintetizador escondido

Uma surpresa: o Coliseu **não tem nenhum arquivo de som**. Nenhum `.mp3`, nenhum `.wav`. Todos os sons (a
moeda, o clique, as espadas, a plateia) e até a **música** são **fabricados na hora** pelo código, como um
teclado de sintetizador. O comentário do começo do arquivo de som conta:

```ts
4  * Sons de fliperama gerados na hora com a Web Audio API: nenhum arquivo para
5  * baixar e nada a pagar. O navegador só libera o áudio depois do primeiro toque
6  * do usuário, então `desbloquear()` precisa ser chamado dentro de um clique.
7  * Sem suporte a áudio (como nos testes), tudo vira silêncio sem erro.
```

(arquivo `src/ui/som.ts`, linhas 4 a 7)

Vantagens: o jogo fica **leve** (nada para baixar), funciona **sem internet**, e cada som pode ser mudado
mexendo em números.

## O que é um som?

Som é o ar **tremendo**. Uma corda de violão vibra para lá e para cá, e empurra o ar. Duas coisas importam:

- **frequência** (quantas vezes treme por segundo, medida em **Hz**, "hertz"): rápido = **agudo**
  (um apito), devagar = **grave** (um tambor). A nota Lá do piano é 440 Hz;
- **volume** (o quanto treme): grande = alto, pequeno = baixinho.

O navegador tem a **Web Audio API**: um laboratório de som com peças que você liga umas nas outras, como os
pedais de uma guitarra:

```
oscilador (faz a vibração)  ->  ganho (controla o volume)  ->  saída (o alto-falante)
```

## A peça básica: o `tom`

```ts
192 function tom(c: AudioContext, { freq, ate, dur, tipo = 'square', vol = 0.3, atraso = 0 }: Tom) {
193   const t = c.currentTime + atraso;
194   const osc = c.createOscillator();
195   const g = c.createGain();
196   osc.type = tipo;
197   osc.frequency.setValueAtTime(freq, t);
198   if (ate) osc.frequency.exponentialRampToValueAtTime(ate, t + dur);
199   g.gain.setValueAtTime(vol, t);
200   g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
201   osc.connect(g).connect(saida!);
202   osc.start(t);
203   osc.stop(t + dur + 0.02);
204 }
```

(arquivo `src/ui/som.ts`, linhas 192 a 204)

- **Linha 192**: recebe a frequência (`freq`), para onde ela escorrega (`ate`), quanto dura (`dur`), o tipo
  de onda (`tipo`, que começa como `'square'`, quadrada), o volume e um atraso.
- **Linha 193**: `t` = a hora em que o som vai tocar (agora + o atraso).
- **Linha 194**: cria o **oscilador**: a peça que vibra.
- **Linha 195**: cria o **ganho**: o botão de volume.
- **Linha 196**: o **tipo de onda** muda o "jeito" do som:
  - `'square'` (quadrada): o som clássico de videogame antigo, tipo Mario de 8 bits;
  - `'triangle'` (triângulo): mais suave, como uma flauta;
  - `'sawtooth'` (dente de serra): áspero, como um zumbido de máquina;
  - `'sine'` (seno): puro e redondo, como um assobio.
- **Linha 197**: põe a frequência.
- **Linha 198**: se tiver `ate`, a frequência **escorrega** até lá (um "piuuu" que sobe ou desce).
- **Linhas 199 e 200**: o volume começa em `vol` e **some** até quase zero no fim. Sem isso, o som acabaria
  com um "clic" seco. Isso se chama **envelope**.
- **Linha 201**: liga as peças: oscilador -> volume -> saída.
- **Linhas 202 e 203**: toca e para na hora certa.

## A moeda de fliperama

Com o `tom`, um som vira uma receita curtinha:

```ts
256   moeda: (c) => {
257     tom(c, { freq: N.B5, dur: 0.08, vol: 0.22 });
258     tom(c, { freq: N.E6, dur: 0.45, vol: 0.22, atraso: 0.08 });
259     ruido(c, { dur: 0.12, vol: 0.12, filtro: 'highpass', freq: 3000, atraso: 0.35 });
260   },
```

(arquivo `src/ui/som.ts`, linhas 256 a 260)

- **Linha 257**: uma nota Si (B5) bem curtinha (0,08 segundo).
- **Linha 258**: logo depois (atraso 0,08), uma nota Mi (E6) mais aguda e mais longa. "Plim-pliiim!": o som
  clássico de moeda!
- **Linha 259**: um **ruído** (chiado) agudo no fim, como um brilho.

As notas vêm de uma tabela:

```ts
250 const N = { C4: 262, E4: 330, F4: 349, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319, G3: 196, Fs4: 370 };
```

(arquivo `src/ui/som.ts`, linha 250)

`C` é Dó, `D` Ré, `E` Mi, `F` Fá, `G` Sol, `A` Lá, `B` Si. O número é a oitava. Repare: `A4` é 440 e `A5` é
880, o **dobro**. Subir uma oitava = dobrar a frequência. A música é matemática!

## O ruído

Explosões, passos, vento e a plateia não são notas: são **chiados**. A função `ruido` (linha 217) faz um
monte de números sorteados (`Math.random() * 2 - 1`, linha 221), que soam como "shhhhh", e passa por um
**filtro**: `lowpass` deixa só o grave (um "fuuum" de vento), `highpass` deixa só o agudo (um "tsss").

## Por que o som só funciona depois de tocar na tela?

Os navegadores **não deixam** um site fazer barulho sozinho (imagina abrir um site e ele gritar!). O som só é
liberado depois que a pessoa **toca** em alguma coisa. Por isso:

```ts
138 export function desbloquear() {
139   const c = contexto();
140   if (!c) return;
141   if (!desbloqueado) tocarMesmoNoSilencioso();
142   desbloqueado = true;
143   if (c.state === 'suspended') void c.resume();
144 }
```

(arquivo `src/ui/som.ts`, linhas 138 a 144)

E logo abaixo (linhas 147 a 153), o jogo fica esperando o **primeiro toque** em qualquer lugar da tela para
chamar o `desbloquear`. A linha 141 tem um truque que você pediu: "o som funcionasse mesmo se tivesse no
silencioso" (comentário das linhas 94 a 102). No iPhone, o jogo finge ser um app de música, que toca mesmo
com a chave do silencioso.

## Tocar um som de qualquer lugar

```ts
396 export function tocar(nome: NomeSom) {
397   if (desligado) return;
398   const c = contexto();
399   // Antes do primeiro toque o navegador não deixa tocar: nada é agendado, para
400   // não sair tudo de uma vez quando o áudio for liberado.
401   if (!c || !saida || (!desbloqueado && c.state !== 'running')) return;
402   try {
403     SONS[nome](c);
404   } catch {
405     /* áudio é enfeite: nunca pode quebrar o jogo */
406   }
407 }
```

(arquivo `src/ui/som.ts`, linhas 396 a 407)

- **Linha 397**: o botão MUDO está ligado? Não toca (Aula 1, o `BotaoSom`).
- **Linha 401**: ainda não liberado? Não toca.
- **Linha 403**: procura a receita pelo nome na tabela `SONS` e toca.
- **Linhas 404 a 406**: e o comentário mais sábio do arquivo: "áudio é enfeite: nunca pode quebrar o jogo".
  Se o som der erro, o jogo segue em silêncio.

Em qualquer tela, basta escrever `tocar('moeda')`.

## A música: escalas romanas

A música de fundo do modo História (arquivo `src/ui/musica.ts`) também é sintetizada. Cada lugar tem um tema,
e os temas usam **escalas antigas** para soar romano:

```ts
45 // Escalas: dórico, frígio (mais sombrio) e mixolídio (alegre).
46 const DORICO = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15];
47 const FRIGIO = [0, 1, 3, 5, 7, 8, 10, 12, 13, 15];
48 const MIXO = [0, 2, 4, 5, 7, 9, 10, 12, 14, 16];
```

(arquivo `src/ui/musica.ts`, linhas 45 a 48)

Cada número é quantos **semitons** (as teclas do piano, brancas e pretas) a nota fica acima da nota base.
A escala frígia começa com `0, 1`: duas notas bem juntinhas, que soam misteriosas (por isso o tema das
chamas usa ela). E a melodia da Biblioteca:

```ts
57     melodia: [4, _, 2, _, 4, 5, 4, _, 2, _, 1, _, 0, _, _, _, 2, _, 4, _, 5, _, 7, _, 5, 4, 2, _, 4, _, _, _],
```

(arquivo `src/ui/musica.ts`, linha 57)

É como uma partitura em números! Cada número é uma nota da escala, e o `_` é uma **pausa** (silêncio). São 16
passos por compasso. E como um número vira frequência? Na linha 282:
`tm.raiz * 2 ** (semitons / 12)`. Cada semitom multiplica a frequência por um número mágico (a raiz 12 de 2).
12 semitons = vezes 2 = uma oitava, igual à tabela `N`.

---

## Experimente você mesmo

Invente o som da moeda do jeito que você quiser.

1. Abra `src/ui/som.ts`, linhas 257 e 258.
2. Troque as notas: `N.B5` por `N.C5` e `N.E6` por `N.G5`. Fica uma moeda mais grave.
3. Ou troque o tipo de onda: acrescente `tipo: 'triangle'` dentro das chaves do `tom`:
   `tom(c, { freq: N.B5, dur: 0.08, vol: 0.22, tipo: 'triangle' });`
4. Rode o jogo e entre no Arcade: o som `moeda` toca quando a máquina liga (arquivo
   `src/features/arcade/BootArcade.tsx`, linha 39). Também toca no controle de volume das Configurações.
5. Volte com `git checkout -- src/ui/som.ts`.

Desafio de música: na linha 57 do `musica.ts`, troque alguns números da melodia da Biblioteca e entre na
Biblioteca no modo História para ouvir a sua versão.

---

## Perguntas de revisão

1. Por que o jogo não precisa de arquivos de som?
2. O que acontece com a frequência quando a nota sobe uma oitava?
3. Por que o som só funciona depois do primeiro toque na tela?

<details>
<summary>Respostas</summary>

1. Porque os sons são fabricados na hora pela Web Audio API: osciladores (notas) e ruídos, com volume e
   filtros, como um sintetizador.
2. Ela **dobra**. O Lá 4 é 440 Hz e o Lá 5 é 880 Hz.
3. Porque os navegadores não deixam um site fazer barulho sozinho. O som só é liberado depois que a pessoa
   toca em alguma coisa (aí o jogo chama `desbloquear`).

</details>

---

[Aula anterior](11-nuvem-dropbox.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 13](13-testes.md)
