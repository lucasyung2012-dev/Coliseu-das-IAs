# OS OBJETOS DA HISTÓRIA (10/12/2026)

> Para o Lucas revisar e reescrever. Todos os textos são RASCUNHO. A regra que segui foi a dele:
> "Todo objeto tem que fazer sentido para a história (ou pelo menos ser uma coisa legal de guardar). Chaves e
> engrenagens têm que fazer sentido. As missões com o dono em casa, com o dono fora e de achados e perdidos têm
> que TODAS fazer sentido para a história. Nada de 'vai buscar meu gato só porque sim'."
>
> O baú pessoal NÃO foi feito (o Lucas ainda vai definir).

## Como funciona (as regras do jogo)

- **Mochila, aba OBJETOS**: cada objeto tem desenho em pixel, nome, texto, ONDE ACHOU e PARA QUÊ. O que é
  emprestado ganha a etiqueta EMPRESTADO: DEVOLVER PARA (quem). Embaixo aparece o que já foi devolvido ou entregue.
- **Abrir um móvel numa casa** (gaveta, baú, estante): tocar numa coisa mostra de perto e aparece o botão PEGAR.
  - **Dono em casa** (pela rotina, que diz em que hora a pessoa está em casa): ele DÁ, EMPRESTA (tem que devolver),
    RECUSA (sempre com um motivo) ou pede um FAVOR (e aí dá). Coisa qualquer (uma colher, um pente): o dono pede
    para deixar ("Isso fica aqui, tá?").
  - **Dono fora**: dá para abrir e olhar tudo, mas só vai para a mochila o que está PERDIDO ou foi DEIXADO para você
    (um bilhete "para quem vier"). O resto: o gladiador diz **"Não é meu."** e o narrador diz onde o dono está.
- **Achados e perdidos**: coisas perdidas têm dono. Falar com o dono devolve e dá uma recompensa que faz sentido
  (uma pista, uma chave, um caminho aberto, uma lembrança). Existe uma **caixa de achados e perdidos** embaixo do
  balcão da Taverna do Caneco Torto (o Marcelo guarda o que os fregueses esquecem).
- **Pontos da casa da Lívia** (a casa modelo): a luneta, o retrato, o tear, os brinquedos e o tabuleiro do moinho
  são de olhar de perto (uma tela com a coisa grande e um comentário). Não vão para a mochila.

## As rotinas (quem está em casa quando)

| Dono | Casa | Em casa | Fora |
| --- | --- | --- | --- |
| Lívia | casa da Lívia (3 andares) | manhã e noite | de tarde, entregando pão (as cópias saem escondidas nos cestos) |
| Fio | oficina do Fio | manhã e noite | de tarde, cantando as músicas da irmã pela cidade |
| Marcelo | Taverna do Caneco Torto | sempre | - |
| Ápio, o zelador | a Cúria (senado, no Fórum) | pela rotina dele | - |
| Dédala | oficina das engrenagens | pela rotina dela | - |

Os pais da Lívia não são personagens (não aparecem). Por isso a Lívia responde pela casa inteira.

## Os objetos e as missões

### 1. A chavinha de bronze (chave) e a caixinha trancada

- **Por que existe**: na casa da Lívia já existia a caixinha trancada no baú dela, com "a chave não está aqui".
- **Onde**: na caixa dos achados e perdidos da taverna. Perdida (pode pegar mesmo sem ninguém olhando).
  Com o Marcelo: "Achei no chão na noite do incêndio da Biblioteca. A fitinha azul é da professora."
- **Para quê**: devolver para a Lívia. Ela abre a caixinha e dá **A primeira lição** (carta).
- **Desbloqueia**: o marco `caixinha-aberta`. Depois disso, a recusa da caixinha muda de fala.

### 2. A primeira lição (carta, lembrança)

- **Por que existe**: é o laço entre a Lívia e o Mestre Cass (o mentor dos três).
- **Onde**: dentro da caixinha. A Lívia dá depois que você devolve a chavinha.
- **Para quê**: para guardar. O bilhete do Mestre para a Lívia com cinco anos.

### 3. As três pedrinhas pretas (o jogo do moinho)

- **Por que existe**: o tabuleiro do moinho na sala da família já dizia que faltavam três pedrinhas pretas.
- **Onde**: (1) no baú dos brinquedos do sótão (perdida); (2) na mesa do Mestre Lino na escola (recompensa do
  favor da cópia, item 6); (3) na caixa dos achados e perdidos da taverna (perdida).
- **Para quê**: pôr no tabuleiro (usar o tabuleiro com elas na mochila).
- **Desbloqueia**: com as três, o marco `moinho-inteiro`. A Lívia conta a pista dos **barris do
  avô** ("dois barris que não são para beber").

### 4. A chave de ferro do avô (chave, EMPRESTADA)

