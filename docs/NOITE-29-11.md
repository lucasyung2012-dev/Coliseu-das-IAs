# O que foi feito na noite de 29/11/2026

Tudo foi feito no branch `noite` e ainda **não está no site**: para mandar, o GitHub pede o login, e você estava dormindo. De manhã: entre no GitHub uma vez (a janela de login aparece quando eu mandar), aí eu publico e conferimos juntos.

Como não deu para usar o GitHub, conferi tudo aqui mesmo, no navegador do app:
- a checagem de tipos (o mesmo TypeScript do GitHub);
- os testes (565 passando, 0 falhando);
- uma prévia do jogo inteiro rodando, para ver as telas (os saves dessa prévia ficam separados e não tocam no seu save).

## 1. Cada chefão feito à mão (os 15 que faltavam)

Cada um tem entrada de cinema, arena e coisas do cenário dele, 3 fases e um truque que é só dele. O aviso de cada golpe aparece numa faixa no alto da tela.

| Chefão | O truque dele |
|---|---|
| Pretor de Aço | De frente, o escudo segura. A investida que bate numa **coluna** deixa ele tonto. Na fase 3 chama escudeiros. |
| Titã (Cassius) | Pisões, o **raio do olho** que varre o chão (pule) e a **Resposta Única**: golpe repetido não entra e ele revida. |
| Titã (Octavius) | Tudo do Titã e mais as **correntes** (pule a baixa, fique no chão na alta). |
| Titã (Helios) | Tudo do Titã, **no escuro**, e ele se copia (o espelho desfaz as cópias). |
| Almirante Ferrugem | A **âncora** cai e a **corrente** puxa você (pule ou defenda). Os caixotes seguram a rajada. |
| Feitor do Tambor | Ondas no **ritmo do tambor** (a terceira é grande). Bater no tambor quebra o ritmo dele. |
| Almirante de Aço | Rajadas: esconda atrás do **mastro**. O tiro que gira varre o convés. |
| Leviatã | **Mergulha**: só a sombra segue você embaixo da água. Ela para e ele sai de baixo. Depois cansa. |
| Cobrador | Cada golpe dele **rouba o seu Ânimo**. Sacos falsos (o verdadeiro tem sombra). Chuva de moedas. |
| Eclipse | Arena escura e ele **brilha**. Quando ele apaga, bata na **lanterna**: ele aparece e cansa. |
| Caçador de Sombras | O **bote** que termina numa **chaminé** deixa ele tonto. Sombras falsas. |
| Guardião do Aqueduto | O jato de água varre devagar. Bata na **comporta** e a água volta nele. |
| Sibila | A **profecia**: três marcas numeradas, e a luz cai na ordem 1, 2, 3 (na fase 3, ao contrário). |
| Gigante de Sombras | No escuro **nada entra**. Acenda um **espelho** e bata nele perto da luz. |
| Núcleo (o segredo) | Usa o truque de cada chefão, um depois do outro. |

No escuro, os olhos dos chefões brilham, para dar para saber onde eles estão.

## 2. Os inimigos comuns, cada família do seu jeito

Cada inimigo continua com os golpes que já tinha e ganhou o golpe da família dele:
- **cão** dá a volta e morde pelas costas;
- **gato** pula por cima de você;
- **morcego** voa e mergulha;
- **estátua** só anda quando você está de costas para ela;
- **sacerdote** reza e cura os outros (bata nele para parar a reza);
- **jacaré** mergulha;
- **touro** carrega até bater na parede;
- **retiário** joga a rede, que deixa você lento;
- **mirmilão** tem armadura;
- **gladiador de sucata** desmonta em dois pedaços;
- **chefe de grupo** apita e todos atacam juntos;
- **apagador** some e aparece atrás de você;
- e outras famílias ainda (lança-chamas, besteiro, arpoador, feirante, valentão...).

## 3. Entrada de cinema

Antes de toda luta de ação, o inimigo chega do jeito dele. No chefão, a câmera fecha nele e aparece um cartão grande com o nome e o título. Tocar na tela pula a entrada, e ela não repete quando você tenta de novo.

## 4. Roma à noite (o mundo aberto)

