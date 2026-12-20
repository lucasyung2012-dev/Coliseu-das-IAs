# Aula 9: Equipamento, emblemas e mochila (como equipar alguma coisa)

## A ideia: equipar é escrever um nome numa lista

Quando você equipa o Escudo Reforçado, parece que o gladiador "vestiu" alguma coisa. Mas por dentro, só
aconteceu isto: o nome `'escudo-reforcado'` foi **escrito numa lista** dentro do seu save. Só isso!

Depois, quando a luta começa, o jogo **lê a lista** e pergunta: "tem o escudo? Então +1 de defesa". É como
uma ficha de RPG de papel: você anota "Escudo" no espaço de equipamento, e na hora da luta olha a ficha.

O caminho completo é assim:

```
ferreiro forja  ->  nome entra na lista do save  ->  atributos somam  ->  a luta usa os atributos
```

Vamos seguir cada passo no código.

## Passo 1: o que existe para equipar

```ts
70 export type Equipamento = 'bracelete' | 'escudo-reforcado' | 'capa-vermelha' | 'peitoral' | 'elmo-brutus';
```

```ts
73 export const FERREIRO: { id: Equipamento; nome: string; icone: string; custo: number; efeito: string }[] = [
74   { id: 'bracelete', nome: 'Bracelete de bronze', icone: 'corrente', custo: 6, efeito: '+1 Força' },
75   { id: 'escudo-reforcado', nome: 'Escudo reforçado', icone: 'escudo', custo: 8, efeito: '+1 Defesa' },
76   { id: 'capa-vermelha', nome: 'Capa vermelha', icone: 'capa', custo: 8, efeito: '+1 Carisma (a plateia te ama)' },
77   { id: 'peitoral', nome: 'Peitoral de engrenagens', icone: 'engrenagem', custo: 12, efeito: '+20 Vida' },
78 ];
```

(arquivo `src/game/historia/saves.ts`, linhas 70 e 73 a 78)

- **Linha 70**: o `type` diz quais nomes valem. O `|` quer dizer "OU": um equipamento é `'bracelete'` OU
  `'escudo-reforcado'` OU... Se alguém escrever `'escudo-reforsado'` (errado), o TypeScript avisa na hora!
  Esse tipo de proteção evita bugs muito chatos.
- **Linhas 73 a 78**: a **vitrine do ferreiro**: cada peça com nome, ícone de pixel, preço em engrenagens
  (`custo`) e o texto do que ela faz (`efeito`). A tela do ferreiro só lê esta lista e desenha um cartão
  para cada uma.

## Passo 2: forjar (comprar)

```ts
250 export function forjar(s: SaveHistoria, id: Equipamento): SaveHistoria {
251   const item = FERREIRO.find((f) => f.id === id);
252   const eq = s.equipamento ?? [];
253   if (!item || eq.includes(id) || (s.pecas ?? 0) < item.custo) return s;
254   return { ...s, pecas: (s.pecas ?? 0) - item.custo, equipamento: [...eq, id] };
255 }
```

(arquivo `src/game/historia/saves.ts`, linhas 250 a 255)

- **Linha 250**: recebe o save (`s`) e o que quer forjar (`id`). Devolve **um save novo**.
- **Linha 251**: `.find(...)` procura na vitrine a peça com esse `id`.
- **Linha 252**: a lista do que já tem (ou uma lista vazia `[]`, se for um save antigo sem essa lista).
- **Linha 253**: três motivos para **não** forjar:
  - a peça não existe (`!item`);
  - você **já tem** (`eq.includes(id)`): não dá para ter dois escudos;
  - as engrenagens **não dão** (`pecas < custo`).
  Em qualquer um desses, devolve o save **do jeito que estava** (`return s`).
- **Linha 254**: deu certo! Um save novo com menos engrenagens e o nome novo **no fim da lista**
  (`[...eq, id]`).

### Por que "um save novo" e não mudar o antigo?

Repare: a linha 254 não faz `s.pecas = s.pecas - 6`. Ela cria uma **cópia** com as mudanças (os `...s`
copiam tudo de `s`). Isso se chama **imutabilidade** ("não mudar"). Por quê? Porque o React percebe a
mudança comparando o save velho com o novo: se fossem o mesmo objeto, ele não saberia que precisa redesenhar.
E também fica muito mais fácil de testar: o save velho continua igualzinho, dá para comparar os dois.

## Passo 3: os atributos somam o equipamento

