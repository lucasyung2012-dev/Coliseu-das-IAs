# Escola do Código: comece aqui

Oi, Lucas! Esta é a **Escola do Código**. Aqui você vai aprender a programar usando o jogo que **você mesmo**
criou: o Coliseu das IAs. Nada de exemplo chato de livro. Cada aula pega um pedaço de verdade do jogo
(a luta, o 3D, a mochila, o save, a nuvem) e explica linha por linha.

Você não precisa ler tudo de uma vez. Uma aula por dia já é ótimo. Leia com o código aberto do lado.

> **Regra de ouro da escola:** pode mexer à vontade para aprender. Se der errado, o git desfaz tudo
> (você aprende isso na Aula 14). Nada que você testar no seu computador estraga o jogo publicado.

---

## 1. Um jogo é um monte de texto

Parece mágica, mas o Coliseu inteiro é **texto**. Arquivos cheios de palavras em inglês e português que o
computador lê e obedece. Hoje o jogo tem mais de **186 mil linhas** de código em uns **430 arquivos**. É
muita coisa! Mas cada linha sozinha é simples. Programar é juntar muitas coisas simples.

Pense numa receita de bolo: "pegue 2 ovos, misture com farinha, asse 30 minutos". O computador é um
cozinheiro muito rápido e muito obediente, mas que **não adivinha nada**. Se a receita disser "asse 3000
minutos", ele assa 3000 minutos. Por isso a gente escreve com cuidado.

## 2. As linguagens que o jogo usa

O jogo roda no **navegador** (Chrome, Safari, o navegador do iPad). O navegador entende três línguas:

| Língua | Para que serve | Comparação |
| --- | --- | --- |
| **HTML** | Diz **o que** tem na tela: um botão, um texto, uma imagem. | Os ossos do corpo. |
| **CSS** | Diz **como** fica: cor, tamanho, posição, fonte. | A roupa e a maquiagem. |
| **JavaScript** | Diz **o que acontece**: apertou o botão, o gladiador pula. | Os músculos e o cérebro. |

E o projeto usa umas ferramentas por cima disso:

- **TypeScript**: é JavaScript com "etiquetas". Você escreve `vida: number` e o TypeScript fica de olho:
  se alguém tentar colocar um texto na vida (`vida = "muito"`), ele avisa o erro **antes** do jogo rodar.
  É como um professor que corrige a prova antes de você entregar. Os arquivos terminam em `.ts` e `.tsx`.
- **React**: uma biblioteca que monta a tela em pedaços chamados **componentes** (Aula 1). O botão do som
  é um componente, a barra de vida é outro, a tela da luta é outro.
- **Tailwind**: um jeito rápido de escrever CSS dentro do próprio componente, com nomes curtos tipo
  `bg-black` (fundo preto) e `px-2` (espaço dos lados).
- **Vite**: a "cozinha". Ele pega todos os arquivos `.tsx`, traduz para JavaScript que o navegador
  entende e serve o jogo no seu computador (com `npm run dev`). Quando você salva um arquivo, ele
  atualiza a página sozinho.
- **three.js**: a biblioteca do **3D**. A Roma 3D inteira (prédios, casas, móveis, câmera) é feita com ela
  (Aulas 7 e 8).
- **Vitest**: o "robô testador". Ele roda milhares de testes para ver se nada quebrou (Aula 13).
- **git**: a "máquina do tempo" que guarda cada versão do jogo (Aula 14).

## 3. Como o jogo aparece no seu iPad

Siga o caminho, do começo ao fim:

1. Você abre o site. O navegador baixa o arquivo `index.html`.
2. Dentro dele tem quase nada: só uma caixa vazia e uma linha que chama o código:

   ```html
   <div id="root"></div>
   <script type="module" src="/src/main.tsx"></script>
   ```

   (arquivo `index.html`, linhas 24 e 26)

   - `<div id="root">` é uma caixa vazia com o nome "root" (raiz). O jogo inteiro vai ser desenhado aqui dentro.
   - `<script ... src="/src/main.tsx">` diz: "agora rode o código do arquivo main.tsx".

