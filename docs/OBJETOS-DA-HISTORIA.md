# OS OBJETOS DA HISTÓRIA (10/12/2026)

> Para o Lucas revisar e reescrever. Todos os textos são RASCUNHO. A regra que segui foi a dele:
> "Todo objeto tem que fazer sentido para a história (ou pelo menos ser uma coisa legal de guardar). Chaves e
> engrenagens têm que fazer sentido. As missões com o dono em casa, com o dono fora e de achados e perdidos têm
> que TODAS fazer sentido para a história. Nada de 'vai buscar meu gato só porque sim'."
>
> O baú pessoal NÃO foi feito (o Lucas ainda vai definir).
>
> **Correção de 10/12/2026 (aprovada pelo Lucas):** a HISTORIA.md diz que a Lívia é órfã e foi criada DENTRO da
> Grande Biblioteca. Então a Lívia mora num **cantinho dela dentro da Biblioteca** (Campo de Marte), e a casa grande
> da Baixada (que era "a casa da Lívia") virou a **Casa do Relojoeiro**: a casa da **Dona Calpúrnia**, viúva, e dos
> dois netos, a **Clélia** e o **Pérsio**. O marido dela, o **Teófilo** (já morreu), era o relojoeiro do bairro e
> escondeu a engrenagem número 1 num barril. As coisas da Lívia foram com ela; as da família ficaram na casa. Os ids
> dos objetos e dos marcos não mudaram (o que já está guardado no aparelho continua valendo). Nomes e falas novas são
> RASCUNHO.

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
- **Pontos de olhar de perto**: na Casa do Relojoeiro, a luneta, o tear, os brinquedos e o tabuleiro do moinho; no
  quarto da Lívia, o retrato. Uma tela com a coisa grande e um comentário. Não vão para a mochila.

## As rotinas (quem está em casa quando)

| Dono | Casa | Em casa | Fora |
| --- | --- | --- | --- |
| Lívia | o quarto dela, no fundo do térreo da Biblioteca (Campo de Marte) | manhã e noite | de tarde, entregando pão (as cópias saem escondidas nos cestos) |
| Dona Calpúrnia | Casa do Relojoeiro, na Baixada (3 andares) | manhã (ensina as crianças do bairro) e noite | de tarde, no mercado com os netos |
| Clélia e Pérsio (os netos) | Casa do Relojoeiro | manhã e noite (cada um num cômodo) | de tarde, no mercado com a avó |
| Fio | oficina do Fio | manhã e noite | de tarde, cantando as músicas da irmã pela cidade |
| Marcelo | Taverna do Caneco Torto | sempre | - |
| Ápio, o zelador | a Cúria (senado, no Fórum) | pela rotina dele | - |
| Dédala | oficina das engrenagens | pela rotina dela | - |

Na Biblioteca, só o quarto é da Lívia (a cama, o baú, a escrivaninha, a estante); o resto da Biblioteca não tem dono.

> **Mudança de 10/12/2026:** a Biblioteca virou um prédio de entrar, com três andares (o térreo do salão de leitura,
> a galeria e o porão: `src/game/roma/plantaBiblioteca.ts`). O cantinho do salão virou o **quarto da Lívia**, no
> fundo do térreo (`src/game/roma/quartoDaLivia.ts`). Os ids dos objetos e dos marcos são os mesmos: o que já estava
> guardado no aparelho continua valendo.

## Depois do Lucas jogar a Casa do Relojoeiro (10/12/2026)

O que o Lucas disse e o que mudou (tudo RASCUNHO para ele reescrever):

1. **"A avó tá falando pra todos os objetos que a gente pega. Pelo menos fala diferente."** Cada coisa de cada
   móvel da casa tem a fala dela (`src/game/roma/falasDaCasa.ts`), e pegando de novo ela fala outra. As coisas
   escritas à mão (a fita da Clélia, as pedras do Pérsio, o anel...) têm falas próprias; as sorteadas (livros,
   cartas, tabuinhas) juntam a fala da coisa com a do móvel, para nunca repetir. O quarto da Lívia também. As
   recusas (as cartas, a Minerva, a caixinha, as coisas da irmã do Fio) mudam quando se pede de novo.
2. **"Onde que estão os netos?"** A Clélia e o Pérsio moram lá (`src/game/roma/netosDaCasa.ts`):
   | Hora | Clélia | Pérsio |
   | --- | --- | --- |
   | manhã | sala das lições (ajuda a avó) | sala de brinquedos (fugiu da lição) |
   | tarde | no mercado com a avó | no mercado com a avó |
   | noite | no sótão, perto da luneta do avô | no quarto dos netos |
   Cada um tem conversa própria (pistas, o que sabem da casa, e um papo que muda a cada vez).
