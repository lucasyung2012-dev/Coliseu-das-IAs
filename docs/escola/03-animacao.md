# Aula 3: Animação (o relógio e os quadros)

## A ideia: o caderninho de desenho animado

Sabe aquele caderninho em que cada página tem um desenho um pouquinho diferente, e quando você passa as
páginas rápido o bonequinho parece se mexer? Todo jogo funciona assim. Cada "página" se chama **quadro**
(em inglês, *frame*). O Coliseu tenta desenhar **60 quadros por segundo**. Rápido demais para o olho ver as
páginas separadas: parece movimento de verdade.

A cada quadro, o jogo faz sempre a mesma coisa, num ciclo sem fim:

1. **Lê os botões**: o que você está apertando agora?
2. **Atualiza as regras**: anda o gladiador, cai a gravidade, o golpe acerta, a vida desce.
3. **Desenha**: mostra tudo na posição nova.
4. Volta para o 1.

Isso se chama **laço do jogo** (*game loop*). É o coração de qualquer videogame.

## O relógio da luta

O laço da luta mora na tela da luta:

```tsx
629   // O relógio: 60 quadros por segundo.
630   useEffect(() => {
631     // parada também com o celular em pé (o aviso de virar cobre a tela)
632     if (pausado || ajuda || !modo || pausaExterna || (toque && emPe)) return;
633     let id = 0;
634     let antes = performance.now();
635     const quadro = (agora: number) => {
636       let dt = Math.max(0, Math.min(0.05, (agora - antes) / 1000));
637       antes = agora;
638       // PAUSA NO ACERTO (o "peso" do golpe): o tempo para um instante quando o golpe pega
639       if (agora < pausaAcerto.current.ate) dt = 0;
640       const e = intervaloRef.current ? { ...SEM_ENTRADA } : { ...entrada.current };
641       entrada.current.troca = null;
642       if (!cinemaRef.current && !apresentaRef.current)
643         setEstado((s) => {
644           if (dt === 0) return s;
645           const novo = passoAcao(s, e, dt);
```

(arquivo `src/features/acao/LutaAcao.tsx`, linhas 629 a 645)

Linha por linha:

- **Linha 630**: `useEffect` é um hook do React que diz "quando esta tela aparecer, comece isto". É aqui
  que o relógio é ligado.
- **Linha 632**: se o jogo estiver pausado, com a ajuda aberta, ou com o celular em pé, **não liga o
  relógio** (`return` = "pare aqui"). Por isso a luta congela quando você pausa!
- **Linha 634**: `performance.now()` é um cronômetro muito preciso do navegador (em milissegundos, ou seja,
  milésimos de segundo). Guardamos a hora de agora em `antes`.
- **Linha 635**: `quadro` é a função que vai rodar **a cada quadro**. Ela recebe `agora` (a hora deste quadro).
- **Linha 636**: o **`dt`**, a palavra mais importante desta aula. `dt` quer dizer "delta tempo": **quanto
  tempo passou desde o último quadro**, em segundos. Se o jogo está a 60 quadros por segundo, `dt` é mais ou
  menos `1/60` = 0,0167 segundo. O `Math.min(0.05, ...)` é uma trava: mesmo que o iPad engasgue, um quadro
  nunca avança mais que 0,05 segundo (senão o gladiador poderia "teletransportar" através da parede).
- **Linha 637**: o `agora` vira o `antes` do próximo quadro.
- **Linha 639**: a **pausa no acerto**! Quando um golpe pega, o tempo para um instante (`dt = 0`). Isso dá
  "peso" ao golpe: você sente a pancada. Jogos de luta profissionais fazem exatamente isso (chamam de
  *hit stop*).
- **Linha 640**: lê os botões apertados (`entrada.current`). Se for o intervalo das Ondas, finge que nada
  está apertado (`SEM_ENTRADA`).
- **Linha 645**: o passo mais importante: `passoAcao(s, e, dt)` pega a luta de agora (`s`), os botões (`e`)
  e o tempo que passou (`dt`), e devolve **a luta um tiquinho no futuro** (`novo`). Todas as regras da luta
  estão dentro do `passoAcao` (Aulas 4 e 5).

E o fim:

```tsx
661       id = requestAnimationFrame(quadro);
662     };
663     id = requestAnimationFrame(quadro);
664     return () => cancelAnimationFrame(id);
```

(arquivo `src/features/acao/LutaAcao.tsx`, linhas 661 a 664)

- **`requestAnimationFrame(quadro)`** quer dizer: "navegador, quando você for desenhar a próxima vez, chame
  a função `quadro`". E dentro de `quadro` (linha 661) ela pede de novo, e de novo... é assim que o ciclo
  nunca para. O navegador chama umas 60 vezes por segundo (em telas rápidas, até 120).
- **Linha 664**: quando você sai da tela da luta, o `cancelAnimationFrame` desliga o relógio. Senão ele
  continuaria rodando escondido, gastando bateria.

## Por que o `dt` é tão importante?

Imagine que o gladiador anda **3,9 por segundo** (é a velocidade do Cassius, em `golpes.ts`, linha 51). A
cada quadro ele anda `velocidade x dt`:

- num iPad rápido (60 quadros): 3,9 x 0,0167 = 0,065 por quadro, 60 vezes = 3,9 por segundo;
- num celular lento (30 quadros): 3,9 x 0,033 = 0,13 por quadro, 30 vezes = 3,9 por segundo.

