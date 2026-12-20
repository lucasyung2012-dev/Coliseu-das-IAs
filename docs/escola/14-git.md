# Aula 14: Git (a máquina do tempo)

## A ideia: salvar o jogo... do código

Sabe quando você salva o jogo antes do chefão, para poder voltar se perder? O **git** faz isso com o
**código**. Cada "save" do código se chama **commit**. Com o git você pode:

- voltar para qualquer versão antiga do jogo;
- ver **o que** mudou, **quando** e **por quê**;
- testar ideias malucas sem medo (se der errado, volta);
- várias pessoas (e vários Claudes!) trabalharem ao mesmo tempo sem bagunçar o trabalho do outro.

O Coliseu já tem **centenas de commits**. Cada um é uma "foto" do jogo inteiro naquele momento.

## Commit: uma foto com legenda

Veja os últimos commits do jogo com `git log --oneline`:

```
ce974b5 Especiais: cinema novo (muro de livros, lousa com barril, eclipse em pixel)
a705ae3 Entrada da História: túnel visto de lado (os três andando, pilares e tochas, a grade da saída subindo)
84e9f51 Luta: braço da arma gira quadro a quadro em cada golpe (caminho próprio para cada golpe) e pose de apanhou mais forte
```

- O código esquisito no começo (`ce974b5`) é o **nome do commit** (um pedaço do "hash", a impressão digital
  dele, igual ao SHA-256 da Aula 11). Nunca existem dois iguais.
- O texto é a **mensagem**: o que mudou, em português, para qualquer pessoa entender. Boas mensagens dizem
  **o que** e **por quê**.

Para fazer um commit, são dois passos:

```
git add docs/escola/meu-arquivo.md        (1. escolher o que vai na foto)
git commit -m "Escola: minha primeira aula"   (2. tirar a foto, com a legenda)
```

O `git add` é como escolher quem entra na foto. Você pode ter mudado 5 arquivos e fazer o commit de 2.

## Ver o que mudou

```
git status          o que mudou e ainda não está num commit
git diff            mostra as linhas exatas: o que saiu (em vermelho, com -) e o que entrou (verde, com +)
git log             a lista de commits
```

E o comando que você usou em todas as aulas da escola:

```
git checkout -- src/game/acao/golpes.ts
```

Ele quer dizer: "**jogue fora** as mudanças deste arquivo e volte para como estava no último commit". É o
botão de "carregar o save" do código. Cuidado: o que você mudou e não fez commit, some de verdade.

## Branch: um universo paralelo

Imagine que você quer testar uma ideia grande (por exemplo, um gladiador novo). Mas o jogo do `main` tem que
continuar funcionando. Solução: criar um **branch** (galho, em inglês).

Pense na árvore da história do jogo. O **tronco** é o `main`: a versão oficial, a que vai para o site. Um
**branch** é um **galho** que sai do tronco: uma cópia onde você mexe à vontade. O tronco nem percebe.

```
git switch -c gladiador-novo      (cria o galho "gladiador-novo" e pula para ele)
... mexe, faz commits ...
git switch main                   (volta para o tronco: o gladiador novo "some", está guardado no galho)
```

Quando o galho fica bom, ele é **juntado** de volta no tronco (isso se chama **merge**, "mesclar"). Se ficou
ruim, é só abandonar o galho. O tronco nunca soube.

Este projeto usa muitos galhos. Quando o Claude trabalha, ele faz isso num galho próprio (por exemplo,
`claude/roma-nova-planning-6xu6et`), e só vai para o `main` quando você aprova. Por isso a regra: **nunca
mexer direto no `main`**.

## Push: mandar para o GitHub

Os commits ficam primeiro **no seu computador**. O **GitHub** é um site que guarda uma cópia do projeto na
internet. Para mandar seus commits para lá:

```
git push            (empurra os commits para o GitHub)
git pull            (puxa os commits novos de lá para o seu computador)
```

## Main: o galho que vira site

Aqui está o elo com a Aula 13. Olhe o começo do arquivo do robô do GitHub:

```yaml
1 name: CI e publicação
2
3 on:
4   push:
5     branches: [main]
6   pull_request:
7   workflow_dispatch:
```

(arquivo `.github/workflows/ci.yml`, linhas 1 a 7)

- **Linhas 3 a 5**: "quando alguém der **push** no **main**, rode o robô". O robô confere os tipos, roda os
  testes, monta o site e **publica** no GitHub Pages (o endereço do jogo).
- **Linha 6**: também roda quando alguém pede para juntar um galho (*pull request*), mas aí só testa, não
  publica.

Ou seja: **o `main` é o jogo que todo mundo joga**. Um push no `main` muda o site em poucos minutos. Por isso
ele é protegido: tudo é testado num galho antes.

## O que o git NÃO guarda

O arquivo `.gitignore` lista o que fica **fora** das fotos:

```
node_modules
dist
coverage
```

(arquivo `.gitignore`, linhas 1 a 3)

- `node_modules`: as bibliotecas baixadas (react, three...). São enormes e qualquer um baixa de novo com
  `npm install`. Não precisa guardar.
- `dist`: o site montado. O robô monta de novo a cada vez.

E uma regra de ouro: **nunca** coloque senhas ou chaves secretas num commit. O git lembra de tudo para
sempre. Mesmo que você apague depois, ela continua na história.

## Resumo em uma tabela

| Palavra | O que é | Comparação |
| --- | --- | --- |
| **repositório** | a pasta do projeto com toda a história | o cartucho do jogo |
| **commit** | uma foto do código com legenda | um save |
| **branch** | uma linha do tempo paralela | um universo paralelo |
| **main** | o branch oficial, que vira o site | a linha do tempo verdadeira |
| **merge** | juntar um branch no outro | juntar os universos |
| **push** | mandar commits para o GitHub | subir o save para a nuvem |
| **pull** | puxar commits do GitHub | baixar o save da nuvem |
| **checkout -- arquivo** | desfazer mudanças não salvas | carregar o último save |

---

## Experimente você mesmo

Faça o seu primeiro galho e o seu primeiro commit (sem medo: é um galho só seu).

0. Antes de tudo, rode `git branch --show-current` e anote o nome do galho onde você está (por exemplo, `main`).
1. No terminal, na pasta do projeto: `git switch -c teste-do-lucas`
2. Crie um arquivo `docs/escola/minhas-anotacoes.md` e escreva o que você aprendeu na escola até agora.
3. `git add docs/escola/minhas-anotacoes.md`
4. `git commit -m "Escola: minhas anotações"`
5. `git log --oneline` e veja o seu commit no topo, com o seu texto!
6. Volte para o galho que você anotou no passo 0 (por exemplo, `git switch main`). Repare: o arquivo
   `minhas-anotacoes.md` **sumiu** da pasta. Ele está guardado no galho `teste-do-lucas`.
7. `git switch teste-do-lucas` e ele **volta**. Mágica? Não: git.

---

## Perguntas de revisão

1. Qual a diferença entre `git commit` e `git push`?
2. Por que o projeto nunca mexe direto no `main`?
3. O que acontece se você fizer `git checkout -- arquivo` depois de mudar o arquivo sem commit?

<details>
<summary>Respostas</summary>

1. O `commit` tira a foto e guarda **no seu computador**. O `push` manda os commits para o **GitHub**.
2. Porque o `main` é o que vira o site: um push nele publica o jogo. Tudo é testado num branch antes, para o
   jogo publicado nunca quebrar.
3. As mudanças são **jogadas fora** e o arquivo volta a ser como era no último commit.

</details>

---

[Aula anterior](13-testes.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Glossário](GLOSSARIO.md)