No mapa de Roma tem um botão novo: **ROMA À NOITE**.
- **A cidade:** é a mesma, mas escura, com lua, lampiões e vaga-lumes.
- **As rondas:** pretorianos da noite, vigias, gatos de ferro e morcegos andam com uma lanterna que ilumina na frente deles. Se te virem, vira luta de ação. Chegando por trás, você ataca primeiro e ele começa com menos vida.
- **Os foragidos:** 6 IAs escondidas nas vielas (Ferrolho, Pavio, Tecla, Garoa, Bigorna e Parafusinha). Cada uma vale 5 peças e, depois de achada, vem morar no Ludus.
- **Rascunho:** as falas dos foragidos foram escritas por mim e são rascunho; você reescreve do seu jeito.

## 5. Controles

- **Passeio:** o joystick (arrastar para qualquer lado) entrou no lugar das setas, no passeio, nos mapas de chefão e nas fases de andar de lado. Nas fases de lado, arrastar para cima também pula.
- **Interagir:** o botão de interagir agora é redondo e grande, e pulsa quando tem alguém para conversar.
- **Rondas:** as lutas contra a ronda nos mapas de exploração também viraram luta de ação (antes ainda eram a luta antiga).

## 6. Nunca emoji

Tinha uns 120 emojis no app, a maior parte no Arcade. Agora todo emoji vira um ícone de pixel do tamanho da letra. Desenhei 45 ícones novos (troféu, balança, cadeado, coroa, globo, lua, tambor, âncora...). Se alguém escrever um emoji novo no futuro, ele também vira pixel.

## 7. Arcade revisado

- A janela **SAIR DA PARTIDA?** agora pausa a partida. Antes, por trás dela, o rival continuava jogando e o relógio do Tribunal continuava correndo.
- **Modo 2 jogadores no iPad:** a carta e o golpe saem quando o dedo solta. Assim os dois tocam ao mesmo tempo sem perder toque, e o dedo escorregando não cancela mais a carta.
- A frase do fim agora sai certa para quem está olhando (online e 2 jogadores).
- **Improviso:** não deixa mais uma carta fantasma escolhida.
- **"+1 FORÇA":** só aparece quando vale de verdade.
- O aviso no meio da arena quebra a linha em celular estreito.
- Os sons da entrada não vazam mais para a tela seguinte.
- Com teclado, o espaço não atrapalha mais a tela do fim.

## 8. Modo História revisado (problemas que já existiam antes, achados na revisão)

- **Pausa:** a luta de ação agora para com o MENU, com o mapa aberto, com Roma à noite por cima e com o celular em pé. Antes ela continuava rodando por trás, e você voltava caído.
- **Peças:** quando a história avançava logo depois de uma luta comum sem falas no fim, as peças ganhas se perdiam. Agora não se perdem mais.
- **Entrada:** não repete quando entram inimigos no meio da luta (os escudeiros do Pretor, os pedaços da sucata).
- **Sons:** pular a entrada também cala os sons dela.
- **Ronda:** depois da luta com a ronda, o gladiador não sai mais andando sozinho.
- **Inimigo invisível:** um inimigo que mergulhou ou sumiu e depois ficou tonto aparece de novo.
- **MENU:** fica por cima de Roma à noite.
- **Seu save:** uma regra antiga de mudança de ordem dos saves nunca vai mexer num save da história única como o seu. Ele continua no Ato 4, cena 51.

## O que precisa de você

- **Jogar e dizer:** se cada chefão ficou divertido, fácil ou difícil demais. Os testes não sentem isso.
- **Falas:** reescrever as dos foragidos (e as do Ludus) do seu jeito.
- **Parte 2:** como combinado, não mexi.
- **Decisões que ainda estão abertas:** em docs/REVISAO-PARTE1.md.
- **Detalhe de fonte (já existia antes):** na fonte de pixel, toda maiúscula com acento aparece como minúscula ("TROFéUS", "MéDIO", "DIFíCIL", "ÚNICA"). Para resolver, dá para trocar a fonte por outra de pixel que tenha os acentos, ou tirar os acentos só dos títulos em pixel. É uma mudança visual grande: decide você.