3. **"Eu queria mais diálogo. Ela dá pistas... As missões aparecem."** A primeira conversa com a Dona Calpúrnia
   (ou com um neto) faz o PEDIDO das três pedrinhas. Depois, cada um dá pistas, que ficam mais claras a cada vez
   (a terceira já diz o lugar):
   - a do **sótão**: a avó e a Clélia desconfiam do Pérsio; o Pérsio confessa ("no baú dos brinquedos do sótão");
   - a da **escola**: o Pérsio perdeu no caminho da escola; os meninos deixam recado na mesa do Mestre Lino; só
     entra quem leva livro: a cópia da Lívia;
   - a da **taverna**: o Pérsio trocou por um figo com um menino que esquece tudo na taverna; o Marcelo guarda a
     caixa dos achados embaixo do balcão.
   Depois do jogo inteiro: a avó diz onde está a chave dos barris; com a engrenagem, diz que é para a Dédala; com o
   bilhete da Lívia, diz que pode subir no sótão (de noite). A Lívia, quando recusa a caixinha, pede a chavinha e
   dá pistas até o Marcelo. **O que me pediram**: `pedidosAtivos(objetos)` (em `objetosDaHistoria.ts`) devolve os
   pedidos que estão valendo (quem pediu e o que fazer), tirados dos marcos e da mochila. A Mochila pode mostrar.
4. **Sinalizar o que dá para pegar.** Um brilho discreto: chegando a uns 2,5 quadradinhos de um lugar onde ainda
   dá para pegar ou abrir um objeto da história, aparecem uns pixels dourados piscando devagar. De longe, nada; o
   que já foi pego, nada (`src/game/roma/brilhoDosObjetos.ts` faz a conta; `src/features/roma/BrilhoDosObjetos.tsx`
   desenha por cima da cena 3D).
5. **Os mistérios ficam**: o berço vazio, o cavalinho com M, o bilhete QUANDO EU VOLTAR A GENTE TERMINA O JOGO e as
   cartas fechadas da Lívia continuam sem resposta. Olhando o berço, a Dona Calpúrnia só muda de assunto (uma vez).

Os saves: as contagens novas (quantas vezes se pegou cada coisa, quantas pistas já pediu) ficam na mesma chave dos
objetos (`coliseu.roma-nova.objetos`), num campo novo e opcional (`vezes`). O que já estava guardado continua
valendo. Os marcos novos: `pedido-moinho`, `pedido-chavinha`, `viu-o-berco`, `calpurnia-mudou-de-assunto` e as
conversas dos netos.

## Os objetos e as missões

### 1. A chavinha de bronze (chave) e a caixinha trancada

- **Por que existe**: no baú da Lívia (no quarto dela, na Biblioteca) tem a caixinha trancada, com "a chave não
  está aqui".
- **Onde**: na caixa dos achados e perdidos da taverna. Perdida (pode pegar mesmo sem ninguém olhando).
  Com o Marcelo: "Achei no chão na noite do incêndio da Biblioteca. A fitinha azul é da menina da Biblioteca."
- **Para quê**: devolver para a Lívia. Ela abre a caixinha e dá **A primeira lição** (carta).
- **Desbloqueia**: o marco `caixinha-aberta`. Depois disso, a recusa da caixinha muda de fala.

### 2. A primeira lição (carta, lembrança)

- **Por que existe**: é o laço entre a Lívia e o Mestre Cass (o mentor dos três).
- **Onde**: dentro da caixinha. A Lívia dá depois que você devolve a chavinha.
- **Para quê**: para guardar. O bilhete do Mestre para a Lívia com cinco anos.

### 3. As três pedrinhas pretas (o jogo do moinho)

- **Por que existe**: o tabuleiro do moinho na sala da família da Casa do Relojoeiro já dizia que faltavam três
  pedrinhas pretas. São da Dona Calpúrnia.
- **Onde**: (1) no baú dos brinquedos do sótão (perdida); (2) na mesa do Mestre Lino na escola (recompensa do
  favor da cópia, item 6: um colega da escola deixou para o Pérsio); (3) na caixa dos achados e perdidos da taverna
  (perdida).