3. O `src/main.tsx` liga o React e manda ele desenhar o `App` dentro da caixa:

   ```tsx
   createRoot(document.getElementById('root')!).render(
     <StrictMode>
       <HashRouter>
         <App />
       </HashRouter>
     </StrictMode>,
   );
   ```

   (arquivo `src/main.tsx`, linhas 31 a 37)

   - `document.getElementById('root')` = "ache a caixa chamada root".
   - `createRoot(...).render(...)` = "React, desenhe isto lá dentro".
   - `<HashRouter>` cuida das "páginas" do jogo (a tela inicial, a arena, a configuração). O nome "Hash" é
     porque o endereço fica depois de um `#` (tipo `.../#/arena`). O comentário na linha 30 explica por quê:
     o GitHub Pages não sabe responder a `/arena`, então as rotas ficam depois do `#`.
   - `<App />` é o componente principal, o "chefão" de todas as telas.

4. O `src/App.tsx` tem a lista de telas (as **rotas**). Por exemplo:

   ```tsx
   <Route path="/" element={<Home />} />
   <Route path="/arena" element={<ArcadeHub />} />
   ```

   (arquivo `src/App.tsx`, linhas 39 e 40)

   Leia assim: "quando o endereço for `/`, mostre a tela `Home`. Quando for `/arena`, mostre o `ArcadeHub`".

5. Uma curiosidade: as telas grandes são carregadas **só quando você entra nelas**:

   ```tsx
   const ArcadeHub = lazy(() => import('./features/arcade/ArcadeHub'));
   ```

   (arquivo `src/App.tsx`, linha 4)

   `lazy` quer dizer "preguiçoso": o jogo não baixa o Arcade até você clicar no Arcade. Assim a primeira
   tela abre bem mais rápido. O comentário da linha 23 chama isso de "O SITE MAIS LEVE".

## 4. O mapa das pastas

Abra a pasta do projeto. Ela é organizada como uma cidade, cada bairro com uma função:

```
Coliseu-das-IAs/
  index.html          a página que o navegador abre primeiro
  package.json        a lista de bibliotecas que o jogo usa (react, three...) e os comandos (npm run dev)
  vite.config.ts      a configuração do Vite (a "cozinha")
  public/             arquivos que vão do jeito que estão (ícones, o sw.js do modo sem internet)
  docs/               os documentos (planos, a história... e esta escola!)
  tests/              os 154 arquivos de teste (Aula 13)
  src/                O JOGO EM SI
    main.tsx          liga tudo
    App.tsx           a lista de telas
    game/             AS REGRAS (sem desenho nenhum)
      acao/           a luta de ação: motor.ts (o cérebro da luta), golpes.ts (os golpes de cada um)
      historia/       o modo História: saves.ts, arvore.ts (forja e emblemas), ondasColiseu.ts, inimigos.ts
      roma/           a cidade: romaNova.ts (andar, bater na parede), plantas das casas, bairros
      progresso.ts    o save geral (troféus, XP, os saves da História)
      conta.ts        a conta do Google Drive e a sincronização
    features/         AS TELAS (o que você vê)
      acao/           a tela da luta (LutaAcao.tsx)
      roma/           a Roma 3D (Mundo3D.tsx, a câmera, os móveis 3D, a mochila)
      coliseu/        o modo História
      arcade/         o Arcade (Duelo, Tribunal)
      home/           a tela inicial
    ui/               PEÇAS QUE TODO MUNDO USA
      pixel/          o desenho em pixel (Sprite.tsx, Icones.tsx, desenho.ts)
      som.ts          os sons do Arcade
      somHistoria.ts  os sons do modo História
      musica.ts       a música de fundo
    services/         CONVERSA COM A INTERNET
      googleDrive.ts  falar com o Google Drive
      sala.ts         o jogo online
    pixeljsx/         o truque que troca emoji por ícone de pixel (sua regra: nunca emoji!)
```

