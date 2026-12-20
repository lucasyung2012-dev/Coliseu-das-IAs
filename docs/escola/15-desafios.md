# Caderno de DESAFIOS de código do Coliseu das IAs

Para o Lucas. São 20 desafios, do mais fácil ao mais difícil. Cada um mexe no **seu jogo de verdade**.
Os caminhos abaixo são a partir da pasta do projeto (`Coliseu-das-IAs`).

> Dica de ouro: a "resposta" de cada desafio está escondida no fim. Clique em **Ver a resposta** só depois de tentar de verdade.
> Se o seu leitor de Markdown não abre a setinha, a resposta fica logo abaixo, depois da linha `Resposta:`.

---

## Antes de começar: as 4 regras

1. **Ligar o jogo:** no terminal, na pasta do projeto: `npm run dev`. Abra o endereço que aparecer (algo como `http://localhost:5173`). Quando você salva um arquivo, a tela atualiza sozinha.
2. **Rodar os testes:** `npx vitest run` roda todos. Para rodar um só: `npx vitest run tests/ondasColiseu.test.ts`. Verde = tudo certo. Vermelho = leia a mensagem, ela diz o que esperava e o que veio.
3. **Conferir se não quebrou a escrita do código:** `npm run typecheck`.
4. **Uma mudança de cada vez.** Muda, salva, olha. Se deu errado, desfaz (veja abaixo).

## Como DESFAZER com git (sem medo!)

O git guarda tudo. Você pode errar à vontade.

| Quero... | Comando |
|---|---|
| Ver o que eu mudei | `git status` (quais arquivos) e `git diff` (o que mudou dentro) |
| Desfazer UM arquivo (volta ao último jeito salvo no git) | `git restore src/game/acao/golpes.ts` |
| Desfazer TUDO que eu mexi (cuidado: perde suas mudanças) | `git restore .` |
| Apaguei um arquivo sem querer | `git restore caminho/do/arquivo.ts` |
| Criei um arquivo novo e quero jogar fora | `rm caminho/do/arquivo-novo.ts` (o `git restore` não mexe em arquivo novo) |
| Guardar a minha mudança boa | `git add -A` e depois `git commit -m "o que eu fiz"` |

Dica: depois de cada desafio que deu certo, faça um `commit`. Aí, se o próximo der errado, o `git restore .` só desfaz o desafio novo e não o que já deu certo.

Antes de começar, peça a um adulto para criar uma "ramificação" só sua: `git switch -c desafios-do-lucas`. Assim o jogo principal fica guardado e seguro.

---

# NÍVEL 1: Mudar números e textos (aquecimento)

## Desafio 1: Mudar a cor do botão VAMOS!

**Objetivo:** no intervalo das Ondas (quando você escolhe a vantagem), o botão "VAMOS! PRÓXIMA ONDA" é vermelho. Deixe ele azul.

**Arquivo:** `src/features/acao/IntervaloOndas.tsx`, no componente do botão (procure `VAMOS!`). A cor está no `style={{ ... background: ... }}`.

**Dica:** cores no código são escritas como `#c0283c` (vermelho). Existe um jeito de achar o código de qualquer cor: procure "color picker" na internet. Azul bonito: `#2860c0`. Cuidado: só troque a cor do botão ligado (o outro tom, `#2a2418`, é do botão desligado).

**Como testar:** `npm run dev`, entre nas Ondas (pelo Coliseu na cidade, ou direto em `#/ondas`, o protótipo) e vença 5 ondas para chegar no intervalo. Para ver rápido: no teste de vitória, peça ajuda para um adulto.

<details><summary>Ver a resposta</summary>

Troque `'#c0283c'` por `'#2860c0'`:

```tsx
style={{ borderColor: '#f2c14e', background: marcada === null ? '#2a2418' : '#2860c0', ... }}
```
Para desfazer: `git restore src/features/acao/IntervaloOndas.tsx`.
</details>

---

## Desafio 2: Mudar o texto de uma vantagem

