# Noite de 06/12/2026 (modo noite)

O Lucas foi dormir e deixou rodando. "Modo noite" = ele dorme, eu sigo sozinho, sem perguntar.
Se eu parar (limite), volto sozinho às 2h (horário de Brasília) e continuo daqui.
NÃO publicar no main (precisa do OK dele). Commit e push só no branch claude/roma-nova-planning-6xu6et.
Falas novas são rascunho. Nada de emoji. Nunca mexer em save.

## A ordem
1. [x] Óstia virada para o mar (a câmera olha para o mar: praia, porto e farol na frente).
2. [x] Prédios modernos no lugar da maioria das casas (altos, com recepção/saguão/portaria, estilo Roma:
       mármore, colunas, arcos, bronze). Não é casa empilhada.
3. [x] A cama no Ludus ("dormir até de manhã" / "descansar até a noite").
4. [x] O Ludus como casa de verdade (dormitório, refeitório, pátio de treino, enfermaria, canto do Brutus).
5. [x] Treinos no Ludus para evoluir na árvore (versão simples; detalhes para decidir com o Lucas).
6. [x] Semana romana de 7 dias; de madrugada desmaia e acorda no Ludus (o Brutus carrega).
7. [x] Rotinas de todos (história: agenda; povo: profissão + casa + amigos).
8. [x] Pessoas conversando entre si (balões); Termas como lugar de boatos.
9. [x] Trilha das estrelas (segredos em corrente, pista em desenho, Refúgio no fim).
10. [x] Foragidos com missões curtas que ajudam depois.
11. [x] Mais easter eggs (Parte 2, Parte 3, história antiga, lendas).
12. [x] O pulo valendo no mapa.
13. [x] O caderno do explorador.
14. [x] Andar de barco pelo rio (Óstia, Ilha, Fórum Boário, Campo).
15. [x] Subir até o alto do farol.
16. [ ] Abrir os 4 prédios só de fora (livreiro, duas ínsulas, escola).
17. [ ] Caça aos bugs bairro por bairro.

## Feito
- 1. Óstia virada para o mar: zona 'ostia-mar' em relevo.ts (giro = PI); o joystick gira junto.
- 2. Prédios modernos (torres3d.ts): 63 das ~100 casas viraram prédio (térreo de recepção com marquise de bronze e colunas finas, andares com pilastras e vidro, cornija, terraço com pérgula e ciprestes). Margem Velha e Óstia continuam antigas; 1 em 5 continua casa. Quando o prédio tapa o gladiador, some tudo acima do térreo. Por dentro: elevador de bronze e placa dos andares.
- 3. A cama no Ludus: as três camas das celas viraram descanso (cama: true, andar sala:celas). O botão vira DEITAR; a janelinha dá DORMIR ATÉ DE MANHÃ, DESCANSAR ATÉ A NOITE ou LEVANTAR. Dormindo, a tela escurece com "DORMINDO..." enquanto a hora passa.
- 4. O Ludus como casa: já tinha cozinha, enfermaria, armaria, casa do Brutus, forja, celas (com a cama de cada um), troféus e pátio de treino. Agora: sentar no banco da cozinha (esperar a hora), deitar na maca da Gala (dormir/descansar) e os prédios do Ludus continuam a escola antiga (não viram prédio moderno).
- 5. Treinos (versão simples, treinos.ts): no pátio do Ludus, o boneco, o poste e as pedras de peso têm o botão TREINAR. A hora passa ("TREINANDO: GOLPES NO BONECO...") e o Brutus anota no quadro quantos treinos cada um fez (chave própria coliseu.roma-nova.treinos, sem mexer em save). A cada 5 treinos ele manda ir na forja. PARA DECIDIR COM O LUCAS: se a forja vai pedir treinos para cada degrau da árvore.
- 6. Semana romana: sete dias com o nome dos astros (DIA DO SOL, DA LUA, DE MARTE, DE MERCÚRIO, DE JÚPITER, DE VÊNUS, DE SATURNO), aparece no relógio em cima da hora e fica guardado (chave própria coliseu.roma-nova.dia). A madrugada é o fim da noite: quem está na rua (sem estar esperando ou dormindo) desmaia, a tela apaga, e acorda de manhã nas celas do Ludus, na frente da própria cama; o Brutus conta onde achou (7 falas, uma por dia). Para conferir: #/roma-nova?hora=madrugada.
  BUG ACHADO E CONSERTADO: sair da rua para uma sala quebrava a tela inteira (os blocos sólidos da cidade usam uma lista de materiais e a limpeza do 3D não esperava lista).
