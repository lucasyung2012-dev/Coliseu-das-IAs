# Aula 6: As Ondas do Coliseu

## A ideia: uma fila infinita feita com matemática

As Ondas são a luta sem fim: vence uma onda, vem outra maior. Você pediu assim (o comentário das linhas 61
a 67 de `src/game/historia/ondasColiseu.ts` guarda suas palavras): "vem os 4 primeiros. Aí depois vem os
próximos 4 até chegar no último. Aí depois vem os 4 com o chefão [...] quando acabar, vai aumentando o número".

Como fazer uma fila **infinita** se o computador tem memória limitada? O truque: **não guardar** as ondas.
O jogo tem uma **fórmula** que, dado o número da onda, calcula quem vem. Onda 7? Faz a conta. Onda 5000? Faz
a conta também. É como a tabuada: ninguém escreveu `7 x 1234` num livro, mas você sabe calcular.

## A lista do mais fraco ao mais forte

Primeiro, a lista de todos os inimigos, em ordem de força (linhas 26 a 47): 80 comuns e 16 chefões, do
Incinerador até o Núcleo. Logo depois, o código separa em dois grupos:

```ts
50 export const COMUNS = LISTA_DAS_ONDAS.filter((id) => !INIMIGOS[id]?.chefao);
51 export const CHEFOES = LISTA_DAS_ONDAS.filter((id) => INIMIGOS[id]?.chefao);
```

(arquivo `src/game/historia/ondasColiseu.ts`, linhas 50 e 51)

`.filter(...)` é um **filtro**: passa pela lista e fica só com quem responde "sim" à pergunta. Na linha 50 a
pergunta é "não é chefão?" (o `!` quer dizer "NÃO"). Na linha 51, "é chefão?".

## A fórmula da onda

```ts
68 export function ondaDaLista(n: number): OndaDaLista {
69   const C = COMUNS.length;
70   const pega = (de: number, quantos: number) => Array.from({ length: quantos }, (_, k) => COMUNS[(de + k) % C]!);
71   if (n === 0) return { ids: pega(0, 4), treino: true };
72   const comuns = Math.ceil(C / 4);
73   if (n <= comuns) return { ids: pega((n - 1) * 4, 4) };
74   const resto = n - comuns - 1;
75   const volta = Math.floor(resto / CHEFOES.length);
76   const b = resto % CHEFOES.length;
77   const quantos = 4 + volta;
78   return { ids: [...pega(b * quantos, quantos), CHEFOES[b]!], chefao: CHEFOES[b] };
79 }
```

(arquivo `src/game/historia/ondasColiseu.ts`, linhas 68 a 79)

Vamos devagar, que essa é bonita:

- **Linha 68**: recebe `n`, o número da onda (a primeira é 0).
- **Linha 69**: `C` = quantos comuns existem (80). `.length` é "o tamanho da lista".
- **Linha 70**: a função `pega(de, quantos)` pega `quantos` inimigos seguidos da lista, começando em `de`.
  O segredo é o **`%`** (lê-se "resto da divisão"). `85 % 80 = 5`. Se a conta passar do fim da lista, o `%`
  faz ela **voltar para o começo**, como um relógio: depois do 12 vem o 1. Assim a lista nunca "acaba".
- **Linha 71**: onda 0 é o **treino**: os 4 primeiros (os mais fracos).
- **Linha 72**: quantas ondas de comuns existem: 80 / 4 = **20**. `Math.ceil` arredonda para cima (se fossem
  81 comuns, daria 21 ondas, para o último não ficar de fora).
- **Linha 73**: da onda 1 até a 20: os comuns de 4 em 4. Onda 1 pega do 0 ao 3, onda 2 do 4 ao 7...
- **Linha 74**: passou da 20? `resto` conta quantas ondas de chefão já passaram (a 21 é a de resto 0).
- **Linha 75**: `volta` = quantas vezes já passou por **todos** os 16 chefões. `Math.floor` arredonda para baixo.
- **Linha 76**: `b` = qual chefão é agora (de novo o `%`: depois do 16º, volta para o 1º).
- **Linha 77**: quantos comuns vêm junto: 4 na primeira volta, 5 na segunda, 6 na terceira... **para sempre**.
- **Linha 78**: devolve a turma: os comuns (`...pega(...)`, os três pontinhos "espalham" a lista dentro da
  outra) mais o chefão.

Faça a conta da **onda 21**: `resto = 21 - 20 - 1 = 0`, `volta = 0`, `b = 0`, `quantos = 4`. Vem os 4
primeiros comuns + o 1º chefão (o Eclipse). Confira na lista da linha 44!

## Cada onda mais forte

```ts
86 export const forcaDaOnda = (n: number) => (n === 0 ? 0.3 : 0.55 + 0.015 * n);
87 export const danoDaOnda = (n: number) => (n === 0 ? 0.5 : 0.85 + 0.012 * n);
```

(arquivo `src/game/historia/ondasColiseu.ts`, linhas 86 e 87)

- **Linha 86**: a vida dos inimigos. No treino, 30% (bem fracos). Depois começa em 55% e sobe **1,5% por
  onda**. Na onda 30: `0.55 + 0.015 x 30 = 1.0` (100%, a vida inteira da História). Na onda 100: 205%!
- **Linha 87**: o dano deles, que sobe 1,2% por onda.

O comentário da linha 85 conta a história: "11/12/2026 (o Lucas: 'fácil demais'): um pouco mais de vida e
de dano". Você reclamou e alguém mudou dois números. Isso é **balanceamento** de jogo.