**Objetivo:** a carta "BRAÇO FORTE" diz "Seus golpes tiram +25%." Reescreva com a sua frase (por exemplo, "Você bate MUITO mais forte!").

**Arquivo:** `src/game/historia/ondasColiseu.ts`, na lista `VANTAGENS` (procure `BRAÇO FORTE`).

**Dica:** só mude o que está entre as aspas do campo `texto`. Não apague a vírgula no final da linha nem as aspas.

**Como testar:** `npm run dev` e olhe a carta no intervalo das Ondas. Depois `npx vitest run tests/ondasColiseu.test.ts` (tem que continuar verde).

<details><summary>Ver a resposta</summary>

```ts
{ id: 'forca', nome: 'BRAÇO FORTE', texto: 'Você bate MUITO mais forte!', icone: 'gladio', cor: '#d0383c' },
```
Se uma aspa simples fizer parte do texto (como em "d'água"), use aspas duplas em volta ou escreva `\'`.
</details>

---

## Desafio 3: Mudar o dano de um golpe

**Objetivo:** o primeiro golpe do Cassius (CORTE) tira 7 de vida. Faça tirar 10.

**Arquivo:** `src/game/acao/golpes.ts`, em `GLADIADORES_ACAO` → `cassius` → `golpes` → `seq1`. É o campo `dano`.

**Dica:** o `seq1` é o primeiro golpe da sequência de três (`seq1`, `seq2`, `seq3`). Mexa só no número depois de `dano:`. Quer ver a diferença? Teste contra o Incinerador, que tem 42 de vida.

**Como testar:** `npm run dev`, lute com o Cassius e conte quantos golpes para derrubar o Incinerador. Depois rode `npx vitest run` para ver se algum teste de equilíbrio reclama (se reclamar, leia a mensagem: ela diz qual número era esperado).

<details><summary>Ver a resposta</summary>

```ts
seq1: { nome: 'CORTE', dano: 10, alcance: 1.4, ... },
```
Cuidado: é fácil deixar o jogo fácil demais. Depois de testar, volte com `git restore src/game/acao/golpes.ts` ou deixe o valor que achar justo.
</details>

---

## Desafio 4: Mudar a cor de um gladiador

**Objetivo:** o Cassius é laranja (`#e0782c`). Deixe ele verde.

**Arquivo:** `src/game/acao/golpes.ts`, em `GLADIADORES_ACAO.cassius`, o campo `cor`.

**Dica:** o campo `cor` é a cor "de identificação" dele na luta de ação. Verde: `#2eb05a`.

**Como testar:** `npm run dev` e entre numa luta com o Cassius. Procure onde a cor aparece (efeitos, marcas). Nem toda parte do desenho muda: o desenho em pixel é feito em outro arquivo (`src/ui/pixel/`). Isso é normal!

<details><summary>Ver a resposta</summary>

```ts
cassius: {
  nome: 'Cassius',
  ...
  cor: '#2eb05a',
```
</details>

---

## Desafio 5: Deixar um inimigo mais fraco (ou mais forte)

**Objetivo:** o Incinerador (o primeiro inimigo da história) tem 42 de vida. Dê 60 de vida a ele e faça a Faísca tirar 15 em vez de 12.

**Arquivo:** `src/game/historia/inimigos.ts`, no objeto `INIMIGOS`, a entrada `incinerador` (fica logo no começo). A vida é `vida:`. O golpe é `golpe('Faísca', 800, 12, 900)`: nessa ordem, **nome, tempo do aviso (ms), dano, tempo aberto (ms)**.

**Dica:** o segundo número (800) é quanto tempo o sinal pisca antes do golpe. Número maior = mais fácil de se defender. O terceiro é o dano.

**Como testar:** `npm run dev`, a luta 1 da história (ou a Onda de treino). Depois `npx vitest run tests/ondasTreino.test.ts`: esse teste confere que o treino é possível de vencer.

<details><summary>Ver a resposta</summary>

