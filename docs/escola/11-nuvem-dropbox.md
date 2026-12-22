# Aula 11: A nuvem (Dropbox e login)

> **Atenção (22/12/2026):** o Dropbox saiu do jogo. Hoje a nuvem é o **Google Drive** (`src/services/googleDrive.ts`
> e o robô em `worker/`). Esta aula continua valendo para as ideias (o `progresso.json`, juntar as cópias, esperar
> antes de enviar), mas o arquivo `dropbox.ts` não existe mais.

## A ideia: o save viaja entre o iPad e o computador

O `localStorage` (Aula 10) fica **dentro de um aparelho só**. Se você joga no iPad e depois abre no
computador, o computador não sabe de nada. A solução: guardar uma cópia na **nuvem**, que é só um jeito
chique de dizer "no computador de outra empresa, pela internet". No Coliseu, essa empresa é o **Dropbox**.

O jogo guarda **um arquivo** na sua pasta do Dropbox: `progresso.json`, com o mesmo JSON da Aula 10.

```ts
14 const ARQUIVO = 'progresso.json';
```

(arquivo `src/game/conta.ts`, linha 14)

E o jogo só enxerga **uma pasta**, nunca o resto do seu Dropbox: o comentário das linhas 6 e 7 de
`src/services/dropbox.ts` explica que o app foi registrado com acesso "App folder" (só a pasta
`Aplicativos/<nome do app>`). Mesmo que alguém quisesse, o jogo não consegue ver suas outras coisas.

## O login: a pulseira do clube

Como o Dropbox sabe que é **você** e que você **deixou** o jogo mexer na pasta? Com um login chamado
**OAuth**. Pense num clube com piscina:

1. Você (o jogo) chega na porta do clube e diz: "quero entrar na piscina do Lucas".
2. O porteiro (o Dropbox) **não confia no jogo**. Ele pede para o **Lucas** aparecer e dizer a senha. Repare:
   você digita a senha **no site do Dropbox**, nunca dentro do jogo. **O jogo nunca vê a sua senha.**
3. O Lucas diz "pode deixar o jogo entrar". O porteiro dá ao jogo uma **pulseira** (um **token**: um código
   comprido).
4. Daí em diante, o jogo mostra a pulseira para entrar, sem precisar de senha.

O Coliseu ainda usa duas pulseiras:

- a **pulseira do dia** (*token de acesso*): vale umas 4 horas. É a que abre a pasta;
- a **pulseira de renovação** (*refresh token*): vale muito tempo. Ela não abre a pasta, mas serve para pegar
  uma pulseira do dia nova quando a velha vence. Assim você não precisa fazer login toda hora no iPad.

## Passo 1: abrir o login

```ts
57 export async function abrirLogin(chave: string, modo: ModoLogin): Promise<void> {
58   const verificador = aleatorio(48);
59   const estado = aleatorio(16);
60   const redirect = modo === 'voltar' ? enderecoDeVolta() : '';
61   localStorage.setItem(PENDENTE, JSON.stringify({ verificador, estado, modo, redirect } satisfies Pendente));
62   const q = new URLSearchParams({
63     client_id: chave,
64     response_type: 'code',
65     code_challenge: await desafio(verificador),
66     code_challenge_method: 'S256',
67     token_access_type: 'offline',
68   });
69   if (modo === 'voltar') {
70     q.set('redirect_uri', redirect);
71     q.set('state', estado);
72     location.assign(`${AUTH_URL}?${q}`);
```

(arquivo `src/services/dropbox.ts`, linhas 57 a 72)

