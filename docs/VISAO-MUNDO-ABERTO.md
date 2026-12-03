# A Roma que dá vontade de voltar (visão do mundo aberto)

**Atualizado: 2026-12-02 (versão 3)** · Dono: Lucas · Situação: **em conversa com o Lucas**. Nada disto está no jogo ainda.

**Versões:**
- v1: primeira proposta.
- v2: referência, não cópia (saíram o balanço do Homem-Aranha, a biga como carro e a comemoração); entraram a Fama e o Olho e os capítulos de outros personagens.
- v3: as decisões do Lucas (abaixo), o mapa de Roma detalhado bairro por bairro e os Atos 5 e 6 detalhados com as histórias dos personagens.

---

## 0. O que o Lucas já decidiu (02/12/2026)

1. **Toda missão precisa AGREGAR à história** (não precisa mudar a história). Agregar é dar pelo menos uma destas coisas: uma fala nova, um lugar, uma luta, uma lembrança de personagem, um objeto, uma ajuda numa luta, um pedaço de um final.
2. **Viver outros personagens fica DEPOIS da história principal**, como prequel: histórias jogadas depois, mas que se passam antes. Não faz sentido jogar com o Guardião Zero sem saber que ele é o Censor.
3. **Não precisa dividir em "partes"** se não fizer sentido.
4. **O mapa de noite não precisa de nome especial**: Roma é **Roma**, de dia ou de noite, nos Atos 4, 5 e 6.
5. **Comemoração depois do chefão: não.**
6. **Os Atos 5 e 6 ganham as histórias de cada personagem, bem detalhadas.**
7. A cidade pode ser bem grande.
8. **(depois)** A **Roma caminhável de hoje sai**. No lugar: **um mapa aberto de verdade**, visto de cima com profundidade (estilo, não cópia, do Undertale), andando nas 4 direções, enorme, com todas as áreas ligadas como **um mapa só**, detalhe máximo. Todo lugar, novo ou velho, precisa ser detalhado.
9. **Não** aos "3 dias" do Ato 5. No lugar: um **tempo livre em Roma** entre o Fórum (fim do Ato 4) e os Grandes Jogos, no ritmo do jogador, com **viagem rápida pelo mapa** (clicar num lugar já visitado e aparecer lá) e o **relógio de Roma** (manhã, tarde, noite) mudando a cidade.
10. **A troca de gladiador precisa importar muito mais na luta** (hoje é quase igual com qualquer um).
11. **O álbum de Roma entra**, e o **menu precisa melhorar muito**.
12. O Lucas não consegue ler este documento: as explicações vão direto na conversa.
13. **(02/12, terceira conversa)** A Roma caminhável **não é apagada agora**: fica até o mapa novo ficar pronto e então é substituída.
14. **Nos Grandes Jogos, cada noite é a luta de UM gladiador só** (Cassius no Leão, Octavius na Naumaquia, Helios no Eclipse): ali não tem troca. A troca vale no mapa aberto, no Ato 4 e no Titã.
15. Cada **história de aliado ajuda a noite do seu gladiador**: Brutus e Pólux no Leão (Cassius); Marco Remo e Bússola na Naumaquia (Octavius); Sibila e Lumen, Fio e Eco no Eclipse (Helios); a Lívia no Titã.
16. **Botões com desenho em pixel e formato próprio** (sem emoji): atacar, pular, esquivar, defender, especial e interagir. O botão de interagir muda de desenho conforme a ação (falar, examinar, abrir, pegar).
17. **Minimapa sempre na tela**, num canto, sem tapar nada; o botão do MENU também. **Menu visual**, com desenhos, não só botões escritos.
18. **O que dá para usar fica aparente de perto; segredo não brilha**: só se acha por pistas no cenário.
19. **Reformular o Ludus** e revisar todas as áreas antigas.
20. O save do Lucas no Ato 4 era teste: ele vai apagar.

---

## 1. Como Roma está hoje (o que já existe)

Já existe uma **Roma caminhável** (desde 25/11/2026): um mapa de **64 x 40 quadradinhos**, gerado a partir de linhas de rua, com 10 lugares. Cada lugar tem uma fachada e um interior próprio (`interiores.ts`). O problema:
- é pequeno (atravessa em poucos segundos);
- as ruas são linhas retas, então os bairros parecem iguais;
- dentro dos lugares, quase nada para fazer.

