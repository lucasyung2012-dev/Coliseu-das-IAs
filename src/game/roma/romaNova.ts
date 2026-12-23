import type { PortaDeFora } from './portasDosFundos';
import type { Livro } from './livrosDaEstante';
import type { IdMirante } from './lunetas';
import type { Visual } from '@/ui/pixel/gente';
import { alturaDosMorros } from './morros';
import type { Direcao, EntradaMundo } from '@/game/historia/mundo';
import type { Fala, Falante } from '@/game/historia/roteiro';

/**
 * A ROMA NOVA (03/12/2026, Lote 1: o motor). O mapa aberto de verdade que vai substituir a Roma
 * caminhável: visto de cima e meio de lado, 200 × 140 quadradinhos do tamanho de uma pessoa, com
 * três andares que se trocam por escadas e bueiros (a rua, os telhados e o que fica por baixo) e
 * salas próprias para os prédios grandes.
 *
 * O Lucas pediu (03/12): reaproveitar só quando for preciso; cada prédio, pessoa, sala e fala com a
 * sua personalidade. Por isso cada prédio tem um `jeito` (o que o desenho mostra só nele) e cada
 * pessoa, um nome e um jeito de andar e de falar. Todas as falas são RASCUNHO para o Lucas reescrever.
 *
 * O Lote 2 troca o bairro de teste pelo Fórum e pela Via Sacra (o mapa fica em criarRoma.ts); o
 * resto de Roma fica na névoa até os próximos lotes. Funções puras, para dar para testar.
 */
export const LARGURA = 320;
export const ALTURA = 232;
/** O mapa é desenhado em pedaços de 16 × 16: só os pedaços perto da tela existem de verdade. */
export const PEDACO = 16;
/** Quantos quadradinhos de largura cabem na tela. */
export const VISIVEL = 16;
// (20/12/2026, o Lucas: "correr é devagar demais") andar um tiquinho mais rápido e correr BEM mais rápido
export const VELOCIDADE = 3.8;
/** Correndo, o gladiador anda bem mais rápido (3.8 x 2.1 = 8 quadradinhos por segundo). */
export const CORRIDA = 2.1;
/**
 * A ACELERAÇÃO (20/12/2026): o gladiador chega na velocidade em ~80 ms e para em ~60 ms (rápido, sem
 * escorregar). No ar ele muda de rumo bem mais devagar (só um pouco de controle no ar).
 */
export const ACELERA_MS = 80;
export const FREIA_MS = 60;
export const ACELERA_NO_AR_MS = 260;
/** O maior pedaço de passo de uma vez (correndo rápido não atravessa parede fininha). */
const PEDACO_DO_PASSO = 0.18;
/**
 * O FÔLEGO (05/12/2026, o Lucas: "dá pra correr pra sempre"). Corre quem empurra o joystick até o fim
 * (ou segura o Shift no teclado). Correndo, o fôlego acaba em uns 5 segundos; andando ou parado, volta.
 * Quando acaba, o gladiador fica CANSADO e só volta a correr depois de recuperar um pouco.
 */
export const JOYSTICK_CORRE = 0.92;
// FÔLEGO (05/12/2026, o Lucas: "quero poder correr bastante; quando acaba, espera um pouco mais pra voltar"):
// uns 16 segundos correndo; cansado, o fôlego volta mais devagar e só deixa correr de novo com mais da metade.
export const FOLEGO_GASTA = 0.062; // por segundo correndo
export const FOLEGO_VOLTA_ANDANDO = 0.16;
export const FOLEGO_VOLTA_PARADO = 0.3;
export const FOLEGO_CANSADO_VOLTA = 0.45; // cansado, volta nessa fração da velocidade normal
export const FOLEGO_DESCANSADO = 0.6; // cansado, só corre de novo a partir daqui
/**
 * Quanto dura um pulo (ms) e quão alto ele vai (em quadradinhos). (20/12/2026, o Lucas: "o pulo é ruim") o
 * pulo era um seno (sobe e desce devagar, parecendo flutuar). Agora: sobe rápido (metade do tempo), fica só um
 * tiquinho lá em cima e cai mais rápido do que subiu (a gravidade da descida é maior).
 */
export const PULO_MS = 480;
export const PULO_ALTO = 0.6;
/** As partes do pulo (fração do tempo): até SOBE subindo, até TOPO parado lá em cima, depois caindo. */
const PULO_SOBE = 0.5;
const PULO_TOPO = 0.6;
/** Apertar PULAR um pouquinho antes de cair: o pulo fica guardado e sai assim que ele pisa. */
export const PULO_GUARDADO_MS = 150;
/** Saiu de cima da mureta andando: ainda dá para pular por um tiquinho ("coyote time"). */
export const COIOTE_MS = 110;

/** Os andares de Roma. As salas dos prédios grandes têm o próprio mapa. */
export type Andar = 'rua' | 'telhado' | 'baixo' | `sala:${string}`;

/** O chão da rua. */
export const RUA = {
  FORA: 0, // a névoa: o resto de Roma, que ainda não foi feito
  PEDRA: 1, // a rua de pedra
  MARMORE: 2, // a praça
  TERRA: 3, // o beco
  GRAMA: 4,
  PAREDE: 5, // a base de um prédio (o prédio desenha por cima)
  MADEIRA: 6, // o piso de dentro de uma casa
  MOVEL: 7, // mesa, barril, banco (dentro das casas)
  FONTE: 8,
  ARVORE: 9,
  COLUNA: 10,
  MURO: 11,
  BUEIRO: 12,
  ENTULHO: 13,
  PLACA: 14,
  BANCA: 15, // a banca de um vendedor
  DEGRAU: 16, // os degraus que sobem para a praça
  BANCO: 17, // um banco de pedra (dá para sentar e esperar a hora passar)
  BASALTO: 18, // as lajes grandes da Via Sacra, gastas pelas rodas
  ESCADARIA: 19, // a escada que desce para o porão do Fórum
  MURETA: 20, // a grade baixa de mármore em volta da escada
  SEBE: 21, // a cerca viva dos jardins (só se entra pelo portão)
  // os chãos da Subura (05/12, o Lucas: "não reutilizar pisos"): cada rua com o seu
  SEIXO: 22, // a rua de cima: pedrinhas redondas do rio, apertadas
  LAJOTA: 23, // a rua grande: lajes claras e gastas, com a canaleta no meio
  TIJOLO: 24, // a rua de baixo: tijolo em espinha de peixe
  LADEIRA: 25, // o Argileto: a rua que sobe, com degrauzinhos de pedra atravessados
  CACO: 26, // o canto do altar: chão de caco de telha vermelho com pedrinhas brancas
  // o Coliseu e o Ludus (Lote 4)
  TRAVERTINO: 27, // a praça do Coliseu: lajes grandes de travertino, em leque
  AREIA: 28, // o pátio de treino do Ludus
  PISADO: 29, // a terra pisada dos corredores do Ludus e do caminho da Via Ápia
  ALCAPAO: 30, // o alçapão aberto do pátio do Ludus, com a escada para o túnel da arena
  // o Monte Palatino (Lote 5)
  SUBIDA: 31, // a escadaria larga de mármore que sobe do Fórum para o Palatino
  CASCALHO: 32, // os caminhos de cascalho branco dos jardins do palácio
  MOSAICO: 33, // a praça de Apolo: mosaico de sóis dourados em fundo azul
  // o Circo Máximo (Lote 6)
  ARQUIBANCADA: 34, // os degraus largos de pedra onde o povo senta para ver a corrida
  PISTA: 35, // a areia da pista, com os sulcos das rodas das bigas
  ESPINHA: 36, // a espinha de mármore no meio da pista (ninguém passa por cima)
  CALCADA: 37, // a rua das cocheiras: blocos de tufo rosado
  // a Via Ápia (Lote 7)
  APIA: 38, // a Via Ápia: lajes pretas de basalto em polígonos, com o meio-fio alto
  // o Campo de Marte (Lote 8)
  SAIBRO: 39, // as ruas do Campo de Marte: saibro vermelho batido
  LINHA_HORA: 40, // as linhas de bronze do relógio de sol gigante, na grama do campo
  // o Monte do Observatório (Lote 9)
  ESCADA_MONTE: 41, // a escadaria de pedra bruta que sobe o monte, com corrimão de ferro
  TERRACO: 42, // o terraço e os caminhos do monte: pedra clara com as constelações gravadas
  // o Aqueduto (Lote 10)
  TUFO: 43, // a rua do aqueduto: tufo cinza com musgo, e a canaleta de água correndo do lado
  DEGRAU_TUFO: 44, // os degraus de tufo musguento que sobem do beco da Subura
  BREJO: 45, // o chão encharcado embaixo dos arcos: barro escuro, poças e capim
  // a Ilha do Tibre (Lote 11)
  RIO: 46, // o Tibre: água barrenta e rápida (ninguém nada nele)
  CAIS: 47, // o cais do porto: lajes grandes de travertino com argolas de ferro na beira do rio
  PONTE: 48, // as pontes de pedra, com a mureta dos lados
  ILHA: 49, // o chão da ilha: tábuas de pedra compridas, como o convés de um navio
  TRASTEVERE: 50, // o outro lado do rio: terra batida com paralelepípedos soltos
  // a Margem Velha, Óstia e a praia (05/12/2026)
  MARGEM: 51, // as ruas da Margem Velha: lajes velhas e tortas, afundadas, com musgo e capim nas juntas
  PRAIA: 52, // a areia da praia de Óstia, com conchas e as marcas da onda
  OSTIA: 53, // as ruas de Óstia: mosaico preto e branco (golfinhos, âncoras, ondas)
  MOLHE: 54, // o cais e o molhe do mar: blocos grandes de pedra escura, molhados, com alga e cracas
  // as Termas (05/12/2026, no lugar do Circo)
  PISCINA: 55, // a água das piscinas das Termas: azul clara, com o mosaico do fundo aparecendo (não se anda)
  // os morros e os bosques (05/12/2026)
  TRILHA: 56, // a trilha do morro: terra com pedras soltas e capim no meio, torta como trilha de verdade
  LAGO: 57, // a água parada do lago do bosque: verde-escura, com folhas e juncos na beira (não se anda)
} as const;
/** Os telhados: onde dá para pisar lá em cima. */
export const CIMA = { VAZIO: 0, TELHA: 1, TABUA: 2, CANAL: 3 } as const;
/** Por baixo: os túneis e o esgoto (cada pedaço do esgoto com o seu chão). */
export const BAIXO = {
  ROCHA: 0,
  TUNEL: 1, // o túnel de terra batida
  CANAL: 2, // a água do esgoto (não dá para andar)
  CALCADA: 3, // a calçada de pedra cortada da Cloaca Máxima, dos dois lados da água
  TIJOLO: 4, // as galerias de tijolo dos bairros
  POCA: 5, // água rasa: dá para andar, chapinhando
  LAJE: 6, // as lajes do Salão das Três Estrelas
  OSSOS: 7, // o chão do ossuário, embaixo da Via Ápia
  CISTERNA: 8, // a água limpa e funda da cisterna velha (não dá para andar)
  RAIZ: 9, // a galeria das raízes, embaixo do Campo de Marte
  GRADE: 10, // a grade de ferro (não passa)
  LODO: 11, // o lodo verde do ninho do jacaré (não dá para andar)
  PASSARELA: 12, // a tábua por cima da água
  MOSAICO: 13, // o mosaico velho da Sala do Eco
  MOVEL: 14, // uma coisa grande numa sala do esgoto (mesa, estante, caixote): não passa
} as const;
/** As salas próprias. */
export const SALA = { NADA: 0, PISO: 1, PAREDE: 2, MOVEL: 3, SAIDA: 4, TAPETE: 5 } as const;

/**
 * AS PORTAS DE DENTRO (11/12/2026, o Lucas: "não tem porta"): a saída que fica num buraco da parede (a porta
 * da arena na galeria do Coliseu, a do plenário na Cúria, a do cofre...) era só um vão de um quadradinho com
 * parede atrás, e de longe parecia parede lisa. Cada uma ganha o arco de pedra com o corredor escuro e a luz
 * do outro lado, na parede do fundo do vão (interiores3d.ts), e o mapa mostra a porta. `fundo`: para que lado fica a parede do fundo.
 */
export function portasNaParede(sala: SalaRoma): { x: number; y: number; fundo: readonly [number, number] }[] {
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? -1 : sala.grade[y * sala.w + x]!);
  const lados = [[0, -1], [0, 1], [-1, 0], [1, 0]] as const;
  const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.MOVEL;
  const res: { x: number; y: number; fundo: readonly [number, number] }[] = [];
  if (sala.estilo === 'ostia') return res;
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      if (t(x, y) !== SALA.SAIDA) continue;
      // o fundo é a parede do lado contrário ao chão de onde se chega. (20/12) A porta dos fundos que dá para a
      // rua (portasDosFundos.ts) fica na parede de fora: atrás dela é o fim do mapa da sala (ou o nada)
      const praRua = sala.portas?.some((q) => q.x === x && q.y === y && q.para.andar === 'rua');
      const fundo = lados.find(([dx, dy]) => (t(x + dx, y + dy) === SALA.PAREDE || (praRua && t(x + dx, y + dy) <= SALA.NADA)) && anda(t(x - dx, y - dy)));
      if (fundo) res.push({ x, y, fundo });
    }
  return res;
}

const SOLIDO: Record<'rua' | 'telhado' | 'baixo' | 'sala', Set<number>> = {
  rua: new Set([RUA.FORA, RUA.PAREDE, RUA.MOVEL, RUA.FONTE, RUA.ARVORE, RUA.COLUNA, RUA.MURO, RUA.ENTULHO, RUA.PLACA, RUA.BANCA, RUA.BANCO, RUA.MURETA, RUA.SEBE, RUA.ESPINHA, RUA.RIO, RUA.PISCINA, RUA.LAGO]),
  telhado: new Set([CIMA.VAZIO]),
  baixo: new Set([BAIXO.ROCHA, BAIXO.CANAL, BAIXO.CISTERNA, BAIXO.GRADE, BAIXO.LODO, BAIXO.MOVEL]),
  sala: new Set([SALA.NADA, SALA.PAREDE, SALA.MOVEL]),
};

/** Um ladrilho da rua que não deixa passar. */
export const ruaSolida = (v: number) => SOLIDO.rua.has(v);