- **Linha 57**: `async` quer dizer que a função **espera** coisas que demoram (veja o bônus no fim desta aula).
- **Linha 58**: inventa um **segredo sorteado** (o `verificador`), com 48 bytes aleatórios. Só o jogo sabe.
- **Linha 59**: inventa outro código sorteado, o `estado` (já explico para que serve).
- **Linha 61**: guarda os dois na gavetinha, porque o jogo vai **sair da página** e voltar depois.
- **Linhas 62 a 68**: monta o pedido para o Dropbox:
  - `client_id`: o "nome" do jogo no Dropbox (a chave do app; ela é pública, não é senha);
  - `response_type: 'code'`: "me devolva um código";
  - `code_challenge`: o **desafio**: o segredo passado por uma "máquina de embaralhar" (veja abaixo);
  - `token_access_type: 'offline'`: "quero a pulseira de renovação também".
- **Linha 72**: `location.assign(...)` **leva você para o site do Dropbox**. Lá você faz o login.

### O desafio (PKCE): o truque do cadeado

```ts
34 async function desafio(verificador: string): Promise<string> {
35   const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador));
36   return b64url(new Uint8Array(hash));
37 }
```

(arquivo `src/services/dropbox.ts`, linhas 34 a 37)

`SHA-256` é uma **máquina de embaralhar** de mão única: você coloca um texto e sai uma "impressão digital".
É fácil ir do segredo para a impressão digital, mas **impossível** fazer o caminho de volta.

O jogo manda para o Dropbox só a **impressão digital**. Depois, para trocar o código pela pulseira, manda o
**segredo de verdade**. O Dropbox embaralha o segredo e confere: bateu com a impressão digital? Então é o
mesmo jogo que começou o login. Se um espião pegasse o código no meio do caminho, não teria o segredo, e não
conseguiria a pulseira. Esse truque se chama **PKCE** (lê-se "pixi").

## Passo 2: voltar do Dropbox

Depois do login, o Dropbox manda você de volta para o jogo com `?code=...` no endereço:

```ts
82 export function capturarVolta(): void {
83   try {
84     const q = new URLSearchParams(location.search);
85     const code = q.get('code');
86     const state = q.get('state');
87     const error = q.get('error');
88     if (!code && !error) return;
89     const p = lerPendente();
90     if (!p || p.modo !== 'voltar' || state !== p.estado) return;
```

(arquivo `src/services/dropbox.ts`, linhas 82 a 90)

- **Linhas 84 a 87**: lê o que veio no endereço: o código, o estado e se deu erro.
- **Linha 90**: a **conferência do estado**: o `state` que voltou tem que ser **igual** ao `estado` sorteado
  no passo 1. Se não for, alguém tentou enganar o jogo com um código falso, e ele ignora. (Para isso serve o
  segundo código sorteado!)

Essa função é chamada logo que o jogo abre, **antes** de tudo: lembra do `iniciarConta()` na linha 12 do
`src/main.tsx`? Ele chama o `capturarVolta`.

## Passo 3: trocar o código pelas pulseiras

```ts
127 export async function terminarLogin(chave: string, code: string): Promise<string> {
128   const p = lerPendente();
129   if (!p) throw new Error('dbx-estado');
130   const body = new URLSearchParams({ grant_type: 'authorization_code', code: code.trim(), code_verifier: p.verificador, client_id: chave });
131   if (p.redirect) body.set('redirect_uri', p.redirect);
132   const j = await pedirToken(body);
133   localStorage.removeItem(PENDENTE);
134   if (!j.refresh_token) throw new Error('dbx-token');
135   acesso = { valor: j.access_token!, ate: Date.now() + (j.expires_in ?? 14400) * 1000, renovacao: j.refresh_token };
136   return j.refresh_token;
137 }
```

(arquivo `src/services/dropbox.ts`, linhas 127 a 137)

- **Linha 130**: monta o pedido: "troque este `code` pelas pulseiras; e aqui está o `code_verifier`" (o
  segredo de verdade, que confere com o desafio).