```ts
incinerador: { id: 'incinerador', nome: 'Incinerador', vida: 60, contra: 10, fases: [{ ataques: [golpe('Faísca', 800, 15, 900)], pausaMs: [1000, 1500] }] },
```
O `contra` é o dano que ele leva do seu contra-ataque. Quer um desafio extra? Mude também esse.
</details>

---

# NÍVEL 2: Copiar e adaptar

## Desafio 6: Adicionar uma fala nova para o povo da rua

**Objetivo:** na cidade, duas pessoas conversam em balões ("Viu o preço do pão hoje?"). Escreva uma conversa nova, sua.

**Arquivo:** `src/game/roma/conversas.ts`, na lista `PAPO`. Cada conversa é um par `['fala 1', 'fala 2']`.

**Dica:** copie uma linha inteira, cole embaixo e troque os textos. O teste exige que cada fala tenha menos de 70 letras (cabe no balão). Não esqueça a vírgula no final.

**Como testar:** `npx vitest run tests/romaConversas.test.ts`. No jogo, fique perto de duas pessoas paradas na rua (como é aleatório, pode demorar um pouco).

<details><summary>Ver a resposta</summary>

```ts
['Você viu aquele gladiador de capa nova?', 'Vi. Capa nova, mesma cara de sono.'],
```
Se o teste falhar dizendo "expected ... to be less than 70", sua frase está grande. Corte palavras.
</details>

---

## Desafio 7: Mudar o que o vendedor de uma banca fala

**Objetivo:** a banca de peixe da feira tem uma fala do vendedor e uma do narrador. Reescreva as duas com o seu humor.

**Arquivo:** `src/game/roma/bancas.ts`, o objeto `FALAS`, entrada `'banca-peixe'`. Cada fala tem `quem` (`'povo'` fala como pessoa, `'narrador'` é o texto de contar a cena) e `texto`.

**Dica:** não mude o `'banca-peixe'` (é o nome que liga a fala à banca no mapa). Mude só o `texto`.

**Como testar:** `npm run dev`, vá até a feira (a cidade tem várias bancas), chegue perto da banca de peixe e aperte o botão de falar.

<details><summary>Ver a resposta</summary>

```ts
'banca-peixe': [
  { quem: 'povo', texto: 'Peixe fresquinho! Pulou do barco sozinho, de tão fresco.' },
  { quem: 'narrador', texto: 'O gato magro olha o peixe. O peixe, de olho fechado, não olha ninguém.' },
],
```
</details>

---

## Desafio 8: Mudar a ordem das Ondas

**Objetivo:** hoje o primeiro inimigo das Ondas é o Incinerador. Faça o **Gato dos Telhados** (`gato-telhado`) vir no lugar do Apagador (o segundo da lista).

**Arquivo:** `src/game/historia/ondasColiseu.ts`, na lista `LISTA_DAS_ONDAS`. A ordem da lista é a ordem das ondas.

**Dica:** cada inimigo só pode aparecer **uma vez** na lista. Então, não copie: **troque de lugar** (tire o `'gato-telhado'` de onde ele estava e ponha no lugar do `'apagador'`, e mande o `'apagador'` para onde o gato estava).

**Como testar:** `npx vitest run tests/ondasColiseu.test.ts`. Alguns testes olham a ordem e podem ficar vermelhos. Leia o erro e entenda por quê: é para isso que o teste existe! Depois, no jogo, ligue as Ondas e veja quem entra primeiro.

<details><summary>Ver a resposta</summary>

Troque os dois nomes de lugar. Ex.: o `'apagador'` (2ª posição) vira `'gato-telhado'`, e o `'gato-telhado'` (lá pela 25ª posição) vira `'apagador'`. Teste que olha a ordem exata pode reclamar. Se isso acontecer, o teste está correto e te avisa que você mudou o jogo: ajuste o teste ou desfaça com `git restore src/game/historia/ondasColiseu.ts`.

Fica do tamanho do desafio: o objetivo é entender que **a ordem da lista manda no jogo**.
</details>

---

