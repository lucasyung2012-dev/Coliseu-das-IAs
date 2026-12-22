# Robô do Coliseu: como colocar no ar

Sem o robô, o acesso ao Google Drive vence em cerca de 1 hora e o jogo pede para tocar em **reconectar**.
O robô é um programa pequeno na Cloudflare que **renova o acesso sozinho**. Aí o jogador entra uma vez e pronto.

- É gratuito e não precisa de cartão. **Se o site pedir cartão, pare.**
- O progresso do jogo não passa por ele. O jogo continua falando direto com o Google Drive.
- O robô não guarda nada. A renovação de cada jogador fica no aparelho dele.
- **Nunca mande a chave secreta do Google no chat.** Você digita ela direto na Cloudflare (parte 3).

É mais fácil num computador. Faça junto com um adulto.

## 1. Google Cloud: preparar o login

Abra **console.cloud.google.com**, escolha o projeto do Coliseu e vá em **APIs e serviços → Google Auth Platform** (ou **Tela de consentimento OAuth**).

### 1a. Chave secreta nova (e apagar a velha)

A chave secreta antiga apareceu num print. Por segurança, troque:

1. **Clientes → Web client 1**.
2. Em **Chaves secretas do cliente**, toque em **Adicionar chave secreta**. Aparece uma chave nova.
3. **Copie a chave nova só para colar na Cloudflare** (parte 3). Não mande no chat, não tire print.
4. Na chave **velha**, toque em **Desativar** e depois em **Excluir**.

### 1b. Endereços de volta

Ainda em **Web client 1**, em **URIs de redirecionamento autorizados**, adicione os dois (iguaizinhos, com a barra no fim):

```
https://lucasyung2012-dev.github.io/Coliseu-das-IAs/
http://localhost:5173/Coliseu-das-IAs/
```

Toque em **Salvar**. (As "Origens JavaScript autorizadas" que já estão lá continuam.)

### 1c. Publicar o app

Em **Público-alvo** (Audience), toque em **Publicar app** e confirme.

Por quê: no modo **Teste**, o Google corta a renovação depois de **7 dias**, e o jogador teria que entrar de novo toda semana.
O jogo só usa a pasta escondida dele no Drive (`drive.appdata`), que o Google não considera "sensível". Por isso publicar é simples.

O Google ainda pode mostrar o aviso **"O Google não verificou este app"**. É normal para um app pequeno.
Para continuar: toque em **Avançado** e depois em **Acessar Coliseu (não seguro)** / **continuar**.

## 2. Cloudflare: criar o robô

1. Abra **dash.cloudflare.com** e crie uma conta grátis (ou entre na sua).
2. Menu **Compute (Workers) → Workers & Pages → Create → Create Worker**.
3. Nome: `coliseu-robo`. Toque em **Deploy**.
4. Toque em **Edit code**, apague tudo, cole o conteúdo de [`robo.js`](robo.js) e toque em **Deploy**.

## 3. Cloudflare: as chaves do Google

No robô, **Settings → Variables and Secrets → Add**:

| Type | Name | Value |
|---|---|---|
| Text | `GOOGLE_CLIENT_ID` | `1071738123167-tfbvohut10nlhokqk6ksbqq4acfl98cr.apps.googleusercontent.com` |
| **Secret** | `GOOGLE_CLIENT_SECRET` | a chave secreta **nova** da parte 1a (cole aqui e em nenhum outro lugar) |

Confira que o `GOOGLE_CLIENT_SECRET` está como **Secret** (não Text). Toque em **Deploy**.

## 4. Conferir

Abra o endereço do robô no navegador (parecido com `https://coliseu-robo.SEU-NOME.workers.dev`). Tem que aparecer:

```
{"robo":"coliseu","google":true}
```

Se aparecer `"google":false`, falta uma das duas chaves da parte 3.

## 5. Mandar no chat

Mande no chat **só o endereço do robô** (ele não é segredo). Ele entra em `src/config.ts` (`ROBO_URL`) e o login que dura passa a valer.

Nunca mande a chave secreta.

## Como fica para o jogador

1. **ENTRAR COM GOOGLE** sai do jogo e abre a página do Google.
2. O jogador escolhe a conta e aceita. O Google devolve para o jogo, na mesma tela.
3. Pronto: o jogo renova o acesso sozinho, sem tocar em nada. Só pede para entrar de novo se o jogador tirar a permissão na conta do Google.