/** O jeito de cada prédio: o que o desenho mostra só nele. */
export type JeitoPredio =
  // os grandes do Fórum
  | 'senado' // a Cúria: tijolo alto, porta de bronze, três janelas lá em cima
  | 'basilica' // a Basílica: duas fileiras de arcos, cambistas dentro
  | 'concordia' // o Templo da Concórdia: colunas, frontão e o telhado de bronze esverdeado
  | 'vesta' // o Templo de Vesta: redondo, com a fumaça do fogo que nunca apaga
  // as lojas, cada uma com a sua cara
  | 'lamparinas' // lanternas penduradas na frente (de noite, todas acesas)
  | 'livreiro' // a livraria fechada: venezianas pregadas e um aviso de proibido
  | 'perfumista' // frascos coloridos na janela e um toldo roxo
  | 'vinhos' // ânforas encostadas na parede e um ramo de folhas na porta
  | 'bronze' // a fundição: um Censor de bronze pela metade na porta
  | 'escriba' // os escribas que copiam a Lei: pilhas de pergaminho e tinteiros
  | 'tinturaria' // a tinturaria: tinas de cor e panos tingidos pendurados
  | 'oleiro' // o oleiro: vasos e ânforas na calçada
  | 'barbeiro' // o barbeiro: uma cadeira na porta e uma navalha pintada na placa
  | 'tecelao' // o tecelão: panos coloridos secando na janela
  // a Subura (Lote 3): cada casa do bairro com a sua cara
  | 'insula-pombos' // o prédio de apartamentos com pombos em todas as janelas
  | 'lavanderia' // a lavanderia: tinas, vapor e lençóis
  | 'insula-rachada' // o prédio rachado, escorado com vigas
  | 'sapataria' // sandálias penduradas e a forma de madeira na placa
  | 'taverna' // a Taverna do Caneco Torto
  | 'ferraria' // a forja com fagulhas saindo da chaminé
  | 'insula-flores' // o prédio com vasos em todas as sacadas
  | 'padaria' // o forno, os pães na janela e a fumaça cheirosa
  | 'casa-calpurnia' // a Casa do Relojoeiro (a da Dona Calpúrnia e dos netos): simples, com uma janela sempre com luz
  | 'cofre' // o Cofre do Cobrador: pedra, grade de ferro e o olho do Censor na porta
  | 'oficina-fio' // a oficina do Fio: canos, engrenagens e um cata-vento torto
  | 'banhos' // os banhos baratos: vapor saindo pelas frestas
  | 'insula-remendada' // o prédio remendado com tábuas de todas as cores
  | 'insula-escura' // o prédio de janelas pregadas (ninguém mora mais)
  | 'pombal' // a casinha de pombos-correio no telhado
  | 'termopolio' // a comida de rua: o balcão com os potes no meio
  | 'ervanaria' // as ervas penduradas secando de cabeça para baixo
  | 'escola' // a escola fechada pela Lei
  | 'insula-varais' // o prédio com varais de janela a janela
  | 'carpintaria' // tábuas encostadas e serragem na porta
  | 'estabulo' // o estábulo das mulas, com feno saindo pela porta
  // o Coliseu e o Ludus (Lote 4)
  | 'coliseu' // o Coliseu: a arena enorme, vista de cima, com os três andares de arcos
  | 'lembrancas' // a loja de lembranças dos Jogos: bonequinhos de gladiador na vitrine
  | 'apostas' // a banca de apostas: a lousa com os nomes e os números
  | 'casa-arauto' // a casa do arauto dos Jogos (ele ensaia o dia inteiro)
  | 'almofadas' // almofadas e toldos para a arquibancada
  | 'hospedaria' // a hospedaria dos lutadores que vêm de longe
  | 'refeitorio' // a cozinha e o refeitório do Ludus
  | 'enfermaria' // a enfermaria do Ludus
  | 'armaria' // a armaria: escudos, lanças e redes
  | 'sala-brutus' // a casa do Brutus, no canto do pátio
  | 'forja-ludus' // a forja grande do Ludus
  | 'celas' // as celas (onde os três se conheceram)
  | 'trofeus' // o salão dos troféus
  | 'quarto-cassius' // o quarto do Cassius (o escudo pendurado e os rolos na janela)
  | 'quarto-octavius' // o quarto do Octavius (as redes e o remo cruzado)
  | 'quarto-helios' // o quarto do Helios (o sol e a lua pintados e a luneta na janela)
  | 'salao-escuro' // o salão escuro da ala de treino (sem janela)
  | 'sala-batalhas' // a sala das batalhas (os mosaicos dos chefões no chão)
  // o Monte Palatino (Lote 5)
  | 'templo-apolo' // o Templo de Apolo: colunas brancas, telhado dourado e o sol no frontão
  | 'augures' // a casa dos áugures, que leem o voo dos pássaros
  | 'casa-sibila' // a casa da Sibila: relógios de água pingando na janela
  | 'viveiro' // o viveiro do palácio: a gaiola enorme de pássaros
  | 'escola-musica' // a escola de música de Apolo: liras na parede
  | 'afrescos' // a casa dos afrescos: as paredes pintadas de vermelho
  | 'cozinha-palacio' // as cozinhas do palácio: três chaminés
  | 'guarita' // o posto da guarda do palácio
  | 'jardineiro' // a casa do jardineiro, coberta de trepadeira
  | 'velas' // as velas votivas para o templo
  | 'ex-votos' // os ex-votos de barro (pés, mãos, olhos) que o povo oferece
  | 'termas-palatino' // as termas do palácio
  // o Circo Máximo (Lote 6)
  // o Campo de Marte do Norte (05/12/2026)
  | 'panteao' // o Panteão: redondo, com o pórtico de colunas e o furo no teto
  | 'escola-retorica' // a escola de retórica fechada
  | 'casa-atores' // a casa dos atores sem palco
  | 'loja-mascaras' // a loja de máscaras
  | 'encadernador' // o encadernador dos livros queimados
  | 'livros-salvos' // os livros salvos do fogo
  | 'casa-bibliotecaria' // a casa da bibliotecária
  // a Via Ápia maior (05/12/2026)
  | 'posto-porta' // o posto da Lei na Porta Ápia
  | 'pousada-milha' // a pousada da última milha
  | 'tumba-gladiadores' // o túmulo dos gladiadores
  | 'lapidario' // o lapidário, que grava os nomes
  | 'casa-carpideiras' // a casa das carpideiras
  // o Bairro das Máquinas e o Tabulário da Lei (05/12/2026)
  | 'tabulario' // o arquivo de pedra da Lei
  | 'casa-escrivao' // a casa do escrivão do Tabulário
  | 'oficina-engrenagens' // a oficina das engrenagens
  | 'fundicao' // a fundição de bronze
  | 'relojoeiro' // os relógios de água
  | 'casa-automatos' // os bonecos de corda
  | 'ferro-velho' // o ferro-velho
  | 'oficina-lacrada' // a oficina que a Lei lacrou
  | 'vestiario-termas' // o vestiário das Termas
  | 'oleos-flavia' // a loja de óleos e perfumes das Termas
  | 'massagem-ticio' // a casa de massagem das Termas
  | 'taberna-vapor' // a taberna das Termas
  // a Via Ápia (Lote 7)
  | 'columbario' // o columbário: o pombal de urnas dos libertos
  | 'tumba-padeiro' // o túmulo do padeiro, com os buracos de forno na parede
  | 'casa-fossor' // a casa do coveiro das catacumbas
  | 'flores-mortos' // as flores para os mortos
  // o Campo de Marte (Lote 8)
  | 'copistas' // a casa dos copistas
  | 'biblioteca' // a Biblioteca, com a cúpula (queimou no Ato 1; está sendo consertada)
  | 'pergaminheiro' // a loja de pergaminhos
  | 'termas-agripa' // as termas de Agripa
  | 'arqueiro' // a loja de arcos
  | 'tinteiro' // a fábrica de tinta
  // o Monte do Observatório (Lote 9)
  | 'oficina-lentes' // a oficina do polidor de lentes
  | 'observatorio' // o Observatório: a torre com a cúpula (o Eclipse, Ato 1)
  | 'casa-lumen' // a casa da Lumen
  | 'mapas-ceu' // a casa dos mapas do céu
  // o Aqueduto (Lote 10)
  | 'oficina-canos' // o fazedor de canos de chumbo
  | 'casa-aquario' // a casa do aquário (o fiscal da água)
  | 'moinho' // o moinho da roda d'água
  | 'castelo-agua' // o Castelo da Água: o tanque que divide a água em três
  | 'cidade' // as casas da cidade em volta (só de fora, cada uma com a sua fachada: cidade.ts)
  // a Ilha do Tibre (Lote 11)
  | 'templo-portuno' // o templo de Portuno, o deus dos portos
  | 'casa-barqueiro' // a casa do barqueiro
  | 'mercado-boi' // o mercado dos bois
  | 'templo-esculapio' // o templo de Esculápio, na ilha (os doentes dormem lá)
  | 'casa-curas' // a casa das curas
  | 'taberna-trastevere' // a taberna do Trastevere
  | 'casa-pescador' // a casa do pescador
  // a Margem Velha e Óstia (05/12/2026)
  | 'casa-redes' | 'forno-tulia' | 'templo-jano' | 'estaleiro' | 'horreo' | 'taberna-peixe' | 'corporacoes' | 'casa-faroleiro' | 'farol';

export interface Predio {
  id: string;
  nome: string;
  /** A base no chão (sólida). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Quanto o telhado sobe acima da base (quem passa atrás fica escondido). */
  alto: number;
  /** casa: só de fora · pequeno: o telhado some quando você entra · grande: tem sala própria · fundo: uma casa
   * da cidade em volta (só de fora, sem porta para tentar). */
  tipo: 'casa' | 'pequeno' | 'grande' | 'fundo';
  jeito: JeitoPredio;
  /** As cores do telhado e da parede (cada prédio com as suas). */
  telhado: string;
  parede: string;
  /** A porta (x na parede de baixo). */
  porta?: number;
  /** Dá para andar no telhado. */
  andavel?: boolean;
  /** A sala própria (prédio grande). */
  sala?: string;
  /** A parede de dentro que separa dois cômodos: em pé, na coluna x, das linhas de..ate, com a passagem
   * em vao; deitada, na linha x, das colunas de..ate. */
  /** Um salão só, sem a parede de dentro (os lugares que são iguais às cenas dos atos). */
  inteiro?: boolean;
  divisoria?: { x: number; de: number; ate: number; vao: number; deitada?: boolean };
  /** Casa em que não dá para entrar: o que se vê ao tentar a porta (cada uma com o seu motivo). */
  fechada?: string;
  /** A lanterna de bronze do lado da porta (acesa de noite). */
  lanterna?: boolean;
  /** A fachada própria (as casas da cidade em volta, que não têm jeito só delas). */
  estilo?: { teto: string; parede: string; janela: string; porta: string };
  /** (20/12) As portas de trás e do lado que funcionam (portasDosFundos.ts); só essas aparecem no desenho. */
  portasDeFora?: PortaDeFora[];
  /** (23/12) A Biblioteca consertada, no fim da história (versoesDosPredios.ts): sem as marcas do fogo, a faixa e o andaime. */
  reaberta?: boolean;
}

/** Linha de baixo do prédio (a frente) e o topo do desenho. */
export const baseDe = (p: Predio) => p.y + p.h;
export const topoDe = (p: Predio) => p.y - p.alto;
/** A fachada ocupa as duas últimas linhas; o telhado, o resto. */
export const FACHADA = 2;