```ts
149 export function atributosDoSave(s: SaveHistoria): AtributosLuta {
150   const t = s.treinos ?? {};
151   const eq = s.equipamento ?? [];
152   const tem = (e: Equipamento) => (eq.includes(e) ? 1 : 0);
153   return {
154     vida: ATRIBUTOS_INICIAIS.vida + (t.vida ?? 0) * 10 + tem('peitoral') * 20 + tem('elmo-brutus') * 20,
155     forca: ATRIBUTOS_INICIAIS.forca + (t.forca ?? 0) + tem('bracelete'),
156     defesa: ATRIBUTOS_INICIAIS.defesa + (t.defesa ?? 0) + tem('escudo-reforcado') + tem('elmo-brutus'),
157     carisma: ATRIBUTOS_INICIAIS.carisma + (t.carisma ?? 0) + tem('capa-vermelha'),
```

(arquivo `src/game/historia/saves.ts`, linhas 149 a 157)

- **Linha 152**: uma função pequena e esperta: `tem('peitoral')` devolve **1** se você tem o peitoral e
  **0** se não tem. Por que número e não sim/não? Porque aí dá para **multiplicar**!
- **Linha 154**: a vida = a vida inicial (100) + 10 por treino de vida + **20 se tiver o peitoral**
  (`tem('peitoral') * 20`: 1 x 20 = 20, ou 0 x 20 = 0) + 20 se tiver o elmo do Brutus.
- **Linha 155**: a força = 1 + treinos + 1 se tiver o bracelete.
- **Linha 156**: a defesa = 1 + treinos + escudo + elmo (o elmo do Brutus dá vida **e** defesa).

## Passo 4: a luta usa os atributos

Na hora da luta, a tela passa os atributos para o motor (arquivo `src/features/acao/LutaAcaoHistoria.tsx`,
linhas 124 a 136, onde aparecem `vida: atributos.vida`, `forca: atributos.forca`, `defesa: atributos.defesa`).
E o motor transforma em multiplicadores:

```ts
862     mult: { dano: 1 + ((o.forca ?? 1) - 1) * 0.2, defesa: 1 + ((o.defesa ?? 1) - 1) * 0.15 },
```

(arquivo `src/game/acao/motor.ts`, linha 862)

- Cada ponto de **força** acima de 1 dá **+20% de dano**. Com o bracelete (força 2): `1 + (2 - 1) x 0.2 = 1.2`.
- Cada ponto de **defesa** acima de 1 dá **+15% de defesa**. Com o escudo (defesa 2): `1.15`.

E lembra das Aulas 4 e 5? O dano que você dá é multiplicado por `s.mult.dano` (linha 1018) e o dano que você
leva é **dividido** por `s.mult.defesa` (linha 1591). Fechou o ciclo! O nome escrito na lista virou dano a
mais na luta.

## Os emblemas: equipar com limite

Os emblemas (as peças raras dos chefões) funcionam parecido, mas com uma regra: cada gladiador usa **no
máximo 2**, e um emblema só pode estar em **um** gladiador por vez:

```ts
355 export function equiparEmblema(s: SaveHistoria, quem: Quem, rara: string): SaveHistoria {
356   if (!EMBLEMAS[rara] || !(s.raras ?? []).includes(rara)) return s;
357   const e: Partial<Record<Quem, string[]>> = {};
358   for (const q of ['cassius', 'octavius', 'helios'] as Quem[]) e[q] = (s.emblemas?.[q] ?? []).filter((r) => r !== rara || q === quem);
359   const meus = e[quem]!;
360   if (meus.includes(rara)) e[quem] = meus.filter((r) => r !== rara);
361   else e[quem] = [...meus, rara].slice(-MAX_EMBLEMAS);
362   return { ...s, emblemas: e };
363 }
```

(arquivo `src/game/historia/arvore.ts`, linhas 355 a 363)

- **Linha 356**: só equipa se o emblema existe **e** você ganhou essa peça (`s.raras`).
- **Linha 358**: para cada um dos três, copia a lista de emblemas dele, **tirando esse emblema** (a não ser
  que seja de quem está equipando). Assim, se o Octavius usava, ele "passa" para o Cassius.
- **Linha 360**: se quem está equipando **já usa**, tocar de novo **tira** (um botão que liga e desliga).
- **Linha 361**: senão, coloca no fim da lista, e `.slice(-MAX_EMBLEMAS)` fica só com os **2 últimos**. Se
  já tinha 2, o mais antigo sai sozinho. Que jeito curto de fazer um limite!
- **Linha 362**: o save novo.