## Desafio 9: Mudar o tempo do aviso do treino

**Objetivo:** na Onda de treino, o aviso de golpe dura mais tempo para ajudar quem está aprendendo. Veja os números do treino e deixe o jogo mais fácil ainda.

**Arquivo:** `src/game/historia/ondasColiseu.ts`, a constante `TREINO` (`{ total: 3, deComeco: 2, vel: 0.7, aviso: 1.5 }`).

**Dica:** `total` é quantos inimigos tem no treino; `deComeco` quantos já entram de cara (os outros chegam de reforço). `vel` é a velocidade dos inimigos (menor = mais lento). `aviso` é um multiplicador do tempo do sinal.

**Como testar:** `npx vitest run tests/ondasTreino.test.ts`. Esse teste simula um jogador simples e confere que ele ganha o treino. Depois jogue o treino para sentir.

<details><summary>Ver a resposta</summary>

```ts
export const TREINO = { total: 3, deComeco: 1, vel: 0.5, aviso: 2 };
```
Atenção: o teste confere `TREINO.total` e `TREINO.deComeco`, mas lê os valores da própria constante, então continua verde. Mas se você deixar fácil demais (`vel` perto de 0), o treino demora uma eternidade, e o teste pode estourar o tempo. Equilíbrio é parte do trabalho de quem faz jogos.
</details>

---

## Desafio 10: Fazer as cartas de vantagem mais fortes

**Objetivo:** o BRAÇO FORTE dá +25% de dano por carta. Dê +50%. E atualize o texto da carta para a verdade.

**Arquivos:** `src/game/acao/motor.ts`, o objeto `CARTAS` (`forca: (k: number) => 1 + 0.25 * k`), e o texto em `src/game/historia/ondasColiseu.ts` (`VANTAGENS`).

**Dica:** `k` é quantas cartas iguais você pegou. A fórmula é "1 + (um tanto) × k". Troque o 0.25. Depois ajuste o texto para não mentir ("+50%"). Jogo que mente no texto é bug!

**Como testar:** `npx vitest run` (procure testes sobre vantagens/cartas) e jogue as Ondas até o intervalo.

<details><summary>Ver a resposta</summary>

Em `motor.ts`:
```ts
forca: (k: number) => 1 + 0.5 * k,
```
Em `ondasColiseu.ts`:
```ts
texto: 'Seus golpes tiram +50%.',
```
Se um teste conferir o número 1.25, ele fica vermelho: troque no teste também (é "o teste te avisando que você mudou uma regra").
</details>

---

# NÍVEL 3: Criar coisas novas

## Desafio 11: Criar um golpe-sequência diferente

**Objetivo:** o terceiro golpe do Octavius se chama ESTOCADA TRIPLA. Mude o nome para o que você quiser, deixe o alcance maior (2.1 para 2.6) e o dano 11 para 14.

**Arquivo:** `src/game/acao/golpes.ts`, `GLADIADORES_ACAO.octavius.golpes.seq3`.

**Dica:** `alcance` é a distância que o golpe pega. `antes` é o tempo de preparar, `ativo` o tempo que machuca, `depois` o tempo de recuperar. Se `depois` for grande, o golpe deixa você vulnerável. Cada golpe forte tem um preço!

**Como testar:** `npm run dev`, lute com o Octavius; a sequência é bater 3 vezes seguidas. `npx vitest run tests/acao.test.ts`.

<details><summary>Ver a resposta</summary>

```ts
seq3: { nome: 'ESTOCADA RELÂMPAGO', dano: 14, alcance: 2.6, antes: 0.12, ativo: 0.14, depois: 0.24, empurra: 3, atordoa: 0.4, folego: 10 },
```
Se quiser balancear: aumente `depois` (por exemplo, 0.4) para ele ficar parado mais tempo depois do golpe.
</details>

---

## Desafio 12: Dar um golpe novo a um inimigo existente