/** As coisas altas que ficam na frente ou atrás de quem passa (árvore, coluna, fonte...). */
export interface Enfeite {
  id: string;
  tipo:
    | 'pinheiro' | 'cipreste' | 'coluna' | 'fonte' | 'placa' | 'entulho' | 'banca' | 'varal' | 'barris' | 'lampiao' | 'banco'
    | 'estatua-censor' // a estátua do Censor no meio do Fórum
    | 'palanque' // o palanque de onde o Censor fala
    | 'arco-pilar' // um pé do Arco da Resposta Única
    | 'arco-viga' // a parte de cima do arco, por cima da Via Sacra
    | 'carroca'
    | 'barricada' // a cerca de tábuas que fecha a rua (o resto de Roma está em obras)
    | 'vaso' // um vaso grande de pedra com planta
    | 'cartaz' // um cartaz colado no muro
    | 'portao' // o arco de trepadeira em cima do portão do jardim
    | 'altar-esquina' // o altarzinho dos deuses da esquina, com velas e flores
    | 'lixo' // um monte de lixo e caixotes quebrados
    // o Coliseu e o Ludus (Lote 4)
    | 'meta' // a fonte cônica da praça do Coliseu
    | 'colosso' // a estátua gigante do Censor, ainda no andaime
    | 'portao-ludus' // o portão do Ludus, com a bandeira
    | 'boneco' // o boneco de treino (de palha e couro)
    | 'boneco-couro' // o boneco de couro recheado de areia (só balança)
    | 'boneco-escudo' // o boneco de madeira com o escudo que gira
    | 'lancas' // a cerca de lanças de treino (ponta de madeira)
    | 'pedras-treino' // a pilha de pedras do muro de pedras
    | 'lamina' // o pêndulo de lâmina cega do corredor das lâminas
    | 'poste' // o poste do revezamento
    | 'quadro' // o quadro do Brutus, com o desafio
    | 'bandeira' // a bandeira do Ludus num mastro alto
    | 'pesos' // as pedras de levantar
    | 'bebedouro' // o cocho de água do pátio
    | 'tapume' // o tapume de tábuas que fecha o caminho da Via Ápia (em obras)
    // o Monte Palatino (Lote 5)
    | 'loureiro' // o loureiro de Apolo, redondo e brilhante
    | 'pergola' // a pérgola de colunas com a parreira por cima
    | 'relogio-sol' // o relógio de sol de pedra
    | 'tripe' // o tripé de bronze com a chama, na frente do templo
    // o Circo Máximo
    | 'camarote' // o camarote do Censor na arquibancada (toldo roxo)
    | 'metas-circo' // as metas: os três cones de bronze onde as bigas viram
    | 'ovos-voltas' // os sete ovos que contam as voltas
    | 'obelisco' // o obelisco do meio da espinha
    | 'golfinhos' // os golfinhos de bronze que também contam as voltas
    | 'carceres' // os portões de largada, cada um de uma cor
    | 'biga' // uma biga parada na pista, sem cavalo
    // a Via Ápia
    | 'marco' // o marco de pedra da estrada (ROMA I)
    | 'mausoleu' // o mausoléu redondo, alto como uma torre
    | 'sarcofago' // um sarcófago de pedra esculpido, na grama
    // o Campo de Marte
    | 'ara-paz' // o Altar da Paz, de mármore, com a procissão esculpida
    | 'alvo' // o alvo de palha dos arqueiros
    // o Monte do Observatório
    | 'esfera-armilar' // a esfera armilar de bronze (os anéis do céu)
    | 'luneta-publica' // a luneta do jardim, tampada pela Lei
    // o Aqueduto
    | 'arco-aqueduto' // um arco do aqueduto (o pilar na esquerda, o canal com água em cima)
    | 'pilar-aqueduto' // o último pilar, que fecha a fila dos arcos
    | 'roda-agua' // a roda do moinho, girando com a água que sobra do castelo
    | 'bica-aqueduto' // a bica que vaza do canal numa bacia de pedra
    | 'junco' // uma moita de junco no brejo
    | 'canos-empilhados' // canos de chumbo empilhados na frente da oficina
    | 'carrinho-farinha' // o carrinho de mão com sacos de farinha
    | 'cipo-agua' // o marco de pedra da água, com o número do trecho
    // a Ilha do Tibre
    | 'proa-ilha' // a proa de pedra na ponta da ilha, com a cobra no bastão
    | 'estatua-cobra' // a estátua da cobra de Esculápio
    | 'boi-bronze' // o boi de bronze do cais
    | 'cabeco' // o cabeço de pedra onde se amarra o barco
    | 'rede-secando' // a rede de pesca secando num cavalete
    | 'anforas-cais' // ânforas empilhadas no cais
    | 'barco-rio' // um barco no rio
    | 'vapor' // o vapor subindo da piscina quente das Termas
    | 'vapor-forte' // 14/12: o vapor das oficinas, que sobe de verdade (a têmpera da fundição, a eolípila)
    | 'engrenagem' // uma engrenagem grande de bronze, em pé (o Bairro das Máquinas)
    | 'sucata' // um monte de sucata: rodas, canos, pedaços de armadura
    | 'poco' // o poço do Trastevere
    | 'movel' // (14/12/2026, os bairros vivos) um móvel 3D na rua: o `modelo` (a lenha, o tanque, a gaiola das galinhas)
    | 'guindaste' // (14/12/2026) o guindaste de roda do Cais dos Armazéns
    | 'peca'; // 14/12: uma peça da rua com o modelo 3D de um móvel (a bigorna da fundição, o guindaste, as tábuas da Lei)
  x: number;
  y: number;
  /** 14/12 (o 'vapor-forte'): a altura da boca de onde o vapor sai (sem isso, logo acima do chão). */
  alto?: number;
  /** O varal, o alto do arco e a barricada: até onde vão. */
  ate?: number;
  /** 14/12/2026 (o 'movel'): qual móvel, a pegada (w × h) e para onde fica virado (0 sul, 1 leste, 2 norte, 3 oeste). */
  modelo?: TipoMovel;
  w?: number;
  h?: number;
  frente?: number;
}

/** Os chefões que viram troféu e mosaico no fundo do Ludus: os dezesseis da história única, na ordem em que aparecem. */
export const CHEFOES_LUDUS = [
  'fornalha', 'almirante-ferrugem', 'eclipse', 'cacador-sombras', 'feitor-tambor', 'arquivista', 'cobrador', 'guardiao-aqueduto',
  'sibila-corrompida', 'almirante-aco', 'pretor-de-aco', 'leao-mecanico', 'leviata', 'gigante-sombras', 'censor-tita', 'nucleo',
] as const;
export type ChefeLudus = (typeof CHEFOES_LUDUS)[number];

/** Os móveis de dentro dos prédios (cada prédio com os seus: quase nenhum se repete de um para outro). */
export type TipoMovel =
  // o fundo do Ludus: o troféu de cada chefão vencido e o mosaico da luta (06/12/2026)
  | `trofeu-${ChefeLudus}` | `mosaico-${ChefeLudus}` | 'mosaico-pano'
  // 08/12: os do chão, de pisar por cima (tapete, passadeira de corredor, esteira de palha)
  | 'tapete' | 'tapete-azul' | 'esteira' | 'tapete-grande' | 'tapete-azul-grande' | 'passadeira'
  // 06/12: os quatro que eram trancados (a livraria do Hermes, as duas ínsulas e a escola)
  | 'estante-hermes' | 'balcao-hermes' | 'caixote-livros' | 'livros-chao'
  | 'cama-abandonada' | 'mesa-pratos' | 'berco-vazio' | 'cortina-rasgada'
  | 'escora-viga' | 'beliche-rachado' | 'balde-rachada' | 'reboco-caido'
  | 'lousa-lino' | 'bancos-escola' | 'mesa-mestre' | 'abaco-escola'
  | 'luneta-mirante'
  | 'barril' | 'mesa' | 'balcao' | 'banco' | 'mesa-cambio' | 'coluna-interna' | 'altar' | 'estatua-maos' | 'estante' | 'cama' | 'escrivaninha' | 'mesa-oficina' | 'canos'
  // 05/12: os de dentro de todos os prédios abertos
  | 'estante-lamparinas' | 'mesa-pavio' | 'jarra-oleo'
  | 'prateleira-frascos' | 'alambique' | 'cesto-flores'
  | 'forno-fundicao' | 'molde-censor' | 'cadinho' | 'lingotes'
  | 'mesa-copista' | 'pilha-rolos'
  | 'tina-azul' | 'tina-vermelha' | 'tina-amarela' | 'panos-secando'
  | 'fogo-sagrado' | 'jarro-sagrado' | 'banquinho-vestal'
  | 'escada-interna' | 'gaiola-pombos' | 'cama-palha' | 'nichos-cartas'
  | 'tanque-lavar' | 'prensa-roupa' | 'cesto-roupa'
  | 'banco-sapateiro' | 'forma-sandalias' | 'couro-rolos'
  | 'forja' | 'bigorna' | 'ferramentas-parede' | 'balde-tempera'
  | 'escada-flores' | 'mesa-flores' | 'vaso-grande' | 'cama-florida'
  | 'forno-pao' | 'mo-grao' | 'mesa-massa' | 'sacos-farinha'
  | 'prateleira-vasos' | 'roda-oleiro' | 'monte-argila' | 'vasos-secando'
  | 'espelho-bronze' | 'cadeira-barbeiro' | 'bacia-barbeiro' | 'banco-espera'
  | 'piscina' | 'banco-banho' | 'pilha-toalhas' | 'braseiro'
  | 'beliche' | 'fogareiro' | 'bau-remendado' | 'escada-remendada'
  | 'tear' | 'novelos' | 'roca'
  | 'ninhos-pombo' | 'mesa-bilhetes' | 'saco-milho'
  | 'fogao' | 'anforas-vinho' | 'balcao-potes' | 'pilha-lenha'
  | 'ervas-penduradas' | 'potes-ervas' | 'pilao' | 'cesto-ervas'
  | 'tanque-agua' | 'cama-crianca' | 'mesa-familia' | 'cesto-brinquedos'
  | 'tabuas-empilhadas' | 'bancada-serra' | 'banco-porta-velha' | 'serragem'
  | 'baia-mula' | 'feno' | 'cocho' | 'sela'
  // o Coliseu e o Ludus (Lote 4)
  | 'prateleira-miniaturas' | 'mesa-pintura' | 'cesto-estrelas'
  | 'lousa-apostas' | 'mesa-apostas' | 'cofrinho'
  | 'pulpito' | 'cortina-ensaio' | 'cama-arauto'
  | 'pilha-almofadas' | 'toldos-enrolados'
  | 'cama-hospedaria' | 'livro-hospedes' | 'bau-viajante'
  | 'caldeirao' | 'mesa-comprida' | 'banco-comprido'
  | 'maca' | 'prateleira-unguentos'
  | 'suporte-armas' | 'escudos-parede' | 'manequim-armadura'
  | 'cama-grande' | 'bau-brutus' | 'estatua-polux' | 'mesa-mapa' | 'pesos-pedra'
  // os quartos dos três e o salão escuro (06/12/2026)
  | 'cama-cassius' | 'estante-cassius' | 'suporte-escudo' | 'bau-cassius' | 'bacia-cassius'
  | 'rede-octavius' | 'mesa-mapas-octavius' | 'remos-octavius' | 'bau-octavius' | 'cama-octavius'
  | 'cama-helios' | 'luneta-helios' | 'ceu-helios' | 'bau-helios' | 'vaso-girassol'
  | 'tocha-salao' | 'guarda-sombra' | 'venda-olhos' | 'braco-bronze' | 'anotacoes-brutus'
  | 'forja-grande' | 'amolador' | 'armaduras-penduradas'
  | 'pedestal' | 'estandarte'
  // o Monte Palatino (Lote 5)
  | 'gaiola-galinhas' | 'mesa-augurio' | 'lituo'
  | 'estatua-apolo' | 'tripe-oraculo' | 'lira-dourada' | 'incensario'
  | 'relogio-agua' | 'mesa-engrenagens' | 'clepsidra-quebrada'
  | 'poleiro' | 'gaiola-grande' | 'bebedouro-aves'
  | 'harpa' | 'estante-flautas' | 'tambores-musica'
  | 'afresco' | 'diva' | 'potes-tinta'
  | 'grelha' | 'mesa-banquete' | 'anforas-garum'
  | 'suporte-lancas' | 'catre' | 'mesa-dados'
  | 'regador-mudas' | 'ferramentas-jardim' | 'vasos-mudas'
  | 'prateleira-velas' | 'cesto-oferendas'
  | 'prateleira-exvotos' | 'mesa-barro'
  | 'banheira-marmore' | 'estatua-ninfa' | 'jarros-oleo'
  // o Circo Máximo (Lote 6)
  | 'baia-corrida' | 'arreios' | 'balde-aveia'
  | 'biga-quebrada' | 'rodas-empilhadas' | 'bancada-raios'
  | 'bandeirolas-azuis' | 'barril-azul' | 'mesa-torcida'
  | 'cama-auriga' | 'chicote-parede' | 'coroa-palmas'
  // a Via Ápia (Lote 7)
  | 'nichos-urnas' | 'lamparina-votiva'
  | 'relevo-padeiro' | 'urna-pao' | 'cesta-oferenda'
  | 'pas-coveiro' | 'catre-coveiro' | 'mapa-galerias'
  | 'coroas-flores' | 'balde-rosas' | 'mesa-coroas'
  // o Campo de Marte (Lote 8)
  | 'mesa-copiar' | 'potes-tinta-preta' | 'rolos-copiados'
  | 'estante-queimada' | 'estante-nova' | 'cinzas' | 'viga-queimada' | 'estante-obra' | 'escada-biblioteca' | 'mesa-leitura' | 'andaime' | 'busto-poeta'
  // a Biblioteca igual às cenas dos atos
  // os móveis próprios das casas que repetiam barril, mesa e banco
  | 'barris-vinho' | 'anforas-pontudas' | 'balcao-degustacao' | 'prensa-uva' | 'cesto-uvas' | 'mesa-tacas'
  | 'barris-taverna' | 'balcao-canecos' | 'lareira-taverna' | 'mesa-taverna' | 'banco-canto'
  | 'redes-parede' | 'boias' | 'bastidor-rede' | 'cesto-redes' | 'caixa-iscas'
  | 'forno-redondo' | 'forno-redondo-fim' | 'casco-barco-fim' | 'tabuleiro-paes' | 'mesa-sova' | 'pa-forno' | 'cesto-paes'
  | 'estatua-jano' | 'portas-jano' | 'altar-jano' | 'tigela-moedas' | 'tocheiro'
  | 'casco-barco' | 'tabuas-curvas' | 'serrote-parede' | 'rolos-corda' | 'balde-piche' | 'remos-novos'
  | 'sacos-grao' | 'anforas-trigo' | 'modius' | 'mesa-escrivao'
  | 'balcao-peixe' | 'peixes-pendurados' | 'mapa-mar' | 'caldeirao-sopa' | 'mesa-peixe'
  | 'oleo-farol' | 'cama-faroleiro' | 'lanterna-reserva' | 'diario-farol' | 'luneta-farol'
  | 'escada-caracol' | 'braseiro-farol' | 'espelho-farol' | 'lenha-farol' | 'roldana-farol'
  // os detalhes a mais dos interiores que estavam vazios
  | 'pomba-pedestal' | 'oferendas-concordia' | 'banco-marmore' | 'vaso-oliveira' | 'tribuna-juiz' | 'arquivo-processos' | 'banco-espera-basilica' | 'tabuas-leis' | 'cano-chumbo' | 'balde-agua' | 'medidor-agua' | 'ferramentas-aguadeiro' | 'louros-pendurados' | 'disco-sol' | 'banco-templo' | 'cesto-louro' | 'varal-peixe-seco' | 'cama-pescador' | 'lampiao-pescador' | 'rolos-pergaminho' | 'tina-cal' | 'facas-raspar' | 'sino-leilao' | 'cocho-boi' | 'placa-precos' | 'nivel-agua' | 'bacia-amostras' | 'telescopio-pequeno' | 'bau-lumen' | 'mesa-chas' | 'bandeira-verde' | 'escova-cavalo' | 'trofeu-verde' | 'pilha-mapas' | 'banco-desenhista' | 'tinteiro-azul' | 'partituras-parede' | 'bancos-alunos' | 'cimbalos' | 'engrenagem-moinho' | 'pedra-afiar-mo' | 'cesto-trigo' | 'jarros-perfume' | 'toalhas-termas' | 'mosaico-golfinho' | 'estante-copias' | 'lamparina-copista' | 'varal-dentro' | 'bercinho' | 'pilha-canos' | 'ferramentas-encanador' | 'cristais-brutos' | 'lupa-pe' | 'lamparina-pendurada' | 'cesto-pavios' | 'molde-lamparina'
  | 'mapa-rotas-pombo' | 'cesto-penas' | 'jarros-agua-flor' | 'cesto-petalas' | 'retrato-livia' | 'bau-livia' | 'comoda' | 'despensa' | 'armario-comida' | 'mesa-xadrez' | 'caixa-imagens' | 'impluvio' | 'larario' | 'leito-mesa' | 'ceu-augure' | 'banco-augure' | 'pendulo-sibila' | 'engrenagens-caixa' | 'escada-pintor' | 'baldes-cal' | 'esbocos-chao' | 'panelas-penduradas' | 'cesto-legumes' | 'escudo-guarda' | 'balde-agua-guarda' | 'sementes-saquinhos' | 'carrinho-terra' | 'velas-penduradas' | 'tacho-cera' | 'pes-barro-parede' | 'forno-pequeno-barro' | 'espelho-termas' | 'unguentos-termas' | 'sandalias-banho' | 'capacete-auriga' | 'botas-auriga' | 'pao-pedra' | 'lamparina-tumba' | 'lanterna-fossor' | 'picareta-fossor' | 'alvo-palha' | 'penas-flecha' | 'jarros-fuligem' | 'penas-escrever' | 'redes-votivas' | 'lampada-portuno' | 'boia-cortica' | 'lanterna-barco' | 'frascos-remedio' | 'bacia-curas'
  | 'rosas-secando' | 'pilao-perfume' | 'moedas-cunho' | 'carvao-bronze' | 'sabao-cinza' | 'varal-lencois' | 'sandalias-parede' | 'banco-couro' | 'ferraduras-parede' | 'carvao-ferraria' | 'paes-prateleira' | 'lenha-padaria' | 'lampadas-barro' | 'jarra-agua-oleiro' | 'tesouras-parede' | 'toalhas-barbeiro' | 'rolos-fio' | 'caixa-ferramentas-fio' | 'panos-remendo' | 'balde-goteira' | 'raizes-penduradas' | 'cesto-cogumelos' | 'serrotes-parede' | 'cola-quente' | 'quadrinhos-coliseu' | 'caixa-lembrancas' | 'tabela-corridas' | 'dados-ossos' | 'trombeta-parede' | 'rolos-anuncios' | 'tecidos-coloridos' | 'agulhas-almofada' | 'guirlanda-parede' | 'velas-mortos' | 'chaves-quartos' | 'malas-viajantes' | 'pratos-barro' | 'pao-cesto-refeitorio' | 'escudo-brutus' | 'armadura-brutus' | 'sementes-aves' | 'ninho-palha' | 'chicotes-bigas' | 'graxa-rodas' | 'escudo-azul' | 'canecas-azuis' | 'serpentes-bronze' | 'ex-voto-cura' | 'bacia-sagrada' | 'quadro-vinhos' | 'barril-pequeno-tras' | 'gato-taberna'
  // as Termas
  | 'nichos-roupa' | 'banco-vestiario' | 'cesto-esquecidos' | 'prateleira-vidrinhos' | 'jarras-flavia' | 'alambique-flavia' | 'maca-ticio' | 'braseiro-pedras' | 'anforas-vapor' | 'balcao-vapor' | 'mesa-dados-vapor' | 'ganchos-toalha' | 'sandalias-fila' | 'espelho-vestiario' | 'ramos-secando' | 'frascos-cores' | 'pote-mirra' | 'pedras-quentes' | 'toalhas-mornas' | 'lousa-vapor' | 'barrilete-vapor'
  // o Bairro das Máquinas e o Tabulário
  | 'armario-leis' | 'tabuas-bronze' | 'mesa-registro' | 'balanca-lei' | 'gaveta-lacrada' | 'estante-tabuinhas' | 'cama-escrivao' | 'mesa-cera' | 'lampiao-escrivao' | 'parede-engrenagens' | 'torno-pe' | 'bancada-engrenagens' | 'caixa-dentes' | 'fornalha-bronze' | 'moldes-areia' | 'cadinho-bronze' | 'barras-bronze' | 'clepsidra-grande' | 'relogios-parede' | 'mesa-relojoeiro' | 'jarra-gotas' | 'boneco-corda' | 'passaro-mecanico' | 'mesa-molas' | 'caixa-musica' | 'pilha-sucata' | 'balanca-ferro' | 'caixa-parafusos' | 'maquina-coberta' | 'selo-lei-parede' | 'bracos-metal' | 'olho-vermelho'
  // a Via Ápia maior
  | 'registro-saidas' | 'lancas-posto' | 'mesa-selos' | 'catre-guarda' | 'camas-viajantes' | 'bauleiros' | 'mesa-pousada' | 'elmos-votivos' | 'lapide-sem-nome' | 'coroa-ferro' | 'tocheiro-tumba' | 'lapides-prontas' | 'cinzel-parede' | 'pedra-meio-gravada' | 'veus-pretos' | 'jarros-lagrimas' | 'banco-choro'
  // o Campo de Marte do Norte
  | 'nicho-deus' | 'luz-oculo' | 'banco-panteao' | 'pedestal-vazio' | 'tribuna-orador' | 'bustos-oradores' | 'bancos-alunos-ret' | 'clepsidra-discurso' | 'figurinos' | 'espelho-camarim' | 'bau-pecas' | 'mascaras-parede' | 'mesa-mascaras' | 'prensa-livros' | 'livros-queimados' | 'mesa-costura' | 'cola-couro' | 'estante-salvos' | 'caixa-cinzas' | 'lista-perdidos' | 'catalogo' | 'cama-bibliotecaria' | 'mesa-chave-biblioteca' | 'vaso-papiro'
  | 'arquivo-gaveteiro' | 'escada-arquivo' | 'maquina-olho'
  | 'painel-sol' | 'painel-lua' | 'lampada-bronze' | 'nicho-anfora' | 'coluna-escura' | 'tripe-fumaca' | 'velas-chao'
  | 'forno-pedra' | 'escudo-redondo' | 'porta-arco-forja'
  | 'porta-cofre' | 'abaco' | 'engrenagens-parede' | 'balanca-ouro' | 'pilha-ouro' | 'estante-contas'
  | 'carta-constelacao' | 'astrolabio-parede' | 'estante-astro' | 'janela-noite' | 'planetario' | 'telescopio-dourado' | 'castical' | 'mesa-astronomo'
  | 'estante-alta' | 'estante-escada' | 'janela-arco' | 'coluna-salao' | 'estandarte-livro' | 'estatua-guardiao' | 'escada-pedra' | 'mesa-vela'
  | 'peles-esticadas' | 'mesa-raspar'
  | 'tanque-frio' | 'banco-suor' | 'estrigil'
  | 'arcos-parede' | 'aljavas' | 'mesa-flechas'
  | 'caldeirao-tinta' | 'prateleira-tinteiros' | 'pilao-fuligem'
  // o Monte do Observatório (Lote 9)
  | 'roda-polir' | 'lentes-prateleira' | 'bancada-lentes'
  | 'telescopio-grande' | 'globo-celeste' | 'mesa-calculos' | 'ampulheta-grande' | 'escada-cupula'
  | 'cama-lumen' | 'estante-cadernos' | 'lampada-azul'
  | 'mapa-estrelas' | 'compassos' | 'mesa-desenho-ceu'
  // o Aqueduto (Lote 10)
  | 'forno-chumbo' | 'canos-parede' | 'bancada-canos'
  | 'mapa-canos' | 'cama-aquario' | 'jarras-amostra'
  | 'mo-pedra' | 'sacos-moinho' | 'peneira-grande'
  | 'tanque-divisor' | 'roda-comporta' | 'canos-saida'
  // a Ilha do Tibre (Lote 11)
  | 'ancora-votiva' | 'altar-portuno' | 'chave-portuno'
  | 'remos-parede' | 'rede-cama' | 'mesa-barqueiro'
  | 'cercado-boi' | 'feno-mercado' | 'balanca-grande'
  | 'cobra-bastao' | 'oferenda-barro' | 'leito-cura'
  | 'ervas-secas' | 'cama-doente' | 'pilao-ervas'
  | 'tonel-trastevere' | 'balcao-trastevere' | 'mesa-jogo-dados'
  | 'cesto-peixe' | 'anzois' | 'barco-quebrado'
  // 08/12: o elevador de verdade dos prédios altos (gaiola de bronze, engrenagens e o mostrador dos andares);
  // o quebrado tem a placa de FORA DE SERVIÇO pendurada na porta
  | 'elevador' | 'elevador-quebrado'
  // 09/12: a casa grande da Lívia (o sofá, a cadeira, a latrina e as coisas velhas do sótão e do porão)
  | 'sofa' | 'cadeira' | 'latrina' | 'cavalinho-pau' | 'caixas-velhas' | 'espelho-coberto' | 'cadeira-balanco' | 'louca-velha'
  // 09/12: o jardim de verdade no fundo da casa da Lívia e o canto dos brinquedos do quarto dela
  | 'canteiro-flores' | 'arbusto' | 'cerca-viva' | 'horta' | 'canteiro-ervas' | 'arvore-fruta' | 'cipreste' | 'oliveira' | 'poco' | 'banho-passaros' | 'prateleira-brinquedos' | 'boneca-pano'
  // 10/12: os prédios de apartamento (as caixas de recado da portaria e o quadro dos moradores do patamar)
  | 'caixas-recado' | 'quadro-moradores'
  // 10/12: as casas grandes da Baixada (o varal de pé, os nichos das trouxas e os de pendurar na parede)
  | 'varal-roupa' | 'nichos-trouxas' | 'sandalias-na-parede' | 'tesouras-na-parede' | 'relevo-na-parede' | 'rosas-na-parede' | 'partituras-na-parede' | 'panos-na-parede' | 'peles-na-parede' | 'escudo-na-parede' | 'canos-na-parede' | 'engrenagens-na-parede'
  // 10/12: as casas grandes da Baixada, leva 2 (moveis3d/grandesBaixada2.ts)
  | 'varal-linguicas' | 'varal-ervas' | 'tanque-castelo' | 'carteira-dupla' | 'mo-grande' | 'registros-agua' | 'funil-trigo' | 'balanca-sacos'
  // 10/12: os prédios grandes do rio (moveis3d/grandesRio.ts)
  | 'remos-na-parede' | 'redes-na-parede' | 'redes-votivas-na-parede' | 'serrotes-na-parede' | 'peixe-seco-na-parede' | 'arcos-na-parede' | 'aljavas-na-parede' | 'anzois-na-parede' | 'portas-na-parede' | 'chave-na-parede' | 'alvo-tiro'
  | 'eolipila' // 14/12: a máquina de vapor da Eólia (o caldeirão no fogo e a bola que gira com o vapor)
  | 'quadro-engrenagens' | 'eixo-engrenagens' | 'fole-grande' | 'cenario-pintado' | 'bastidor-livros' | 'palco-ensaio'
  | 'mascaras-na-parede' | 'relogios-na-parede' | 'lista-na-parede'
  // 10/12: as casas dos recantos (moveis3d/recantos.ts)
  | 'feixes-vime' | 'cestos-empilhados' | 'roda-cordoeiro' | 'aros-na-parede' | 'forno-vidro' | 'pentes-na-parede' | 'sinos-bronze' | 'colchoes-empilhados' | 'cavalete-pintor' | 'relogio-de-sol' | 'flautas-na-parede' | 'bancada-vime';

