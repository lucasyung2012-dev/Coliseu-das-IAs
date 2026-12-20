# Aula 5: A luta, parte 2 (escudo, esquiva, fôlego e ânimo)

## A ideia: quando o inimigo bate em você, o jogo faz uma lista de perguntas

Na Aula 4 você viu o que acontece quando **você** bate. Agora o contrário: o inimigo bateu. Antes de tirar
vida, o motor faz uma **fila de perguntas**, na ordem, igual a um porteiro:

1. Ele está **esquivando** (ou piscando, invencível)? Então errou.
2. A **Muralha de Livros** está de pé? Então bateu no muro.
3. Ele está **defendendo** de frente? Então foi no escudo (e talvez tenha sido uma defesa **perfeita**).
4. Nada disso? Então **machucou**.

Quem faz essa fila é a função `golpearHeroi` (arquivo `src/game/acao/motor.ts`, linha 1487). Ela devolve uma
de três respostas: `'acertou'`, `'refletiu'` ou `'falhou'`.

## Pergunta 1: está esquivando?

```ts
1500   if (s.t < h.invulAte || s.t < h.esquivaAte) {
1501     // ESQUIVA PERFEITA do Octavius (rolar bem na hora): o próximo golpe vira contra-ataque.
1502     if (d.esquiva.tipo === 'rolar' && s.t - h.esquivaDesde <= JANELA_PERFEITA + 0.1) {
1503       h.devolverAte = s.t + 0.7;
1504       evento(s, 'perfeito', h.x, 2.4);
1505       // CONTRA-ATAQUE À VISTA (Octavius tridente 1): o brilho verde
1506       if (tem(s, 'octavius.tridente.1')) evento(s, 'contra', h.x, 3, undefined, 'CONTRA!');
1507     } else evento(s, 'esquivou', h.x, 2.2);
1508     return 'falhou';
1509   }
```

(arquivo `src/game/acao/motor.ts`, linhas 1500 a 1509)

- **Linha 1500**: `s.t` é o **relógio da luta** (quantos segundos já passaram). `h.esquivaAte` é "até que
  horas a esquiva dura". Se o relógio ainda não chegou lá, ele está no meio da esquiva. O `||` quer dizer
  "OU": também vale se ele estiver invencível (`invulAte`, aquele piscar depois de apanhar).
- **Linha 1502**: o Octavius tem um bônus: se ele **rolou bem na hora** (`JANELA_PERFEITA + 0.1`, uns
  0,28 segundo), é uma esquiva perfeita.
- **Linha 1503**: aí ele ganha 0,7 segundo para dar o **contra-ataque**.
- **Linha 1508**: `return 'falhou'` = o golpe do inimigo falhou. A função para aqui, nem chega nas outras
  perguntas.

Repare no truque dos **horários**: em vez de contar "faltam 0,2 segundos de esquiva" e ir diminuindo, o
jogo anota "a esquiva acaba às 12,5 segundos" e compara com o relógio. É bem mais simples. O jogo inteiro faz
isso: `feridoAte`, `invulAte`, `muralhaAte`, `eclipseAte`...

## Pergunta 3: está defendendo?

```ts
1524   if (h.defendendo && deFrente) {
1525     const perfeita = s.t - h.defesaDesde <= JANELA_PERFEITA * (tem(s, 'cassius.escudo.1') ? 1.5 : 1);
```

(arquivo `src/game/acao/motor.ts`, linhas 1524 e 1525)

- **Linha 1524**: só vale se o golpe veio **de frente** (`deFrente`). Pelas costas, o escudo não ajuda!
- **Linha 1525**: a **defesa perfeita**. `s.t - h.defesaDesde` é "há quanto tempo ele levantou o escudo".
  Se foi há menos que a `JANELA_PERFEITA`, é perfeita. Quanto vale a janela? Lá no começo do arquivo:

```ts
82 /** Defesa (ou esquiva do Octavius) feita até este tempo antes do golpe chegar = perfeita. */
83 export const JANELA_PERFEITA = 0.18;
```

(arquivo `src/game/acao/motor.ts`, linhas 82 e 83)

**0,18 segundo!** Menos de um quinto de segundo. Por isso é difícil: você tem que levantar o escudo bem na
hora. Se o Cassius tiver o primeiro nível do escudo na Árvore (`cassius.escudo.1`), a janela fica 1,5 vez
maior (0,27). Um poder da forja que muda um número.