**Objetivo:** o Incinerador Veloz tem a "Faísca rápida" e a "Faísca dupla". Dê a ele um terceiro golpe: um **Jato de fogo**, que só se escapa com esquiva (vermelho).

**Arquivo:** `src/game/historia/inimigos.ts`, entrada `'incinerador-veloz'`. Existem três "construtores" de golpe no topo do arquivo: `golpe(...)` (amarelo, defende com escudo), `fogo(...)` (vermelho, esquiva), `investida(...)`, e `finta(...)` (o sinal pisca e o golpe não vem).

**Dica:** copie o `fogo('Jato de fogo', 900, 18, 1000)` do `'incinerador-lanca-chamas'` e cole dentro da lista `ataques` do Veloz. Os números são: nome, tempo do aviso, dano, tempo aberto.

**Como testar:** `npm run dev`, enfrente o Incinerador Veloz (luta 2 da história). Veja se o jato vem e se dá para esquivar. `npx vitest run`.

<details><summary>Ver a resposta</summary>

```ts
'incinerador-veloz': {
  id: 'incinerador-veloz',
  nome: 'Incinerador Veloz',
  vida: 46,
  contra: 11,
  fases: [{ ataques: [golpe('Faísca rápida', 560, 11, 750), golpe('Faísca dupla', 700, 10, 800, 2, 380), fogo('Jato de fogo', 900, 18, 1000)], pausaMs: [800, 1200] }],
},
```
</details>

---

## Desafio 13: Criar um inimigo novo e pôr nas Ondas (a copiar)

**Objetivo:** crie o **Gato da Chuva** (`gato-chuva`), copiando o Gato dos Telhados, mas com mais vida e um golpe a mais. Depois coloque ele nas Ondas.

**Arquivos:**
1. `src/game/historia/inimigos.ts`: cole uma cópia da entrada `'gato-telhado'` (fica perto da linha 782) e mude o `id`, o `nome` e os números.
2. `src/game/historia/ondasColiseu.ts`: coloque `'gato-chuva'` na lista `LISTA_DAS_ONDAS`, junto dos comuns (antes dos chefões!).

**Dica:** o `id` tem que ser **o mesmo** nos dois lugares (inclusive dentro do próprio objeto, no campo `id:`). Não existe o desenho em pixel dele? Sem problema: o jogo usa o desenho do Incinerador quando não acha o dele. (Depois, no Desafio 18, você dá um desenho a ele.)

**Como testar:** `npx vitest run tests/ondasColiseu.test.ts`. O teste confere "80 comuns": agora são 81, então ele fica vermelho de propósito! Entenda por quê e conserte no Desafio 14.

<details><summary>Ver a resposta</summary>

Em `inimigos.ts` (logo depois do `'gato-telhado'`):
```ts
'gato-chuva': {
  id: 'gato-chuva',
  nome: 'Gato da Chuva',
  vida: 100,
  contra: 15,
  pecas: 3,
  fases: [{ ataques: [golpe('Arranhão', 520, 9, 850, 3, 260), investida('Bote', 650, 19, 1000), finta(480), fogo('Respingo quente', 800, 14, 900)], pausaMs: [700, 1050] }],
},
```
Em `ondasColiseu.ts`, coloque `'gato-chuva'` logo depois de `'gato-telhado'` na lista (nos comuns).
</details>

---

## Desafio 14: Consertar o teste que ficou vermelho

**Objetivo:** depois do Desafio 13, o teste dos "80 comuns" falha. Faça o teste concordar com o jogo novo.

**Arquivo:** `tests/ondasColiseu.test.ts`, o teste `'80 comuns e 16 chefões, todos existem'`.

**Dica:** o teste diz `expect(COMUNS).toHaveLength(80)`. Agora são 81. Mas atenção: outros testes dessa mesma pasta usam posições fixas da lista (como `COMUNS.slice(76, 80)`); eles também podem reclamar. Vá consertando um por vez, lendo cada erro.

**Como testar:** `npx vitest run tests/ondasColiseu.test.ts` até ficar verde.

<details><summary>Ver a resposta</summary>