export interface PessoaRoma {
  id: string;
  /** O nome dela (cada pessoa é alguém). */
  nome: string;
  quem: Falante;
  andar: Andar;
  rota: [number, number][];
  /** Quanto para em cada ponto (ms) e a velocidade (cada um anda do seu jeito). */
  pausa: number;
  velocidade: number;
  falas: Fala[];
  /** O desenho próprio dela (corpo, cabelo, rosto, roupa, cores e o que carrega). */
  visual?: Visual;
  /** Só aparece à noite (os foragidos), e some depois de achado. */
  soNoite?: boolean;
  /** A rotina: em que partes do dia está na rua (sem nada, o dia todo). Feita em rotinas.ts. */
  turno?: Hora[];
  /**
   * (23/12/2026) UM INIMIGO DE RONDA (rondas.ts): o id do inimigo (INIMIGOS). Não conversa, não segura o passo e
   * não anda pela rota sozinho: quem anda com ele é a ronda (rondas.ts), e encostar nele começa a luta.
   */
  inimigo?: string;
}

export interface CoisaRoma {
  id: string;
  andar: Andar;
  x: number;
  y: number;
  falas: Fala[];
  /** Um segredo de Roma (some depois de achado). */
  segredo?: boolean;
  /** Um treino do pátio do Ludus: o botão vira TREINAR e a hora passa treinando. */
  treino?: Treino;
  /** Lá no alto: só alcança pulando (o ninho no galho, a moeda no toldo...). */
  noAlto?: boolean;
  /** Um easter egg: sem o "!" em cima (só um brilho fraco de perto). Ver curiosidades.ts. */
  escondida?: boolean;
  /** Só existe nessa parte do dia. */
  hora?: Hora;
  /** Um texto para cada dia da semana (no lugar das falas). */
  porDia?: string[];
  /** A coisa que um foragido pediu (o id dele): ver missoes.ts. */
  missao?: string;
  /** O mosaico de um chefão vencido na Sala das Batalhas: tocar revive a luta. */
  reviver?: string;
  /** Só abre depois de achar tudo isso (antes, fala as falas de fechada). */
  fechadaAte?: { achados: string[]; falas: Fala[] };
  /** O barco amarrado numa parada do rio: o botão vira NAVEGAR (ver barco.ts). */
  barco?: ParadaBarco;
  /** A caixa de imagens do Bairro das Máquinas: o botão vira LIGAR e ela mostra as lutas já vencidas. */
  caixaImagens?: boolean;
  /** 20/12/2026: o tabuleiro de xadrez em cima da mesa: o botão vira JOGAR e abre o jogo (Xadrez.tsx). */
  jogo?: 'xadrez';
  /** Um móvel que abre (gaveteiro, baú, estante, despensa): o botão vira ABRIR e a tela mostra ele de perto. */
  guardado?: Guardado;
  /** O BAÚ de um gladiador, no quarto dele no Ludus (bau.ts): abre a tela do baú, não o móvel comum. */
  bauDe?: Heroi;
  /**
   * Um ponto da história (10/12/2026, objetosDaHistoria.ts): a luneta, o retrato, o tabuleiro, os barris do avô,
   * a mesa do Mestre Lino... Tocar pergunta primeiro à história o que acontece (e, se ela não tiver nada a dizer,
   * a coisa fala as falas de sempre).
   */
  historia?: string;
  /** O objeto da história que está aqui no chão (o cano caído, as chaves perdidas): some depois de pego. */
  objetoNoChao?: string;
  /**
   * (14/12/2026, as tarefas pequenas dos bairros) Só conta o que tem depois de ver tudo isso (coisas olhadas ou
   * pessoas com quem já falou, pelos ids em `vistos`, que já existe no save); antes, fala as falas de `antes`.
   */
  depoisDeVer?: { vistos: string[]; antes: Fala[] };
  /**
   * (16/12/2026, lunetas.ts) A luneta de um mirante: o botão vira OLHAR e a tela mostra a vista lá do alto, com
   * zoom (o farol, o Terraço do Céu do Observatório, o Castelo da Água).
   */
  mirante?: IdMirante;
}
/**
 * Uma coisa guardada dentro de um móvel: o desenho (um nome de Icones.tsx) e o que se lê ao tocar.
 * `objeto`: é um objeto da história (objetosDaHistoria.ts), com dono e motivo, que pode ir para a mochila.
 */