Repare numa ideia muito importante: a pasta **`game/`** tem as **regras** (quanto dano o golpe tira,
quando a parede bloqueia) e a pasta **`features/`** tem o **desenho**. As regras não sabem desenhar e o
desenho não decide regra. Por que separar? Porque assim dá para **testar as regras sem tela nenhuma**
(Aula 13). É como um jogo de tabuleiro: as regras estão no manual; o tabuleiro é só o jeito de ver.

## 5. Como rodar o jogo no seu computador

No terminal, dentro da pasta do projeto:

```
npm install      (só na primeira vez: baixa as bibliotecas)
npm run dev      (liga o jogo; abra o endereço que aparecer, tipo http://localhost:5173)
npm test         (roda todos os testes)
```

Esses comandos estão escritos no `package.json`, nas linhas 7 a 13 (a parte `"scripts"`).

## 6. As aulas

| Aula | Assunto | Arquivo |
| --- | --- | --- |
| 1 | Como a tela aparece: React e componentes | [01-react-e-componentes.md](01-react-e-componentes.md) |
| 2 | O desenho em pixel: letras que viram sprites | [02-desenho-em-pixel.md](02-desenho-em-pixel.md) |
| 3 | Animação: o relógio e os quadros | [03-animacao.md](03-animacao.md) |
| 4 | A luta, parte 1: vida, dano e golpes | [04-luta-vida-e-dano.md](04-luta-vida-e-dano.md) |
| 5 | A luta, parte 2: escudo, esquiva, fôlego e ânimo | [05-luta-defesa-folego-animo.md](05-luta-defesa-folego-animo.md) |
| 6 | As Ondas do Coliseu | [06-as-ondas.md](06-as-ondas.md) |
| 7 | O 3D da cidade: cena, câmera, malhas e modelagem | [07-o-3d-da-cidade.md](07-o-3d-da-cidade.md) |
| 8 | Andar em Roma: colisão, escada e câmera | [08-andar-colisao-camera.md](08-andar-colisao-camera.md) |
| 9 | Equipamento, emblemas e mochila | [09-equipamento-e-mochila.md](09-equipamento-e-mochila.md) |
| 10 | Salvar o jogo | [10-salvar.md](10-salvar.md) |
| 11 | A nuvem e o login (era o Dropbox; hoje é o Google Drive) | [11-nuvem-dropbox.md](11-nuvem-dropbox.md) |
| 12 | Os sons e a música | [12-sons.md](12-sons.md) |
| 13 | Testes: o robô que protege o jogo | [13-testes.md](13-testes.md) |
| 14 | Git: a máquina do tempo | [14-git.md](14-git.md) |
| - | Glossário (as palavras difíceis) | [GLOSSARIO.md](GLOSSARIO.md) |

## Como ler um trecho de código nas aulas

Toda vez que aparecer código, vai ter o **caminho do arquivo** e o **número da linha**, assim:
(arquivo `src/game/acao/golpes.ts`, linha 56). No editor (VS Code), aperte `Ctrl+P`, digite o nome do
arquivo, e depois `Ctrl+G` e o número da linha para pular direto lá.

> Atenção: o jogo muda todo dia! Se um número de linha estiver um pouquinho diferente, procure o texto
> com `Ctrl+F`. O código continua lá, só andou umas linhas.

---

## Perguntas de revisão

1. Qual das três línguas do navegador decide **o que acontece** quando você aperta um botão?
2. Por que as regras do jogo ficam na pasta `game/` e o desenho fica na pasta `features/`?
3. O que o `lazy` faz no `App.tsx`, e por que isso deixa o jogo mais rápido?

<details>
<summary>Respostas (só abra depois de tentar!)</summary>

1. O **JavaScript** (no projeto, escrito em TypeScript).
2. Para dar para **testar as regras sem tela**, e para que mudar o desenho não quebre as regras (e vice-versa).
3. Ele só baixa uma tela quando você entra nela. A primeira tela abre rápido porque o resto ainda não foi baixado.

</details>

---

[Próxima: Aula 1](01-react-e-componentes.md)