- **Linha 132**: `await` = **espera** a resposta do Dropbox chegar pela internet.
- **Linha 133**: o segredo já foi usado: apaga da gavetinha.
- **Linha 134**: `throw new Error(...)` = "**joga** um erro". Quem chamou a função vai pegar com `catch`.
- **Linha 135**: guarda a pulseira do dia na memória, com a hora em que vence (`expires_in` vem em segundos;
  14400 segundos = 4 horas; vezes 1000 para virar milissegundos).
- **Linha 136**: devolve a pulseira de renovação, que o `conta.ts` guarda no aparelho.

## Pulseira do dia sempre válida

```ts
140 export async function tokenDeAcesso(chave: string, renovacao: string): Promise<string> {
141   if (acesso && acesso.renovacao === renovacao && Date.now() < acesso.ate - 60_000) return acesso.valor;
142   const j = await pedirToken(new URLSearchParams({ grant_type: 'refresh_token', refresh_token: renovacao, client_id: chave }));
```

(arquivo `src/services/dropbox.ts`, linhas 140 a 142)

- **Linha 141**: se já tem uma pulseira do dia e ela ainda vale por mais de 1 minuto (`60_000` milissegundos;
  o `_` é só para ler melhor, como um ponto em 60.000), usa ela.
- **Linha 142**: senão, usa a pulseira de renovação para pegar uma nova. Em silêncio, sem você perceber.

## Enviar e baixar o arquivo

```ts
155 export async function lerArquivo(token: string, nome: string): Promise<string | null> {
156   const r = await fetch(`${CONTENT}/files/download`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Dropbox-API-Arg': JSON.stringify({ path: `/${nome}` }) } });
157   if (r.status === 409) return null;
158   if (!r.ok) throw new Error(`dbx ler ${r.status}`);
159   return r.text();
160 }
```

(arquivo `src/services/dropbox.ts`, linhas 155 a 160)

- **Linha 156**: `fetch` é o comando do navegador para **conversar com outro site** pela internet. Ele pede
  ao Dropbox "me mande o arquivo `/progresso.json`", mostrando a pulseira (`Authorization: Bearer ...`).
- **Linha 157**: o código `409` quer dizer "esse arquivo não existe" (primeira vez). Devolve `null`.
- **Linha 158**: qualquer outro problema vira erro.
- **Linha 159**: devolve o texto do arquivo.

O `gravarArquivo` (linhas 163 a 170) é igual, mas **envia** (`files/upload`) com `mode: 'overwrite'`
(substituir o arquivo antigo).

## Juntar o aparelho com a nuvem

Aqui vem a parte mais inteligente. Você jogou no iPad **e** no computador. Qual save vale?

```ts
136       const token = await tokenDeAcesso(DROPBOX_APP_KEY, conta.renovacao);
137       const local = obterProgresso();
138       const texto = await lerArquivo(token, ARQUIVO);
139       const nuvem = texto ? validarProgresso(JSON.parse(texto)) : null;
140       if (!nuvem) {
141         await gravarArquivo(token, ARQUIVO, JSON.stringify(local));
142       } else {
143         const junto = juntarProgresso(local, nuvem, !conta.jaSincronizou);
144         if (junto !== local) substituirProgresso(junto);
145         if (junto !== nuvem) await gravarArquivo(token, ARQUIVO, JSON.stringify(junto));
146       }
```

(arquivo `src/game/conta.ts`, linhas 136 a 146)

- **Linha 137**: o progresso deste aparelho.
- **Linhas 138 e 139**: baixa o da nuvem e confere com o mesmo porteiro da Aula 10 (`validarProgresso`).
- **Linhas 140 e 141**: a nuvem está vazia? Manda o deste aparelho.
- **Linha 143**: senão, **junta** os dois.
- **Linha 144**: se o resultado é diferente do aparelho, troca o do aparelho.
- **Linha 145**: se é diferente da nuvem, manda para a nuvem.