export interface ItemGuardado { nome: string; icone: string; texto: string; objeto?: string }
/** O móvel de perto: cada parte é uma gaveta, uma prateleira, uma porta ou o fundo do baú. */
export interface Guardado {
  titulo: string;
  tipo: 'gaveteiro' | 'bau' | 'estante' | 'despensa' | 'barril' | 'forno';
  cor?: string;
  /** Na estante, os livros de cada prateleira (ver livrosDaEstante.ts): tocar num deles abre o livro. */
  partes: { nome: string; itens: ItemGuardado[]; livros?: Livro[] }[];
  /** O que se lê ao abrir, antes de tocar em qualquer coisa (o texto da história que mora em cima do móvel). */
  bilhete?: string;
}
/** As paradas do barco pelo Tibre. */
export type ParadaBarco = 'campo' | 'ilha' | 'boario' | 'ostia';

/** As falas da coisa agora (a que está fechada fala outra coisa até achar o que falta). */
export function falasDaCoisa(c: CoisaRoma, s: Pick<EstadoRoma, 'achados' | 'relogio'> & { vistos?: string[] }): Fala[] {
  if (c.porDia) return [{ quem: 'narrador', texto: c.porDia[((diaDe(s.relogio) % 7) + 7) % 7]! }];
  if (c.fechadaAte && !c.fechadaAte.achados.every((id) => s.achados?.includes(id))) return c.fechadaAte.falas;
  if (c.depoisDeVer && !c.depoisDeVer.vistos.every((id) => s.vistos?.includes(id))) return c.depoisDeVer.antes;
  return c.falas;
}

/** Os treinos do pátio do Ludus (versão simples: o Brutus anota quantos cada um fez). */
export type Treino = 'boneco' | 'poste' | 'pesos';
export const NOME_DO_TREINO: Record<Treino, string> = { boneco: 'GOLPES NO BONECO', poste: 'CORRIDA DO POSTE', pesos: 'PEDRAS DE PESO' };

/** Escada, escada de mão, bueiro ou a descida para um porão: liga dois andares. */
export interface Passagem {
  id: string;
  tipo: 'escada' | 'escadaMao' | 'bueiro' | 'descida' | 'barco';
  a: { andar: Andar; x: number; y: number };
  b: { andar: Andar; x: number; y: number };
}

/** A sala própria de um prédio grande: o mapa dela e por onde se sai. */
export interface SalaRoma {
  id: string;
  nome: string;
  /** O jeito da sala (cada uma pintada do seu jeito). */
  estilo: 'senado' | 'porao' | 'cofre' | 'arena' | 'celas' | 'oraculo' | 'catacumbas' | 'ostia' | 'forja' | 'farol' | 'casa';
  /** Fica embaixo da rua (a saída é SUBIR). */
  embaixo?: boolean;
  /**
   * O andar dentro do prédio (08/12/2026, o Lucas: "a escada só fala pra descer em todos os lugares"): 0 é o
   * térreo, 1 o primeiro andar, -1 a adega. A escada entre duas salas sobe para a de nível maior.
   */
  nivel?: number;
  /** O nome do andar que aparece na tela enquanto se está nele (só nos prédios de mais de um andar). */
  placaDoAndar?: string;
  w: number;
  h: number;
  grade: Uint8Array;
  /** Onde você aparece ao entrar (na frente da saída). */
  entrada: [number, number];
  /** As casas com planta (plantas.ts): o chão de cada cômodo e a cor da parede de dentro. */
  pisos?: { x0: number; y0: number; x1: number; y1: number; tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha' | 'grama' | 'caminho'; cor: string; cor2: string }[];
  /** 09/12: os cômodos ao ar livre (o jardim do fundo da casa da Lívia): muro baixo em volta e o céu atrás. */
  aoArLivre?: { x0: number; y0: number; x1: number; y1: number }[];
  parede?: string;
  paredeEstilo?: 'reboco' | 'tijolo' | 'madeira' | 'pedra' | 'azulejo' | 'afresco' | 'marmore' | 'fuligem';
  /** As casas com planta: o nome de cada cômodo e o retângulo do chão dele (para o mapa escrever o nome). */
  comodos?: { nome: string; x0: number; y0: number; x1: number; y1: number }[];
  /**
   * 10/12/2026 (as salas da história dentro dos prédios grandes): as portas de dentro. Pisando num destes
   * quadradinhos de saída, o gladiador vai para `para` (outra sala do mesmo prédio), e não para a rua.
   */
  portas?: { x: number; y: number; para: { andar: Andar; x: number; y: number }; dir: 'cima' | 'baixo' | 'esq' | 'dir' }[];
  /** A sala feita à mão (a Cúria, a arena, as celas...) que virou uma ala de um prédio com planta: o térreo dele. */
  daCasa?: string;
  /** O nome curto no botão do andar do mapa (a ala: PLENÁRIO, ARENA...). */
  rotuloNoMapa?: string;
  /** 09/12: o cômodo que tem a parede dele (a cozinha de azulejo, o porão de pedra): a parede em volta dele. */
  paredesDosComodos?: { x0: number; y0: number; x1: number; y1: number; cor: string; estilo: 'reboco' | 'tijolo' | 'madeira' | 'pedra' | 'azulejo' | 'afresco' | 'marmore' | 'fuligem' }[];
  /** O que tem em cada móvel (para o desenho de cada um ser diferente). */
  moveis: { x: number; y: number; tipo: 'bancada' | 'cadeira-censor' | 'altar' | 'caixotes' | 'tijolos' | 'tocha' | 'busto' | 'bau-ferro' | 'mesa-contas' | 'saco-moedas'
    | 'alcapao-arena' | 'portao-tunel' | 'grade-cela' | 'cama-cela' | 'pilha-livros' | 'rede-pendurada' | 'telescopio'
    | 'fenda-vapor' | 'cabeca-bronze' | 'trono-sibila' | 'gongo-ondas'
    | 'loculos' | 'peixe-parede' | 'caixa-esquecidos' | 'lira-escondida'
    | 'guindaste' | 'anforas-ostia' | 'fardos-trigo' | 'balcao-guilda' | 'caixa-estrelas' | 'barco-glauco'
    // as salas iguais às cenas dos atos usam os desenhos dos móveis de dentro das casas
    | TipoMovel;
    /** Nas casas com planta: a pegada no chão (largura e altura em quadradinhos) e a frente (0 = sul, 1 = leste, 2 = norte, 3 = oeste). */
    w?: number;
    h?: number;
    frente?: 0 | 1 | 2 | 3;
    /** A escada da casa com planta: para onde ela vai deste andar (o 3D mostra a subida, o buraco que desce ou a subida dos dois). */
    escada?: LadoDaEscada }[];
}

/** Os três gladiadores que andam pela cidade (troca quando quiser). */
export type Heroi = 'cassius' | 'octavius' | 'helios';
export const HEROIS: Heroi[] = ['cassius', 'octavius', 'helios'];
export const NOME_DO_HEROI: Record<Heroi, string> = { cassius: 'Cassius', octavius: 'Octavius', helios: 'Helios' };

/**
 * Um caminho fechado que só um dos três abre: o Cassius empurra o que é pesado, o Octavius sobe onde
 * ninguém sobe, o Helios repara no que ninguém repara. Aberto uma vez, fica aberto (guardado no aparelho).
 */
export interface Obstaculo {
  id: string;
  quem: Heroi;
  /** O desenho (cada um do seu jeito). */
  tipo: 'carroca' | 'estatua-caida' | 'portao-pesado' | 'escada-recolhida' | 'portao-chave' | 'toldo' | 'tijolos-soltos' | 'escuro' | 'pedra-sol';
  nome: string;
  andar: Andar;
  /** Onde se usa (o quadradinho do desenho). */
  x: number;
  y: number;
  /** O pedaço que fica sólido enquanto está fechado (x0, y0, x1, y1). */
  fecha?: [number, number, number, number];
  /** A passagem que só funciona depois de aberto. */
  passagem?: string;
  /** O que fica atrás (coisas e pessoas que só se alcança abrindo). */
  guarda?: string[];
  /** O que o gladiador errado diz (cada um do seu jeito). */
  fechado: Fala[];
  /** O que acontece quando o certo abre. */
  abre: Fala[];
}

/**
 * O ELEVADOR DE VERDADE (08/12/2026, aprovado pelo Lucas): nos prédios de três andares ou mais. O elevador
 * fica no mesmo quadradinho em todos os andares; embarca-se no quadradinho da frente (embaixo dele), escolhe
 * o andar no painel e desce no quadradinho da frente do andar escolhido.
 */
export interface Elevador {
  id: string;
  /** O nome do prédio (o título do painel). */
  predio: string;
  x: number;
  y: number;
  /** A largura do poço (o elevador das casas tem 2: embarca-se nos dois quadradinhos da frente). */
  w?: number;
  /** Os andares, de baixo para cima: a sala e o nome do andar na planta (e quem mora nele, RASCUNHO). */
  andares: { andar: Andar; nome: string; moradores?: string[] }[];
  /** Quebrado: tocar só lê a placa (a escada continua sendo o caminho). */
  foraDeServico?: string;
}
/** Em que andar do elevador o gladiador está (-1: não está neste prédio). */
export const andarDoElevador = (e: Elevador, andar: Andar) => e.andares.findIndex((a) => a.andar === andar);
/** Subir ou descer de elevador: aparece no quadradinho da frente do andar escolhido, de costas para a porta. */
export function irDeElevador(s: EstadoRoma, e: Elevador, k: number): EstadoRoma {
  const destino = e.andares[k];
  if (!destino || e.foraDeServico) return s;
  return { ...s, andar: destino.andar, x: e.x + (e.w ?? 1) / 2, y: e.y + 1.8, dir: 'baixo', andando: false };
}

/**
 * SUBIR A ESCADA ANDANDO (08/12/2026, aprovado pelo Lucas: "começa pelo elevador e a escada"). Antes o
 * gladiador sumia no pé da escada e aparecia no outro andar. Agora ele anda até a escada e sobe os degraus
 * (ou desce pelo buraco do chão), a tela escurece um instante e, no andar novo, ele sai da escada andando.
 * `LadoDaEscada` é o desenho da escada neste andar: 'sobe' (degraus até o buraco do teto), 'desce' (o buraco
 * no chão com o parapeito) ou 'ambos' (o andar do meio: o desenho da subida).
 */
export type LadoDaEscada = 'sobe' | 'desce' | 'ambos';
/** Quanto dura cada metade (indo, no andar velho; chegando, no novo). */
export const TEMPO_DA_ESCADA = { indo: 1000, chegando: 650 };
/** A altura do alto da escada (o patamar) e a fundura do buraco que desce. */
export const ALTO_DA_ESCADA = 2.4;
/**
 * A altura da parede de dentro das casas com planta (20/12/2026, o Lucas: "as paredes não podem ser
 * extremamente gigantes"). O gladiador tem uns 1,6 de altura: a parede fica com quase o dobro dele (era 4,6,
 * quase o triplo). Sem teto: a câmera vem de cima e de trás, e a parede da frente abaixa quando tapa.
 */
export const ALTO_DA_CASA = 3.0;
/** Nos prédios de apartamento (com o poço do elevador na parede, que precisa da roldana lá em cima), um pouco mais. */
export const ALTO_DO_PREDIO = 4.0;
export const FUNDO_DA_ESCADA = 1.8;
/** A passagem é a escada de dentro de uma casa com planta (dos dois lados, um andar da casa)? */
export const ehEscadaDaCasa = (r: Roma, g: Passagem) => g.tipo === 'escada' && [g.a.andar, g.b.andar].every((a) => ehSala(a) && r.salas[a.slice(5)]?.estilo === 'casa');
export interface PassoNaEscada {
  x: number;
  y: number;
  /** A altura do pé (acima do chão; negativa dentro do buraco). */
  alt: number;
  dir: 'cima' | 'baixo';
  /** O escuro por cima da tela (0 a 1). */
  escuro: number;
}
const entre = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));
/**
 * Onde o gladiador está na escada: `ex, ey` é o quadradinho da escada (o pé fica embaixo, em ey + 1);
 * `entrando`: indo para dentro da escada (no andar velho) ou saindo dela (no novo); `pelosDegraus`: o
 * caminho é pelos degraus que sobem (true) ou pelo buraco que desce (false); `t` de 0 a 1; `de`: onde ele
 * estava quando apertou o botão (só para entrar).
 */
export function passoNaEscada(ex: number, ey: number, entrando: boolean, pelosDegraus: boolean, t: number, de?: { x: number; y: number }): PassoNaEscada {
  const x = ex + 0.5;
  const pe = ey + 1.8;
  const borda = ey + (pelosDegraus ? 1.25 : 1.2);
  const fim = ey + (pelosDegraus ? 0.12 : 0.2);
  const altFim = pelosDegraus ? ALTO_DA_ESCADA : -FUNDO_DA_ESCADA;
  // cada degrau, um pulinho: a altura anda em degraus de verdade (12 na subida, 8 na descida)
  const degraus = pelosDegraus ? 12 : 8;
  const naRampa = (u: number) => {
    const k = Math.max(0, Math.min(1, u));
    const deg = Math.min(degraus, Math.floor(k * degraus + 0.5)) / degraus;
    return altFim * (deg * 0.7 + k * 0.3);
  };
  if (entrando) {
    const o = de ?? { x, y: pe };
    const a = 0.22;
    if (t < a) return { x: entre(o.x, x, t / a), y: entre(o.y, borda, t / a), alt: 0, dir: 'cima', escuro: 0 };
    const u = (t - a) / (1 - a);
    return { x, y: entre(borda, fim, u), alt: naRampa(u), dir: 'cima', escuro: Math.max(0, Math.min(1, (t - 0.7) / 0.3)) };
  }
  // saindo: o caminho de volta (do alto da escada ou do fundo do buraco até o pé)
  const b = 0.75;
  if (t < b) {
    const u = 1 - t / b;
    return { x, y: entre(borda, fim, u), alt: naRampa(u), dir: 'baixo', escuro: Math.max(0, 1 - t / 0.35) };
  }
  return { x, y: entre(borda, pe, (t - b) / (1 - b)), alt: 0, dir: 'baixo', escuro: 0 };
}