- **Para quê**: pôr no tabuleiro (usar o tabuleiro com elas na mochila).
- **Desbloqueia**: com as três, o marco `moinho-inteiro`. A Dona Calpúrnia conta a pista dos **barris do
  avô** ("dois barris que não são para beber"). O marco dessa conversa continua com o nome antigo
  (`livia-contou-dos-barris`), para não mexer no que já está guardado.

### 4. A chave de ferro do avô (chave, EMPRESTADA)

- **Por que existe**: no porão havia o recado do avô: dois barris "não são para beber".
- **Onde**: gaveta do meio da cômoda da avó (Casa do Relojoeiro). Com a Dona Calpúrnia em casa ela **empresta** ("É
  a única coisa dele que ainda abre alguma coisa"). Sem ela: "Não é meu."
- **Para quê**: abrir os barris do avô Teófilo no porão. Depois, devolver para a Dona Calpúrnia.
- **Desbloqueia**: o marco `barris-abertos` e a engrenagem número 1.

### 5. A engrenagem número 1 (engrenagem da história)

- **Por que existe**: a Dédala, na oficina das engrenagens, diz que "falta a número 1".
- **Onde**: no fundo falso de um dos barris do avô, com um bilhete do Teófilo: PARA A DÉDALA, QUANDO A LEI ACABAR.
  (Na oficina da Ctesíbia, no Bairro das Máquinas, já se falava de "um relojoeiro da Baixada" que vinha olhar o
  quadro das engrenagens: é ele.)
- **Para quê**: mostrar para a Dédala. Ela explica que é a primeira de todas, mas não fica com ela: "não antes"
  ("Guarda bem. Quando a Lei acabar, você traz": a primeira engrenagem da primeira máquina, a maior de todas embaixo da cidade). RASCUNHO de lore, para o Lucas decidir.
- **Importante**: NÃO é a moeda ENGRENAGENS do ferreiro (o `pecas` do save). É outra coisa, um objeto único.

### 6. A cópia do Livro das Mil Perguntas (favor da Lívia)

- **Por que existe**: a Lívia é copista; as cópias saem escondidas nos cestos de pão; a Lei fechou a escola do
  Mestre Lino. (O nome do livro é o da HISTORIA.md; o id continua `copia-dos-porques`, do nome antigo.)
- **Onde**: na gaveta do meio da escrivaninha da Lívia, no quarto dela na Biblioteca. Com a Lívia em casa ela pede
  um **favor**: "Deixa na mesa do Mestre Lino?". Sem ela: "Não é meu." (as cópias continuam na gaveta: são várias).
- **Para quê**: entregar na mesa do Mestre Lino, na escola fechada da Baixada.
- **Desbloqueia**: o marco `copia-entregue` e a pedrinha número 2 (um colega deixou para o Pérsio: "É DO JOGO DA SUA
  AVÓ?").

### 7. O bilhete PARA QUEM VIER (deixado para você)

- **Por que existe**: mostra a regra "dono fora": a Lívia sai de tarde e deixa um recado para os três.
- **Onde**: em cima da cama da Lívia, no quarto dela na Biblioteca, só de tarde.
- **O que diz**: o mapa do céu está na biblioteca da Casa do Relojoeiro, e a Dona Calpúrnia deixa subir no sótão,
  onde fica a luneta do avô.
- **Para quê**: leva até o livro "O mapa do céu" e até a **luneta do sótão da Casa do Relojoeiro**, de noite.

### 8. A luneta do sótão (ponto, na Casa do Relojoeiro: a luneta do avô Teófilo, onde os netos olham as estrelas)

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

### 11. As três coisas perdidas dos bairros a 10 (14/12/2026)

- **O registro da Eco** (lembrança, do Fio): uma tábua pequena de bronze no monte das tábuas velhas do Pátio dos
  Registros, atrás do Tabulário, esperando o forno do Depósito. Diz ECO... APAGADA, e embaixo, riscado: NÃO
  APAGADA. GUARDADA. O escriba Décimo dá a pista ("amanhã derretem o monte"). Devolvendo, o Fio pendura do lado
  do FÁ (marco `registro-da-eco-salvo`). Liga com a curiosidade dos nomes azuis no Muro dos Apagados.
- **A tabuinha de contas do Caio** (lembrança, do Caio, o aquário): caída no brejo embaixo dos arcos do Aqueduto.
  A última linha diz FALTA UM TERÇO e aponta o cano novo que desce para baixo do Fórum. Devolvendo, o Caio conta
  o que não pode escrever (marco `tabuinha-devolvida`).
- **A página do mapa do céu** (lembrança, da Urânia): presa na mureta do Terraço do Céu, no morro do
  Observatório. É a constelação OS TRÊS. Devolvendo, ela explica que as três estrelas apontam para o norte, para
  o Observatório (marco `pagina-do-ceu-devolvida`).

O Caio e a Urânia viraram donos (`caio`: a Casa do Aquário; `urania`: os Mapas do Céu). Os pedidos aparecem na
mochila enquanto a coisa está com você. Tudo fica na chave dos objetos, fora do save.

### Os pontos de olhar de perto

- **O retrato** (no quarto da Lívia, pendurado do lado da cama): um desenho de carvão da Lívia pequena; atrás,
  "MINHA PRIMEIRA ALUNA" assinado "C." (o Mestre Cass). Cada gladiador comenta de um jeito.
- **As marcas de altura** (no batente da porta do quarto): riscadas a faca, a primeira com um 5 do lado.
- **O tear** (Casa do Relojoeiro): o pano azul com três estrelas (as bandeiras do Ato 6). Se a Dona Calpúrnia está
  em casa, ela comenta.
- **O cavalinho de pau e o pião** (Casa do Relojoeiro): brinquedos dos netos, só para olhar.
- **O tabuleiro do moinho** (Casa do Relojoeiro): onde se põem as três pedrinhas.

### As coisas que ficam (recusas com motivo)

- **Cartas fechadas** (no fundo do baú da Lívia): "São todas da mesma pessoa. Um dia eu abro." (o mistério de quem
  manda as cartas ficou sem resposta).
- **Minerva, a boneca** (no baú da Lívia): "Ela vigia o meu quarto quando eu saio."
- **A caixinha trancada** (no baú da Lívia): antes da chavinha, a Lívia conta que perdeu a chave no incêndio.
- **As coisas da irmã do Fio** (fita, flautinha): "Fica aqui, esperando ela."

## Onde o progresso fica guardado (os saves)

Regra do Lucas: "Nunca mexa nos saves de ninguém." Os objetos ficam numa chave PRÓPRIA do navegador
(`coliseu.roma-nova.objetos`), igual às missões e ao caderno. O save da história (`coliseu.progresso.v1`) não
mudou nada. Tem um teste que carrega um save do jeito antigo e confere que fica igualzinho, e que pegar e devolver
objetos não toca nele.

## Onde mora cada coisa (depois da correção de 10/12/2026)

| Coisa | Onde | De quem |
| --- | --- | --- |
| Chavinha de bronze | achados e perdidos da taverna | Lívia |
| Caixinha trancada, Minerva, cartas fechadas | baú da Lívia (quarto dela na Biblioteca) | Lívia |
| A primeira lição | dentro da caixinha (a Lívia dá) | (fica com você) |
| Retrato da Lívia pequena, marcas de altura | quarto dela na Biblioteca | Lívia |
| Cópia do Livro das Mil Perguntas | escrivaninha da Lívia | Lívia (favor) |
| Livro das Mil Perguntas (o do carimbo RECOLHIDO) | estante da Lívia | Lívia |
| Bilhete PARA QUEM VIER | cama da Lívia, de tarde | deixado para você |
| Caderno queimado | porão do Fórum | Lívia |
| Chave do avô | cômoda da avó (Casa do Relojoeiro) | Dona Calpúrnia (emprestada) |
| Barris e engrenagem número 1 | adega do porão da Casa do Relojoeiro | do avô Teófilo, para a Dédala |
| Pedrinhas e tabuleiro do moinho | sótão, escola, taverna / sala da família | Dona Calpúrnia |
| Brinquedos, luneta, tear | Casa do Relojoeiro | a família |

## Perguntas para o Lucas

1. (Resolvida em 10/12/2026: a Lívia é órfã e mora na Biblioteca; a casa grande virou a Casa do Relojoeiro.) No
   sótão da Casa do Relojoeiro continuam o berço vazio, o cavalinho com um nome que começa com M e o bilhete
   "QUANDO EU VOLTAR A GENTE TERMINA O JOGO". Antes era um mistério da família da Lívia; agora é da família da Dona
   Calpúrnia (um filho que foi embora? o pai dos netos?). Você decide.
2. A Dédala e a engrenagem número 1: o que ela abre lá na frente? (Deixei "não antes".)
3. A pedrinha da escola: está bom ser a recompensa do favor da cópia?
4. Quer mais coisas na caixa de achados e perdidos do Marcelo (de outros personagens)?
5. A luzinha do Observatório vista pela luneta: é o Vovô Pistão acordado? Ou outra pessoa?
