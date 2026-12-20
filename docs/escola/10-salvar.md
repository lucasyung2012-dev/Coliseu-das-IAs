# Aula 10: Salvar o jogo

## A ideia: o navegador tem uma gavetinha

Quando você fecha o jogo e abre amanhã, como ele lembra do seu capítulo, das engrenagens, do equipamento?

O navegador tem uma **gavetinha** para cada site, chamada **`localStorage`** ("armazenamento local"). Ela
guarda **textos**, cada um com uma **etiqueta** (uma "chave"). Fechar o navegador não apaga; desligar o iPad
não apaga. É como um caderno que fica na mochila do site.

Ela só tem dois comandos principais:

- `localStorage.setItem('etiqueta', 'texto')`: guarda;
- `localStorage.getItem('etiqueta')`: lê.

## A etiqueta do save

```ts
64 const CHAVE = 'coliseu.progresso.v1';
```

(arquivo `src/game/progresso.ts`, linha 64)

Todo o progresso (troféus, XP, partidas do Arcade **e todos os saves da História**) fica numa etiqueta só:
`coliseu.progresso.v1`. O `v1` quer dizer "versão 1" do formato.

## Do objeto para o texto: JSON

A gavetinha só guarda texto, mas o save é um **objeto** cheio de coisas (números, listas, outros objetos).
Como guardar? Transformando em **JSON**, um jeito de escrever objetos como texto. Um save da História em JSON
fica mais ou menos assim (exemplo inventado, encurtado):

```json
{
  "id": "h-1765000000000-ab12",
  "gladiador": "claude",
  "capitulo": 3,
  "cena": 5,
  "concluidos": [1, 2],
  "pecas": 14,
  "equipamento": ["bracelete", "escudo-reforcado"],
  "emblemas": { "cassius": ["fornalha"] },
  "ondas": { "recorde": 12, "dia": "2026-12-19" }
}
```

- `JSON.stringify(objeto)` transforma o objeto em texto (para guardar);
- `JSON.parse(texto)` transforma o texto de volta em objeto (para usar).

Cada campo desses está descrito no molde `SaveHistoria` (arquivo `src/game/historia/saves.ts`, linhas 15 a
67), com um comentário explicando cada um. Por exemplo, a linha 31 é `equipamento?: Equipamento[];`.

## Gravar

```ts
116 function gravar(novo: Progresso) {
117   atual = novo;
118   try {
119     localStorage.setItem(CHAVE, JSON.stringify(novo));
120   } catch {
121     /* sem armazenamento: fica só na memória */
122   }
123   ouvintes.forEach((f) => f());
124 }
```

(arquivo `src/game/progresso.ts`, linhas 116 a 124)

- **Linha 117**: guarda o progresso na memória (a variável `atual`), para ler rápido depois.
- **Linha 118**: `try` quer dizer "**tente**". Algumas coisas podem dar errado: o modo anônimo do navegador
  às vezes não deixa usar a gavetinha, ou ela pode estar cheia.
- **Linha 119**: transforma em texto e guarda com a etiqueta.
- **Linhas 120 a 122**: `catch` = "se deu errado, **pegue** o erro aqui". Sem o `try/catch`, o erro
  quebraria o jogo inteiro (tela branca!). Com ele, o jogo continua; só não fica guardado.
- **Linha 123**: avisa todo mundo que estava "ouvindo" (as telas) que o progresso mudou. É assim que o
  número de engrenagens na tela atualiza sozinho.

E toda mudança do jogador passa por aqui:

```ts
127 function salvar(novo: Progresso) {
128   gravar({ ...novo, atualizadoEm: new Date().toISOString() });
129   aoMudarOuvintes.forEach((f) => f());
130 }
```

(arquivo `src/game/progresso.ts`, linhas 127 a 130)

- **Linha 128**: carimba **a hora** da mudança (`atualizadoEm`). Isso vai ser muito importante na nuvem
  (Aula 11): é como o Dropbox decide qual cópia é a mais nova.
- **Linha 129**: avisa a sincronização (que manda para o Dropbox).

## Ler

```ts
 98 function ler(): Progresso {
 99   try {
100     const bruto = localStorage.getItem(CHAVE);
101     return (bruto && validarProgresso(JSON.parse(bruto))) || progressoInicial();
102   } catch {
103     return progressoInicial();
104   }
105 }
```

(arquivo `src/game/progresso.ts`, linhas 98 a 105)

- **Linha 100**: lê o texto da gavetinha (`bruto`, porque ainda está "cru").
- **Linha 101**: se tem texto, transforma em objeto (`JSON.parse`) e **confere** (`validarProgresso`). Se não
  tem nada (primeira vez) ou se está estragado, começa do zero (`progressoInicial()`).
- **Linhas 102 a 104**: se o texto estiver tão estragado que o `JSON.parse` der erro, também não quebra.

## Conferir e completar: o porteiro do save

```ts
83 export function validarProgresso(bruto: unknown): Progresso | null {
84   const p = bruto as Partial<Progresso> | null;
85   if (!p || p.versao !== 1 || !p.iaAtual || !IAS.includes(p.iaAtual)) return null;
86   return {
87     ...progressoInicial(),
88     ...p,
89     trofeus: { ...zerado(), ...p.trofeus },
90     xp: { ...zerado(), ...p.xp },
```

(arquivo `src/game/progresso.ts`, linhas 83 a 90)