E na luta? O motor pergunta "tem este poder?" com a função `tem` (arquivo `src/game/acao/motor.ts`, linha
691). Por exemplo, o emblema da Fornalha:

```ts
941   if (resposta === 'forte' && emblemaAge(s, 'fornalha', i.x)) dano *= 1.2;
```

(arquivo `src/game/acao/motor.ts`, linha 941)

"Se foi um golpe **forte** e ele está com o emblema da Fornalha: dano 20% maior". E a função `emblemaAge`
(linhas 703 a 707) ainda mostra na tela "EMBLEMA: ..." para você ver que ele funcionou.

## A mochila

A mochila é a tela que mostra tudo isso. Você pediu: "um botão tipo mochila, que dá pra ver lá dentro o
caderno, a peça, os emblemas e o equipamento" (comentário das linhas 19 a 23 de `src/features/roma/Mochila.tsx`).
As abas são uma lista:

```ts
25 const ABAS: { id: Aba; nome: string; icone: string }[] = [
26   { id: 'caderno', nome: 'CADERNO', icone: 'livro' },
27   // 10/12/2026: os objetos da história (chaves, a engrenagem, cartas, lembranças, o que é para entregar)
28   { id: 'objetos', nome: 'OBJETOS', icone: 'chave' },
29   // 10/12/2026: o que me pediram (pedidosAtivos), cada pedido com o rosto de quem pediu
30   { id: 'pedidos', nome: 'PEDIDOS', icone: 'balao' },
31   { id: 'pecas', nome: 'PEÇAS', icone: 'engrenagem' },
32   { id: 'emblemas', nome: 'EMBLEMAS', icone: 'estrela' },
33   { id: 'equipamento', nome: 'EQUIPAMENTO', icone: 'escudo' },
34 ];
```

(arquivo `src/features/roma/Mochila.tsx`, linhas 25 a 34)

Para adicionar uma aba, você escreve mais uma linha aqui (e desenha o que ela mostra). E quando você toca no
botão de um gladiador na aba dos emblemas, o código da linha 570 faz:

```tsx
570                                 onGravar(equiparEmblema(save, q, r));
```

(arquivo `src/features/roma/Mochila.tsx`, linha 570)

Leia de dentro para fora: `equiparEmblema(save, q, r)` faz o save novo, e `onGravar(...)` **guarda** esse
save (Aula 10). A tela (mochila) só aperta o botão; quem sabe a regra é o `arvore.ts`.

---

## Experimente você mesmo

Crie um equipamento novo no ferreiro: a **Sandália Veloz**.

1. Em `src/game/historia/saves.ts`, linha 70, adicione `| 'sandalia'` no fim do tipo:
   `export type Equipamento = 'bracelete' | 'escudo-reforcado' | 'capa-vermelha' | 'peitoral' | 'elmo-brutus' | 'sandalia';`
2. Na vitrine (depois da linha 77), adicione:
   `{ id: 'sandalia', nome: 'Sandália veloz', icone: 'esquiva', custo: 3, efeito: '+1 Força (rascunho)' },`
3. Na linha 155, some a sandália na força: `... + tem('bracelete') + tem('sandalia'),`
4. Rode `npx tsc -b` para o TypeScript conferir se está tudo certo. Rode o jogo e vá ao ferreiro do Ludus.
5. Quando terminar de brincar, volte com `git checkout -- src/game/historia/saves.ts`.

(Atenção: só teste num save de teste! Um save que forjou a sandália guarda o nome `'sandalia'`. Se você
desfizer o código, esse nome fica lá sem significado. Isso é exatamente o assunto da próxima aula.)

---

## Perguntas de revisão

1. O que acontece "por dentro" quando você equipa o escudo reforçado?
2. Por que `tem('peitoral')` devolve 1 ou 0 em vez de sim ou não?
3. Como o `.slice(-MAX_EMBLEMAS)` garante que ninguém usa mais de 2 emblemas?

<details>
<summary>Respostas</summary>

1. O nome `'escudo-reforcado'` é escrito na lista `equipamento` do save. Na luta, `atributosDoSave` vê o nome
   e soma +1 de defesa, que vira `mult.defesa` 15% maior.
2. Para dar para multiplicar: `tem('peitoral') * 20` dá 20 com o peitoral e 0 sem.
3. `.slice(-2)` pega só os 2 últimos itens da lista. Se você coloca um terceiro, o mais antigo (o primeiro)
   fica de fora.

</details>

---

[Aula anterior](08-andar-colisao-camera.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 10](10-salvar.md)