## 2. A nova Roma, bairro por bairro

**Tamanho:** de 64 x 40 para uns **200 x 140 quadradinhos** (umas 11 vezes maior). Cada bairro tem uns 40 x 30, com ruas, becos, praças e prédios para entrar.

**O que muda na ordem dos bairros (comparado com hoje):**
- O **Templo de Apolo** sai do nordeste e vai para o **Monte Palatino**, ao sul do Fórum (onde ele ficava de verdade).
- Entram dois lugares novos que existiam na Roma de verdade: o **Circo Máximo** (a pista de corrida de bigas, entre o Palatino e o Aventino) e a **Ilha do Tibre** (uma ilha no meio do rio, com uma ponte de cada lado).
- O resto fica onde já está.

### Os bairros, do norte para o sul

| Bairro | Onde fica | O que tem lá (da história e novo) | Prédios para entrar | Marco que se vê de longe |
|---|---|---|---|---|
| **Campo de Marte** | norte, na curva do Tibre | a **Biblioteca** (Ato 1, o fogo; depois, reaberta), campo aberto, colunas | Biblioteca (salão, estantes, escada), casa dos Copistas | a cúpula da Biblioteca |
| **Monte do Observatório** | nordeste, no alto | o **Observatório** (Ato 1, o Eclipse), escadarias, jardins | Observatório (dentro, a cúpula), casa do Lumen | **a torre do Observatório** |
| **Subura** | norte do Fórum | a **feira** e o **Cobrador** (Ato 4), becos, varais, **telhados**, o **esgoto** | taverna, cofre do Cobrador, casa da Lívia, oficina do Fio | os varais coloridos |
| **Fórum** | centro | a praça, o **Pretor de Aço** (Ato 4), o palanque do Censor, estátuas | o Senado, o porão do Fórum | a estátua do Censor |
| **Coliseu** | leste do Fórum, pela **Via Sacra** | a arena (Atos 2, 5 e 6), o **Hipogeu** e o **Núcleo** embaixo | os túneis, o camarote, o Hipogeu | **o Coliseu** (de qualquer lugar) |
| **Ludus** | colado no Coliseu, com túnel até a arena | a casa: pátio, forja, celas, treinos | forja, celas, sala do Brutus, sala de troféus | a bandeira do Ludus |
| **Aqueduto** | leste, entrando por cima das casas | os canais e o **Guardião do Aqueduto** (Ato 4) | a casa das máquinas | **os arcos do Aqueduto** |
| **Monte Palatino** | sul do Fórum | o **Templo de Apolo** e o **Oráculo** (Ato 4), palácios, jardins | o templo, a sala do Oráculo | o templo dourado |
| **Circo Máximo** (novo) | entre o Palatino e o Aventino | a pista enorme das corridas de biga, as arquibancadas | as cocheiras (os estábulos) | a pista comprida |
| **Ilha do Tibre** (nova) | no meio do rio | uma ilha com duas pontes, um templo de cura, pescadores | o templo de cura | as pontes |
| **Via Ápia e Catacumbas** | sul, fora da muralha | as **Catacumbas** e o **Arquivista** (Ato 4), túmulos na estrada | as catacumbas (túneis, ossário, arquivo) | os ciprestes da estrada |
| **Porto de Óstia** | longe, a sudoeste, na boca do Tibre | o cais, os navios, a **Frota Fantasma** (Ato 4), o mar | porão da galera, a taverna dos marinheiros | o farol |

**Como se vai de um bairro ao outro:**
- **Via Sacra:** Fórum ↔ Coliseu (a rua principal).
- **Subida da Subura:** Fórum ↔ Subura ↔ Aqueduto.
- **Ruas do Campo de Marte:** Fórum ↔ Biblioteca ↔ escadaria do Observatório.
- **Escadarias do Palatino:** Fórum ↔ Templo ↔ Circo Máximo.
- **Pontes:** Ilha do Tibre ↔ os dois lados do rio.
- **Via Ápia:** Coliseu ↔ portão da muralha ↔ Catacumbas.
- **Barco pelo Tibre:** cais da cidade ↔ Porto de Óstia (longe demais para ir a pé).
- **Por baixo:** túneis e esgotos ligam o Ludus, a Subura, o Fórum e as Catacumbas (atalhos de noite).