E como junta? Na primeira vez que um aparelho conecta, ele **soma o melhor dos dois** (o maior número de
troféus de cada gladiador, todas as partidas sem repetir, e todos os saves da História, cada um na versão mais
nova pelo `id` e pela hora `atualizadoEm`: arquivo `src/game/progresso.ts`, linhas 282 a 314). Depois da
primeira vez, vale simplesmente a cópia mudada por último:

```ts
283   if (!primeiraVez) return (nuvem.atualizadoEm ?? '') > (local.atualizadoEm ?? '') ? nuvem : local;
```

(arquivo `src/game/progresso.ts`, linha 283)

Lembra do carimbo de hora da Aula 10 (`atualizadoEm`)? É ele que decide. As datas no formato
`2026-12-20T10:00:00Z` podem ser comparadas como texto: a maior é a mais nova.

## Quando sincroniza?

```ts
166 export function iniciarConta() {
167   if (!contaConfigurada()) return;
168   capturarVolta();
169   void sincronizar();
170   let espera: number | undefined;
171   aoMudarProgresso(() => {
172     window.clearTimeout(espera);
173     espera = window.setTimeout(() => void sincronizar(), ESPERA_ENVIO);
174   });
```

(arquivo `src/game/conta.ts`, linhas 166 a 174)

- **Linha 169**: ao abrir o jogo.
- **Linhas 171 a 173**: depois de cada mudança, mas com uma **espera de 2 segundos** (`ESPERA_ENVIO = 2000`,
  linha 15). Se você ganha 5 engrenagens seguidas, o jogo não manda 5 vezes: cada mudança nova cancela a
  espera anterior (`clearTimeout`) e começa a contar de novo. Só manda quando você para por 2 segundos. Esse
  truque se chama *debounce* (como um elevador que espera todo mundo entrar antes de fechar a porta).
- E nas linhas 175 a 179: quando você volta para o jogo (`visibilitychange`) e quando a internet volta
  (`online`). Jogou sem internet? Assim que ela voltar, sobe tudo.

## Bônus: `async` e `await`

Pedir uma coisa pela internet demora (meio segundo, um segundo...). Se o jogo ficasse **parado esperando**, a
tela congelaria. `async`/`await` resolvem: `await` quer dizer "espere esta resposta, mas **deixe o resto do
jogo rodando** enquanto isso". É como pedir uma pizza: você não fica parado na porta; continua jogando e a
campainha toca quando ela chegar.

---

## Experimente você mesmo

Mude a espera do envio (sem estragar nada).

1. Em `src/game/conta.ts`, linha 15, `const ESPERA_ENVIO = 2000;`. Troque para `10000` (10 segundos).
2. Pense: o que muda para o jogador? (Dica: se ele fechar o jogo logo depois de ganhar uma coisa, aquela
   mudança fica no aparelho e só sobe na próxima vez que abrir.)
3. Por isso 2 segundos é um bom meio-termo. Volte com `git checkout -- src/game/conta.ts`.

Experimento só de leitura: no Chrome (`F12` > Application > Local Storage), procure a etiqueta
`coliseu.conta`. É ali que mora a pulseira de renovação. **Nunca mostre esse código para ninguém**: com ele,
dá para mexer na pasta do jogo no seu Dropbox.

---

## Perguntas de revisão

1. Por que o jogo nunca vê a sua senha do Dropbox?
2. Para que servem a pulseira do dia e a pulseira de renovação?
3. O que é o *debounce* da sincronização, e por que ele é útil?

<details>
<summary>Respostas</summary>

1. Porque você digita a senha no site do próprio Dropbox. O jogo só recebe um código, que troca por um token
   (a pulseira).
2. A do dia (token de acesso) abre a pasta, mas vence em umas 4 horas. A de renovação dura muito e serve para
   pegar uma pulseira do dia nova sem fazer login de novo.
3. É esperar você parar de mudar as coisas por 2 segundos antes de enviar. Assim, várias mudanças seguidas
   viram um envio só (menos internet, menos bateria).

</details>

---

[Aula anterior](10-salvar.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 12](12-sons.md)