- 7. Rotinas (rotinas.ts): cada pessoa tem a sua parte do dia na rua, pela profissão. Criança só de dia (de noite dorme); feirante abre de manhã, uns fecham de tarde, de noite só a feira da noite (1 em 4); copista, arquivista e sacerdote de dia; povo: a maioria de dia, uns até a noite (taverna), uns só de tarde; guarda sempre; quem mora dentro de casa e os da história, sempre. De manhã a rua enche, de noite esvazia. (Casa e amigos de cada um: os amigos entram nas conversas do item 8.)
- 8. Pessoas conversando (conversas.ts): duas pessoas perto uma da outra, perto do gladiador, trocam duas falas num balão em cima da cabeça (uma de cada vez); a cada 7 segundos é outra dupla. Nas Termas o balão é lilás e o assunto é BOATO (o Censor que não dorme, o Colosso só com cabeça, gente no esgoto, as três estrelas, o farol que acendeu sozinho...). 12 papos e 10 boatos, todos rascunho.
- 9. Trilha das estrelas: os 9 segredos das três estrelas viraram corrente (Fórum, Subura, Coliseu, Catacumbas, Templo, Porto, Biblioteca, Observatório, Aqueduto). Cada um, ao ser achado, mostra "um desenho a carvão" do lugar do próximo; o último aponta para o bueiro. A parede do Salão das Três Estrelas diz onde começa (no Fórum). No fundo do Salão, a pedra das estrelas: fechada até achar as 9; aberta, o REFÚGIO (salinha com caderno de quem chegou ao fim e o mapa com as 9 estrelas formando um olho). Os desenhos vão aparecer no caderno (item 13).
- 10. Missões dos foragidos (missoes.ts, versão curta: uma missão cada). Achado, o foragido pede uma coisa perdida em outro bairro; a coisa já está no chão desde o começo (antes do pedido é só um objeto estranho). Achando depois do pedido, a missão fecha e ele ajuda: Ferrolho (chave-mestra na Subura) ABRE o portão de tranca do Ludus de vez; Pavio (pavio no Fórum) distrai as rondas; Tecla (a página apagada perto da Biblioteca: Guerra das Ideias e o Guardião Zero); Garoa (mapa dos caixotes no cais); Bigorna (recado para o Brutus no pátio); Parafusinha (mola nas Máquinas: a chavinha de dentro da máquina, para depois). Chave própria coliseu.roma-nova.missoes. PARA DECIDIR: a 2ª e 3ª missão de cada um.
- 11. Easter eggs (curiosidades.ts): 12 coisas escondidas, SEM o "!" (só um brilho fraco piscando quando chega perto). Parte 2: nomes azuis dos apagados no Tabulário (noite), a música da Eco no cano (noite), a sombra do Pólux no muro do Ludus (noite). Parte 3: o cartaz com a pena e a coroa, a voz ensaiando no Coliseu fechado (noite), o muro de recados das Termas que MUDA A CADA DIA da semana. História antiga: a estátua das duas cabeças (Guerra das Ideias), a placa GUARDIÃO 0, os riscos do NÚCLEO no Castelo da Água. Lendas: a loba do Palatino (noite), a gaivota Ladra de Óstia (manhã), o fantasma do Aqueduto (noite).
- 12. O pulo valendo: no ar, dá para passar por cima da mureta e do banco de pedra (andando, eles seguram). Se cair em cima, fica equilibrado lá em cima até sair andando (nunca entra dentro). E 4 curiosidades lá no alto que só se alcançam pulando de frente para elas (abre sozinho no meio do pulo): o ninho no Viveiro, a moeda velha em cima do toldo das Almofadas, a frase no alto da coluna da Basílica ("quem pula vê mais longe"), a pipa presa no varal da Subura. PARA DEPOIS: um minijogo que use o pulo.
- 13. O caderno do explorador (botão CADERNO à esquerda, embaixo do herói): a trilha das estrelas em 9 quadros (cada marca achada mostra o desenho de pixel do lugar seguinte e o texto da pista; as outras ficam com ?), se o Refúgio já abriu, os 6 foragidos (achado ou não, missão feita ou pedida), as 16 curiosidades achadas e quantos treinos cada gladiador fez no Ludus. O jogo pausa com o caderno aberto. Chave própria coliseu.roma-nova.caderno (segredos do save também aparecem).
- 14. Barco pelo rio (barco.ts): 4 paradas com um barco amarrado (Campo de Marte, Ilha do Tibre, Fórum Boário e a ponta do píer de Óstia). Perto do barco o botão vira NAVEGAR; escolhe IR PARA ... (ou FICAR AQUI), a tela fica da cor do rio com o barco balançando ("DESCENDO/SUBINDO O TIBRE..."), a hora passa (mais longe, mais tempo; nunca até a madrugada) e desce na outra parada com uma fala do Glauco (rascunho). No Campo a beira do rio era só a fileira de árvores: abri um cais de pedra até a água. PARA DECIDIR: o retrato do Glauco usa o desenho de feirante (sai uma mulher); se quiser, um desenho de barqueiro.
- 15. O alto do farol: dentro do farol de Óstia (no 3D) aparece SUBIR A ESCADA ATÉ O ALTO DO FAROL. Lá em cima abre a vista igual ao mirante do Observatório, mas do alto da torre: Óstia embaixo, o rio subindo até Roma, os morros, a praia e o mar (arrasta para girar quase a volta inteira). De noite, o céu com estrelas e a luz do farol no chão. DESCER A ESCADA volta para dentro.
