# Plano: a cidade viva (combinado com o Lucas em 05/12/2026)

Tudo o que foi decidido na conversa de 05/12, para começar no dia seguinte sem perder nada.
Falas e histórias aqui são RASCUNHO: o Lucas reescreve do jeito dele.

## Já feito (05/12)
- As casas repetidas entre os bairros saíram (o Lucas: "muito poluído, todas iguais"). O main voltou.
- Correr: sem botão. Empurrar o joystick até o fim (ou Shift no teclado) corre. Tem FÔLEGO: uns 5 s
  correndo e cansa; parado ou andando volta; cansado anda um pouco mais devagar e só corre de novo
  depois de recuperar. Barrinha de fôlego ao lado do PULAR (só aparece quando gastou).

## A ordem
1. A cidade nova (mapa novo, conforme a planta 4).
2. Detalhar TUDO: cada bairro e o Ludus, bastante coisa.
3. A semana, as rotinas e as conversas entre as pessoas.
4. Os easter eggs, a trilha das estrelas e os foragidos.

## 1. A cidade nova (planta 4: scratchpad planta2/p.py)
- Rio com a MESMA largura do começo ao fim, em S, até o mar.
- NADA de avenidona: ruas estreitas e tortas, becos, escadas nos morros, pontes. Ligação natural:
  cada bairro ligado aos vizinhos pelos vales.
- Morros pequenos; relevo próprio em todo lugar (a câmera acompanha). Só o Observatório num monte de
  verdade, com a escada em zigue-zague (tem que aparecer até na planta).
- ILHA de verdade: o rio se abre, água dos dois lados, forma de barco, duas pontes, templo.
- MAR bom embaixo à esquerda: praia, ÓSTIA como porto de verdade (molhe, farol, cais com barcos,
  armazéns), não só um deck.
- BARCO: andar de barco pelo rio de verdade (em pixel). Paradas: Óstia, Ilha, Fórum Boário, Campo.
- Campo de Marte MAIOR, na margem (nunca em cima do rio): biblioteca, templo redondo, jardins.
- Coliseu BEM MAIOR, praça em volta. Ludus colado no Coliseu.
- Via Ápia MAIOR e separada do Ludus (pelo Célio): túmulos, pinheiros, catacumbas no fim.
- Bairro das Máquinas + Tabulário da Lei: do OUTRO LADO do rio (norte da Margem Velha).
- CIRCO SAI. No lugar: as TERMAS (o principal lugar de boatos; ver item 3).
- O foragido do Circo (Parafusinha) vai para o Bairro das Máquinas; a cena "circo" sai.
- Margem Velha, Baixada, Óstia, Aqueduto, Fórum: maiores e com muito detalhe.
- O mapa cresce (de 284×232 para uns 320×260). Os saves de ninguém são mexidos.

## 2. Detalhar tudo, e o Ludus como casa de verdade
- Ludus: dormitório (a cama de cada um), refeitório, pátio de treino, enfermaria, o canto do Brutus.
- A cama: "dormir até de manhã" ou "descansar até a noite".
- TREINOS no lugar dos minijogos do Ludus: para evoluir na árvore (a que já foi definida para a luta),
  cada evolução pede um TREINO no Ludus (não um minijogo: treino de verdade). Detalhes a definir.

## 3. O tempo, as rotinas e as conversas
- Dia de 18 minutos jogando (6 manhã, 6 tarde, 6 noite). O relógio para em luta, minijogo, cena,
  conversa com escolha, menu e app fechado. (Já existe DIA / PARTE_DO_DIA / horaDe em romaNova.ts.)
- Mistura: o relógio anda sozinho na cidade; dormir no Ludus pula. De madrugada o gladiador desmaia
  de sono e acorda no Ludus (o Brutus carrega; fala diferente cada vez).
- Semana de 7 dias com nomes romanos (dia do Sol, da Lua, de Marte...).
- TODAS as pessoas com rotina:
  - pessoas da história: agenda escrita à mão, dia por dia, com conversas próprias;
  - o resto do povo: profissão + casa + amigos geram a semana, com variações de cada um (folga,
    taberna preferida, parente, mania). Ninguém igual a ninguém.
- As pessoas CONVERSAM ENTRE SI (balões em cima da cabeça). O jogador escuta se estiver perto, sem
  precisar falar com ninguém. Conversa de ida e volta, discussão, grupo (taberna, Fórum, TERMAS).
- As conversas e as rotinas mudam com a história (Ato).
- Termas: sala quente, sala fria, vapor, piscina, jardim; cada dia um grupo diferente (senadores,
  soldados, mercadores...). No vapor, os boatos mais quentes.

## 4. Segredos (pesquisa: GTA, Spider-Man/Miles, Fortnite, Zelda, Red Dead)
Regras: todo segredo tem motivo na história; pegar é divertido (usa mecânica: barco, luneta, noite,
PULO); achando o primeiro você entende onde estão os outros; pista é desenho (não marca no mapa);
coisa estranha chama a curiosidade (sem ponto de exclamação); hora/tempo certos; personagens com
histórias em vários passos; coisas plantadas que abrem depois. NUNCA só uma caixa de texto.
- A TRILHA DAS ESTRELAS (mantém): segredos em corrente, cada um ensina o próximo e dá um desenho de
  pista; no fim, o Refúgio.
- OS FORAGIDOS como os Estranhos do Red Dead: 2 ou 3 missões curtas cada, e cada um ajuda depois
  (Ferrolho abre atalho, Pavio distrai rondas, Tecla a página apagada, Garoa as caixas do olho de barco,
  Bigorna o recado para o Brutus, Parafusinha a chave de dentro da máquina).
- MUITO MAIS EASTER EGGS: pistas da Parte 2 (os apagados escondidos pelo Núcleo, a música da Eco nos
  canos, o Pólux visto de noite), da Parte 3 (o Editor dos Jogos: o símbolo nos cartazes, a voz
  ensaiando de madrugada, o boato que muda de boca em boca), da história antiga (Guerra das Ideias,
  o Guardião Zero antes do Censor, a construção do Núcleo) e lendas da cidade.
- O PULO interativo com o mapa: lugares, easter eggs e minijogos que precisam do pulo.
- O CADERNO do explorador (ainda não existe): guarda as marcas e os desenhos de pista.

## Campo de Marte do Norte: ganchos para a Parte 2 e a Parte 3 (05/12/2026)

O Lucas manteve o bairro e quer ligá-lo à história quando as Partes 2 e 3 abrirem. Pistas já
plantadas (todas rascunho, podem mudar):
- Panteão: o PEDESTAL VAZIO (a estátua era pequena, do tamanho de uma criança, e segurava uma coisa
  redonda). Quintiliano dá aula escondido embaixo do furo do teto.
- Teatro fechado: a peça que nunca estreou, "O Gladiador Que Perguntou Por Quê".
- Mausoléu dos Fundadores: o último nome foi raspado da porta (era um nome comprido).
- Encadernador Silvano: o livro que saiu inteiro do incêndio e ninguém abriu ("está esperando alguém").
- Livros Salvos: o livro perdido marcado com três estrelas, "Das Máquinas Que Sonham, volume II".
- Bibliotecária Sulpícia: viu três sombras saindo da Biblioteca na noite do incêndio, uma pequena e
  brilhando; e guarda uma chave mais velha que ninguém sabe o que abre.
- Loja de máscaras: a máscara lisa, "a máscara da Lei".
- Via Flamínia: o marco novo só com um ponto de interrogação (a saída para o norte).