export interface Roma {
  /** Os elevadores dos prédios altos (plantas.ts). */
  elevadores?: Elevador[];
  /** Os caminhos que só um gladiador abre. */
  obstaculos: Obstaculo[];
  grades: { rua: Uint8Array; telhado: Uint8Array; baixo: Uint8Array };
  predios: Predio[];
  enfeites: Enfeite[];
  pessoas: PessoaRoma[];
  coisas: CoisaRoma[];
  passagens: Passagem[];
  salas: Record<string, SalaRoma>;
  /** Os móveis de dentro das casas (cada um desenhado do seu jeito). */
  moveis: { x: number; y: number; tipo: TipoMovel }[];
  /** Os bancos e a beira da fonte: sentar e esperar. */
  descansos: Descanso[];
  inicio: [number, number];
  /** O bairro pronto (o resto é névoa). */
  pronto: { x0: number; y0: number; x1: number; y1: number };
}

export const ehSala = (a: Andar): a is `sala:${string}` => a.startsWith('sala:');
export const tipoDoAndar = (a: Andar): 'rua' | 'telhado' | 'baixo' | 'sala' => (ehSala(a) ? 'sala' : a);

/** Largura e altura do mapa de um andar. */
export function tamanhoDo(r: Roma, a: Andar): [number, number] {
  if (ehSala(a)) {
    const s = r.salas[a.slice(5)];
    return s ? [s.w, s.h] : [1, 1];
  }
  return [LARGURA, ALTURA];
}

/** O que tem num quadradinho de um andar (fora do mapa conta como sólido). */
export function ladrilho(r: Roma, a: Andar, x: number, y: number): number {
  const [w, h] = tamanhoDo(r, a);
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  if (xi < 0 || yi < 0 || xi >= w || yi >= h) return 0;
  const g = ehSala(a) ? r.salas[a.slice(5)]!.grade : r.grades[a];
  return g[yi * w + xi]!;
}

export function solido(r: Roma, a: Andar, x: number, y: number): boolean {
  return SOLIDO[tipoDoAndar(a)].has(ladrilho(r, a, x, y));
}

/**
 * AS COISAS FINAS (04/12/2026, o Lucas: "você bate numa parede invisível"): a árvore, a coluna e a
 * placa ocupam o quadradinho inteiro no mapa, mas o desenho é só o tronco ou o poste no meio. Para os
 * pés, só bate a parte de baixo e do meio (em frações do quadradinho: x0, x1, y0, y1).
 */
const FINO: Partial<Record<number, readonly [number, number, number, number]>> = {
  [RUA.ARVORE]: [0.28, 0.72, 0.45, 1],
  [RUA.COLUNA]: [0.22, 0.78, 0.35, 1],
  [RUA.PLACA]: [0.32, 0.68, 0.5, 1],
};

/** O ponto (dos pés) bate em alguma coisa? Igual a solido, mas as coisas finas só no tronco. */
export function bate(r: Roma, a: Andar, x: number, y: number): boolean {
  const t = ladrilho(r, a, x, y);
  if (!SOLIDO[tipoDoAndar(a)].has(t)) return false;
  const caixa = a === 'rua' ? FINO[t] : undefined;
  if (!caixa) return true;
  const fx = x - Math.floor(x);
  const fy = y - Math.floor(y);
  return fx >= caixa[0] && fx <= caixa[1] && fy >= caixa[2] && fy <= caixa[3];
}

/** Um quadradinho de corredor estreito: dá para andar nele, mas as paredes apertam dos dois lados. */
export function corredorEstreito(r: Roma, a: Andar, x: number, y: number): boolean {
  const xi = Math.floor(x) + 0.5;
  const yi = Math.floor(y) + 0.5;
  if (solido(r, a, xi, yi)) return false;
  return (solido(r, a, xi - 1, yi) && solido(r, a, xi + 1, yi)) || (solido(r, a, xi, yi - 1) && solido(r, a, xi, yi + 1));
}

export interface EstadoPessoa {
  x: number;
  y: number;
  alvo: number;
  esperaAte: number;
  dir: Direcao;
  andando: boolean;
}

// ---------------------------------------------------------------------------------------------
// O RELÓGIO DE ROMA (03/12/2026, o Lucas: "pode ir passando devagar, bem mais devagar; e você
// escolhe acelerar"). O dia tem manhã, tarde e noite, com 20 minutos de jogo cada. Ele para nas
// conversas. Sentado num banco ou na beira da fonte, dá para esperar a próxima parte do dia.
// ---------------------------------------------------------------------------------------------
export type Hora = 'manha' | 'tarde' | 'noite';
export const PARTE_DO_DIA = 20 * 60 * 1000;
export const DIA = 3 * PARTE_DO_DIA;
export const HORAS: Hora[] = ['manha', 'tarde', 'noite'];
export const NOME_DA_HORA: Record<Hora, string> = { manha: 'MANHÃ', tarde: 'TARDE', noite: 'NOITE' };
/** Que parte do dia é (o relógio vai de 0 até DIA e volta). */
export const horaDe = (relogio: number): Hora => HORAS[Math.floor((((relogio % DIA) + DIA) % DIA) / PARTE_DO_DIA)]!;
/** Quanto do dia já passou (de 0 a 1). */
export const fracaoDoDia = (relogio: number) => (((relogio % DIA) + DIA) % DIA) / DIA;
/**
 * A SEMANA ROMANA (06/12/2026): sete dias com o nome dos astros, como em Roma (Sol, Lua, Marte, Mercúrio,
 * Júpiter, Vênus e Saturno). E a MADRUGADA: o fim da noite. Quem ainda está na rua quando ela chega
 * desmaia de sono e acorda no Ludus, na própria cama (o Brutus carrega).
 */
export const DIAS_DA_SEMANA = ['DIA DO SOL', 'DIA DA LUA', 'DIA DE MARTE', 'DIA DE MERCÚRIO', 'DIA DE JÚPITER', 'DIA DE VÊNUS', 'DIA DE SATURNO'] as const;
export const diaDe = (relogio: number) => Math.floor(relogio / DIA);
export const nomeDoDia = (relogio: number) => DIAS_DA_SEMANA[((diaDe(relogio) % 7) + 7) % 7]!;
/** A madrugada começa nesse tanto do dia (o fim da noite). */
export const MADRUGADA = 0.93;
export const eMadrugada = (relogio: number) => fracaoDoDia(relogio) >= MADRUGADA;
/**
 * A cama de cada um, no próprio quarto do Ludus (06/12/2026: "no protótipo já são quartos"). É o quadradinho
 * de baixo da cama; acorda de pé logo abaixo dela. 10/12: cada um tem a casa inteira (plantasLudusCasas.ts), e
 * a cama fica no quarto do andar de cima (o canto de cima à esquerda).
 */
export const CAMA_DE: Record<Heroi, { andar: Andar; x: number; y: number }> = {
  cassius: { andar: 'sala:casa-quarto-cassius-1', x: 1, y: 2 },
  octavius: { andar: 'sala:casa-quarto-octavius-1', x: 1, y: 2 },
  helios: { andar: 'sala:casa-quarto-helios-1', x: 1, y: 2 },
};
/** Desmaiou de madrugada: acorda no Ludus, no próprio quarto, do lado da cama, de manhã. */
export function acordarNoLudus(s: EstadoRoma): EstadoRoma {
  const { andar, x, y } = CAMA_DE[heroiDe(s)];
  return { ...s, andar, x: x + 0.5, y: y + 1.8, dir: 'baixo', andando: false, correndo: false, relogio: relogioAte(s.relogio, 'manha') };
}

/** Quando começa a próxima vez que chega essa hora (sempre para a frente). */
export function relogioAte(relogio: number, hora: Hora): number {
  const inicio = HORAS.indexOf(hora) * PARTE_DO_DIA;
  const dia = Math.floor(relogio / DIA) * DIA;
  let alvo = dia + inicio;
  while (alvo <= relogio) alvo += DIA;
  return alvo;
}
/** As horas que dá para esperar a partir de agora, na ordem em que chegam. */
export function proximasHoras(relogio: number): Hora[] {
  const agora = HORAS.indexOf(horaDe(relogio));
  return [1, 2, 3].map((k) => HORAS[(agora + k) % 3]!);
}

/**
 * A luz de cada momento do dia: a cor por cima da cidade, a força do sol (as sombras) e de que lado
 * ele está, e o quanto é noite (as lanternas acendem). A cor muda devagar, sem pulo.
 */
export interface LuzDoDia {
  cor: [number, number, number];
  forca: number;
  /** Para onde a sombra cai (em quadradinhos): de manhã para a esquerda, de tarde para a direita. */
  sombraX: number;
  sombraY: number;
  sol: number;
  noite: number;
}
const QUADROS: [number, [number, number, number, number]][] = [
  [0.0, [255, 170, 120, 0.22]], // o amanhecer
  [0.08, [255, 236, 200, 0.06]],
  [0.33, [255, 250, 240, 0.0]], // meio do dia
  [0.55, [255, 200, 140, 0.1]],
  [0.64, [255, 120, 60, 0.26]], // o pôr do sol
  [0.7, [70, 40, 110, 0.42]],
  [0.78, [10, 16, 50, 0.6]], // noite fechada
  [0.95, [18, 22, 64, 0.56]],
  [1.0, [255, 170, 120, 0.22]],
];
export function luzDoDia(relogio: number): LuzDoDia {
  const f = fracaoDoDia(relogio);
  let k = 0;
  while (k < QUADROS.length - 2 && QUADROS[k + 1]![0] <= f) k++;
  const [fa, a] = QUADROS[k]!;
  const [fb, b] = QUADROS[k + 1]!;
  const t = fb > fa ? (f - fa) / (fb - fa) : 0;
  const mix = (i: number) => a[i]! + (b[i]! - a[i]!) * t;
  // o sol anda de manhã (0) até o fim da tarde (2/3)
  const dia = f < 2 / 3;
  const q = dia ? f / (2 / 3) : 0;
  const sol = dia ? Math.sin(Math.PI * q) : 0;
  const noite = f < 2 / 3 ? 0 : Math.min(1, (f - 2 / 3) / 0.08) * (f > 0.97 ? (1 - f) / 0.03 : 1);
  return {
    cor: [Math.round(mix(0)), Math.round(mix(1)), Math.round(mix(2))],
    forca: mix(3),
    sombraX: dia ? -3 + 6 * q : 0,
    sombraY: dia ? 0.5 + Math.abs(q - 0.5) * 1.4 : 0,
    sol: dia ? Math.min(1, sol * 1.6) : 0,
    noite,
  };
}

export interface EstadoRoma {
  tempo: number;
  /** O relógio de Roma (ms desde o começo do primeiro dia). */
  relogio: number;
  andar: Andar;
  x: number;
  y: number;
  dir: Direcao;
  andando: boolean;
  pessoas: Record<string, EstadoPessoa>;
  vistos: string[];
  /** Quem está andando agora (sem nada: o Cassius). */
  quem?: Heroi;
  /** Os caminhos já abertos. */
  abertos?: string[];
  /** Correndo (joystick no máximo ou Shift). */
  correndo?: boolean;
  /** O fôlego, de 0 a 1 (sem nada: cheio). */
  folego?: number;
  /** Ficou sem fôlego: só corre de novo depois de recuperar um pouco. */
  cansado?: boolean;
  /** Andando contra uma parede (o gladiador para e sai uma poeirinha). */
  bateu?: boolean;
  /** Quanto falta do pulo (ms); sem pulo, 0 ou nada. */
  pulo?: number;
  /** (20/12) A velocidade de agora (quadradinhos por segundo), para acelerar e frear sem tranco. Não vai no save. */
  vel?: { x: number; y: number };
  /** (20/12) O pulo apertado antes de cair (ms que ainda vale). Não vai no save. */
  puloGuardado?: number;
  /** (20/12) Quanto ainda vale o "coyote time" (ms) depois de sair de cima da mureta. Não vai no save. */
  coiote?: number;
  /** (20/12) Em pé, equilibrado em cima da mureta ou do banco. Não vai no save. */
  emCima?: boolean;
  /** Os foragidos e segredos já achados (vem do save; não é guardado aqui). */
  achados?: string[];
  /** Os foragidos já achados que voltaram ao beco para pedir a próxima missão (missoes.ts). */
  voltam?: string[];
  /** Os objetos da história que já saíram do lugar (objetosDaHistoria.ts; chave própria, fora do save). */
  pegos?: string[];
}

/** A pessoa está na rua agora? (Os foragidos só à noite, e só os que ainda não foram achados.) */
export function presente(p: PessoaRoma, s: Pick<EstadoRoma, 'relogio' | 'achados'> & Partial<Pick<EstadoRoma, 'voltam'>>): boolean {
  if (p.soNoite) return horaDe(s.relogio) === 'noite' && (!s.achados?.includes(p.id) || !!s.voltam?.includes(p.id));
  return !p.turno || p.turno.includes(horaDe(s.relogio));
}
/** A coisa ainda está lá? (Um segredo já achado some.) */
export const aindaLa = (c: CoisaRoma, s: Pick<EstadoRoma, 'achados'> & Partial<Pick<EstadoRoma, 'relogio' | 'pegos'>>) =>
  (!c.segredo || !s.achados?.includes(c.id)) && (!c.hora || s.relogio === undefined || horaDe(s.relogio) === c.hora) && (!c.objetoNoChao || !s.pegos?.includes(c.objetoNoChao));

/**
 * O PULO VALENDO (06/12/2026): no ar, dá para passar por cima do que é baixo (a mureta e o banco de
 * pedra). Se cair em cima de uma, fica equilibrado lá em cima até sair andando (nunca dentro dela).
 */
