# Aula 8: Andar em Roma (colisão, escada e câmera)

## A ideia: a cidade 3D é, por baixo, um tabuleiro de xadrez

Aqui vai um segredo: a Roma 3D é bonita em 3D, mas as **regras** de andar são de um **tabuleiro 2D**, visto de
cima, igual a um jogo de tabuleiro. O mapa é uma grade de **320 x 232 quadradinhos**:

```ts
21 export const LARGURA = 320;
22 export const ALTURA = 232;
```

(arquivo `src/game/roma/romaNova.ts`, linhas 21 e 22)

Cada quadradinho guarda **um número** que diz o que tem ali: chão de pedra, parede, árvore, água, coluna...
(a lista desses números começa na linha 51, `export const RUA = {`). O 3D (Aula 7) só **mostra** esse
tabuleiro com prédios em pé. Mas quem decide se você pode andar é o tabuleiro.

Por que fazer assim? Porque perguntar "este quadradinho é parede?" é **muito rápido** (é só olhar um número
numa lista). Calcular colisão em 3D de verdade, com triângulos, pesaria demais no iPad.

## O que tem neste quadradinho?

```ts
922 export function ladrilho(r: Roma, a: Andar, x: number, y: number): number {
923   const [w, h] = tamanhoDo(r, a);
924   const xi = Math.floor(x);
925   const yi = Math.floor(y);
926   if (xi < 0 || yi < 0 || xi >= w || yi >= h) return 0;
927   const g = ehSala(a) ? r.salas[a.slice(5)]!.grade : r.grades[a];
928   return g[yi * w + xi]!;
929 }
```

(arquivo `src/game/roma/romaNova.ts`, linhas 922 a 929)

- **Linha 922**: recebe o mapa (`r`), o andar (`a`: a rua, o telhado, o esgoto ou uma sala) e a posição.
- **Linhas 924 e 925**: o gladiador pode estar em `x = 12,7`. `Math.floor` arredonda para baixo: 12. É o
  número do quadradinho onde ele está.
- **Linha 926**: fora do mapa? Devolve 0.
- **Linha 927**: pega a grade do andar certo (cada casa por dentro é uma **sala** com sua própria grade).
- **Linha 928**: a grade é guardada como **uma lista comprida só**, linha depois de linha. Para achar o
  quadradinho (coluna `xi`, linha `yi`), a conta é `yi * w + xi`. Pense num caderno: para chegar na 3ª linha,
  coluna 5, você pula 2 linhas inteiras (2 x largura) e anda mais 5. Esse truque deixa tudo mais leve.

## Bati na parede? (colisão)

Os pés do gladiador não são um ponto: são uma **caixinha** de 0,6 de largura por 0,32 de fundura. A pergunta
"posso ficar aqui?" testa os **4 cantos** dos pés:

```ts
1163 /** Os pés do gladiador: uma caixa de 0,6 × 0,32, como no mapa de hoje. */
1164 export function livreRoma(r: Roma, a: Andar, x: number, y: number, pessoas: EstadoRoma['pessoas'] = {}, quem: PessoaRoma[] = [], pulando = false): boolean {
1165   for (const [cx, cy] of [
1166     [x - 0.3, y - 0.32],
1167     [x + 0.3, y - 0.32],
1168     [x - 0.3, y - 0.02],
1169     [x + 0.3, y - 0.02],
1170   ] as const) {
1171     if (pulando && a === 'rua' && PULAVEL.has(ladrilho(r, a, cx, cy))) continue;
1172     if (bate(r, a, cx, cy)) return false;
```

(arquivo `src/game/roma/romaNova.ts`, linhas 1163 a 1172)

- **Linhas 1165 a 1170**: os 4 cantos: esquerda-trás, direita-trás, esquerda-frente, direita-frente.
- **Linha 1171**: se ele está **pulando** e aquilo é pulável (um caixote baixo), deixa passar.
- **Linha 1172**: se **algum** canto bate em algo sólido, não está livre (`return false`).

Depois (linhas 1174 a 1178) ele também não deixa você atravessar as **pessoas** da rua.

## A árvore fininha

Você reclamou: "você bate numa parede invisível" (o comentário das linhas 935 a 939 cita isso). A árvore
ocupa o quadradinho inteiro no mapa, mas o tronco é fininho. Solução:

```ts
940 const FINO: Partial<Record<number, readonly [number, number, number, number]>> = {
941   [RUA.ARVORE]: [0.28, 0.72, 0.45, 1],
942   [RUA.COLUNA]: [0.22, 0.78, 0.35, 1],
943   [RUA.PLACA]: [0.32, 0.68, 0.5, 1],
944 };
```