Mesma velocidade nos dois! Sem o `dt`, no celular lento o gladiador andaria na metade da velocidade. O
comentário do `motor.ts` diz isso na linha 57: "Funções puras (o tempo entra pelo `dt`), para dar para
testar sem tela".

## A gravidade: física de verdade em 3 linhas

O pulo usa a mesma física que a escola ensina (só que mais simples):

```ts
79 const GRAVIDADE = 26;
```

(arquivo `src/game/acao/motor.ts`, linha 79)

Quando você aperta pular, o gladiador ganha uma **velocidade para cima** (`h.vy = g0.pulo;`, linha 2825:
para o Cassius, 9). Depois, a cada quadro:

```ts
2834   h.vy -= GRAVIDADE * dt;
```

```ts
2856   h.y += h.vy * dt;
2857   if (h.y <= 0) {
```

(arquivo `src/game/acao/motor.ts`, linhas 2834, 2856 e 2857)

- **Linha 2834**: a gravidade **tira** um pouco da velocidade para cima a cada quadro (`-=` quer dizer
  "diminua"). Ele sobe cada vez mais devagar, para no alto, e começa a cair cada vez mais rápido.
- **Linha 2856**: a altura (`y`) muda conforme a velocidade (`+=` quer dizer "aumente").
- **Linha 2857**: se a altura chegou em 0 ou menos (`<= 0`), ele **pousou** no chão. Aí o código zera a
  velocidade, marca `noChao = true` e, se ele caiu forte, solta poeira.

Resultado: o pulo faz uma curva bonita (uma **parábola**), igual a uma bola jogada para cima.

## Animação no 3D: o pulinho do passo

Na Roma 3D, os bonecos são desenhos em pé. Para parecer que andam, o corpo dá um **pulinho** a cada passo:

```ts
42   const onda = Math.sin(mem.fase + j.semente);
43   const pulinho = j.andando && !j.pulo ? onda * onda * (j.correndo ? 0.075 : 0.045) : 0;
44   const pisando = j.andando && !j.pulo ? 1 - onda * onda : 0;
45   const amassa = 1 - pisando * 0.025;
46   corpo.scale.set(fino * (1 + pisando * 0.015), amassa, 1);
47   corpo.position.y = j.pulo + pulinho;
```

(arquivo `src/features/roma/andar3d.ts`, linhas 42 a 47)

- **Linha 42**: `Math.sin` é o **seno**, uma função que faz uma onda: sobe, desce, sobe, desce, para
  sempre. Perfeita para coisas que repetem, como passos. A `fase` vai aumentando enquanto ele anda.
- **Linha 43**: o pulinho é a onda **ao quadrado** (`onda * onda`). Por quê? O comentário das linhas 38 a 41
  conta: você reclamou que "o andar tá meio wobbly, desengonçado". O jeito antigo batia no chão com um tranco;
  ao quadrado, ele chega e sai do chão devagarinho. Correndo, o pulinho é maior (0,075 em vez de 0,045).
- **Linhas 44 a 46**: quando o pé pisa, o corpo **amassa** um tiquinho (fica 2,5% mais baixo e um pouco
  mais largo). É um truque clássico de animação chamado "achatar e esticar" (*squash and stretch*).
- **Linha 47**: põe o corpo na altura certa.

## Bônus: o replay

Repare nas linhas 651 a 656 do `LutaAcao.tsx`: a cada quadro, a luta nova é guardada numa lista
(`gravacao`), e o que tem mais de 4 segundos é jogado fora (`g.shift()`). É isso que deixa ver o **replay**
dos últimos segundos da luta! Como cada quadro é uma "foto" completa da luta, basta mostrar as fotos de novo.

---

## Experimente você mesmo

Deixe a gravidade da Lua.

1. Abra `src/game/acao/motor.ts`, linha 79.
2. Troque `const GRAVIDADE = 26;` por `const GRAVIDADE = 8;`.
3. Rode o jogo, entre numa luta e pule. O gladiador vai flutuar bem alto e cair devagar!
4. Agora tente `60`: pulo de pulga, rapidinho.
5. Volte ao normal com `git checkout -- src/game/acao/motor.ts`.

(Se você rodar os testes com a gravidade mudada, algum teste pode reclamar. Isso é bom: é o robô
percebendo que a luta mudou. Aula 13.)

---

## Perguntas de revisão

1. O que é o `dt` e por que ele deixa o jogo com a mesma velocidade em aparelhos rápidos e lentos?
2. O que o `requestAnimationFrame` faz?
3. Por que o tempo para um instantinho quando um golpe acerta?

<details>
<summary>Respostas</summary>

1. É quanto tempo passou desde o último quadro (em segundos). Tudo que se mexe é multiplicado pelo `dt`: num
   aparelho lento os quadros demoram mais, mas cada um anda mais, e no fim do segundo dá a mesma distância.
2. Pede para o navegador chamar a nossa função na próxima vez que ele for desenhar a tela. Chamando de novo
   dentro da função, vira um ciclo sem fim (o laço do jogo).
3. É a **pausa no acerto** (*hit stop*): dá "peso" ao golpe, para você sentir a pancada.

</details>

---

[Aula anterior](02-desenho-em-pixel.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 4](04-luta-vida-e-dano.md)