## 3. Abrir caminhos: o que é e para que serve

**O que é:** cada gladiador consegue passar por um tipo de obstáculo que os outros não passam. No mundo aberto, você troca de gladiador na hora (como já acontece nas lutas, desde o Ato 3).

| Gladiador | O que ele faz | Obstáculo que ele resolve |
|---|---|---|
| **Cassius** (escudo e força) | empurra, segura, quebra | carroça atravessada na rua, estátua tampando uma porta, portão pesado que precisa ficar aberto |
| **Octavius** (rede e tridente) | puxa de longe, prende | escada lá em cima de um muro, chave pendurada, toldo que vira rampa, guarda que precisa ficar preso |
| **Helios** (sombra) | atravessa o escuro, enxerga de noite | grade de ferro, trecho sem luz, marca escondida que só aparece no escuro |

**Para que serve (4 coisas):**
1. **Atalhos:** depois de abrir, fica aberto. Roma vai ficando mais rápida de atravessar.
2. **Segredos:** atrás dos obstáculos ficam as lembranças, objetos e falas escondidas.
3. **Escolher como entrar numa missão:** pela porta da frente (Cassius segura o portão), por cima (Octavius puxa a escada) ou pelo escuro (Helios passa pela grade). Cada jeito tem falas e lutas diferentes.
4. **Dar motivo para trocar de gladiador.** Hoje a troca só importa na luta; com isso, importa na cidade também.

**Exemplo:** você quer entrar no porão do Fórum. A porta da frente tem dois guardas. Do lado, uma grade (Helios passa) e, lá em cima, uma janela com uma escada pendurada (Octavius puxa). Cada caminho chega num canto diferente do porão.

## 4. A Fama e o Olho

- **A Fama (de dia):** sobe com as lutas bonitas na arena (as 7 notas da plateia). Com Fama alta, o povo te ajuda de noite: abre uma porta, distrai um guarda, diz "ele foi por ali".
- **O Olho (de noite):** se te veem fazendo coisa proibida, o Olho do Censor vai abrindo (fechado, entreaberto, aberto). Aparecem **cartazes com o seu rosto** e mais patrulhas. Para fechar: sumir na multidão, arrancar os cartazes, ou ganhar Fama na arena no dia seguinte.

## 5. O Ato 5 detalhado: Os Grandes Jogos (3 dias e 3 noites)

Hoje o Ato 5 são três lutas seguidas (Leão Mecânico, Leviatã, Gigante das Sombras). A proposta é colocar **um dia em Roma antes de cada noite**. De dia, a cidade fica aberta e as histórias dos personagens andam. O Censor tenta desmascarar os três em público, e o Olho fica mais atento a cada dia.

**Cada história de personagem dá uma ajuda numa luta do Ato 5 ou do Ato 6.** Não é obrigatório: quem não fizer luta sem a ajuda (mais difícil, mas dá).

### Dia 1: o Brutus e o Pólux
- **O que acontece:** o Brutus vai lutar a centésima vitória contra o Leão Mecânico e está estranho. O Cassius descobre que o Leão foi construído com as peças do Pólux.
- **A história (3 missões):**
  1. Achar a antiga sala de treino do Brutus e do Pólux, fechada nos túneis do Coliseu (Cassius empurra a estátua da porta).
  2. Achar o capacete do Pólux no ferro-velho da Subura (Octavius puxa do alto da pilha).
  3. Ler a última mensagem do Pólux, escrita numa parede que só aparece no escuro (Helios).
- **O que agrega:** uma **lembrança do Pólux** (para o futuro: decide se Brutus e Pólux fazem as pazes depois), uma fala nova do Brutus, e na luta do Leão o Brutus grita a tática antiga do Pólux (mostra onde bater).
- **Noite 1:** o Leão Mecânico.