- **Linha 83**: `unknown` = "não sei o que é". Pode vir qualquer coisa da gavetinha ou da nuvem.
- **Linha 85**: confere o básico: é da versão 1? Tem um gladiador válido? Se não, `null` (inválido).
- **Linhas 87 e 88**: o truque de **completar**: começa com um progresso novinho (`...progressoInicial()`) e
  **por cima** coloca o que veio (`...p`). O que o save antigo não tinha, fica com o valor padrão. O que ele
  tinha, fica com o valor dele.
- **Linha 89**: a mesma coisa para os troféus: se um save antigo não tinha troféu de algum gladiador, ganha 0.

## Por que NUNCA apagar nem quebrar o save de alguém

Esta é uma das regras mais sérias do projeto (e é sua: "nunca mexa nos saves de ninguém"). Pense: alguém
jogou 20 horas. Se uma mudança no código fizer o save dele não abrir, **20 horas somem**. Não tem botão de
desfazer para isso. Por isso o projeto tem três cuidados:

### 1. Campo novo sempre opcional

Repare no `?` em quase todos os campos do `SaveHistoria`: `pecas?: number;`, `equipamento?: Equipamento[];`,
`ondas?: {...}`. O `?` quer dizer "**pode não ter**". Um save de novembro não tinha `ondas` (as Ondas nem
existiam!). E o código sempre lê com cuidado: `save.ondas?.recorde ?? 0` ("se tiver ondas, o recorde; se
não, 0"). O comentário da função `pagarMissao` diz isso com todas as letras:

```ts
196  * Fez a 2ª ou a 3ª missão de um foragido na Roma nova (id "missao-foragido-x-2", ver roma/missoes.ts): guarda e dá
197  * as peças da missão (uma vez cada). Campo novo e opcional: save antigo continua igual.
```

(arquivo `src/game/historia/saves.ts`, linhas 196 e 197)

### 2. Quando a ordem muda, o save é "consertado"

Às vezes uma cena nova entra no meio de um capítulo. Aí a cena 6 de antes virou a cena 7! Um save parado na
cena 6 ia pular para o lugar errado. A função `ajustarOrdem` conserta:

```ts
115   // 3: a fuga do mercado entrou no capítulo 2 antes da luta no mercado (que era a cena 6).
116   if (ordem < 3 && cassius && s.capitulo === 2 && cena >= 6) cena += 1;
```

(arquivo `src/game/historia/saves.ts`, linhas 115 e 116)

"Se o save é de antes da versão 3 da ordem, é do Cassius, está no capítulo 2 e na cena 6 ou depois: anda uma
cena para a frente." Cada mudança de ordem ganha uma linha dessas, e o save guarda em que versão está
(`ordem`, linha 66). O save novo já nasce na versão atual (`ORDEM_ATUAL = 13`, linha 140). Isso se chama
**migração**: levar o save velho para o formato novo, sem perder nada.

### 3. Apagar só com confirmação

```ts
210 /** Apaga um save do modo História (a tela pede confirmação antes). */
211 export function apagarSaveHistoria(id: string) {
```

(arquivo `src/game/progresso.ts`, linhas 210 e 211)

A única função que apaga um save só é chamada **depois** que o jogador confirma na tela. E repare que ela
apaga **pelo `id`** (aquele código `h-1765000000000-ab12`), nunca pela posição na lista. Se apagasse "o
terceiro save" e a lista mudasse de ordem, apagaria o save errado!

## O `id` do save

```ts
91   return { id: `h-${agora.getTime()}-${Math.random().toString(36).slice(2, 6)}`, gladiador, capitulo: 1, cena: 0, concluidos: [], criadoEm: quando, atualizadoEm: quando, ordem: ORDEM_ATUAL };
```

(arquivo `src/game/historia/saves.ts`, linha 91)

O `id` junta `h-`, a hora exata em milissegundos (`agora.getTime()`) e 4 letras sorteadas. Dois saves criados
no mesmo milissegundo ainda teriam letras diferentes. É o "RG" do save: com ele, o iPad e o computador sabem
que estão falando do mesmo save (Aula 11).

---

## Experimente você mesmo

Espie o seu save (sem mexer!).

1. Rode o jogo no Chrome do computador e jogue um pouquinho da História.
2. Aperte `F12` (abre as ferramentas do desenvolvedor), vá na aba **Application** (ou "Aplicativo"), depois
   **Local Storage**, e clique no endereço do jogo.
3. Procure a etiqueta `coliseu.progresso.v1`. Clique nela e veja o seu save em JSON! Ache o `capitulo`, as
   `pecas` e o `equipamento`.
4. Na aba **Console**, digite: `JSON.parse(localStorage.getItem('coliseu.progresso.v1')).historia.length`
   e aperte Enter. Ele diz quantos saves da História você tem.

**Só olhe, não edite**: editar à mão pode estragar o save. (Se quiser testar, crie um save novo de teste.)

---

## Perguntas de revisão

1. Por que o save é transformado em JSON antes de ir para o `localStorage`?
2. Para que serve o `try { ... } catch { ... }` na função `gravar`?
3. Por que todo campo novo do save tem `?` (é opcional)?

<details>
<summary>Respostas</summary>

1. Porque o `localStorage` só guarda texto, e o save é um objeto. O JSON transforma o objeto em texto (e
   `JSON.parse` faz o caminho de volta).
2. Para o jogo não quebrar se o navegador não deixar guardar (modo anônimo, gavetinha cheia). Ele continua
   funcionando, só não guarda.
3. Porque os saves antigos não têm aquele campo. Com o `?`, o código sabe que pode faltar e usa um valor
   padrão, e o save antigo continua abrindo.

</details>

---

[Aula anterior](09-equipamento-e-mochila.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 11](11-nuvem-dropbox.md)
