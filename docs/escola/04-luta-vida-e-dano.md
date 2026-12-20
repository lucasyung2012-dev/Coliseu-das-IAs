# Aula 4: A luta, parte 1 (vida, dano e golpes)

## A ideia: a luta é uma planilha que muda 60 vezes por segundo

Quando você vê o Cassius batendo num Incinerador, parece um desenho animado. Mas por dentro, a luta é só
**números** numa grande ficha:

- o Cassius está em `x = 6,3`, com `vida = 120`, `folego = 80`, `animo = 45`;
- o Incinerador está em `x = 7,5`, com `vida = 140`;
- o Cassius está no meio de um golpe `seq1`, há 0,08 segundo...

Essa ficha inteira se chama **estado da luta** (no código: `EstadoAcao`). E toda a luta é uma função só,
`passoAcao`, que pega a ficha de agora e devolve a ficha um tiquinho no futuro (você viu isso na Aula 3).

O arquivo que tem todas as regras é o **cérebro da luta**: `src/game/acao/motor.ts`. Ele é enorme (mais de
3000 linhas!), mas não desenha nada. Só faz contas.

## A ficha de cada golpe

Primeiro, o que é um golpe? Cada golpe tem uma "carteirinha" com os números dele:

```ts
10 export interface DefGolpe {
11   nome: string;
12   dano: number;
13   alcance: number;
14   antes: number;
15   ativo: number;
16   depois: number;
17   empurra: number;
18   atordoa: number;
19   folego: number;
```

(arquivo `src/game/acao/golpes.ts`, linhas 10 a 19)

- **Linha 10**: `interface` é um **molde**. Ela não é um golpe; ela diz "todo golpe tem que ter estas
  coisas". O TypeScript reclama se alguém criar um golpe sem `dano`, por exemplo.
- **`nome`**: o que aparece na tela (`string` = texto).
- **`dano`**: quanto de vida ele tira (`number` = número).
- **`alcance`**: até que distância pega.
- **`antes`, `ativo`, `depois`**: os **três tempos** do golpe, em segundos. Isso é segredo de jogo de luta:
  - `antes`: o gladiador prepara (levanta a espada). Ainda não machuca;
  - `ativo`: a espada está passando. **Só aqui** o golpe acerta;
  - `depois`: ele se recupera. Não machuca, e ele está "aberto" (é a hora que o inimigo pode te pegar!).
- **`empurra`**: quanto joga o inimigo para trás.
- **`atordoa`**: quanto tempo o inimigo fica tonto.
- **`folego`**: quanto fôlego o golpe gasta (Aula 5).

Agora os golpes de verdade do Cassius:

```ts
56       seq1: { nome: 'CORTE', dano: 7, alcance: 1.4, antes: 0.07, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 8 },
57       seq2: { nome: 'CORTE', dano: 7, alcance: 1.4, antes: 0.07, ativo: 0.1, depois: 0.15, empurra: 1.5, atordoa: 0.25, folego: 8 },
58       seq3: { nome: 'ESTOCADA', dano: 12, alcance: 1.9, antes: 0.12, ativo: 0.12, depois: 0.26, empurra: 3, atordoa: 0.4, folego: 10 },
```

(arquivo `src/game/acao/golpes.ts`, linhas 56 a 58)

A sequência GOLPE, GOLPE, GOLPE: dois CORTES de 7 e uma ESTOCADA de 12. Repare como a estocada é mais forte,
mas também mais **lenta** (`antes: 0.12` em vez de `0.07`) e deixa ele mais tempo aberto (`depois: 0.26`).
Isso é **equilíbrio** (*balanceamento*): golpe forte tem que ter um preço, senão todo mundo só usaria ele.

E o Helios é **frágil**: na linha 94 ele tem `fragil: 1.2` (leva 20% a mais de dano), enquanto o Cassius
tem `fragil: 0.9` na linha 53 (leva 10% a menos). Personalidade virando número!

## O golpe acertou? (a caixa de acerto)

Durante o tempo `ativo`, o motor procura quem está na frente:

```ts
1343   for (const i of s.inimigos) {
1344     if (i.estado === 'morto' || golpe.acertou.includes(i.id)) continue;
1345     const dx = (i.x - h.x) * h.dir;
1346     const dentro = s.profundo ? naFrente(h, i, g.alcance + 0.5 + (grandao(i) ? 0.9 : 0), !!g.ambos) : g.ambos ? Math.abs(i.x - h.x) <= g.alcance + 0.4 : dx > -0.3 && dx <= g.alcance + 0.4;
1347     if (!dentro || Math.abs(i.y - h.y) > 1.8) continue;
1348     golpe.acertou.push(i.id);
1349     bater(s, i, g, respostaDe(golpe.momento), g.ambos ? Math.sign(i.x - h.x || h.dir) : h.dir, golpe.momento.startsWith('seq') || golpe.momento === 'correndo');
1350   }
```

(arquivo `src/game/acao/motor.ts`, linhas 1343 a 1350)

- **Linha 1343**: para cada inimigo (`i`) da arena...
- **Linha 1344**: se ele já morreu, ou se **este golpe já acertou ele**, pula (`continue` = "vá para o
  próximo"). Sem isso, um golpe só acertaria o mesmo inimigo 6 vezes (uma por quadro do tempo ativo)!
- **Linha 1345**: `dx` é a distância até o inimigo, **na direção para onde o herói olha**. O `h.dir` é `1`
  (olhando para a direita) ou `-1` (esquerda). Multiplicando, "na frente" fica sempre positivo.
- **Linha 1346**: está dentro do alcance? Na arena de lado: `dx` entre um pouquinho atrás (`-0.3`) e o
  alcance do golpe (mais uma folguinha de `0.4`). Se o golpe pega `ambos` os lados (o giro), vale de qualquer
  lado. Na arena das Ondas (com fundura, `s.profundo`), usa outra conta (`naFrente`).
- **Linha 1347**: se não está dentro, ou se está muito mais alto ou baixo (pulando), não acerta.
- **Linha 1348**: anota "este já apanhou deste golpe".
- **Linha 1349**: chama `bater`, a função que calcula o dano.

## O cálculo do dano (a função `bater`)

Aqui está a receita do dano. Ela começa assim:

```ts
899 function bater(s: EstadoAcao, i: Inimigo, g0: DefGolpe, resposta: string, dir: number, usaCarga: boolean) {
900   let g = g0;
901   const h = s.heroi;
902   if (i.escondido) return;
903   let dano = g.dano;
904   if (usaCarga && h.cargas > 0) {
905     dano *= 1 + 0.6 * h.cargas;
906     evento(s, 'carga', i.x, 2.2, h.cargas);
907     h.cargas = 0;
908   }
909   // A ÁRVORE DE BRONZE (06/12/2026): os níveis que mudam o golpe
910   dano *= 1 + 0.04 * nivelAgora(s);
```

(arquivo `src/game/acao/motor.ts`, linhas 899 a 910)

- **Linha 899**: recebe a luta (`s`), o inimigo (`i`), o golpe (`g0`) e outras informações.
- **Linha 902**: inimigo escondido não apanha.
- **Linha 903**: `let dano = g.dano;` começa com o dano do golpe (7 no CORTE). `let` (e não `const`)
  porque esse número **vai mudar** nas próximas linhas.
- **Linhas 904 a 908**: as **cargas** (as páginas do Cassius ou a luz do Helios, que você ganha com a defesa
  perfeita). Cada carga soma 60%: com 3 cargas, `1 + 0.6 x 3 = 2.8`, o golpe tira quase o triplo! Depois as
  cargas zeram (`h.cargas = 0`). `*=` quer dizer "multiplique".
- **Linha 910**: a **Árvore de Bronze** (a forja): cada nível dá **4%** a mais de dano. Nível 5 = +20%.

Depois vêm várias outras regras (o Ponto Fraco, os emblemas...). Uma das mais legais:

```ts
954   if (i.tipo !== 'boneco' && s.memoria.aprendidos.includes(resposta)) {
955     dano /= 3;
956     evento(s, 'previsto', i.x, 2.4);
957   }
```

(arquivo `src/game/acao/motor.ts`, linhas 954 a 957)

**As máquinas aprendem!** Se você usar o mesmo tipo de golpe 3 vezes seguidas, o inimigo "aprende" e esse
golpe passa a tirar só **um terço** (`dano /= 3`). Quem anota isso é a função `lembrar` (linha 886). Para
ele esquecer, é só variar 3 golpes diferentes. A luta te obriga a misturar os golpes, igual à história do
jogo, onde as máquinas copiam tudo!

E finalmente o dano entra:

```ts
1018   dano = Math.max(1, Math.round(dano * s.mult.dano));
1019   i.vida -= dano;
1020   i.vx = dir * g.empurra * (i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' ? 0.15 : 1);
```

(arquivo `src/game/acao/motor.ts`, linhas 1018 a 1020)

- **Linha 1018**: multiplica pela **força** do gladiador (`s.mult.dano`, que vem dos treinos e do
  equipamento: Aula 9). `Math.round` arredonda (7,4 vira 7). `Math.max(1, ...)` garante que todo golpe tira
  **pelo menos 1**: nunca um golpe "não faz nada".
- **Linha 1019**: **a linha mais importante da luta**: `i.vida -= dano;` tira o dano da vida do inimigo.
- **Linha 1020**: empurra o inimigo. Os chefões grandes (o Leão, a Fornalha...) só andam 15% do empurrão
  (`0.15`): eles são pesados!

## Vida chegou a zero: caiu!

```ts
1089 function morreu(s: EstadoAcao, i: Inimigo) {
1090   if (i.vida <= 0 && i.tipo !== 'boneco' && i.estado !== 'morto') {
1091     i.vida = 0;
1092     i.estado = 'morto';
1093     evento(s, 'caiu', i.x, 1);
```

(arquivo `src/game/acao/motor.ts`, linhas 1089 a 1093)

- **Linha 1090**: se a vida chegou em zero ou menos, e não é o boneco de treino (que nunca morre), e ainda
  não estava morto...
- **Linhas 1091 e 1092**: zera a vida (para não ficar negativa na barra) e marca `morto`.
- **Linha 1093**: solta um **evento** `'caiu'`. Eventos são **recados** que o motor deixa para a tela: "ei,
  alguém caiu aqui, toque o som e mostre a animação". O motor não toca som nenhum; ele só deixa o recado.
  Lembra da Aula 0? Regras de um lado, desenho do outro.

## E a sua vida?

A vida do gladiador na História vem do save:

```ts
847   const vida = Math.round((o.vida ?? 100) * 1.2 + 6 * nivelMedio + (leviata ? 12 : 0));
```

(arquivo `src/game/acao/motor.ts`, linha 847)

A vida dos atributos (`o.vida`, 100 no começo) vezes 1,2, mais 6 por nível médio da Árvore, mais 12 se
alguém estiver com o emblema do Leviatã. O `??` quer dizer "se não tiver, use 100".

E a vida dos inimigos de treino está numa tabela:

```ts
197 export const VIDA_INIMIGO: Record<TipoInimigo, number> = { boneco: 999, incinerador: 140, rato: 30, pretoriano: 110, besteiro: 60, leao: 420, fornalha: 380, arquivista: 340, feito: 360, generico: 100 };
```

(arquivo `src/game/acao/motor.ts`, linha 197)

O rato tem 30 (cai rápido), o Leão tem 420.

---

## Experimente você mesmo

Deixe o CORTE do Cassius superforte.

1. Abra `src/game/acao/golpes.ts`, linha 56.
2. Troque `dano: 7` por `dano: 70`.
3. Rode o jogo, entre na **Luta de ação** com o Cassius e dê um golpe. O Incinerador (vida 140) vai cair
   com 2 golpes!
4. Agora rode `npx vitest run tests/acao.test.ts`. Algum teste reclamou? Leia a mensagem: ele percebeu que
   o golpe mudou.
5. Volte com `git checkout -- src/game/acao/golpes.ts`.

Desafio extra: mude o `alcance` do CORTE de `1.4` para `4`. A espada vira uma lança gigante!

---

## Perguntas de revisão

1. Quais são os três tempos de um golpe, e em qual deles a espada machuca?
2. Por que o motor anota `golpe.acertou.push(i.id)`?
3. Se você der o mesmo tipo de golpe 3 vezes seguidas, o que acontece, e como desfazer?

<details>
<summary>Respostas</summary>

1. `antes` (prepara), `ativo` (passa a espada) e `depois` (se recupera). Só no `ativo` machuca.
2. Para o mesmo golpe não acertar o mesmo inimigo várias vezes (uma em cada quadro do tempo ativo).
3. O inimigo "aprende" e esse golpe passa a tirar só um terço do dano. Para ele esquecer, use 3 golpes
   diferentes seguidos.

</details>

---

[Aula anterior](03-animacao.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 5](05-luta-defesa-folego-animo.md)