```ts
947 export function bate(r: Roma, a: Andar, x: number, y: number): boolean {
948   const t = ladrilho(r, a, x, y);
949   if (!SOLIDO[tipoDoAndar(a)].has(t)) return false;
950   const caixa = a === 'rua' ? FINO[t] : undefined;
951   if (!caixa) return true;
952   const fx = x - Math.floor(x);
953   const fy = y - Math.floor(y);
954   return fx >= caixa[0] && fx <= caixa[1] && fy >= caixa[2] && fy <= caixa[3];
955 }
```

(arquivo `src/game/roma/romaNova.ts`, linhas 940 a 944 e 947 a 955)

- **Linha 941**: a árvore só é sólida do **28% ao 72%** do quadradinho na largura (o tronco no meio) e da
  metade para baixo (`0.45` a `1`).
- **Linha 949**: se o quadradinho não é sólido, não bate.
- **Linha 951**: se é sólido e **não** é fininho (uma parede), bate.
- **Linhas 952 e 953**: `x - Math.floor(x)` é "onde dentro do quadradinho" (de 0 a 1). Em `x = 12,7`,
  `fx = 0,7`.
- **Linha 954**: só bate se estiver dentro do retângulo do tronco.

## Chegar colado na parede

Se você anda 0,06 por quadro e a parede está a 0,03, o que acontece? Se o jogo só testasse "o passo inteiro
cabe?", você pararia a 0,03 da parede, com um vão esquisito. Então:

```ts
1229       const ate = (fx: number, fy: number) => {
1230         if (livre(x + fx * passo, y + fy * passo)) return 1;
1231         let lo = 0;
1232         let hi = 1;
1233         for (let k = 0; k < 5; k++) {
1234           const m = (lo + hi) / 2;
1235           if (livre(x + fx * passo * m, y + fy * passo * m)) lo = m;
1236           else hi = m;
1237         }
1238         return lo;
1239       };
1240       const antes = [x, y];
1241       if (dx) x += dx * passo * ate(dx, 0);
1242       if (dy) y += dy * passo * ate(0, dy);
```

(arquivo `src/game/roma/romaNova.ts`, linhas 1229 a 1242)

- **Linha 1230**: o passo inteiro cabe? Ótimo, anda tudo (`1` = 100% do passo).
- **Linhas 1231 a 1237**: não cabe? Brincadeira de **"está quente ou frio"**: tenta metade do passo. Cabe?
  Então tenta entre a metade e o fim. Não cabe? Entre o começo e a metade. 5 vezes. Isso se chama **busca
  binária**, e é um dos truques mais famosos da programação. Com 5 tentativas você chega a 1/32 do passo.
- **Linhas 1241 e 1242**: anda **separado** no x e no y. Por quê? Se você anda na diagonal contra uma
  parede, o x bate mas o y não: você **escorrega** junto da parede, em vez de travar.

E logo depois (linhas 1243 a 1264) tem o "NÃO PRENDER NA QUINA": se você esbarra numa pontinha de parede, o
jogo te empurra um tiquinho para o lado livre.

## A ladeira cansa

```ts
1222       const sobe = s.andar === 'rua' ? (alturaDosMorros(x + dx * 0.35, y + dy * 0.35) - alturaDosMorros(x, y)) / 0.35 : 0;
1223       const ladeira = sobe > 0 ? Math.max(0.55, 1 - sobe * 1.6) : 1;
1224       const passo = VELOCIDADE * seg * n * (querCorrer ? CORRIDA : cansado ? 0.85 : 1) * ladeira;
```

(arquivo `src/game/roma/romaNova.ts`, linhas 1222 a 1224)

- **Linha 1222**: olha a altura do morro um pouquinho à frente e compara com a de agora: está subindo?
- **Linha 1223**: quanto mais íngreme, mais devagar (até 55% da velocidade). Descer não muda nada.
- **Linha 1224**: o passo: velocidade x tempo (o `seg`, igual ao `dt` da Aula 3) x correr (1,75 vezes) ou
  cansado (85%) x ladeira.

## A escada, degrau por degrau

Subir a escada é uma pequena animação. A altura não sobe lisinha como uma rampa; sobe **aos pulinhos**:

```ts
866   const degraus = pelosDegraus ? 12 : 8;
867   const naRampa = (u: number) => {
868     const k = Math.max(0, Math.min(1, u));
869     const deg = Math.min(degraus, Math.floor(k * degraus + 0.5)) / degraus;
870     return altFim * (deg * 0.7 + k * 0.3);
871   };
```