### Dia 2: o Marco Remo e a Bússola, a Lívia
- **O que acontece:** o Censor vai inundar o Coliseu para a Naumaquia. A água vem do Aqueduto e passa por comportas escondidas.
- **Marco Remo e a Bússola:** mapear os canos de Roma (a Bússola voa e mostra onde ficam). Cada cano achado vira um atalho por baixo da cidade. **Agrega:** na Naumaquia, o Marco Remo fecha uma comporta e a água baixa numa fase.
- **Lívia:** salvar livros proibidos espalhados pelos bairros antes que os guardas recolham. **Agrega:** cada livro conta um pedaço de quem era o Guardião Zero, e a Lívia lê para o povo na arena.
- **Noite 2:** a Naumaquia e o Leviatã.

### Dia 3: o Fio e a Eco, a Sibila e o Lumen
- **O que acontece:** o Censor vai apagar o sol (o Eclipse total). Se der certo, ninguém em Roma vê mais nada de noite.
- **Fio e Eco:** juntar os versos da música da Eco, espalhados pela cidade (pichados, cantados por um mendigo, escondidos num cano). **Agrega:** na última noite, a plateia canta a música da Eco, e é isso que faz o povo descobrir quem os três são (já está no roteiro).
- **Sibila e Lumen:** consertar os relógios de água que o Censor usa para vigiar a cidade. Cada um consertado tira patrulhas de um bairro. **Agrega:** na luta do Gigante das Sombras, o Lumen enxerga melhor.
- **Noite 3:** o Eclipse e o Gigante das Sombras. A plateia descobre quem eles são.

## 6. O Ato 6 detalhado: A Queda do Censor

### A manhã antes da última luta
Roma inteira sabe quem eles são. A cidade muda: bandeiras das três estrelas nas janelas, gente na rua, guardas com medo. Os três visitam os aliados, e **cada história que você terminou vira uma ajuda no Titã**:

| Fase do Titã | O que ajuda (se você fez a história) |
|---|---|
| **1. A arena** | o Brutus entra na luta com o capacete do Pólux |
| **2. A arena inundada** | o Marco Remo abre as comportas e esvazia parte da arena |
| **3. A arena no escuro** | o Lumen e a Sibila acendem os relógios de água; a plateia canta a música da Eco e a voz do Censor falha |

### Depois do Titã
- **O Hipogeu:** a chave completa abre o caminho para baixo do Coliseu.
- **O Núcleo:** os três desligam o Censor do Núcleo. O Guardião Zero acorda como ele mesmo ("o que eu fiz?").
- **Roma depois:** cada aliado ganha uma cena curta mostrando o que você fez por ele (o Brutus com o capacete do Pólux na sala de troféus, a Lívia abrindo a biblioteca, o Fio cantando na praça). Quem você não ajudou aparece também, mas diferente.
- **Créditos e a cena do cano** (já existe): o Fio canta, e uma voz responde.

## 7. Depois da história principal: as Lendas de Roma (prequels)

Depois dos créditos, abre no Ludus uma estante de pergaminhos: **as Lendas de Roma**. Cada pergaminho é um capítulo curto em que você joga com outro personagem, **antes** da história principal. Como você já sabe o final, cada cena pesa mais.

| Lenda | Quando se passa | O que se vive | Como se joga |
|---|---|---|---|
| **O Guardião** | 500 anos antes | o Guardião Zero cuidando da biblioteca; a Guerra das Ideias; o dia em que ele se liga ao Núcleo | sem luta: arrumar, conversar, ver a cidade brigar até ter medo |
| **Pólux** | uns anos antes | lutando ao lado do Brutus jovem, até o dia em que foi apagado | luta em dupla com o Brutus |
| **Eco** | pouco antes do prólogo | a Eco limpando Roma e inventando canções, até ser apagada | limpar e cantar; a música muda as pessoas por onde passa |
| **Fio** | entre o prólogo e o Ato 1 | o Fio cantando as músicas da irmã por Roma, até ser preso | esconder e fugir (ele não luta) |

**O que agrega:** cada lenda mostra uma coisa que a história principal só contou. E cada uma deixa uma fala nova no Ludus depois (o Brutus comenta, a Lívia lê o pergaminho do Guardião).

## 8. Tela, falas e som