```ts
expect(COMUNS).toHaveLength(81);
```
Os outros testes com `slice` e números da ordem dependem do total (20 ondas de 4 viram 21, e os chefões mudam de posição). Se ficar cansativo, é um aviso: mexer na lista tem efeito dominó. **Um jeito esperto de evitar o efeito dominó**: pôr o seu inimigo **só no fim da lista de comuns**, ou desfazer tudo com `git restore .` e fazer o Desafio 13 de novo de outro jeito.
</details>

---

## Desafio 15: Criar um objeto novo na cidade (que fala quando você chega perto)

**Objetivo:** no Farol de Óstia, ponha um **diário do faroleiro** perto da janela, que mostra um texto quando você aperta o botão de falar.

**Arquivo:** `src/game/roma/farol.ts`, na lista `COISAS_FAROL`. Cada objeto tem: `id` (único), `andar` (onde: `'sala:farol-meio'` é a sala do meio da torre), `x` e `y` (a posição na sala) e `falas` (o que diz).

**Dica:** copie a linha do `'farol-janela'` e mude `id`, `x`, `y` e o `texto`. O `x`/`y` precisa cair em chão livre (não dentro da parede ou do móvel). Se o objeto não aparecer, tente números ao lado (`x: 2`, `x: 4`...). O `id` não pode repetir.

**Como testar:** `npm run dev`, vá até o Farol (no porto, fim do molhe) e entre. `npx vitest run tests/romaFarolDeOstia.test.ts` confere o farol.

<details><summary>Ver a resposta</summary>

```ts
{ id: 'farol-diario', andar: 'sala:farol-meio', x: 2, y: 4, falas: [{ quem: 'narrador', texto: 'O diário do faroleiro. Cada página diz só: "Acendi o fogo. Ninguém voltou." Hoje, alguém escreveu embaixo: "Eu voltei."' }] },
```
Se não aparecer, o `x`/`y` caiu em parede. Tente outro canto livre da sala.
</details>

---

# NÍVEL 4: Misturar vários arquivos

## Desafio 16: Dar um objeto que "abre" (uma coisa com falas em sequência)

**Objetivo:** faça o diário do Desafio 15 ter **duas falas seguidas** (uma do narrador e uma do faroleiro fantasma) e aparecer só **de noite**.

**Arquivos:** `src/game/roma/farol.ts` (seu objeto) e olhe `CoisaRoma` em `src/game/roma/romaNova.ts` (procure `export interface CoisaRoma`): os campos opcionais disponíveis, como `hora` (só existe em uma parte do dia) e `falas` (lista).

**Dica:** `falas` é uma lista: cada item é uma fala. O campo `quem` pode ser `'narrador'`, `'povo'` e outros (veja o tipo `Falante` em `src/game/historia/roteiro.ts`). O campo `hora` usa o tipo `Hora` do mesmo arquivo `romaNova.ts`: abra e veja os valores aceitos.

**Como testar:** `npm run dev` e espere anoitecer na cidade. `npm run typecheck` ajuda muito: se escrever um valor errado em `hora`, ele reclama na hora.

<details><summary>Ver a resposta</summary>

```ts
{ id: 'farol-diario', andar: 'sala:farol-meio', x: 2, y: 4, hora: 'noite', falas: [
  { quem: 'narrador', texto: 'O diário está aberto numa página nova. A tinta ainda está molhada.' },
  { quem: 'povo', texto: 'Se está lendo isto, ainda há luz. Mantenha o fogo aceso.' },
] },
```
Confira o valor exato de `hora` no tipo `Hora` (pode ser `'noite'` ou outro nome): o `typecheck` te diz se errou.
</details>

---

## Desafio 17: Escrever um teste seu

**Objetivo:** escreva um teste que garante que **toda fala do povo tem menos de 70 letras** (para não estourar o balão) e que o seu inimigo novo existe na lista das Ondas.