(arquivo `src/game/roma/romaNova.ts`, linhas 866 a 871)

- **Linha 866**: 12 degraus para subir, 8 para descer pelo buraco.
- **Linha 868**: `k` é quanto do caminho já andou (de 0 a 1).
- **Linha 869**: `Math.floor(k * degraus + 0.5)` arredonda para o **degrau inteiro** mais perto. Andou 40%
  de 12 degraus = 4,8, arredonda para 5. Dividido por 12, a altura vai em "escadinha".
- **Linha 870**: mistura 70% de escadinha com 30% de rampa lisa. Só escadinha ficaria travado; só rampa
  pareceria um escorregador. A mistura parece pé subindo degrau!

## A câmera que segue você

Dentro das casas, a câmera fica **atrás** do gladiador, como em jogos de terceira pessoa. Mas ela não pode
girar de qualquer jeito, senão fica tonta:

```ts
49 export function proximoGiro(giro: number, mov: { x: number; z: number } | null, dt: number, forca = 1) {
50   if (!mov || Math.hypot(mov.x, mov.z) < 1e-4 || forca <= 0) return giro;
51   const d = difAngulo(giro, giroAtras(mov.x, mov.z));
52   if (Math.abs(d) > LIMITE_DE_FRENTE || Math.abs(d) < ZONA_MORTA) return giro;
53   // `forca` (0 a 1): logo depois do dedo, ela volta a seguir devagarinho (retomarSeguir)
54   const k = 1 - Math.exp((-Math.max(0, dt) * Math.min(1, forca)) / TEMPO_DO_GIRO);
55   return giro + d * k;
56 }
```

(arquivo `src/features/roma/camera3d.ts`, linhas 49 a 56)

- **Linha 50**: parado? A câmera não vira.
- **Linha 51**: `d` = quanto falta girar para ficar bem atrás dele. `giroAtras` usa `Math.atan2`, uma função
  de trigonometria que transforma uma direção (x, z) num **ângulo**.
- **Linha 52**: duas travas:
  - `ZONA_MORTA` (8 graus, linha 39): se falta pouquinho, não gira. O dedo tremendo no joystick não balança a câmera;
  - `LIMITE_DE_FRENTE` (120 graus, linha 41): se ele está andando **na direção da câmera** (voltando), ela
    não dá meia-volta de repente.
- **Linha 54**: vira **suave**: a cada quadro, anda uma parte do que falta. Com `Math.exp` (a função
  exponencial), a câmera chega perto em uns 0,5 segundo (`TEMPO_DO_GIRO = 480` milissegundos), rápido no
  começo e devagarinho no fim, sem passar do ponto.
- **Linha 55**: o giro novo.

E se tem parede atrás? A câmera chega mais perto em vez de atravessar a parede (função `distanciaLivre`, no
mesmo arquivo), e se ficar muito perto, o gladiador fica meio transparente. O comentário do começo do arquivo
(linhas 1 a 25) conta todas as vezes que você pediu ajuste: "tá muito perto", "a câmera vai por cima"...

---

## Experimente você mesmo

Deixe o gladiador um corredor olímpico.

1. Abra `src/game/roma/romaNova.ts`, linha 27: `export const VELOCIDADE = 3.4;`
2. Troque para `6`. Rode o jogo, entre na Roma e ande. Rapidinho!
3. Repare: mesmo rápido, ele **não atravessa** as paredes, porque a busca binária encosta ele certinho.
4. Teste também a linha 29: `CORRIDA = 1.75` (quanto a corrida multiplica). Coloque `3`.
5. Volte com `git checkout -- src/game/roma/romaNova.ts`.

---

## Perguntas de revisão

1. Por que a colisão de Roma usa um tabuleiro 2D em vez de 3D de verdade?
2. O que faz a conta `yi * w + xi`?
3. Por que o gladiador anda separado no x e no y?

<details>
<summary>Respostas</summary>

1. Porque olhar um número numa lista é muito rápido. Colisão 3D com triângulos pesaria demais no iPad.
2. Acha a posição do quadradinho (coluna `xi`, linha `yi`) na lista comprida: pula `yi` linhas inteiras
   (cada uma com `w` quadradinhos) e anda `xi`.
3. Para ele escorregar junto da parede quando anda na diagonal, em vez de travar: um dos dois (x ou y) bate,
   mas o outro continua.

</details>

---

[Aula anterior](07-o-3d-da-cidade.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 9](09-equipamento-e-mochila.md)