export const PULAVEL = new Set<number>([RUA.MURETA, RUA.BANCO]);
/** No ar o bastante para passar por cima do que é baixo. */
export const noAr = (s: EstadoRoma) => alturaDoPulo(s) > 0.12;
/** Em pé em cima da mureta ou do banco (o pulo fica parado lá em cima, ver passoRoma). */
const equilibrado = (s: EstadoRoma) => (s.pulo ?? 0) > 0 && (s.pulo ?? 0) <= 80 && !!s.emCima;
/**
 * Começa um pulo. No ar, perto de cair, o pulo fica GUARDADO e sai quando ele pisa; em pé em cima da mureta
 * (ou logo depois de sair dela: o "coyote time"), pula de novo na hora.
 */
export const pular = (s: EstadoRoma): EstadoRoma => {
  const p = s.pulo ?? 0;
  if (p <= 0 || equilibrado(s) || (s.coiote ?? 0) > 0) return { ...s, pulo: PULO_MS, puloGuardado: 0, coiote: 0, emCima: false };
  if (p <= PULO_GUARDADO_MS) return { ...s, puloGuardado: PULO_GUARDADO_MS };
  return s;
};
/** A altura do pulo numa fração t do tempo (0 saindo do chão, 1 de volta nele). */
export function alturaNoPulo(t: number): number {
  if (t <= 0 || t >= 1) return 0;
  if (t < PULO_SOBE) {
    const u = t / PULO_SOBE;
    return (1 - (1 - u) * (1 - u)) * PULO_ALTO; // sobe rápido e vai freando
  }
  if (t < PULO_TOPO) return PULO_ALTO;
  const v = (t - PULO_TOPO) / (1 - PULO_TOPO);
  return (1 - v * v) * PULO_ALTO; // cai cada vez mais rápido
}
/** A altura do pulo agora (0 no chão, PULO_ALTO no alto). */
export const alturaDoPulo = (s: EstadoRoma) => ((s.pulo ?? 0) > 0 ? alturaNoPulo(1 - (s.pulo ?? 0) / PULO_MS) : 0);

export const heroiDe = (s: EstadoRoma): Heroi => s.quem ?? 'cassius';
export const aberto = (s: EstadoRoma, id: string) => !!s.abertos?.includes(id);

/** Um obstáculo fechado bloqueando este ponto? */
export function fechadoEm(r: Roma, s: EstadoRoma, a: Andar, x: number, y: number): boolean {
  for (const o of r.obstaculos) {
    if (!o.fecha || o.andar !== a || aberto(s, o.id)) continue;
    const [x0, y0, x1, y1] = o.fecha;
    if (x > x0 - 0.3 && x < x1 + 1.3 && y > y0 && y < y1 + 1.32) return true;
  }
  return false;
}

/** A passagem só serve se o caminho dela estiver aberto. */
export function passagemLivre(r: Roma, s: EstadoRoma, g: Passagem): boolean {
  const o = r.obstaculos.find((k) => k.passagem === g.id);
  return !o || aberto(s, o.id);
}

/** Trocar de gladiador (o próximo da fila). */
export function trocarHeroi(s: EstadoRoma, para?: Heroi): EstadoRoma {
  const agora = heroiDe(s);
  const quem = para ?? HEROIS[(HEROIS.indexOf(agora) + 1) % HEROIS.length]!;
  return { ...s, quem };
}

/** O que cada um diz quando o caminho é de outro (RASCUNHO para o Lucas). */
const DICA: Record<Heroi, Record<Heroi, string>> = {
  cassius: { cassius: '', octavius: 'Daqui eu não subo. O Octavius sobe em qualquer lugar.', helios: 'Empurrar não adianta. Tem um jeito que eu não estou vendo. O Helios veria.' },
  octavius: { cassius: 'Pesado demais para mim. Isso é serviço para o braço do Cassius.', octavius: '', helios: 'Não é subir nem empurrar. O Helios repara nessas coisas.' },
  helios: { cassius: 'Eu não mexo nisso nem com dez espelhos. O Cassius mexe.', octavius: 'Alto demais para mim. O Octavius chegaria lá em dois pulos.', helios: '' },
};

/** Tentar abrir: o gladiador certo abre (e fica aberto); o errado diz por que não consegue. */
export function abrirObstaculo(s: EstadoRoma, o: Obstaculo): { s: EstadoRoma; falas: Fala[]; abriu: boolean } {
  if (aberto(s, o.id)) return { s, falas: [], abriu: false };
  const quem = heroiDe(s);
  if (quem !== o.quem) return { s, falas: [...o.fechado, { quem, texto: DICA[quem][o.quem] }], abriu: false };
  return { s: { ...s, abertos: [...(s.abertos ?? []), o.id] }, falas: o.abre, abriu: true };
}

/** Os pés do gladiador: uma caixa de 0,6 × 0,32, como no mapa de hoje. */
export function livreRoma(r: Roma, a: Andar, x: number, y: number, pessoas: EstadoRoma['pessoas'] = {}, quem: PessoaRoma[] = [], pulando = false): boolean {
  for (const [cx, cy] of [
    [x - 0.3, y - 0.32],
    [x + 0.3, y - 0.32],
    [x - 0.3, y - 0.02],
    [x + 0.3, y - 0.02],
  ] as const) {
    if (pulando && a === 'rua' && PULAVEL.has(ladrilho(r, a, cx, cy))) continue;
    if (bate(r, a, cx, cy)) return false;
  }
  for (const p of quem) {
    if (p.andar !== a) continue;
    const at = pessoas[p.id];
    if (at && Math.abs(at.x - x) < 0.55 && Math.abs(at.y - y) < 0.32) return false;
  }
  return true;
}

export function novaRoma(r: Roma): EstadoRoma {
  return {
    tempo: 0,
    relogio: PARTE_DO_DIA * 0.15, // começa no meio da manhã
    andar: 'rua',
    x: r.inicio[0] + 0.5,
    y: r.inicio[1] + 0.8,
    dir: 'cima',
    andando: false,
    pessoas: Object.fromEntries(r.pessoas.map((p) => [p.id, { x: p.rota[0]![0] + 0.5, y: p.rota[0]![1] + 0.8, alvo: 0, esperaAte: 0, dir: 'baixo' as Direcao, andando: false }])),
    vistos: [],
  };
}

/** Um passo de Roma (dt em ms). Durante uma conversa, ninguém anda. */
export function passoRoma(r: Roma, s: EstadoRoma, e: EntradaMundo, dt: number, parado = false, correr = false): EstadoRoma {
  const seg = dt / 1000;
  const tempo = s.tempo + dt;
  let { x, y, dir } = s;
  let andando = false;
  let bateu = false;
  let folego = s.folego ?? 1;
  let cansado = !!s.cansado;
  let querCorrer = false;
  let velAgora = s.vel ?? { x: 0, y: 0 };
  if (!parado) {
    let dx = (e.dir ? 1 : 0) - (e.esq ? 1 : 0);
    let dy = (e.baixo ? 1 : 0) - (e.cima ? 1 : 0);
    let n = dx && dy ? Math.SQRT1_2 : 1;
    const forca = Math.hypot(e.vx ?? 0, e.vy ?? 0);
    querCorrer = correr;
    if (forca > 0.05) {
      dx = (e.vx ?? 0) / forca;
      dy = (e.vy ?? 0) / forca;
      n = Math.min(1, 0.45 + forca * 0.7);
      querCorrer = correr || forca >= JOYSTICK_CORRE;
    }
    querCorrer = querCorrer && !cansado && folego > 0;
    // A VELOCIDADE QUE ELE QUER (quadradinhos por segundo) e a de agora, que chega nela rápido (20/12/2026)
    let rapidez = 0;
    if (dx || dy) {
      // morro acima cansa: quanto mais íngreme, mais devagar (descer não muda)
      const sobe = s.andar === 'rua' ? (alturaDosMorros(x + dx * 0.35, y + dy * 0.35) - alturaDosMorros(x, y)) / 0.35 : 0;
      const ladeira = sobe > 0 ? Math.max(0.55, 1 - sobe * 1.6) : 1;
      rapidez = VELOCIDADE * n * (querCorrer ? CORRIDA : cansado ? 0.85 : 1) * ladeira;
    }
    const pulandoAgora = (s.pulo ?? 0) > 0 && !s.emCima;
    const v0 = s.vel ?? { x: 0, y: 0 };
    const quer = { x: dx * rapidez, y: dy * rapidez };
    const tempoK = pulandoAgora ? ACELERA_NO_AR_MS : rapidez > 0 ? ACELERA_MS : FREIA_MS;
    const k = Math.min(1, dt / tempoK);
    let vel = { x: v0.x + (quer.x - v0.x) * k, y: v0.y + (quer.y - v0.y) * k };
    // começando do parado no chão, já sai com metade (o primeiro passo não fica mole)
    if (!pulandoAgora && rapidez > 0 && Math.hypot(v0.x, v0.y) < 0.05) vel = { x: quer.x * Math.max(k, 0.5), y: quer.y * Math.max(k, 0.5) };
    // no ar, solto o controle: ele continua indo para onde ia (mais devagarinho) até cair
    if (Math.hypot(vel.x, vel.y) < 0.02) vel = { x: 0, y: 0 };
    velAgora = vel;
    const veloz = Math.hypot(vel.x, vel.y);
    if (veloz > 0) {
      andando = rapidez > 0 || pulandoAgora;
      const fx = vel.x / veloz;
      const fy = vel.y / veloz;
      const total = veloz * seg;
      // (20/12/2026, o Lucas: "o pulo atravessou a parede"? nunca): o passo vai em pedacinhos
      const pedacos = Math.max(1, Math.ceil(total / PEDACO_DO_PASSO));
      const passo = total / pedacos;
      // (20/12/2026, o passeio pelos bairros) quem já está em cima do gladiador não segura: ao sair de uma porta,
      // bueiro ou barco bem onde alguém está parado (e a pessoa para de andar quando ele chega perto), ele ficava
      // preso para sempre. Agora dá para sair andando de dentro da pessoa.
      const presentes = r.pessoas.filter((p) => {
        if (p.inimigo || !presente(p, s)) return false;
        const at = s.pessoas[p.id];
        return !(p.andar === s.andar && at && Math.abs(at.x - x) < 0.55 && Math.abs(at.y - y) < 0.32);
      });
      const pulando = noAr(s);
      const livre = (nx: number, ny: number) => livreRoma(r, s.andar, nx, ny, s.pessoas, presentes, pulando) && !fechadoEm(r, s, s.andar, nx, ny);
      const comeco = [x, y];
      let parouX = false;
      let parouY = false;
      for (let pd = 0; pd < pedacos; pd++) {
        // anda o máximo que der (chega colado na parede, sem ficar um vão)
        const ate = (ax: number, ay: number) => {
          if (livre(x + ax * passo, y + ay * passo)) return 1;
          let lo = 0;
          let hi = 1;
          for (let kk = 0; kk < 5; kk++) {
            const m = (lo + hi) / 2;
            if (livre(x + ax * passo * m, y + ay * passo * m)) lo = m;
            else hi = m;
          }
          return lo;
        };
        const antes = [x, y];
        if (fx) {
          const a = ate(fx, 0);
          x += fx * passo * a;
          if (a < 1) parouX = true;
        }
        if (fy) {
          const a = ate(0, fy);
          y += fy * passo * a;
          if (a < 1) parouY = true;
        }
        // NÃO PRENDER NA QUINA: andando reto contra a pontinha de uma parede, escorrega para o lado livre
        const preso = Math.hypot(x - antes[0]!, y - antes[1]!) < passo * 0.2;
        if (preso && (Math.abs(fx) < 0.35 || Math.abs(fy) < 0.35)) {
          const horizontal = Math.abs(fx) >= Math.abs(fy);
          const ax = horizontal ? Math.sign(fx) : 0;
          const ay = horizontal ? 0 : Math.sign(fy);
          for (const d of [0.15, 0.3, 0.45]) {
            for (const lado of [1, -1]) {
              const ox = horizontal ? 0 : d * lado;
              const oy = horizontal ? d * lado : 0;
              if (livre(x + ox, y + oy) && livre(x + ox + ax * passo, y + oy + ay * passo)) {
                const n2 = Math.min(passo, d);
                if (livre(x + Math.sign(ox) * n2, y + Math.sign(oy) * n2)) {
                  x += Math.sign(ox) * n2;
                  y += Math.sign(oy) * n2;
                }
                break;
              }
            }
            if (Math.hypot(x - antes[0]!, y - antes[1]!) >= passo * 0.2) break;
          }
        }
      }
      bateu = rapidez > 0 && Math.hypot(x - comeco[0]!, y - comeco[1]!) < total * 0.2;
      // bateu na parede: a velocidade daquele lado acaba (não fica "empurrando" e soltando de repente)
      if (parouX) velAgora = { ...velAgora, x: 0 };
      if (parouY) velAgora = { ...velAgora, y: 0 };
      if (rapidez > 0) dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima';
    }
  } else velAgora = { x: 0, y: 0 };
  const pessoas = { ...s.pessoas };
  if (!parado) {
    for (const p of r.pessoas) {
      const at = pessoas[p.id]!;
      // (23/12) a ronda anda do jeito dela (rondas.ts)
      if (p.inimigo) continue;
      if (p.rota.length < 2 || tempo < at.esperaAte) {
        if (at.andando) pessoas[p.id] = { ...at, andando: false };
        continue;
      }
      // Perto do gladiador (no mesmo andar), a pessoa para e olha para ele. (20/12/2026) Menos num corredor de um
      // quadradinho só (o beco dos fundos das Termas): parada ali, ela fechava a passagem; então segue andando.
      if (p.andar === s.andar && Math.hypot(at.x - x, at.y - y) < 1.6 && !corredorEstreito(r, p.andar, at.x, at.y - 0.3)) {
        const virar: Direcao = Math.abs(x - at.x) > Math.abs(y - at.y) ? (x > at.x ? 'dir' : 'esq') : y > at.y ? 'baixo' : 'cima';
        pessoas[p.id] = { ...at, dir: virar, andando: false };
        continue;
      }
      const [ax, ay] = p.rota[at.alvo]!;
      const ddx = ax + 0.5 - at.x;
      const ddy = ay + 0.8 - at.y;
      const d = Math.hypot(ddx, ddy);
      if (d < 0.05) {
        pessoas[p.id] = { ...at, alvo: (at.alvo + 1) % p.rota.length, esperaAte: tempo + p.pausa, andando: false };
        continue;
      }
      const passo = Math.min(d, p.velocidade * seg);
      pessoas[p.id] = { ...at, x: at.x + (ddx / d) * passo, y: at.y + (ddy / d) * passo, dir: Math.abs(ddx) > Math.abs(ddy) ? (ddx > 0 ? 'dir' : 'esq') : ddy > 0 ? 'baixo' : 'cima', andando: true };
    }
  }
  let pulo = parado ? s.pulo : Math.max(0, (s.pulo ?? 0) - dt);
  // caiu em cima de uma mureta ou de um banco: fica lá em cima, equilibrado, até sair andando
  let emCima = parado ? s.emCima : false;
  if (!parado && (s.pulo ?? 0) > 0 && (pulo ?? 0) < 80 && s.andar === 'rua' && !livreRoma(r, 'rua', x, y)) {
    pulo = 80;
    emCima = true;
  }
  // (20/12) saiu de cima da mureta andando: um tiquinho de tempo em que ainda dá para pular ("coyote time")
  let coiote = parado ? s.coiote : Math.max(0, (s.coiote ?? 0) - dt);
  if (!parado && s.emCima && !emCima) coiote = COIOTE_MS;
  // (20/12) o pulo guardado: apertou antes de cair, pula de novo assim que pisa
  let puloGuardado = parado ? s.puloGuardado : Math.max(0, (s.puloGuardado ?? 0) - dt);
  if (!parado && (puloGuardado ?? 0) > 0 && (s.pulo ?? 0) > 0 && !pulo) {
    pulo = PULO_MS;
    puloGuardado = 0;
    emCima = false;
  }
  const correndo = andando && querCorrer && !bateu;
  if (!parado) {
    if (correndo) folego = Math.max(0, folego - FOLEGO_GASTA * seg);
    else folego = Math.min(1, folego + (andando ? FOLEGO_VOLTA_ANDANDO : FOLEGO_VOLTA_PARADO) * (cansado ? FOLEGO_CANSADO_VOLTA : 1) * seg);
    if (folego <= 0) cansado = true;
    else if (cansado && folego >= FOLEGO_DESCANSADO) cansado = false;
  }
  return { ...s, tempo, relogio: parado ? s.relogio : s.relogio + dt, x, y, dir, andando, pessoas, correndo, folego, cansado, pulo, bateu, vel: velAgora, emCima, coiote, puloGuardado };
}