E esses números são usados aqui:

```ts
98     const vida = Math.max(1, Math.round(i.vidaMax * (def.chefao ? Math.min(1, f + 0.2) : f)));
```

(arquivo `src/game/historia/ondasColiseu.ts`, linha 98)

A vida de cada inimigo vezes a força da onda (`f`). O chefão ganha +20% (`f + 0.2`), porque ele tem que
aguentar a turma toda junto.

## O prêmio sem "farm"

"Farm" é quando o jogador repete uma coisa fácil mil vezes só para ganhar prêmio. Para não ter farm:

```ts
194 export const ENGRENAGENS_ONDAS = { porOnda: 1, porChefao: 2, maxDoDia: 30, porRecorde: 1, maxRecorde: 15 };
```

```ts
216 export function premioDasOndas(save: SaveHistoria, ondas: number, hoje = diaDeVerdade()): PremioOndas {
217   const E = ENGRENAGENS_ONDAS;
218   const recordeAntes = save.ondas?.recorde ?? 0;
219   const pegasValeram = save.ondas?.dia !== hoje && ondas > 0;
220   const doDia = pegasValeram ? Math.min(E.maxDoDia, ondas * E.porOnda + chefoesVencidos(ondas) * E.porChefao) : 0;
221   const doRecorde = Math.min(E.maxRecorde, E.porRecorde * Math.max(0, ondas - recordeAntes));
222   return { pecas: doDia + doRecorde, pegasValeram, doDia, doRecorde, recordeAntes, recordeNovo: ondas > recordeAntes };
223 }
```

(arquivo `src/game/historia/ondasColiseu.ts`, linhas 194 e 216 a 223)

- **Linha 194**: as regras em números: 1 engrenagem por onda, +2 por chefão, no máximo 30 por dia; 1 por
  onda acima do recorde, no máximo 15.
- **Linha 219**: as engrenagens das ondas só valem se **hoje** ainda não valeu (`save.ondas?.dia !== hoje`).
  O `?.` quer dizer "se existir": save novo não tem `ondas`, e sem o `?.` o jogo daria erro.
- **Linha 220**: as do dia (com o limite de 30: `Math.min`).
- **Linha 221**: as do recorde: só as ondas **acima** do recorde antigo. Isso paga sempre, até no mesmo dia.
- **Linha 222**: devolve tudo junto. A tela usa isso para mostrar "RECORDE NOVO!".

E o "dia" é o **dia de verdade** do aparelho (a função `diaDeVerdade` em `saves.ts`, linha 214), não o dia
de dentro do jogo. Senão era só dormir na cama do jogo para virar o dia em segundos!

## O intervalo e as vantagens

De 5 em 5 ondas a arena para e você escolhe uma vantagem:

```ts
248   { id: 'forca', nome: 'BRAÇO FORTE', texto: 'Seus golpes tiram +25%.', icone: 'gladio', cor: '#d0383c' },
249   { id: 'defesa', nome: 'PELE DE BRONZE', texto: 'Os golpes deles tiram 20% menos.', icone: 'escudo', cor: '#e0782c' },
250   { id: 'vida', nome: 'CORAÇÃO GRANDE', texto: '+25% de vida máxima, e já cura.', icone: 'coracao', cor: '#4ad46a' },
```

(arquivo `src/game/historia/ondasColiseu.ts`, linhas 248 a 250)

Cada vantagem é um **objeto** (as chaves `{ }`) com um `id`, um `nome`, um `texto`, um `icone` (de pixel,
nunca emoji!) e uma `cor`. A tela do intervalo só lê essa lista e desenha um cartão para cada uma. Quer uma
vantagem nova? Escreve uma linha aqui (e ensina o motor o que ela faz).

---

## Experimente você mesmo

Faça a conta no papel e depois confira no jogo.

1. Calcule com a fórmula da `ondaDaLista`: quem vem na **onda 22**? (Dica: `resto = 1`, `b = 1`, `quantos = 4`,
   e `pega(b * quantos, quantos)` pega do comum 4 ao 7.)
2. Agora mude o jogo: em `ondasColiseu.ts`, linha 86, troque `0.55` por `0.2`. Os inimigos das Ondas vão ter
   bem menos vida. Entre nas Ondas (no Coliseu, pelo gongo, ou direto no endereço `#/ondas`, que é a rota da linha 61
   do `App.tsx`) e veja quantas ondas você consegue agora.
3. Volte com `git checkout -- src/game/historia/ondasColiseu.ts`.

---

## Perguntas de revisão

1. Por que o `%` (resto da divisão) deixa a fila de ondas infinita?
2. Por que as engrenagens das ondas usam o dia de verdade, e não o dia do jogo?
3. Se a força da onda é `0.55 + 0.015 * n`, qual é a força na onda 10?

<details>
<summary>Respostas</summary>

1. Porque quando a conta passa do fim da lista, o resto "dá a volta" e começa do início de novo, igual a um
   relógio. Assim sempre existe um próximo inimigo.
2. Porque o dia do jogo passa rápido (dá para dormir e pular), e aí daria para ganhar o prêmio do dia várias
   vezes. O dia de verdade só passa uma vez por dia de verdade.
3. `0.55 + 0.015 x 10 = 0.55 + 0.15 = 0.70`, ou seja, 70% da vida da História.

</details>

---

[Aula anterior](05-luta-defesa-folego-animo.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 7](07-o-3d-da-cidade.md)