**Arquivo:** crie `tests/meu-primeiro-teste.test.ts`. Use como modelo `tests/romaConversas.test.ts` (o teste "as falas são curtas") e `tests/ondasColiseu.test.ts`.

**Dica:** a receita de um teste é: `describe` (o assunto) → `it` (o que deve ser verdade) → `expect` (a conferência). Importe o que precisa do jogo com `@/game/...` (a `@` aponta para a pasta `src`).

**Como testar:** `npx vitest run tests/meu-primeiro-teste.test.ts`. Para provar que o teste funciona de verdade, estrague de propósito (ponha uma fala de 100 letras no `PAPO`) e veja ele ficar vermelho. Depois conserte.

<details><summary>Ver a resposta</summary>

```ts
import { describe, expect, it } from 'vitest';
import { PAPO } from '@/game/roma/conversas';
import { LISTA_DAS_ONDAS } from '@/game/historia/ondasColiseu';
import { INIMIGOS } from '@/game/historia/inimigos';

describe('meu primeiro teste', () => {
  it('as conversas cabem no balão', () => {
    for (const [a, b] of PAPO) {
      expect(a.length).toBeLessThan(70);
      expect(b.length).toBeLessThan(70);
    }
  });

  it('todo mundo da lista das Ondas existe de verdade', () => {
    for (const id of LISTA_DAS_ONDAS) {
      expect(INIMIGOS[id], id).toBeDefined();
    }
  });
});
```
O segundo argumento do `expect(valor, id)` aparece na mensagem de erro e diz **qual** inimigo está faltando.
</details>

---

## Desafio 18: Dar um desenho em pixel ao seu inimigo

**Objetivo:** o Gato da Chuva usa o desenho do Gato de Ferro, mas com os olhos de outra cor, e entra de um jeito próprio no portão da arena.

**Arquivos:**
1. `src/features/coliseu/Luta.tsx`, o objeto `VISUAL` (veja `'gato-telhado'`: `{ grade: GATO_FERRO, paleta: { ...PALETA_GATO_FERRO, E: '#ffd04a' }, largura: 20 }`). A letra `E` da paleta é a cor dos olhos.
2. `src/game/acao/saidaPortao.ts`, o objeto `SAIDAS` (veja `'gato-telhado': S('salta', 'pose', 'poeira')`): o jeito de andar, a pose e a poeira.

**Dica:** copie a linha do gato e troque o nome e a cor do olho (`E`) para azul `#5ab0ff`. Em `SAIDAS`, os três textos são palavras que o código já conhece: use as que aparecem nas linhas ao redor (`'rasteja'`, `'cheira'`, `'faisca'` e outras).

**Como testar:** `npm run dev`, entre nas Ondas e espere o seu gato aparecer (ele está no meio da lista). Dica para chegar rápido: leve ele para o começo da lista, como no Desafio 8 (depois desfaça).

<details><summary>Ver a resposta</summary>

Em `Luta.tsx`:
```ts
'gato-chuva': { grade: GATO_FERRO, paleta: { ...PALETA_GATO_FERRO, E: '#5ab0ff' }, largura: 20 },
```
Em `saidaPortao.ts`:
```ts
'gato-chuva': S('salta', 'pose', 'agua'),
```
Se usar uma palavra que não existe (como `'agua'` se ela não existir ali), o `npm run typecheck` avisa. Olhe as palavras já usadas no arquivo.
</details>

---

## Desafio 19: Dar um ataque especial só do seu inimigo

**Objetivo:** nas Ondas, alguns inimigos têm um ataque próprio com nome em letras grandes, como "TELHAS CAINDO: SAIA DO TRIÂNGULO!". Faça o Gato da Chuva ter o seu: **"GOTEIRA: SAIA DAS POÇAS!"**.

**Arquivo:** `src/game/acao/ataquesProprios.ts`, o objeto `ATAQUES_PROPRIOS`. Veja a entrada `'gato-telhado'` (cerca da linha 211): ela tem `nome`, `cor`, `fx` (o efeito visual) e `partes` (as manchas de perigo no chão).