/** O prédio pequeno em que o gladiador está dentro (o telhado dele some). */
export function dentroDe(r: Roma, s: EstadoRoma): Predio | null {
  if (s.andar !== 'rua') return null;
  return r.predios.find((p) => p.tipo === 'pequeno' && s.x > p.x && s.x < p.x + p.w && s.y > p.y && s.y <= baseDe(p) + 0.05) ?? null;
}

/** Atrás de um prédio: o desenho dele cobre o gladiador (aparece só o contorno). */
export function atrasDe(r: Roma, s: EstadoRoma): Predio | null {
  if (s.andar !== 'rua') return null;
  const dentro = dentroDe(r, s);
  return r.predios.find((p) => p !== dentro && s.x > p.x - 0.2 && s.x < p.x + p.w + 0.2 && s.y - 1.3 < baseDe(p) - 0.2 && s.y > topoDe(p) && s.y < baseDe(p)) ?? null;
}

/** Atrás de uma coisa alta (árvore, coluna): também só o contorno. */
export function atrasDeEnfeite(r: Roma, s: EstadoRoma): Enfeite | null {
  if (s.andar !== 'rua') return null;
  return (
    r.enfeites.find((e) => {
      if (e.tipo === 'arco-viga') return s.x > e.x - 0.3 && s.x < e.x + 3.3 && s.y > e.y && s.y < (e.ate ?? e.y) + 0.6;
      if (e.tipo === 'arco-pilar') return s.x > e.x - 0.3 && s.x < e.x + 3.3 && s.y < e.y + 0.6 && s.y > e.y - 4.5;
      if (e.tipo === 'portao-ludus') return s.x > e.x && s.x < e.x + 5 && s.y > e.y - 1 && s.y < e.y + 0.6;
      if (e.tipo === 'estatua-censor') return s.x > e.x - 0.5 && s.x < e.x + 2.5 && s.y < e.y + 0.6 && s.y > e.y - 3.5;
      return (e.tipo === 'pinheiro' || e.tipo === 'cipreste' || e.tipo === 'coluna') && Math.abs(s.x - (e.x + 0.5)) < 1 && s.y < e.y + 0.6 && s.y > e.y - 2.4;
    }) ?? null
  );
}

export type AlvoRoma =
  | { tipo: 'pessoa'; p: PessoaRoma }
  | { tipo: 'coisa'; c: CoisaRoma }
  /** `outra`: no andar do meio, a mesma escada sobe e desce (a outra direção, para escolher). */
  | { tipo: 'passagem'; g: Passagem; sobe: boolean; outra?: { g: Passagem; sobe: boolean } }
  | { tipo: 'porta'; predio: Predio; pelos?: PortaDeFora }
  | { tipo: 'descanso'; d: Descanso }
  | { tipo: 'obstaculo'; o: Obstaculo }
  | { tipo: 'elevador'; e: Elevador; andar: number };

/** Onde dá para sentar e esperar a hora passar. */
export interface Descanso {
  id: string;
  x: number;
  y: number;
  /** Em que andar fica (sem nada, na rua). */
  andar?: Andar;
  /** É uma cama: dá para dormir até de manhã ou descansar até a noite. */
  cama?: boolean;
}

const ORDEM: Andar[] = ['baixo', 'rua', 'telhado'];
/** A altura de um andar (para a escada saber se sobe ou desce): a sala de um prédio de andares soma o nível dela. */
export const altura = (r: Roma, a: Andar) => {
  if (!ehSala(a)) return ORDEM.indexOf(a);
  const sala = r.salas[a.slice(5)];
  return (sala?.embaixo ? 0 : 1) + (sala?.nivel ?? 0) * 0.01;
};

/** O que dá para usar agora, na frente do gladiador. */
export function pertoRoma(r: Roma, s: EstadoRoma): AlvoRoma | null {
  const frente = { cima: [0, -0.6], baixo: [0, 0.4], esq: [-0.6, 0], dir: [0.6, 0] }[s.dir];
  const fx = s.x + frente[0]!;
  const fy = s.y - 0.3 + frente[1]!;
  let melhor: { d: number; r: AlvoRoma } | null = null;
  const tenta = (d: number, alvo: AlvoRoma, raio = 1.25) => {
    if (d < raio && (!melhor || d < melhor.d)) melhor = { d, r: alvo };
  };
  for (const p of r.pessoas) {
    if (p.inimigo || p.andar !== s.andar || !presente(p, s)) continue;
    const at = s.pessoas[p.id]!;
    tenta(Math.hypot(at.x - fx, at.y - 0.3 - fy), { tipo: 'pessoa', p });
  }
  for (const c of r.coisas) if (c.andar === s.andar && aindaLa(c, s) && (!c.noAlto || alturaDoPulo(s) > 0.2)) tenta(Math.hypot(c.x + 0.5 - fx, c.y + 0.5 - fy), { tipo: 'coisa', c });
  for (const o of r.obstaculos) if (o.andar === s.andar && !aberto(s, o.id)) tenta(Math.hypot(o.x + 0.5 - fx, o.y + 0.5 - fy), { tipo: 'obstaculo', o }, o.fecha ? 1.6 : 1.25);
  for (const g of r.passagens) {
    if (!passagemLivre(r, s, g)) continue;
    for (const [ponta, outra] of [
      [g.a, g.b],
      [g.b, g.a],
    ] as const) {
      // a passagem se usa em cima dela (pisando no bueiro, no pé da escada)
      if (ponta.andar === s.andar) tenta(Math.hypot(ponta.x + 0.5 - s.x, ponta.y + 0.6 - s.y), { tipo: 'passagem', g, sobe: altura(r, outra.andar) > altura(r, ponta.andar) }, 0.9);
    }
  }
  // a escada do andar do meio: o mesmo pé serve para subir e para descer. O botão grande SOBE e a outra
  // direção vem junto, para a tela mostrar o botão de DESCER do lado
  const achado = melhor as { d: number; r: AlvoRoma } | null;
  if (achado?.r.tipo === 'passagem') {
    const a = achado.r;
    const ponta = a.g.a.andar === s.andar && Math.hypot(a.g.a.x + 0.5 - s.x, a.g.a.y + 0.6 - s.y) < 1.2 ? a.g.a : a.g.b;
    for (const g of r.passagens) {
      if (g === a.g || !passagemLivre(r, s, g)) continue;
      for (const [p, o] of [
        [g.a, g.b],
        [g.b, g.a],
      ] as const) {
        if (p.andar !== s.andar || p.x !== ponta.x || p.y !== ponta.y) continue;
        const sobe = altura(r, o.andar) > altura(r, p.andar);
        if (sobe === a.sobe) continue;
        const outra = { g, sobe };
        achado.r = sobe ? { tipo: 'passagem', g, sobe, outra: { g: a.g, sobe: a.sobe } } : { ...a, outra };
      }
    }
  }
  for (const e of r.elevadores ?? []) {
    const k = andarDoElevador(e, s.andar);
    if (k >= 0) tenta(Math.hypot(e.x + (e.w ?? 1) / 2 - fx, e.y + 0.5 - fy), { tipo: 'elevador', e, andar: k });
  }
  for (const d of r.descansos) if ((d.andar ?? 'rua') === s.andar) tenta(Math.hypot(d.x + 0.5 - fx, d.y + 0.5 - fy), { tipo: 'descanso', d });
  // as portas: a do prédio grande leva para a sala; a do pequeno, para dentro (quem já está dentro, só sai andando)
  if (s.andar === 'rua' && !dentroDe(r, s))
    for (const p of r.predios) {
      if (p.tipo === 'casa' || p.tipo === 'fundo' || p.porta === undefined) continue;
      tenta(Math.hypot(p.porta + 0.5 - fx, baseDe(p) - 0.2 - fy), { tipo: 'porta', predio: p });
      // (20/12) a porta dos fundos e a do lado (portasDosFundos.ts) também entram
      for (const q of p.portasDeFora ?? []) tenta(Math.hypot(q.ponto[0] - fx, q.ponto[1] - fy), { tipo: 'porta', predio: p, pelos: q });
    }
  return (melhor as { d: number; r: AlvoRoma } | null)?.r ?? null;
}

/** Usar uma passagem: aparece na outra ponta. */
export function atravessar(s: EstadoRoma, g: Passagem): EstadoRoma {
  const destino = g.a.andar === s.andar && Math.hypot(g.a.x + 0.5 - s.x, g.a.y + 0.6 - s.y) < 1.2 ? g.b : g.a;
  return { ...s, andar: destino.andar, x: destino.x + 0.5, y: destino.y + 0.8, andando: false };
}

/** Entrar num prédio pequeno pela porta: o gladiador passa da soleira e fica lá dentro. */
export function entrarNoPredio(s: EstadoRoma, p: Predio): EstadoRoma {
  if (p.porta === undefined) return s;
  return { ...s, x: p.porta + 0.5, y: baseDe(p) - 1.2, dir: 'cima', andando: false };
}

/** Entrar na sala de um prédio grande e sair dela (de volta na frente da porta). */
export function entrarNaSala(r: Roma, s: EstadoRoma, p: Predio): EstadoRoma {
  const sala = p.sala ? r.salas[p.sala] : undefined;
  if (!sala) return s;
  // (20/12) entrando pela porta dos fundos (ou do lado): aparece lá dentro, na frente da saída dos fundos
  const pelos = s.andar === 'rua' ? p.portasDeFora?.find((q) => Math.hypot(q.rua[0] + 0.5 - s.x, q.rua[1] + 0.8 - s.y) < 1.3) : undefined;
  if (pelos) return { ...s, andar: `sala:${sala.id}`, x: pelos.dentro[0] + 0.5, y: pelos.dentro[1] + 0.8, dir: pelos.lado === 'fundo' ? 'baixo' : pelos.lado === 'leste' ? 'esq' : 'dir', andando: false, vel: { x: 0, y: 0 } };
  return { ...s, andar: `sala:${sala.id}`, x: sala.entrada[0] + 0.5, y: sala.entrada[1] + 0.8, dir: 'cima', andando: false };
}
export function sairDaSala(r: Roma, s: EstadoRoma): EstadoRoma {
  if (!ehSala(s.andar)) return s;
  const id = s.andar.slice(5);
  // a porta de dentro (da ala para a planta, ou da planta para a ala): vai para a outra sala do prédio
  const porta = r.salas[id]?.portas?.find((q) => q.x === Math.floor(s.x) && q.y === Math.floor(s.y - 0.1));
  if (porta) return { ...s, andar: porta.para.andar, x: porta.para.x + 0.5, y: porta.para.y + 0.8, dir: porta.dir, andando: false };
  const p = r.predios.find((x) => x.sala === id);
  if (!p || p.porta === undefined) return s;
  return { ...s, andar: 'rua', x: p.porta + 0.5, y: baseDe(p) + 0.85, dir: 'baixo', andando: false };
}
/** Pisou na saída da sala? */
export const naSaida = (r: Roma, s: EstadoRoma) => ehSala(s.andar) && ladrilho(r, s.andar, s.x, s.y - 0.1) === SALA.SAIDA;

export function marcarVistoRoma(s: EstadoRoma, id: string): EstadoRoma {
  return s.vistos.includes(id) ? s : { ...s, vistos: [...s.vistos, id] };
}

/** Os pedaços do mapa que aparecem na tela (com um pouco de folga). */
export function pedacosVisiveis(cx: number, cy: number, largura: number, alturaTela: number, w = LARGURA, h = ALTURA): [number, number][] {
  const r: [number, number][] = [];
  const x0 = Math.max(0, Math.floor((cx - 1) / PEDACO));
  const y0 = Math.max(0, Math.floor((cy - 1) / PEDACO));
  const x1 = Math.min(Math.ceil(w / PEDACO) - 1, Math.floor((cx + largura + 1) / PEDACO));
  const y1 = Math.min(Math.ceil(h / PEDACO) - 1, Math.floor((cy + alturaTela + 1) / PEDACO));
  for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) r.push([px, py]);
  return r;
}

// ---------------------------------------------------------------------------------------------
// As ferramentas para montar os bairros (o Fórum e a Via Sacra estão em criarRoma.ts).
// ---------------------------------------------------------------------------------------------
export function criarGrade(w: number, h: number, v: number): Uint8Array {
  return new Uint8Array(w * h).fill(v);
}
export function retangulo(g: Uint8Array, w: number, x0: number, y0: number, x1: number, y1: number, v: number) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y * w + x] = v;
}