E se foi perfeita:

```ts
1569     if (perfeita) {
1570       h.perfeitaEm = s.t;
1571       h.cargas = Math.min(3, h.cargas + 1);
1572       h.animo = Math.min(ANIMO_MAX, h.animo + 12);
```

(arquivo `src/game/acao/motor.ts`, linhas 1569 a 1572)

- **Linha 1571**: ganha uma **carga** (até 3 no máximo: `Math.min(3, ...)`). Lembra da Aula 4? Cada carga
  deixa o próximo golpe 60% mais forte.
- **Linha 1572**: ganha **12 de ânimo**.

Se a defesa foi normal (não perfeita), ainda segura:

```ts
1582     // O escudo do Cassius segura o soco inteiro e 75% do fogo; o espelho do Helios segura metade do soco.
1583     const passa = Math.round(d.defesa.tipo === 'espelho' ? dano * 0.5 : fogo ? dano * 0.25 : 0);
1584     if (passa) h.vida = Math.max(0, h.vida - passa);
```

(arquivo `src/game/acao/motor.ts`, linhas 1582 a 1584)

Cada gladiador defende diferente: o escudo do Cassius segura tudo de um soco e 75% do fogo; o espelho do
Helios deixa passar metade do soco (mas devolve o fogo, linha 1557). Uma linha de código e os três ficam
diferentes.

## Pergunta 4: machucou

```ts
1591   const real = Math.round((dano * d.fragil) / s.mult.defesa);
1592   h.vida = Math.max(s.naoPerde ? 1 : 0, h.vida - real);
1593   h.feridoAte = s.t + 0.3;
1594   h.invulAte = s.t + 0.6;
1595   h.vx = Math.sign(h.x - deX || -h.dir) * 4;
1596   h.golpe = null;
1597   s.combo = 0;
1598   s.paradaAte = s.t + 0.06;
1599   evento(s, 'dano', h.x, 2.2, real);
1600   if (h.vida <= 0) s.fim = 'derrota';
1601   return 'acertou';
```

(arquivo `src/game/acao/motor.ts`, linhas 1591 a 1601)

- **Linha 1591**: o dano de verdade. Multiplica pela fragilidade (`fragil`: o Helios 1,2, o Cassius 0,9) e
  **divide** pela defesa (`s.mult.defesa`, que cresce com os treinos e o equipamento). Mais defesa, menos dano.
- **Linha 1592**: tira a vida. No **treino** (`naoPerde`), a vida nunca passa de 1: dá para treinar sem perder.
- **Linha 1593**: fica **ferido** por 0,3 segundo (não consegue agir).
- **Linha 1594**: fica **invencível** por 0,6 segundo (o piscar). Sem isso, três inimigos juntos te
  derrubariam num instante.
- **Linha 1595**: é jogado para trás, para o lado contrário de quem bateu. `Math.sign` dá só o sinal: `1`
  ou `-1`.
- **Linha 1596**: perde o golpe que estava dando (apanhou, interrompeu).
- **Linha 1597**: o **combo** zera.
- **Linha 1600**: vida zero? `s.fim = 'derrota'`. A luta acaba.

## O fôlego

O fôlego foi um pedido seu: "o fôlego tem que ser mais importante, mas não quero que um golpe só já tire
todo o fôlego" (o comentário das linhas 85 a 91 cita isso). Os números ficam todos juntos numa tabela:

```ts
93 export const FOLEGO = {
94   /** Cada pulo (o segundo pulo do Octavius gasta um pouco menos). */
95   pulo: 9,
96   puloDuplo: 7,
97   /** Cada golpe segurado no escudo ou no espelho (a defesa perfeita não gasta: devolve um pouco). */
98   bloqueio: 8,
99   perfeita: 6,
100   /** Por segundo: parado, andando, cansado (parado ou andando). No ar e defendendo, nada. */
101   voltaParado: 36,
102   voltaAndando: 24,
103   voltaCansado: 22,
```

(arquivo `src/game/acao/motor.ts`, linhas 93 a 103)

Guardar os números numa tabela com nome (`FOLEGO.pulo`) em vez de espalhar `9` pelo código é uma ótima
ideia: quando você quiser mudar, muda **num lugar só**.