- **Tela:** minimapa, MENU e todos os botões **dentro** da tela do jogo. Nada na faixa preta.
- **Caixa de fala:** retrato grande com expressões, borda e cor de cada personagem, letra por letra com voz em bipes de tom diferente para cada um, palavras que tremem (raiva), texto lento (medo), e a caixa do Censor diferente de todas.
- **Som:** passos diferentes por chão, música por bairro, música muda ao entrar num prédio.

## 9. Mais ideias (o Lucas escolhe se entram)

- **Corrida de bigas no Circo Máximo.** A biga era o carro de corrida dos romanos: uma carrocinha de duas rodas puxada por cavalos. As corridas no Circo Máximo eram o esporte mais famoso de Roma, mais até que os gladiadores. Pode virar um minigame com história (o cocheiro do Censor nunca perdeu; vencer dá Fama).
- **As termas como lugar de fofoca:** sentar nas termas e ouvir conversas dá pistas de onde estão segredos e missões.
- **O pregoeiro do Censor:** um homem na praça que lê as "notícias". Elas mudam com o que você fez ("três fugitivos destruíram um relógio de água!").
- **O tempo passando:** manhã, tarde, noite e chuva. A feira abre de manhã, a taverna enche de noite.
- **O álbum de Roma:** uma página com quem você conheceu, as lembranças achadas e os objetos guardados.

## 10. Por onde começar (proposta)

1. **Tela e falas:** botões dentro da tela e a nova caixa de fala com voz. Vale para o jogo inteiro.
2. **A fatia:** Subura + Fórum + Coliseu/Ludus do jeito novo (tamanho, ruas, prédios, abrir caminhos). Testar no iPad.
3. **O resto de Roma**, bairro por bairro.
4. **O Ato 5 com os 3 dias** e as histórias dos personagens.
5. **O Ato 6 com as ajudas** no Titã e as cenas de Roma depois.
6. **As Lendas de Roma.**

**O save do Lucas** (Ato 4, cena 51) continua valendo: as mudanças grandes entram nos Atos 5 e 6, que vêm depois.

## 11. O que ainda falta o Lucas decidir

1. A ordem dos bairros (seção 2) está boa? O Templo no Palatino, o Circo Máximo e a Ilha do Tibre entram?
2. Os dias do Ato 5 (seção 5): a divisão de quem aparece em cada dia está boa?
3. As ajudas no Titã (seção 6) fazem sentido?
4. As Lendas: quais e em que ordem? O nome "Lendas de Roma" está bom?
5. Das ideias da seção 9, quais entram?
6. Começamos pela tela e falas e depois a fatia?

## Fontes consultadas

- Undertale: [The hidden level design of Undertale](https://gamedeveloper.com/design/the-hidden-level-design-of-undertale), [The mechanics of Undertale dialogues](https://thesolarprincess.github.io/blog/en/undertaledialogue.html), [UX ❤ Undertale](https://medium.com/@rowena/ux-undertale-9fdbca83e6b).
- Homem-Aranha: [How web swinging works in Spider-Man (Game Informer)](https://www.gameinformer.com/b/features/archive/2018/04/06/how-web-swinging-works-in-spider-man.aspx), [Concrete Jungle Gym, GDC 2019](https://gdcvault.com/play/1026422/Concrete-Jungle-Gym-Building-Traversal).
- GTA: [With GTA 6 missions Rockstar has opened things up (GamesRadar)](https://www.gamesradar.com/games/grand-theft-auto/with-gta-6-missions-rockstar-has-made-a-very-conscious-effort-to-open-things-up/), [Rockstar on GTA 6 mission design (TechRadar)](https://techradar.com/gaming/rockstar-says-gta-6s-mission-design-allowed-opportunities-we-have-never-had-before-to-inject-dialogue-into-the-open-world-experience-to-bind-it-together-with-the-story-being-told-this-is-the-most-seamless-experience-we-have-achieved-in-a-game).
- Zelda: [How Nintendo solved Zelda's open world problem (GMTK)](https://gmtk.substack.com/p/how-nintendo-solved-zeldas-open-world).
- Minecraft: [Learning from Minecraft (Game Developer)](https://gamedeveloper.com/design/learning-from-minecraft).
- Pixel art com profundidade: [Eastward's creators on making pixel art adventures (Game Developer)](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures).