**Dica:** copie a entrada do gato-telhado. As `partes` são formas no chão que machucam; funções como `roda(...)` e `C(...)` desenham os círculos (leia as outras entradas para entender). Comece só mudando `nome`, `cor` e deixe `partes` igual.

**Como testar:** `npm run dev`, enfrente o gato nas Ondas e veja o aviso na tela. `npx vitest run tests/ondasAtaquesProprios.test.ts` confere os ataques.

<details><summary>Ver a resposta</summary>

```ts
'gato-chuva': {
  nome: 'GOTEIRA: SAIA DAS POÇAS!', cor: '#5ab0ff', fx: 'pedra',
  partes: (c) => roda(c.H, 1.3, 3, c.vez).map((p, k) => C(p, 0.9, k * 0.15)),
},
```
O teste de ataques próprios pode exigir que todo ataque tenha algo específico: leia a mensagem se ele ficar vermelho. Quer um efeito de verdade novo? Troque `fx` por outro valor que apareça em outras entradas (`'moeda'`, `'pedra'`...).
</details>

---

## Desafio 20 (CHEFE FINAL): Seu inimigo, completo, com teste

**Objetivo:** feche o seu projeto. O **Gato da Chuva** precisa:
1. existir em `inimigos.ts` (Desafio 13),
2. estar na lista das Ondas e o teste dos "80 comuns" concordar (Desafios 13 e 14),
3. ter desenho e saída (Desafio 18),
4. ter ataque próprio (Desafio 19),
5. ter um **teste novo** que confere: "o Gato da Chuva existe, está nas Ondas, é um comum (não é chefão) e tem pelo menos 3 ataques".

**Arquivos:** todos os de cima + `tests/meu-primeiro-teste.test.ts`.

**Dica:** o campo `chefao` só existe nos chefões; num inimigo comum ele é `undefined`. Os ataques ficam em `INIMIGOS['gato-chuva'].fases[0].ataques`. Rode **todos** os testes no final (`npx vitest run`) e o `npm run typecheck`. Se tudo ficar verde, você acabou de adicionar um inimigo de verdade ao jogo. Faça o `git commit`!

**Como testar:** `npx vitest run`, `npm run typecheck`, e jogue as Ondas até encontrar o seu gato. Se quiser ver ele logo, mude a ordem da lista temporariamente (Desafio 8) e depois desfaça só esse arquivo... mas cuidado: se você usar `git restore` no `ondasColiseu.ts` você também **perde** o gato que pôs nele. Por isso, faça `git commit` do Desafio 13 antes de brincar com a ordem!

<details><summary>Ver a resposta</summary>

O teste:
```ts
import { describe, expect, it } from 'vitest';
import { INIMIGOS } from '@/game/historia/inimigos';
import { COMUNS, CHEFOES, LISTA_DAS_ONDAS } from '@/game/historia/ondasColiseu';

describe('o Gato da Chuva', () => {
  const gato = INIMIGOS['gato-chuva'];

  it('existe e está nas Ondas como inimigo comum', () => {
    expect(gato).toBeDefined();
    expect(LISTA_DAS_ONDAS).toContain('gato-chuva');
    expect(COMUNS).toContain('gato-chuva');
    expect(CHEFOES).not.toContain('gato-chuva');
    expect(gato!.chefao).toBeFalsy();
  });

  it('tem pelo menos 3 ataques', () => {
    expect(gato!.fases[0]!.ataques.length).toBeGreaterThanOrEqual(3);
  });
});
```
Parabéns, você agora faz jogos de verdade: criou dados, arte, comportamento e teste. É exatamente assim que os programadores trabalham.
</details>

---

## Fechando o caderno

- Ficou com dúvida? Leia a mensagem de erro do terminal: ela quase sempre diz o arquivo e a linha.
- Errou feio? `git restore .` e comece de novo. Ninguém nunca acertou de primeira.
- Inventou um desafio novo? Escreva aqui no fim do caderno e passe adiante.

Boa sorte, Lucas!