Gastar fôlego:

```ts
1397 export function gastarFolego(s: EstadoAcao, custo: number, grande: boolean) {
1398   const h = s.heroi;
1399   h.folego = Math.max(0, h.folego - custo);
1400   if (grande) h.gastouEm = s.t;
1401   if (h.folego <= 0.5 && !h.cansado) {
1402     h.folego = 0;
1403     h.cansado = true;
1404     h.gastouEm = s.t;
1405     evento(s, 'semfolego', h.x, 2.8, undefined, 'SEM FÔLEGO!');
1406   }
1407 }
```

(arquivo `src/game/acao/motor.ts`, linhas 1397 a 1407)

- **Linha 1399**: tira o custo, sem deixar ficar negativo.
- **Linha 1400**: se foi um movimento grande (pulo, esquiva, golpe forte), anota a hora. O fôlego espera
  um instante antes de voltar (`FOLEGO.espera`, 0,6 segundo).
- **Linhas 1401 a 1405**: acabou o fôlego? Fica **CANSADO** e aparece "SEM FÔLEGO!" na tela. Cansado, ele
  anda devagar e não pula nem esquiva, até o fôlego voltar a 40% da barra (`FOLEGO.descansado`).

E o fôlego volta na função `voltarFolego` (linha 1414): parado volta 36 por segundo, andando 24; no ar ou
defendendo, não volta. Isso ensina a respirar na luta: atacar, recuar, respirar, atacar de novo.

## O ânimo e o especial

O ânimo enche quando você acerta (+6 por golpe, linha 1059), quando defende (+5) e quando faz a defesa
perfeita (+12). Com a barra cheia (100), sai o especial:

```ts
2635   if (livre && apertou('especial') && h.animo >= ANIMO_MAX) {
2636     h.animo = 0;
2637     // O ESPECIAL DEVOLVE O FÔLEGO (18/12/2026, o Lucas: "o fôlego tem que ser mais crucial"): soltar enche tudo
2638     h.folego = folegoMaxDe(h);
2639     h.cansado = false;
2640     evento(s, 'especial', h.x, 2.4, undefined, g0.especial.tipo);
```

(arquivo `src/game/acao/motor.ts`, linhas 2635 a 2640)

- **Linha 2635**: três condições juntas (`&&`): está livre (não ferido), **acabou de apertar** o especial,
  e o ânimo está cheio.
- **Linha 2636**: gasta tudo (ânimo volta a 0).
- **Linhas 2638 e 2639**: de presente, o fôlego enche todo e o cansaço passa.
- **Linha 2640**: avisa a tela qual especial foi (`muralha`, `planob` ou `eclipse`). Logo depois vem o código
  de cada um: a Muralha de Livros do Cassius, o barril do Plano B do Octavius e o Eclipse do Helios.

Um detalhe esperto: `apertou('especial')` (linha 2592) só é verdade **no quadro em que o botão desceu**.
Segurar o botão não solta o especial 60 vezes por segundo!

---

## Experimente você mesmo

Fique um mestre da defesa perfeita.

1. Abra `src/game/acao/motor.ts`, linha 83.
2. Troque `JANELA_PERFEITA = 0.18` por `JANELA_PERFEITA = 0.6`.
3. Rode o jogo e defenda os golpes do Incinerador. Agora quase toda defesa sai perfeita, e você enche as
   cargas e o ânimo muito rápido.
4. Pense: ficou divertido ou fácil demais? É assim que os criadores de jogos decidem os números!
5. Volte com `git checkout -- src/game/acao/motor.ts`.

---

## Perguntas de revisão

1. Em que ordem o motor pergunta as coisas quando o inimigo bate em você?
2. Por que o gladiador fica invencível por 0,6 segundo depois de apanhar?
3. Por que é melhor escrever `FOLEGO.pulo` do que espalhar o número `9` pelo código?

<details>
<summary>Respostas</summary>

1. Esquivando ou invencível? Muralha? Defendendo de frente (perfeita ou não)? Se nada disso, machuca.
2. Para vários inimigos juntos não tirarem toda a sua vida num instante. Dá tempo de reagir.
3. Porque, para mudar, você muda num lugar só, e o nome explica o que o número significa.

</details>

---

[Aula anterior](04-luta-vida-e-dano.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 6](06-as-ondas.md)