- **Por que existe**: no porão havia o recado do avô: dois barris "não são para beber".
- **Onde**: gaveta do meio da cômoda dos pais. Com a Lívia em casa ela **empresta** ("É a única coisa dele que
  ainda abre alguma coisa"). Sem ela: "Não é meu."
- **Para quê**: abrir os barris do avô no porão. Depois, devolver para a Lívia.
- **Desbloqueia**: o marco `barris-abertos` e a engrenagem número 1.

### 5. A engrenagem número 1 (engrenagem da história)

- **Por que existe**: a Dédala, na oficina das engrenagens, diz que "falta a número 1".
- **Onde**: no fundo falso de um dos barris do avô.
- **Para quê**: mostrar para a Dédala. Ela explica que é a primeira de todas, mas não fica com ela: "não antes"
  ("Guarda bem. Quando a Lei acabar, você traz": a primeira engrenagem da primeira máquina, a maior de todas embaixo da cidade). RASCUNHO de lore, para o Lucas decidir.
- **Importante**: NÃO é a moeda ENGRENAGENS do ferreiro (o `pecas` do save). É outra coisa, um objeto único.

### 6. A cópia do Livro dos Porquês (favor da Lívia)

- **Por que existe**: as cópias saem escondidas nos cestos de pão; a Lei fechou a escola do Mestre Lino.
- **Onde**: na estante escondida do porão. Com a Lívia em casa ela pede um **favor**: "Deixa na mesa do Mestre
  Lino?". Sem ela: "Não é meu." (as cópias continuam na estante: são várias).
- **Para quê**: entregar na mesa do Mestre Lino, na escola fechada da Baixada.
- **Desbloqueia**: o marco `copia-entregue` e a pedrinha número 2 (as crianças deixaram para "a professora").

### 7. O bilhete PARA QUEM VIER (deixado para você)

- **Por que existe**: mostra a regra "dono fora": a Lívia sai de tarde e deixa um recado para os três.
- **Onde**: na mesinha de flores do átrio, só de tarde.
- **Para quê**: leva até o livro "O mapa do céu" e até a **luneta do sótão**, de noite.

### 8. A luneta do sótão (ponto)

- **Por que existe**: o livro "O mapa do céu" diz que três estrelas juntas em cima do Coliseu apontam para o norte, e
  que é preciso estar no alto para ver as três.
- **O que se vê**: de noite, as três estrelas em fila em cima do Coliseu e, seguindo a fila, uma luzinha piscando
  no morro do Observatório ("alguém está acordado lá"). De dia: telhados, varal e um pombo.
- **Desbloqueia**: o marco `viu-as-tres-estrelas` (para usar depois no Observatório).

### 9. O cano do FÁ (achados e perdidos)

- **Por que existe**: a máquina de canos do Fio toca DÓ, RÉ, MI e falta a quarta nota (o passarinho de 3 notas).
- **Onde**: caído na rua da Baixada, perto da oficina do Fio. Perdido.
- **Para quê**: devolver para o Fio. Ele encaixa, a máquina toca a quarta nota.
- **Desbloqueia**: o marco `canos-inteiros` e uma fala de amizade do Fio.

### 10. O molho de chaves do Ápio e o caderno queimado da Lívia

- **Por que existe**: o caderno da Lívia já aparecia por uma fresta no porão do Fórum (o que a Lei recolheu).
- **Onde**: as chaves estão caídas no Fórum, perto da escadaria da Cúria (perdidas).
- **Para quê**: devolver ao Ápio. Agradecido, ele "esquece" a grade do fundo do porão encostada (marco
  `grade-do-porao`). Aí dá para pegar o caderno queimado e devolver para a Lívia.
- **Recompensa**: a Lívia dá **a pena de carvão** (lembrança: amigo dos Copistas) e fala de ler para o povo no Fórum
  (prepara o Ato 4).

### Os pontos de olhar de perto da casa da Lívia

- **O retrato**: um desenho de carvão da Lívia pequena; atrás, "MINHA PRIMEIRA ALUNA" assinado "C." (o Mestre Cass).
  Cada gladiador comenta de um jeito.
- **O tear**: o pano azul com três estrelas (as bandeiras do Ato 6). Se a Lívia está em casa, ela comenta.
- **O cavalinho de pau e o pião**: brinquedos da Lívia pequena, só para olhar (e uma frase de cada gladiador).
- **O tabuleiro do moinho**: onde se põem as três pedrinhas.

### As coisas que ficam (recusas com motivo)

- **Cartas fechadas** (cômoda da Lívia): "São todas da mesma pessoa. Um dia eu abro." (deixei o mistério do irmão
  com M sem tocar).
- **Minerva, a boneca**: "Ela vigia o quarto quando eu saio."
- **A caixinha trancada**: antes da chavinha, a Lívia conta que perdeu a chave no incêndio.
- **As coisas da irmã do Fio** (fita, flautinha): "Fica aqui, esperando ela."

## Onde o progresso fica guardado (os saves)

Regra do Lucas: "Nunca mexa nos saves de ninguém." Os objetos ficam numa chave PRÓPRIA do navegador
(`coliseu.roma-nova.objetos`), igual às missões e ao caderno. O save da história (`coliseu.progresso.v1`) não
mudou nada. Tem um teste que carrega um save do jeito antigo e confere que fica igualzinho, e que pegar e devolver
objetos não toca nele.

## Perguntas para o Lucas

1. A HISTORIA.md antiga diz que a Lívia é órfã; a casa tem a "cômoda dos pais". Deixei os pais como quem não
   aparece (viajando? já se foram?). Você decide.
2. A Dédala e a engrenagem número 1: o que ela abre lá na frente? (Deixei "não antes".)
3. A pedrinha da escola: está bom ser a recompensa do favor da cópia?
4. Quer mais coisas na caixa de achados e perdidos do Marcelo (de outros personagens)?
5. A luzinha do Observatório vista pela luneta: é o Vovô Pistão acordado? Ou outra pessoa?
