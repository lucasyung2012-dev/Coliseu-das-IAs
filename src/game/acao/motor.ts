import { DIFICULDADES, type DificuldadeLuta } from './dificuldade';
import type { DefInimigo } from '../historia/luta';
import { GLADIADORES_ACAO, ordemDaSequencia, type DefGolpe, type Momento, type Quem } from './golpes';
import { ADERECOS, PARADOS, temaDoLugar, type DefAdereco, type TemaArena } from './temas';
import { CHEFES_ACAO, novoChefeFeito, passoFeito } from './chefesAcao';
import { FAMILIAS, familiaDe, passoFamilia } from './familias';
import { passoProprio, type Area } from './ataquesProprios';
import { arenaDe, chaoNos, SOBE_ANDANDO, type Degrau } from './arenas';
import { golpesPesados } from '../historia/golpesPesados';
import type { RitmoPesado } from './pesadosOndas';

/**
 * Uma coisa do cenário que dá para usar batendo nela. MACHUCA DE FORMA JUSTA (28/11/2026, decidido com o Lucas):
 * nada acontece sozinho (quem dispara é você); a explosão e a queda avisam antes (piscam e marcam o chão) e pegam
 * quem estiver perto, INCLUSIVE você, mas em você o dano é a metade (e dá para defender ou esquivar).
 * A fonte, o balde e as flores só curam; a tocha, a lanterna e o espelho só deixam os inimigos tontos.
 */
export interface Adereco {
  id: string;
  /** Na diagonal: a fundura onde a coisa fica no chão. */
  z?: number;
  def: DefAdereco;
  x: number;
  prontoEm: number;
  /** Armado: explode (ou cai) quando chegar a hora, no centro marcado. */
  armadoAte?: number;
  /** O Cassius já empurrou com o golpe forte (a estante cai longe). */
  empurrado?: boolean;
  /** O BARRIL ROLANDO (29/11/2026): sai rolando para o lado do golpe e explode quando encosta num inimigo. */
  rolando?: { vx: number; ate: number; vz?: number };
  /** Onde a coisa fica (o barril volta para cá depois de explodir). */
  origem?: number;
  centro?: number;
  /** A luz acesa (espelho do Gigante): até quando ilumina em volta. */
  luzAte?: number;
}
export const AVISO_ADERECO = 0.7;
export const RECARGA_ADERECO = 9;
/** As coisas do cenário do chefão feito à mão (as dele, se ele tiver; senão, as do lugar dele). */
export function aderecosDoChefe(id: string): Adereco[] {
  const c = CHEFES_ACAO[id]!;
  if (!c.aderecos) return criarAderecos(c.tema);
  return c.aderecos.map(([def, x], k) => ({ id: `adereco-${k}`, def, x, prontoEm: 0 }));
}
/** A LUTA DO LEÃO (29/11/2026): as GRADES dos portões nas pontas (a investida dele termina embaixo) e as flores. */
const GRADE: Adereco['def'] = { nome: 'GRADE DO PORTÃO', efeito: 'cai', desenho: 'grade' };
export function aderecosDoLeao(): Adereco[] {
  return [
    { id: 'adereco-0', def: GRADE, x: 1.4, prontoEm: 0 },
    { id: 'adereco-1', def: ADERECOS.coliseu[0]!, x: 10, prontoEm: 0 },
    { id: 'adereco-2', def: GRADE, x: ARENA.largura - 1.4, prontoEm: 0 },
  ];
}
function criarAderecos(tema: TemaArena): Adereco[] {
  return ADERECOS[tema].map((def, k) => ({ id: `adereco-${k}`, def, x: k === 0 ? 5.5 : 14.5, prontoEm: 0 }));
}

/**
 * A LUTA DE AÇÃO (protótipo 2, 28/11/2026; docs/LUTA-ACAO.md). Câmera de lado, estilo Hollow Knight: o gladiador
 * anda, pula, golpeia em sequência, segura o golpe forte, defende, esquiva, solta o especial e faz os golpes
 * por COMBINAÇÃO (correndo, no ar, esquiva + golpe). Os três gladiadores, com troca (1, 2, 3).
 * Funções puras (o tempo entra pelo `dt`), para dar para testar sem tela.
 *
 * Medidas: a arena tem 20 de largura; o chão é y = 0 e y cresce para cima. Tempo em segundos.
 */

export interface Entrada {
  esq: boolean;
  dir: boolean;
  pular: boolean;
  golpe: boolean;
  defesa: boolean;
  esquiva: boolean;
  especial: boolean;
  /** Trocar de gladiador (o número que foi apertado). */
  troca?: Quem | null;
  /** A ARENA INCLINADA (as Ondas): andar para o fundo e para a frente. */
  cima?: boolean;
  baixo?: boolean;
}
export const SEM_ENTRADA: Entrada = { esq: false, dir: false, pular: false, golpe: false, defesa: false, esquiva: false, especial: false, troca: null };

export const ARENA = { largura: 20 };
const GRAVIDADE = 26;
/**
 * O GOLPE NA HORA (21/12/2026): apertar GOLPE solta o golpe rápido no mesmo quadro; continuar segurando CARREGA
 * (a partir de CARREGAR_DEPOIS depois do aperto, e só quando o golpe rápido acabou); soltar com pelo menos
 * CARGA_MIN de carga = golpe forte. SEGURAR_FORTE: segurando parado por este tempo e soltando, o forte sai com
 * qualquer gladiador (o golpe rápido mais longo da sequência acaba antes).
 */
export const SEGURAR_FORTE = 0.5;
export const CARREGAR_DEPOIS = 0.25;
export const CARGA_MIN = 0.05;
/** Apertou no meio de outro golpe: o aperto fica guardado por este tempo (sai quando o golpe acaba). */
export const GUARDA_APERTO = 0.2;
/**
 * O GOLPE CARREGADO (21/12/2026, o Lucas: "tipo um golpe carregado... e tem que explicar pra cada herói"): segurar
 * GOLPE carrega (o gladiador brilha e a barrinha em cima dele enche); soltar = o golpe carregado de cada um (o
 * Cassius esmaga com o gládio, quebra a guarda e empurra; o Octavius gira o tridente e puxa o inimigo; a lança do
 * Helios vira um raio de luz que vai longe). Quanto mais carga, mais forte, até a barra encher (CARGA_CHEIA).
 * OS LIMITES (o Lucas: "mas vai ficar muito OP não?"): carregando, ele fica parado; apanhou carregando, perde a
 * carga e fica tonto um instante; gasta muito fôlego (dá uns 2 seguidos e precisa respirar); e cheio tira no
 * máximo CARREGADO.max vezes um golpe rápido (3 golpes rápidos tiram quase o mesmo, sem o risco).
 */
export const CARGA_CHEIA = 0.9;
/** CARGA DE BRONZE (Cassius gládio 2): a barra enche mais rápido. */
export const CARGA_CHEIA_BRONZE = 0.6;
export const CARREGADO = {
  /** O dano, em vezes o primeiro golpe da sequência: com um pouquinho de carga e com a barra cheia. */
  min: 1.2,
  max: 2.5,
  /** O fôlego que ele gasta (precisa ter tudo isso para soltar). */
  folego: 40,
  /** Apanhou carregando: fica tonto este tempo. */
  tonto: 0.55,
};
/** A carga (0 a 1) depois de `tempo` segurando. */
export const cargaDe = (tempo: number, cheia = CARGA_CHEIA) => Math.max(0, Math.min(1, tempo / cheia));
/** Defesa (ou esquiva do Octavius) feita até este tempo antes do golpe chegar = perfeita. */
export const JANELA_PERFEITA = 0.18;
export const ANIMO_MAX = 100;
/**
 * O QUE ENCHE O ÂNIMO (20/12/2026, depois dos jogadores de teste: "em 70 s a barra ficou vazia"). A conta é para o
 * especial sair mais ou menos uma vez a cada 30 a 45 s de luta boa: acertar, defender na hora, esquivar perto e até
 * apanhar um pouco (quem apanha fica com raiva). Apertar o especial antes da hora avisa quanto falta.
 */
export const ANIMO_GANHO = {
  acerto: 7,
  /** Golpe que bateu no escudo do inimigo (ele defendeu). */
  defendido: 3,
  bloqueio: 6,
  perfeita: 16,
  /** Esquivou de um golpe de verdade (a esquiva perfeita do Octavius conta como defesa perfeita). */
  esquiva: 6,
  /** Apanhou: um pouco de raiva. */
  apanhou: 5,
};
/** Somar Ânimo (nunca passa do máximo). */
export function ganharAnimo(h: { animo: number }, quanto: number) {
  h.animo = Math.min(ANIMO_MAX, h.animo + quanto);
}
/**
 * O FÔLEGO NO CENTRO DA LUTA (12/12/2026, o Lucas: "o fôlego tem que ser mais importante, mas não quero que um golpe
 * só já tire todo o fôlego"). Pular, esquivar, o golpe forte, o golpe no ar, a investida e segurar um golpe no
 * escudo gastam fôlego. Ele volta rápido quando você para de agir um instante (parado volta mais que andando; no
 * ar e defendendo não volta). Apanhar NÃO gasta fôlego. Se ele acaba, o gladiador fica CANSADO: anda mais devagar,
 * não pula, não esquiva nem dá o golpe forte até o fôlego voltar a uma parte da barra, e a guarda quebra fácil.
 */
export const FOLEGO_MAX = 100;
export const FOLEGO = {
  /** Cada pulo (o segundo pulo do Octavius gasta um pouco menos). */
  pulo: 9,
  puloDuplo: 7,
  /** Cada golpe segurado no escudo ou no espelho (a defesa perfeita não gasta: devolve um pouco). */
  bloqueio: 8,
  perfeita: 6,
  /** Por segundo: parado, andando, cansado (parado ou andando). No ar e defendendo, nada. */
  voltaParado: 36,
  voltaAndando: 24,
  voltaCansado: 22,
  /** Depois de pular, esquivar, golpe forte, no ar, investida ou giro: um instante sem voltar. */
  espera: 0.6,
  /** Cansado: só sai do cansaço com esta parte da barra cheia. */
  descansado: 0.4,
  /** Cansado: anda nesta fração da velocidade. */
  lento: 0.6,
  /** Sem fôlego na defesa: a guarda quebra, passa esta parte do golpe e ele fica tonto este tempo. */
  guardaPassa: 0.5,
  guardaTonto: 0.45,
};
/** O fôlego máximo dele (o PULMÃO DE FERRO das Ondas aumenta). */
export const folegoMaxDe = (h: Heroi) => h.folegoMax ?? FOLEGO_MAX;
export const TROCA_RECARGA = 6;
const RECARGA_REDE = 2.5;

export interface Heroi {
  /** A ARENA NA DIAGONAL: a fundura (0 = na frente, perto da tela). */
  z?: number;
  /** Na diagonal: para onde ele está virado no chão (um vetor de tamanho 1). */
  fx?: number;
  fz?: number;
  /** Preso na rede (ou agarrado): anda devagar até quando. */
  lentoAte?: number;
  quem: Quem;
  x: number;
  y: number;
  vx: number;
  vy: number;
  noChao: boolean;
  pulosNoAr: number;
  dir: 1 | -1;
  vida: number;
  vidaMax: number;
  folego: number;
  /** O fôlego máximo (sem isso, 100; o Pulmão de Ferro das Ondas aumenta). */
  folegoMax?: number;
  /** Ficou sem fôlego: anda devagar e não pula, não esquiva nem dá golpe forte até recuperar (FOLEGO.descansado). */
  cansado?: boolean;
  /** Quando gastou fôlego pela última vez num movimento grande (o fôlego espera um instante para voltar). */
  gastouEm?: number;
  animo: number;
  /**
   * O golpe de agora. `carga`: o GOLPE CARREGADO (21/12/2026), de 0 (um pouquinho) a 1 (cheio), pelo tempo segurando.
   * (As páginas do Cassius e a luz do Helios saíram: o Lucas não entendia. A defesa perfeita agora deixa o inimigo tonto.)
   */
  golpe: null | { momento: Momento; t: number; acertou: string[]; caiu: boolean; carga?: number; passo?: { vx: number; vz: number } };
  comboAte: number;
  comboIndice: number;
  /** Desde quando ele segura o GOLPE (o aperto). */
  segurandoDesde: number | null;
  /** Segurando depois do golpe rápido: desde quando está CARREGANDO o golpe forte. */
  carregandoDesde?: number | null;
  /** Apertou GOLPE no meio de outro golpe: quando (sai assim que o golpe acaba, se for logo). */
  golpeGuardado?: number;
  /** A resposta do golpe rápido deste aperto, que só vai para a memória do inimigo se não virar golpe forte. */
  respostaPendente?: string;
  correndoDesde: number | null;
  defendendo: boolean;
  defesaDesde: number;
  redePronta: number;
  devolverAte: number;
  esquivaDesde: number;
  esquivaAte: number;
  esquivaPronta: number;
  feridoAte: number;
  invulAte: number;
  muralhaAte: number;
  pousouEm: number;
  trocaPronta: number;
  /** A ÁRVORE DE BRONZE (06/12/2026): quando foi a última defesa perfeita (Contra-Golpe do Cassius). */
  perfeitaEm?: number;
  /** Onde a muralha nasceu (sem a Muralha que Anda, ela fica ali) e se ela desaba no fim. */
  muralhaX?: number;
  muralhaDesaba?: boolean;
  /** O eclipse do Helios: até quando dura (o Eclipse Total clareia no fim) e se ele está escondido. */
  eclipseAte?: number;
  /** O desabamento da muralha é o forte (treino O Desabamento: 22) ou o fraco (8). */
  muralhaForte?: boolean;
  eclipseFlash?: boolean;
  escondidoAte?: number;
  /** O PLANO ESCOLHIDO do Octavius: a mira do barril andando, até quando. */
  miraAte?: number;
  miraX?: number;
  /** Na diagonal: a fundura da mira. */
  miraZ?: number;
  /** A ARMADILHA do Octavius: quando dá para deixar outro laço. */
  lacoPronto?: number;
  /** Na diagonal (as Ondas): a fundura onde a muralha nasceu (ela é uma roda de livros em volta dele). */
  muralhaZ?: number;
  /** AS ONDAS (11/12/2026, o Lucas: "só pulava e batia"): a queda do pulo só volta depois disto. */
  quedaPronta?: number;
  /**
   * O ESPECIAL GUARDADO (20/12/2026, o Thiago: "apertei U 4 vezes com ESPECIAL PRONTO na tela"): apertou o especial
   * com o Ânimo cheio enquanto ainda estava tonto de um golpe; o pedido fica valendo até aqui e sai assim que puder.
   */
  especialPedidoAte?: number;
}

/**
 * OS INIMIGOS (28/11/2026, "mais inimigos"): cada um pede um jeito de lutar.
 * - Incinerador: devagar; soco de perto e fogo de longe (pule por cima ou defenda).
 * - Rato de Engrenagem: pequeno e rápido; pula em você (esquive ou bata no ar).
 * - Pretoriano Escudeiro: defende tudo de frente; só quebra com golpe forte, queda, giro, investida,
 *   contra-ataque ou especial (ou batendo nas costas).
 * - Besteiro: fica longe e atira virotes retos (chegue perto, defenda ou pule).
 */
export type TipoInimigo = 'boneco' | 'incinerador' | 'rato' | 'pretoriano' | 'besteiro' | 'leao' | 'fornalha' | 'arquivista' | 'feito' | 'generico';
export const VIDA_INIMIGO: Record<TipoInimigo, number> = { boneco: 999, incinerador: 140, rato: 30, pretoriano: 110, besteiro: 60, leao: 330, fornalha: 380, arquivista: 340, feito: 360, generico: 100 };
/**
 * O ARQUIVISTA SOMBRIO, feito à mão (29/11/2026, o segundo chefão da história). Ele apaga os nomes e se COPIA:
 * - CÓPIAS: some numa nuvem de tinta e aparece em 2, 3 ou 4 lugares (mais a cada fase). Só o VERDADEIRO tem
 *   SOMBRA no chão. Bater numa cópia: ela estoura ("ERA FALSA!"). Bater no verdadeiro: as cópias somem e ele
 *   CANSA. A luz (o LUSTRE ou a TOCHA do cenário) desfaz todas as cópias de perto;
 * - PÁGINAS: três páginas voando reto; as BAIXAS você pula, nas ALTAS você fica no chão;
 * - GAVETAS: marca três lugares no chão e as gavetas de bronze despencam (saia das marcas);
 * - fase 3: APAGÃO: a arena escurece, só a sombra dele aparece, e ele avança no escuro.
 */
export const COPIAS_POR_FASE = [2, 3, 4];
/**
 * A FORNALHA, feita à mão (29/11/2026, o primeiro chefão da história). Ela esquenta sem parar (o CALOR na tela):
 * - BAFO: o chão marca dois lugares e, logo depois, sobe uma coluna de fogo em cada um (saia das marcas);
 * - ROLAR: ela rola pela arena inteira (pule ou esquive);
 * - fase 2: + ONDA DE CALOR pelo chão, dos dois lados (pule);
 * - fase 3: + BRASAS que caem em arco em volta de você, e ela esquenta mais rápido.
 * Quando o calor enche, ela SUPERAQUECE: brilha, avisa e explode em volta (fuja!). Depois da explosão, fica
 * CANSADA (o dano entra 50% mais). Os BARRIS DE ÁGUA da arena esfriam ela na hora (se ela estiver perto) e ela cansa.
 */
export const CALOR_MAX = 100;

/**
 * QUALQUER INIMIGO DA HISTÓRIA NA LUTA DE AÇÃO (28/11/2026, "levar para a história"): o inimigo genérico usa os
 * golpes que ele já tinha na luta antiga. Golpe de corpo vira SOCO de perto, fogo vira TIRO de fogo, investida
 * vira CORRIDA pela arena e finta vira FINTA (avisa e não bate). A vida é a da luta antiga, maior (os golpes da
 * luta de ação tiram menos de cada vez). Escudo gigante = defende de frente, como o Pretoriano.
 */
export interface AtaqueGenerico {
  tipo: 'soco' | 'fogo' | 'investida' | 'finta';
  dano: number;
  aviso: number;
  combo: number;
}
export interface Generico {
  /** A família (familias.ts): o golpe e o jeito que só ela tem. */
  familia?: string;
  defId: string;
  nome: string;
  vel: number;
  tamanho: number;
  escudo: boolean;
  /** Chefão: não fica tonto com golpe comum; cansa depois da corrida e a cada 4 golpes (aí o dano entra 50% mais). */
  chefe: boolean;
  /** Os golpes de cada fase (o chefão troca de fase em `trocas`). */
  fases: AtaqueGenerico[][];
  trocas: number[];
}
export const VIDA_DA_HISTORIA = 3.2;
/** Nas Ondas, a batida (o tempo quase parado quando um golpe pega) dura esta parte da batida da história. */
export const PARADA_NAS_ONDAS = 0.3;

export function inimigoDaHistoria(def: DefInimigo, x: number, id: string, espera = 1.4): Inimigo {
  const forte = Math.max(8, ...def.fases.flatMap((f) => f.ataques.map((a) => a.dano)));
  const i = { ...criarDaHistoria(def, x, id, espera), forcaGolpe: Math.round(forte * 0.9) };
  // OS TRÊS TIPOS DE ATAQUE: o forte e o terrível dele (os golpes das fases são o fraco)
  const gp = golpesPesados(def);
  const k = semente(i) % 100 / 100;
  return {
    ...i,
    pesados: {
      forte: { nome: gp.forte.nome, dano: Math.max(5, Math.round(gp.forte.dano * 0.65)), aviso: Math.max(0.75, Math.min(1.2, gp.forte.sinalMs / 1000)) },
      terrivel: { nome: gp.terrivel.nome, dano: Math.max(8, Math.round(gp.terrivel.dano * 0.65)), aviso: Math.max(1.2, Math.min(1.6, gp.terrivel.sinalMs / 1000)) },
    },
    forteEm: espera + PESADO.forte.primeiro + k * PESADO.forte.varia,
    terrivelEm: espera + PESADO.terrivel.primeiro + k * PESADO.terrivel.varia,
  };
}
/**
 * OS TRÊS TIPOS DE ATAQUE NA LUTA (21/12/2026, golpesPesados.ts). Os golpes de sempre são o FRACO. De vez em quando
 * (e sempre que ele LÊ você: a memória), ele solta:
 * - o ATAQUE FORTE: para, brilha AMARELO por `aviso` e dá um passo com o golpe. A defesa comum quebra; a defesa
 *   na hora certa (perfeita) segura e deixa ele tonto; a esquiva passa;
 * - o GOLPE TERRÍVEL: para, brilha VERMELHO (com som) e bate no chão em volta. Não dá para defender: só pular
 *   (ou esquivar). Contra quem fica pulando, o terrível pega no ar também (aí só esquivando ou saindo de perto).
 *   Depois ele fica CANSADO um tempo (a hora do golpe carregado).
 * Nas Ondas, os comuns soltam sozinhos no ritmo da onda (pesadosOndas.ts: sem terrível nas primeiras, um pesado de
 * cada vez na arena); os chefões têm os seus (pesadosChefes.ts: o terrível avisa mais, pega mais longe e cansa mais).
 */
export const PESADO = {
  forte: { primeiro: 7, cada: 10, varia: 3, avisoLido: 0.55, ataca: 0.25, alcance: 2.1, chega: 3.2, passo: 7 },
  terrivel: { primeiro: 18, cada: 24, varia: 6, ataca: 0.3, raio: 3.4, raioAlto: 2.6, altura: 0.9, cansa: 1.8, chega: 4.2 },
  /** Na primeira luta da História: sem terrível, e o forte bem de vez em quando. */
  comecoForte: 14,
  /** Ninguém solta dois golpes pesados colados. */
  entre: 3,
};
function criarDaHistoria(def: DefInimigo, x: number, id: string, espera: number): Inimigo {
  // O Leão Mecânico tem a versão de ação feita à mão (bote, rugido, investida, garra que quebra).
  if (def.id === 'fornalha') return novaFornalha(x, id, espera);
  if (def.id === 'arquivista') return novoArquivista(x, id, espera);
  if (CHEFES_ACAO[def.id]) return novoChefeFeito(def.id, x, id, espera);
  if (def.id === 'leao-mecanico') return { ...novoInimigo('leao', x, id, espera), fase: 0, garraDano: 0, garraQuebrada: false };
  const fases = def.fases.map((f) =>
    f.ataques.map((a) => ({
      tipo: a.tipo === 'corpo' ? ('soco' as const) : a.tipo,
      dano: Math.max(5, Math.round(a.dano * 0.9)),
      aviso: Math.max(0.45, Math.min(1, a.sinalMs / 1000)),
      combo: Math.max(1, a.combo ?? 1),
    })),
  );
  const vida = Math.round(def.vida * VIDA_DA_HISTORIA);
  return {
    ...novoInimigo('generico', x, id, espera),
    vida,
    vidaMax: vida,
    fase: 0,
    gen: { defId: def.id, nome: def.nome, vel: def.chefao ? 1.8 : 1.5, tamanho: def.chefao ? 3.2 : 2, escudo: !!def.escudoGigante, chefe: !!def.chefao, fases, trocas: def.trocaDeFase ?? [], familia: def.chefao ? undefined : familiaDe(def.id) },
  };
}
/**
 * O CHEFÃO: o LEÃO MECÂNICO (28/11/2026). Três fases (troca em 66% e 33% da vida):
 * - fase 1: GARRA (de perto) e BOTE (pula onde você estava; a marca aparece no chão);
 * - fase 2: + RUGIDO (ondas pelo chão dos dois lados: pule!) e INVESTIDA (atravessa a arena);
 * - fase 3: + FOGO DO PEITO (três bolas em alturas diferentes), e tudo mais rápido.
 * Depois do bote e da investida ele fica CANSADO (aberto: o dano entra 50% mais forte).
 * A GARRA quebra: 60 de dano de frente nela e ele perde esse golpe. Ele não fica tonto com golpe comum.
 */
export const DANO_PARA_QUEBRAR_GARRA = 60;
/** As ondas da arena de treino. */
export const ONDAS: TipoInimigo[][] = [['incinerador'], ['rato', 'rato', 'rato'], ['pretoriano', 'besteiro']];
/** Os golpes que quebram a guarda do Pretoriano. */
const QUEBRA_GUARDA = new Set(['forte', 'ar', 'giro', 'correndo', 'devolver', 'especial']);

export function novoInimigo(tipo: TipoInimigo, x: number, id: string, espera = 1.2): Inimigo {
  return { id, tipo, x, y: 0, vx: 0, vy: 0, dir: -1, vida: VIDA_INIMIGO[tipo], vidaMax: VIDA_INIMIGO[tipo], estado: 'anda', estadoAte: espera, ataque: null, acertou: false, vez: 0, presoAte: 0, cego: 0, apanhouEm: -9 };
}

export interface Inimigo {
  /** A ARENA NA DIAGONAL: a fundura (0 = na frente). */
  z?: number;
  /** Na diagonal: para onde ele está indo (a frente dele, no chão). Fica parado durante o golpe (a investida vai reto). */
  eixo?: { x: number; z: number };
  /** Na diagonal: o lugar onde ele espera a vez (em volta do gladiador). */
  vaga?: { x: number; z: number };
  id: string;
  tipo: TipoInimigo;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: 1 | -1;
  vida: number;
  vidaMax: number;
  estado: 'anda' | 'aviso' | 'ataca' | 'atordoado' | 'morto';
  estadoAte: number;
  ataque: 'soco' | 'fogo' | 'pulo' | 'lanca' | 'virote' | 'garra' | 'bote' | 'rugido' | 'investida' | 'fogo3' | 'finta' | 'bafo' | 'rolar' | 'brasas' | 'explosao' | 'onda' | 'paginas' | 'gavetas' | 'copias' | 'apagao' | null;
  /** Só a Fornalha: o calor, quando explode e os lugares marcados do bafo. */
  calor?: number;
  superAte?: number;
  alvos?: number[];
  /** Na diagonal: a fundura de cada marca. */
  alvosZ?: number[];
  /** Só o Arquivista: se é uma CÓPIA (ilusão, sem sombra) e até quando dura o apagão. */
  copia?: boolean;
  apagaoAte?: number;
  /** Os chefões feitos à mão (chefesAcao.ts): quem é, o golpe de agora, um medidor, um relógio, o raio que varre e o desenho da cópia. */
  chefe?: string;
  golpe?: string;
  medidor?: number;
  ate?: number;
  /** Escondido (mergulhado, sumido no escuro): não aparece e não apanha; a sombra fica em alvoX. */
  escondido?: boolean;
  varre?: { x: number; vx: number; ate: number; alto: boolean; dano: number; acertou: boolean; forma: string };
  forma?: string;
  /** Só o chefão: a fase (0, 1, 2), quanto a garra já apanhou, se quebrou e onde o bote vai cair. */
  fase?: number;
  garraDano?: number;
  garraQuebrada?: boolean;
  alvoX?: number;
  /** Na diagonal: a fundura do alvoX (a sombra que anda no chão). */
  alvoZ?: number;
  noAr?: boolean;
  /** Só o inimigo genérico (vindo da história): os golpes dele e quantos golpes ainda faltam no combo. */
  gen?: Generico;
  comboResta?: number;
  acertou: boolean;
  vez: number;
  /** Preso na rede até quando. */
  presoAte: number;
  /** Quantos ataques ainda vai errar (cego pelo lampejo ou pelo eclipse). */
  cego: number;
  /** Quando apanhou (para piscar). */
  apanhouEm: number;
  /** O ÚLTIMO RECURSO da família (familias.ts): quantos golpes faltam (0 = já usou; sem isso = ainda não). */
  ultimo?: number;
  /** Só o Leão: a PLATEIA (0 a 100), o último evento que ela viu e se os filhotes já saíram. */
  plateia?: number;
  vistoEv?: number;
  filhotes?: boolean;
  /** PONTO FRACO (Cassius): este tonto já deu a engrenagem a mais (o fim do tonto em que deu). */
  pontoEm?: number;
  /** GOLPE CARREGADO (Cassius): o escudo dele quebrou. */
  semEscudo?: boolean;
  /** O ATAQUE PRÓPRIO (ataquesProprios.ts, só nas Ondas): o desenho no chão, quando pode de novo e para onde corre. */
  areas?: Area[];
  proprioPronto?: number;
  corre?: { x: number; z: number };
  /** O golpe mais forte dele na história (já com a força da onda): a base do dano do ataque próprio. */
  forcaGolpe?: number;
  /** A posição dele na lista das Ondas e o tamanho da lista (a curva do aviso). */
  lista?: [number, number];
  /** Nas Ondas: segundos a mais (ou a menos) no aviso do ataque próprio (o acerto de cada um, ondasColiseu.ts). */
  avisoMais?: number;
  /** A vida dele já foi ajustada pela dificuldade (FÁCIL ou DIFÍCIL). */
  difVida?: boolean;
  /**
   * Nas Ondas: quanto TUDO que ele faz machuca (o golpe, o golpe da família, o ataque próprio, os tiros dele),
   * em relação aos números da história. A curva das Ondas (ondasColiseu.ts) acerta isto onda a onda.
   */
  danoMult?: number;
  /**
   * A VEZ DE ATACAR nas Ondas (11/12/2026): até quando ele tem a vez, se já usou (atacou) e até quando descansa
   * depois (aí a vez vai para outro). Sem a vez, ele ronda em volta do gladiador, longe.
   */
  vezAte?: number;
  vezUsou?: boolean;
  descansaAte?: number;
  /** OS TRÊS TIPOS DE ATAQUE (golpesPesados.ts): o ataque forte (amarelo) e o golpe terrível (vermelho) dele. */
  pesados?: { forte: Pesado; terrivel: Pesado };
  /** O forte ou o terrível de agora: o aviso (brilhando, parado) e depois o golpe. `alto`: pega também no ar. */
  pesado?: { tipo: 'forte' | 'terrivel'; fase: 'aviso' | 'ataca'; ate: number; acertou: boolean; alto?: boolean; dano: number; raio?: number };
  /** Quando ele pode soltar o próximo forte e o próximo terrível sozinho (sem ser resposta à memória). */
  /** ABERTO até: tonto de verdade (defesa na hora certa, cansado do terrível): aí nem o golpe lido ele defende. */
  abertoAte?: number;
  forteEm?: number;
  terrivelEm?: number;
  /**
   * Nas Ondas (pesadosOndas.ts): o ritmo do forte e do terrível dele sozinho naquela onda (sem o campo, nas Ondas
   * ele só solta o pesado respondendo à memória). `pesadoDesde`: quando ele entrou na arena (o relógio começa aí).
   */
  ritmoPesado?: { forte?: RitmoPesado; terrivel?: RitmoPesado };
  pesadoDesde?: number;
  /** Os CHEFÕES das Ondas (pesadosChefes.ts): o ritmo do forte e do terrível em cada fase (no lugar de `ritmoPesado`). */
  ritmoFases?: { forte?: RitmoPesado; terrivel?: RitmoPesado }[];
}
/** O ataque forte ou o golpe terrível de um inimigo, já na luta de ação. */
export interface Pesado {
  nome: string;
  dano: number;
  /** Segundos brilhando antes de bater. */
  aviso: number;
  /** Só o terrível dos chefões das Ondas (pesadosChefes.ts): o círculo no chão e quanto tempo fica cansado depois. */
  raio?: number;
  cansa?: number;
}

export interface Projetil {
  /** A ARENA NA DIAGONAL: a fundura e a velocidade para o fundo. */
  z?: number;
  vz?: number;
  id: number;
  tipo: 'fogo' | 'rede' | 'arpao' | 'raio' | 'barril' | 'virote' | 'onda' | 'brasa' | 'pagina' | 'tiro';
  x: number;
  y: number;
  vx: number;
  vy: number;
  dano: number;
  de: 'inimigo' | 'heroi';
  /** Até onde vai (distância que falta). */
  resta: number;
  /** O tiro dos chefões feitos à mão: o desenho, se cai (gravidade) e se é fogo (o espelho devolve). */
  forma?: string;
  gravidade?: number;
  fogo?: boolean;
  /** A rede: quem leva fica lento. */
  prende?: boolean;
  /** A PÁGINA VOADORA do Cassius: o inimigo que ela persegue. */
  persegue?: string;
  /** Saiu do GOLPE CARREGADO com esta carga (0 a 1): o arpão do Octavius bate com a força dela. */
  carga?: number;
  acertou: string[];
}

/** Um evento do fundo: um CORREDOR atravessa a arena (pule) ou coisas CAEM nas marcas (saia). Pega todo mundo. */
export interface EventoFundo {
  tipo: 'corredor' | 'chuva';
  forma: string;
  texto: string;
  /** Quando acontece (antes disso, é o aviso). */
  em: number;
  alvos?: number[];
  /** Na diagonal: a fundura de cada marca. */
  alvosZ?: number[];
  corredor?: { x: number; vx: number; acertou: string[] };
  dano: number;
}
const FUNDO: Partial<Record<TemaArena, Omit<EventoFundo, 'em' | 'alvos' | 'corredor'>>> = {
  coliseu: { tipo: 'corredor', forma: 'leao', texto: 'O PORTÃO DO FUNDO ABRIU: UM LEÃO VEM AÍ! PULE!', dano: 16 },
  biblioteca: { tipo: 'chuva', forma: 'gaveta', texto: 'A ESTANTE DO FUNDO VAI DESABAR! SAIA DAS MARCAS!', dano: 15 },
  porto: { tipo: 'chuva', forma: 'bola', texto: 'O NAVIO LÁ ATRÁS DISPAROU! SAIA DAS MARCAS!', dano: 16 },
  navio: { tipo: 'corredor', forma: 'onda', texto: 'ONDA GIGANTE NO CONVÉS! PULE!', dano: 14 },
  telhados: { tipo: 'chuva', forma: 'pedra', texto: 'TELHAS ESCORREGANDO DO TELHADO! SAIA DAS MARCAS!', dano: 12 },
  subterraneo: { tipo: 'chuva', forma: 'pedra', texto: 'O TETO ESTÁ DESMORONANDO! SAIA DAS MARCAS!', dano: 14 },
  rua: { tipo: 'corredor', forma: 'carroca', texto: 'UMA CARROÇA DESGOVERNADA! PULE!', dano: 15 },
  forum: { tipo: 'chuva', forma: 'pedra', texto: 'A ESTÁTUA DO FUNDO RACHOU! SAIA DAS MARCAS!', dano: 15 },
  templo: { tipo: 'chuva', forma: 'fogo', texto: 'O BRASEIRO DO TEMPLO TRANSBORDOU! SAIA DAS MARCAS!', dano: 13 },
  aqueduto: { tipo: 'chuva', forma: 'agua', texto: 'A ÁGUA DO ARCO VAI CAIR! SAIA DAS MARCAS!', dano: 13 },
};
const AVISO_FUNDO = 1.5;

/** O fundo mexe na luta: avisa, depois o corredor atravessa (ou as coisas caem) e pega gladiador e inimigos. */
function passoFundo(s: EstadoAcao, dt: number) {
  const leao = s.inimigos.some((i) => i.tipo === 'leao' && i.estado !== 'morto');
  const def0: Omit<EventoFundo, 'em' | 'alvos' | 'corredor'> | undefined = leao ? { tipo: 'chuva', forma: 'pedra', texto: 'A ARQUIBANCADA TREMEU: PEDRAS! SAIA DAS MARCAS!', dano: 14 } : FUNDO[s.tema];
  // AS ONDAS (11/12/2026, o Lucas: "por que o Leão aparece em toda onda?"): o leão que atravessa a arena é da luta
  // do Leão; nas Ondas ele só vem na onda dele (com o portão da jaula), não correndo em toda onda
  const def = s.semFim && def0?.forma === 'leao' ? undefined : def0;
  if (!def || s.naoPerde) return;
  // no respiro do começo o cenário também espera (o próximo evento vem depois dele)
  if (s.preparoAte !== undefined && s.t < s.preparoAte && !s.fundo?.atual) {
    if (s.fundo) s.fundo.proximo = Math.max(s.fundo.proximo, s.preparoAte + 2);
    return;
  }
  const h = s.heroi;
  const chefao = s.inimigos.some((i) => i.estado !== 'morto' && (i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' || i.gen?.chefe));
  s.fundo = s.fundo ?? { proximo: 9 };
  const f = s.fundo;
  if (!f.atual) {
    if (s.t < f.proximo) return;
    const ev: EventoFundo = { ...def, em: s.t + AVISO_FUNDO };
    if (def.tipo === 'chuva') {
      const lado = s.seq % 2 ? 2.6 : -2.6;
      ev.alvos = [h.x, h.x + lado, h.x - lado * 1.8].map((x) => Math.max(1, Math.min(ARENA.largura - 1, x)));
      ev.alvosZ = zDasMarcas(ev.alvos);
    } else {
      const daEsquerda = h.x > ARENA.largura / 2;
      ev.corredor = { x: daEsquerda ? -1.5 : ARENA.largura + 1.5, vx: daEsquerda ? 10 : -10, acertou: [] };
    }
    f.atual = ev;
    evento(s, 'fundo', h.x, 3, undefined, def.forma);
    return;
  }
  const ev = f.atual;
  if (s.t < ev.em) return;
  const golpe: DefGolpe = { nome: ev.forma, dano: ev.dano, alcance: 0, antes: 0, ativo: 0, depois: 0, empurra: 5, atordoa: 1, folego: 0 };
  if (ev.tipo === 'chuva') {
    (ev.alvos ?? []).forEach((x, k) => {
      const z = ev.alvosZ?.[k];
      evento(s, ev.forma === 'fogo' || ev.forma === 'agua' ? 'pilar' : 'cai', x, 0, 1.1, ev.forma, z);
      if (naMarca(s, x, z, 1.1) && h.y < 2.4) golpearHeroi(s, ev.dano, x, ev.forma === 'fogo');
      // nas Ondas, o que cai do fundo só pega o gladiador (os inimigos não se machucam uns aos outros)
      if (!s.semFim)
        for (const i of s.inimigos)
          if (i.estado !== 'morto' && i.tipo !== 'boneco' && (z !== undefined && s.profundo ? Math.hypot(i.x - x, (i.z ?? 0) - z) : Math.abs(i.x - x)) < 1.1) bater(s, i, golpe, 'cenario', Math.sign(i.x - x || 1), false);
    });
    f.atual = undefined;
  } else if (ev.corredor) {
    const c = ev.corredor;
    c.x += c.vx * dt;
    if (!c.acertou.includes('heroi') && Math.abs(h.x - c.x) < 0.8 && h.y < 1.2) {
      c.acertou.push('heroi');
      golpearHeroi(s, ev.dano, c.x - Math.sign(c.vx), false);
    }
    for (const i of s.inimigos) {
      if (s.semFim || i.estado === 'morto' || i.tipo === 'boneco' || c.acertou.includes(i.id) || Math.abs(i.x - c.x) > 0.9 || i.y > 1.2) continue;
      c.acertou.push(i.id);
      bater(s, i, golpe, 'cenario', Math.sign(c.vx), false);
    }
    if (c.x < -2 || c.x > ARENA.largura + 2) f.atual = undefined;
  }
  if (!f.atual) f.proximo = s.t + (chefao ? 17 : 13) + (s.seq % 4);
}

export interface EventoAcao {
  id: number;
  t: number;
  tipo: 'acerto' | 'dano' | 'bloqueio' | 'perfeito' | 'esquivou' | 'pesado' | 'descarregou' | 'tonto' | 'especial' | 'reflexo' | 'caiu' | 'golpe' | 'impacto' | 'preso' | 'puxou' | 'cego' | 'errou' | 'troca' | 'pousou' | 'defendeu' | 'onda' | 'fase' | 'quebrou' | 'cansado' | 'finta' | 'cura' | 'clarao' | 'queda' | 'explosao' | 'armado' | 'pilar' | 'superaquecida' | 'esfriou' | 'falsa' | 'achou' | 'sumiu' | 'gaveta' | 'apagao' | 'cai' | 'bateu' | 'escuro' | 'batida' | 'roubou' | 'peca' | 'empurrou' | 'fisgou' | 'acendeu' | 'fundo' | 'rolou' | 'disparou' | 'plateia' | 'grade' | 'ultimo' | 'contra' | 'ponto' | 'derrubou' | 'laco' | 'escorregou' | 'gancho' | 'quicou' | 'costas' | 'desabou' | 'carregou' | 'meta' | 'semfolego' | 'guarda' | 'emblema' | 'semanimo' | 'espera';
  x: number;
  y: number;
  /** Na diagonal: a fundura onde aconteceu. */
  z?: number;
  valor?: number;
  texto?: string;
}

/**
 * A MEMÓRIA DO INIMIGO (refeita em 21/12/2026, o Lucas: "a ideia é boa, mas a execução não ficou tão boa: dá para
 * atacar das 3 maneiras e ele esquece, ou ficar spamando que dá só um pouquinho menos de dano"). Agora:
 * - ele lembra de cada golpe por MEMORIA.lembra segundos (esquece com o TEMPO, não trocando de golpe);
 * - o mesmo golpe MEMORIA.repete vezes nesse tempo (ou golpes no ar seguidos, ou golpes carregados seguidos) =
 *   ele LEU você: responde com o ATAQUE FORTE (amarelo); contra golpes no ar, com o GOLPE TERRÍVEL que pega no ar;
 * - nada de dano menor nem aviso escrito na tela: o que se vê é o inimigo brilhando.
 * - logo depois de ler, ele DEFENDE esse golpe por MEMORIA.defende segundos (a faísca do escudo), mesmo zonzo de
 *   apanhar: é isso que acaba com o "ficar apertando" (antes o inimigo ficava preso, tonto, levando golpe atrás de golpe);
 *   aberto de verdade (defesa na hora certa, cansado do terrível) ele não defende nada;
 * - leu o MESMO golpe de novo logo depois (quem continua repetindo): a resposta vira o GOLPE TERRÍVEL.
 * `vistos`: quando cada golpe foi usado (os que ainda estão na memória). `resposta`: a resposta que ele vai dar.
 * `lido`: o último golpe que ele leu e até quando ainda lembra disso.
 */
export interface Memoria {
  vistos: Record<string, number[]>;
  resposta?: { tipo: 'forte' | 'terrivel'; alto?: boolean; ate: number };
  lido?: { golpe: string; desde: number; ate: number };
}
export const MEMORIA = {
  lembra: 5.5,
  lembraAnotar: 3.5,
  /** Quantas vezes o mesmo golpe (a sequência inteira conta uma vez) para ele ler. O golpe carregado: 2. */
  repete: 3,
  repeteCarregado: 2,
  respostaDura: 4,
  /** Logo depois de ler um golpe, ele defende esse golpe por este tempo (a faísca do escudo; tonto, não defende). */
  defende: 3,
};

export interface EstadoAcao {
  t: number;
  /** A ARENA DESTA LUTA (arenas.ts): a largura, os degraus do chão e o nome do lugar. Sem isso, 20 e chão reto. */
  largura?: number;
  degraus?: Degrau[];
  nomeArena?: string;
  heroi: Heroi;
  inimigos: Inimigo[];
  projeteis: Projetil[];
  eventos: EventoAcao[];
  seq: number;
  memoria: Memoria;
  /** Nas Ondas: até quando a arena inteira espera para o próximo forte e para o próximo terrível (pesadosOndas.ts). */
  pesadoArena?: { forte: number; terrivel: number; fim?: number };
  fim: null | 'vitoria' | 'derrota';
  antes: Entrada;
  /** Em que onda está (0, 1, 2) e quando chega a próxima. */
  onda: number;
  proximaOndaEm: number | null;
  /** Treino com ondas, o chefão, ou uma luta da história. */
  modo: 'ondas' | 'chefe' | 'historia';
  /** Quem pode entrar na arena (a troca só vale para estes). */
  equipe: Quem[];
  /** Os atributos do save: o dano do gladiador e quanto ele aguenta. */
  mult: { dano: number; defesa: number };
  /** A ÁRVORE da forja (historia/arvore.ts): o nível e os poderes de cada gladiador. */
  arvore?: Partial<Record<Quem, { nivel: number; poderes: string[] }>>;
  /** AS PEÇAS NO CHÃO (29/11/2026): caem de quem cai; passando perto, vêm até você. E quantas você já pegou. */
  pecas?: { id: number; x: number; y: number; vx: number; vy: number }[];
  /** O FUNDO QUE MEXE NA LUTA (29/11/2026): o próximo evento do cenário de trás e o de agora. */
  fundo?: { proximo: number; atual?: EventoFundo };
  /**
   * O RESPIRO DEPOIS DA APRESENTAÇÃO (20/12/2026, o Thiago: "-11 nos primeiros 3 s na Fornalha"): até aqui os
   * inimigos ficam parados esperando (não andam nem atacam); o gladiador já pode se mexer.
   */
  preparoAte?: number;
  /** O CHÃO EM BRASA (o fogo do Leão na fase 3): queima quem pisa, de `desde` até `ate`. */
  chamas?: { x: number; desde: number; ate: number; z?: number }[];
  pegas?: number;
  /** OS EMBLEMAS NA LUTA (16/12/2026): quando cada emblema mostrou o aviso por último (para não piscar a toda hora). */
  emblemaEm?: Record<string, number>;
  /** A ÁRVORE DE BRONZE (06/12/2026): os laços no chão (Armadilha), o chão molhado (Âncora do Porto), as luzes
   *  acesas (Acender: quem está perto fica lento) e a sombra parada (Sombra Falsa). */
  lacos?: { x: number; ate: number }[];
  molhadoAte?: number;
  luzes?: { x: number; ate: number }[];
  sombraFalsa?: { x: number; ate: number };
  /** OS TREINOS DA FORJA (06/12/2026): quem cai levanta de novo (os moldes de como eram no começo). */
  renasce?: Inimigo[];
  /** Treino de golpe final: o ânimo enche sozinho (dá para tentar de novo logo). */
  animoLivre?: boolean;
  /**
   * AS ONDAS DO COLISEU (06/12/2026): a luta sem fim. A fila das próximas ondas (a primeira já está na arena);
   * cada uma vencida, a próxima entra pelo lado mais longe do gladiador, e ele recupera um pouco de vida.
   * A luta só acaba quando ele cai; `onda` conta quantas ele já venceu.
   */
  semFim?: Inimigo[][];
  /**
   * OS REFORÇOS (20/12/2026, a onda de treino mais fácil): quem ainda vai entrar nesta onda. Entra um quando só
   * sobra um de pé (o treino começa com dois fracos e depois chega mais um).
   */
  reforcos?: Inimigo[];
  /**
   * A ARENA INCLINADA (06/12/2026, o Lucas: "estilo Minecraft Dungeons, mas pouco inclinado"). Só nas Ondas:
   * o chão tem FUNDURA (de 0, na frente, até este número, lá no fundo). Dá para andar para cima e para baixo;
   * um golpe de perto só pega quem está na mesma linha (mais ou menos), então dá para sair da frente andando.
   */
  profundo?: number;
  /** Quantas ondas do fim da fila se repetem quando ela acaba (sem isso, as últimas 10). */
  semFimVolta?: number;
  /** As coisas da arena de cada onda (a do chefão traz as dele); -1 = a arena de sempre. */
  semFimCenas?: Record<number, { aderecos: Adereco[]; escuro: boolean }>;
  /**
   * O INTERVALO (11/12/2026, o Lucas: "uma pausa de 5 em 5 ondas"): a arena para depois da onda 5, 10, 15...
   * (o treino conta como a 1). A próxima onda só entra quando o jogador escolhe uma vantagem (ondasColiseu.ts).
   */
  intervalo?: { onda: number; desde: number };
  /** As vantagens escolhidas nos intervalos desta ida (valem até o fim dela). */
  vantagens?: string[];
  /** Luta de treino: não dá para perder (a vida não passa de 1). */
  naoPerde: boolean;
  /** A primeira luta da História (COMECO): o inimigo não aprende e qualquer defesa guarda página. */
  comeco?: boolean;
  /** A DIFICULDADE DAS LUTAS (dificuldade.ts): sem isso, NORMAL. A tela põe a escolhida quando a luta começa. */
  dificuldade?: DificuldadeLuta;
  /** Luta no escuro (o Helios enxerga melhor). */
  escuro: boolean;
  /** O lugar da arena e as coisas do cenário que dá para usar. */
  tema: TemaArena;
  aderecos: Adereco[];
  /** A "batida": o jogo quase para por um instante quando um golpe acerta (dá peso ao golpe). */
  paradaAte: number;
  /** Golpes seguidos sem apanhar (o COMBO na tela). */
  combo: number;
  comboAte: number;
}

const def = (h: Heroi) => GLADIADORES_ACAO[h.quem];

/** O inimigo vivo mais perto do gladiador (quem dá a resposta da memória). */
function maisPerto(s: EstadoAcao): Inimigo | undefined {
  const h = s.heroi;
  let melhor: Inimigo | undefined;
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || i.tipo === 'boneco' || i.copia || !i.pesados) continue;
    if (!melhor || noChao(i, h) < noChao(melhor, h)) melhor = i;
  }
  return melhor;
}
/** O terrível do chefão pode vir agora? (a arena não espera outro terrível e já faz um tempo do último pesado) */
function vezDoTerrivelDoChefe(s: EstadoAcao, respostaNoAr = false): boolean {
  const a = s.pesadoArena;
  return !a || ((respostaNoAr || s.t >= a.terrivel) && s.t >= (a.fim ?? 0) + PESADO.entre);
}
/** Até onde o terrível pega no chão (o círculo vermelho): o do chefão é maior; no ar, menor. */
export function raioDoTerrivel(p: NonNullable<Inimigo['pesado']>): number {
  return p.raio ?? (p.alto ? PESADO.terrivel.raioAlto : PESADO.terrivel.raio);
}
/**
 * O ATAQUE FORTE E O GOLPE TERRÍVEL (PESADO). Roda antes do jeito de cada um: começa quando ele está andando (entre
 * um golpe e outro) e perto o bastante; no meio do pesado, só ele manda. Devolve se cuidou do inimigo neste passo.
 */
function passoPesado(s: EstadoAcao, i: Inimigo, dist: number): boolean {
  if (!i.pesados || i.copia || i.tipo === 'boneco') return false;
  const h = s.heroi;
  const p = i.pesado;
  if (p) {
    // derrubado por outra coisa (rede, laço, chão molhado, clarão, defesa perfeita): o golpe pesado acabou
    if (i.estado === 'atordoado' || i.estado === 'morto' || s.t < i.presoAte) {
      i.pesado = undefined;
      return false;
    }
    if (p.fase === 'aviso') {
      i.vx = 0;
      i.dir = h.x < i.x ? -1 : 1;
      if (s.t < p.ate) return true;
      p.fase = 'ataca';
      i.estado = 'ataca';
      p.ate = s.t + (p.tipo === 'forte' ? PESADO.forte.ataca : PESADO.terrivel.ataca);
      i.estadoAte = p.ate;
      if (p.tipo === 'terrivel') evento(s, 'impacto', i.x, 0, raioDoTerrivel(p), undefined, i.z);
    }
    // o forte dá um passo com o golpe (até encostar)
    if (p.tipo === 'forte') i.vx = dist > 1.3 && !p.acertou ? i.dir * PESADO.forte.passo : 0;
    if (!p.acertou) {
      const dx = (h.x - i.x) * i.dir;
      const pega =
        p.tipo === 'forte'
          ? (s.profundo ? pertoNoChao(s, i, PESADO.forte.alcance) : dx > -0.3 && dx < PESADO.forte.alcance) && h.y < 1.5
          : (s.profundo ? pertoNoChao(s, i, raioDoTerrivel(p)) : Math.abs(h.x - i.x) < raioDoTerrivel(p)) && (p.alto || h.y < PESADO.terrivel.altura);
      if (pega) {
        p.acertou = true;
        golpearHeroi(s, p.dano, i.x, false, i, p.tipo);
        if ((i.estado as Inimigo['estado']) === 'morto' || !i.pesado) return true;
      }
      // o terrível é uma pancada só (no instante do impacto): quem estava no ar (ou longe) nessa hora escapou
      if (p.tipo === 'terrivel') p.acertou = true;
    }
    if (s.t >= p.ate) {
      i.pesado = undefined;
      i.ataque = null;
      i.vx = 0;
      if (p.tipo === 'terrivel') {
        // CANSADO depois do terrível: a hora do golpe carregado
        i.estado = 'atordoado';
        i.estadoAte = s.t + (i.pesados.terrivel.cansa ?? PESADO.terrivel.cansa);
        i.abertoAte = i.estadoAte;
        evento(s, 'cansado', i.x, 3);
      } else {
        i.estado = 'anda';
        i.estadoAte = s.t + 0.7;
      }
    }
    return true;
  }
  // começar um agora?
  // (os morcegos das Ondas voam baixo o tempo todo: soltam o pesado lá mesmo)
  const voando = i.y > 0.05 && !(s.semFim && i.gen?.familia === 'morcego' && !i.golpe);
  if (i.estado !== 'anda' || i.golpe || i.escondido || voando || s.t < i.presoAte || i.superAte !== undefined) return false;
  if (s.inimigos.some((o) => o !== i && o.pesado && o.estado !== 'morto')) return false;
  // (os chefões das Ondas: o ritmo da fase em que estão; o terrível fica mais frequente a cada fase)
  const rp = !s.semFim ? undefined : i.ritmoFases ? i.ritmoFases[Math.max(0, Math.min(i.ritmoFases.length - 1, i.fase ?? 0))] : i.ritmoPesado;
  if (rp && i.pesadoDesde === undefined) {
    // NAS ONDAS: o relógio do forte e do terrível dele começa quando ele entra (cada um num tempo um pouco diferente)
    const k0 = (semente(i) % 100) / 100;
    i.pesadoDesde = s.t;
    i.forteEm = rp.forte ? s.t + rp.forte.primeiro + k0 * 4 : undefined;
    i.terrivelEm = rp.terrivel ? s.t + rp.terrivel.primeiro + k0 * 6 : undefined;
  }
  // com o chefão na arena, o terrível é só dele (a hora dele): os comuns ficam no forte
  const chefeNaArena = !!rp && !i.ritmoFases && s.inimigos.some((o) => o.ritmoFases && o.estado !== 'morto');
  const r = s.memoria.resposta;
  let tipo: 'forte' | 'terrivel' | undefined;
  let alto = false;
  const resposta = !!r && s.t < r.ate && maisPerto(s) === i;
  if (resposta) {
    tipo = r!.tipo;
    alto = !!r!.alto;
    // nas primeiras Ondas não tem terrível (pesadosOndas.ts): a resposta vira o forte; o chefão também troca pelo
    // forte se o terrível ia vir colado no pesado de antes (contra quem pula, ele responde no ar mesmo assim: só não
    // colado)
    if (rp && tipo === 'terrivel' && (!rp.terrivel || (chefeNaArena && !alto) || (i.ritmoFases && !vezDoTerrivelDoChefe(s, alto)))) {
      tipo = 'forte';
      alto = false;
    }
  } else if (!s.semFim) {
    // sozinho, de tempos em tempos (nas lutas da História)
    if (!s.comeco && s.t >= (i.terrivelEm ?? Infinity)) tipo = 'terrivel';
    else if (s.t >= (i.forteEm ?? Infinity)) tipo = 'forte';
  } else if (rp) {
    // NAS ONDAS (pesadosOndas.ts): sozinho só os comuns, no ritmo da onda, e esperando a vez da arena (um pesado
    // de cada vez, nada de terrível colado em outro)
    const arena = s.pesadoArena ?? { forte: 0, terrivel: 0 };
    // (o chefão não espera a vez do forte dos comuns: só o terrível de antes e um respiro depois do último pesado)
    if (rp.terrivel && !chefeNaArena && s.t >= (i.terrivelEm ?? Infinity) && (i.ritmoFases ? vezDoTerrivelDoChefe(s) : s.t >= arena.terrivel && s.t >= arena.forte)) tipo = 'terrivel';
    else if (rp.forte && s.t >= (i.forteEm ?? Infinity) && s.t >= arena.forte) tipo = 'forte';
  }
  if (!tipo) return false;
  const pd = i.pesados[tipo];
  if (dist > (tipo === 'forte' ? PESADO.forte.chega : Math.max(PESADO.terrivel.chega, (pd.raio ?? 0) + 0.6))) return false;
  if (!vezDeAtacar(s, i)) return false;
  // a resposta ao golpe que ele LEU vem mais rápida (ele já esperava): o brilho amarelo é mais curto
  const aviso = resposta && tipo === 'forte' ? Math.min(pd.aviso, PESADO.forte.avisoLido) : pd.aviso;
  i.pesado = { tipo, fase: 'aviso', ate: s.t + aviso, acertou: false, alto, dano: pd.dano, ...(tipo === 'terrivel' && pd.raio ? { raio: alto ? pd.raio * (PESADO.terrivel.raioAlto / PESADO.terrivel.raio) : pd.raio } : {}) };
  i.estado = 'aviso';
  i.estadoAte = i.pesado.ate;
  i.ataque = null;
  i.acertou = false;
  i.vx = 0;
  i.dir = h.x < i.x ? -1 : 1;
  if (resposta) s.memoria.resposta = undefined;
  const k = (semente(i) + Math.round(s.t * 10)) % 100 / 100;
  if (tipo === 'forte') i.forteEm = s.t + (s.comeco ? PESADO.comecoForte : PESADO.forte.cada) + k * PESADO.forte.varia;
  else {
    i.terrivelEm = s.t + PESADO.terrivel.cada + k * PESADO.terrivel.varia;
    i.forteEm = Math.max(i.forteEm ?? 0, s.t + PESADO.entre + pd.aviso);
  }
  if (tipo === 'forte') i.terrivelEm = Math.max(i.terrivelEm ?? 0, s.t + PESADO.entre + pd.aviso);
  if (rp) {
    // nas Ondas: o próximo dele no ritmo da onda, e a arena inteira espera um pouco
    if (tipo === 'forte' && rp.forte) i.forteEm = s.t + pd.aviso + rp.forte.cada + k * PESADO.forte.varia;
    if (tipo === 'terrivel' && rp.terrivel) i.terrivelEm = s.t + pd.aviso + rp.terrivel.cada + k * PESADO.terrivel.varia;
    const a = s.pesadoArena ?? { forte: 0, terrivel: 0 };
    const pausaForte = (rp.forte?.arena ?? 6) + pd.aviso;
    const fim = s.t + pd.aviso + (tipo === 'forte' ? PESADO.forte.ataca : PESADO.terrivel.ataca);
    s.pesadoArena = tipo === 'forte' ? { forte: s.t + pausaForte, terrivel: Math.max(a.terrivel, s.t + PESADO.entre * 2 + pd.aviso), fim } : { forte: s.t + pausaForte + (pd.cansa ?? PESADO.terrivel.cansa), terrivel: s.t + (rp.terrivel?.arena ?? 30) + pd.aviso, fim };
  }
  evento(s, 'pesado', i.x, 3.2, tipo === 'forte' ? 1 : 2, pd.nome);
  return true;
}
export const golpeDe = (h: Heroi, m: Momento): DefGolpe => def(h).golpes[m];

/** A Fornalha pronta para lutar. */
export function novaFornalha(x: number, id: string, espera = 2): Inimigo {
  return { ...novoInimigo('fornalha', x, id, espera), fase: 0, calor: 0 };
}
/** Os barris de água da luta da Fornalha (um de cada lado da arena). */
export function novoArquivista(x: number, id: string, espera = 2): Inimigo {
  return { ...novoInimigo('arquivista', x, id, espera), fase: 0 };
}
/** Qual chefão no protótipo: o Leão, a Fornalha, o Arquivista ou qualquer um dos feitos à mão (o id da história). */
export type QualChefe = string;

function barrisDeAgua(): Adereco[] {
  const def = { nome: 'BARRIL DE ÁGUA', efeito: 'agua' as const, desenho: 'barril' as const };
  return [
    { id: 'agua-0', def, x: 3.5, prontoEm: 0 },
    { id: 'agua-1', def, x: 16.5, prontoEm: 0 },
  ];
}

/**
 * Põe a luta na ARENA certa: a largura e os degraus. As coisas do cenário e os inimigos foram postos numa arena
 * de 20; aqui eles vão para o mesmo lugar, proporcional, na arena nova.
 */
export function naArena(s: EstadoAcao, chefe: string | undefined): EstadoAcao {
  const a = arenaDe(chefe, s.tema);
  const k = a.largura / 20;
  ARENA.largura = a.largura;
  return {
    ...s,
    largura: a.largura,
    degraus: a.degraus,
    nomeArena: a.nome,
    aderecos: s.aderecos.map((d) => ({ ...d, x: d.def.desenho === 'grade' ? (d.x < 10 ? d.x : a.largura - (20 - d.x)) : d.x * k })),
    inimigos: s.inimigos.map((i) => ({ ...i, x: i.x * k })),
  };
}

/** A altura do chão desta luta em x. */
export const chaoEm = (s: EstadoAcao, x: number) => chaoNos(s.degraus, x);

export function novaLutaAcao(quem: Quem = 'cassius', modo: 'ondas' | 'chefe' = 'ondas', qualChefe: QualChefe = 'leao'): EstadoAcao {
  ARENA.largura = 20;
  const s = lutaAcaoBase(quem, modo, qualChefe);
  return modo === 'chefe' ? naArena(s, qualChefe) : s;
}

function lutaAcaoBase(quem: Quem, modo: 'ondas' | 'chefe', qualChefe: QualChefe): EstadoAcao {
  return {
    t: 0,
    heroi: {
      quem,
      x: 3,
      y: 0,
      vx: 0,
      vy: 0,
      noChao: true,
      pulosNoAr: 0,
      dir: 1,
      vida: 120,
      vidaMax: 120,
      folego: 100,
      animo: 0,
      golpe: null,
      comboAte: 0,
      comboIndice: 0,
      segurandoDesde: null,
      correndoDesde: null,
      defendendo: false,
      defesaDesde: -9,
      redePronta: 0,
      devolverAte: 0,
      esquivaDesde: -9,
      esquivaAte: 0,
      esquivaPronta: 0,
      feridoAte: 0,
      invulAte: 0,
      muralhaAte: 0,
      pousouEm: -9,
      trocaPronta: 0,
    },
    inimigos: modo === 'chefe' ? [qualChefe === 'fornalha' ? novaFornalha(15, 'fornalha') : qualChefe === 'arquivista' ? novoArquivista(15, 'arquivista') : CHEFES_ACAO[qualChefe] ? novoChefeFeito(qualChefe, 15, qualChefe) : { ...novoInimigo('leao', 15, 'leao', 2), fase: 0, garraDano: 0, garraQuebrada: false }] : [novoInimigo('boneco', 7, 'boneco', 0), novoInimigo('incinerador', 15, 'incinerador', 1.8)],
    projeteis: [],
    eventos: [],
    seq: 0,
    memoria: { vistos: {} },
    fim: null,
    antes: SEM_ENTRADA,
    onda: 0,
    proximaOndaEm: null,
    modo,
    equipe: ['cassius', 'octavius', 'helios'],
    mult: { dano: 1, defesa: 1 },
    naoPerde: false,
    tema: modo === 'chefe' ? (CHEFES_ACAO[qualChefe]?.tema ?? (qualChefe === 'leao' ? 'coliseu' : qualChefe === 'arquivista' ? 'subterraneo' : 'biblioteca')) : 'ludus',
    aderecos: modo === 'chefe' && qualChefe === 'fornalha' ? barrisDeAgua() : modo === 'chefe' && CHEFES_ACAO[qualChefe] ? aderecosDoChefe(qualChefe) : modo === 'chefe' && qualChefe === 'leao' ? aderecosDoLeao() : criarAderecos(modo === 'chefe' ? (qualChefe === 'arquivista' ? 'subterraneo' : 'coliseu') : 'ludus'),
    escuro: modo === 'chefe' && !!CHEFES_ACAO[qualChefe]?.escuro,
    paradaAte: 0,
    combo: 0,
    comboAte: 0,
  };
}

/** O gladiador que está lutando agora tem este poder da árvore? */
const tem = (s: EstadoAcao, id: string) => !!s.arvore?.[s.heroi.quem]?.poderes.includes(id);
/**
 * O EMBLEMA AGIU (16/12/2026, o Lucas: "destaca mais os equipamentos"): solta o evento 'emblema' (o texto é o id
 * da peça) para a tela piscar "EMBLEMA: <nome>". No máximo um aviso a cada `espera` segundos por emblema.
 */
export function avisarEmblema(s: EstadoAcao, id: string, x: number, espera = 6) {
  const ultimo = s.emblemaEm?.[id];
  if (ultimo !== undefined && s.t - ultimo < espera) return;
  s.emblemaEm = { ...(s.emblemaEm ?? {}), [id]: s.t };
  evento(s, 'emblema', x, 3.2, undefined, id);
}
/** Tem o emblema? Se tiver, avisa (com a espera). */
const emblemaAge = (s: EstadoAcao, id: string, x: number, espera?: number) => {
  if (!tem(s, `emblema.${id}`)) return false;
  avisarEmblema(s, id, x, espera);
  return true;
};
const nivelAgora = (s: EstadoAcao) => s.arvore?.[s.heroi.quem]?.nivel ?? 0;

/** Onde o gladiador está no chão (para marcar o chão sem receber o estado). */
export const CHAO = { x: 0, z: 0, p: 0, l: 0 };
const ESPALHA = [1.7, -1.7, 2.8, -2.8, 0.9, -0.9];
/** Na diagonal: a fundura de cada marca (a que cai em cima dele fica na linha dele; as outras se espalham em volta). */
export function zDasMarcas(xs: number[]): number[] | undefined {
  if (!CHAO.p) return undefined;
  let k = 0;
  return xs.map((x) => {
    if (Math.abs(x - CHAO.x) < 0.5) return CHAO.z;
    const z = Math.max(0.3, Math.min(CHAO.p - 0.3, CHAO.z + ESPALHA[k++ % ESPALHA.length]!));
    // a marca que cairia fora da oval vem para a beirada de dentro (na mesma linha de x, se der)
    return CHAO.l ? dentroDoOval(CHAO.l, CHAO.p, x, z, 0.8).z : z;
  });
}
/** A marca (x, z) pega o gladiador? Na diagonal é um círculo no chão; de lado, uma faixa. */
export function naMarca(s: EstadoAcao, x: number, z: number | undefined, raio: number): boolean {
  if (s.profundo && z !== undefined) return Math.hypot(s.heroi.x - x, (s.heroi.z ?? 0) - z) < raio;
  return Math.abs(s.heroi.x - x) < raio;
}
/** A sombra dele (alvoX, e na diagonal alvoZ) anda até o gladiador. */
export function seguirSombra(s: EstadoAcao, i: Inimigo, vel: number, dt: number) {
  const x = i.alvoX ?? i.x;
  const h = s.heroi;
  if (!s.profundo) {
    i.alvoX = x + Math.sign(h.x - x) * Math.min(Math.abs(h.x - x), vel * dt);
    return;
  }
  const z = i.alvoZ ?? i.z ?? 0;
  const dx = h.x - x, dz = (h.z ?? 0) - z, d = Math.hypot(dx, dz), p = Math.min(d, vel * dt);
  i.alvoX = x + (d ? (dx / d) * p : 0);
  i.alvoZ = z + (d ? (dz / d) * p : 0);
}
/** Marca o chão onde está a sombra. */
export function marcarSombra(i: Inimigo) {
  i.alvos = [Math.max(1, Math.min(ARENA.largura - 1, i.alvoX ?? i.x))];
  i.alvosZ = CHAO.p ? [i.alvoZ ?? i.z ?? 0] : undefined;
}
/** Os PORTÕES da arena na diagonal (dois no muro do fundo, um no muro da direita): de onde os inimigos entram. */
/**
 * O COLISEU (07/12/2026, o Lucas: "Eu quero uma arena realmente grande. Tipo, um coliseu"): na diagonal o chão é
 * uma OVAL deitada na tela (larga da esquerda para a direita, como o Coliseu visto de frente e de cima).
 * u vai para a direita da tela, v para o fundo; a oval é (u/ru)² + (v/rv)² <= 1, em volta do meio (L/2, P/2).
 */
export function ovalDaArena(L: number, P: number) {
  const m = Math.min(L, P);
  return { cx: L / 2, cz: P / 2, ru: 0.575 * m, rv: 0.375 * m };
}
const R2 = Math.SQRT1_2;
/**
 * A BEIRADA DA FRENTE (20/12/2026, o Roberto e o Paulo: "o boneco ficou em cima da arquibancada, no meio do público"):
 * na frente da tela, o muro do pódio e a primeira fila da plateia tapam uma faixa do chão. Quem anda até ali parecia
 * em pé em cima do público. Do lado da frente (v < 0), a beirada fica esta conta mais para dentro.
 */
export const FRENTE_DO_OVAL = 2;
/** Leva o ponto (x, z) para dentro da oval (a `m` da beirada; na frente, mais FRENTE_DO_OVAL). */
export function dentroDoOval(L: number, P: number, x: number, z: number, m = 0.7): { x: number; z: number; fora: boolean } {
  const o = ovalDaArena(L, P);
  const dx = x - o.cx;
  const dz = z - o.cz;
  let u = (dx - dz) * R2;
  let v = (dx + dz) * R2;
  const rv = o.rv - m - (v < 0 ? FRENTE_DO_OVAL : 0);
  const k = (u / (o.ru - m)) ** 2 + (v / rv) ** 2;
  if (k <= 1) return { x, z, fora: false };
  const f = 1 / Math.sqrt(k);
  u *= f;
  v *= f;
  return { x: o.cx + (u + v) * R2, z: o.cz + (v - u) * R2, fora: true };
}
/** Um ponto da beirada da oval no ângulo `a` (0 = ponta direita da tela, PI/2 = o fundo), com a normal para dentro. */
export function beiraDoOval(L: number, P: number, a: number, m = 0): { x: number; z: number; ix: number; iz: number } {
  const o = ovalDaArena(L, P);
  const u = (o.ru - m) * Math.cos(a);
  const v = (o.rv - m) * Math.sin(a);
  let nu = -Math.cos(a) / o.ru;
  let nv = -Math.sin(a) / o.rv;
  const n = Math.hypot(nu, nv) || 1;
  nu /= n;
  nv /= n;
  return { x: o.cx + (u + v) * R2, z: o.cz + (v - u) * R2, ix: (nu + nv) * R2, iz: (nv - nu) * R2 };
}
/** Os ângulos dos portões do Coliseu (todos no fundo; no meio do fundo fica o camarote do imperador). */
export const ANGULOS_PORTOES = [0.14, 0.98, Math.PI - 0.98, Math.PI - 0.14];
/** Os portões da arena na diagonal (de onde os inimigos saem), com a direção para dentro. */
export function portoesDaArena(L: number, P: number): { x: number; z: number; ix: number; iz: number }[] {
  return ANGULOS_PORTOES.map((a) => beiraDoOval(L, P, a));
}
/** Onde o k-ésimo inimigo da onda aparece: na frente de um portão (os portões mais longe do gladiador primeiro). */
export function lugarNoPortao(L: number, P: number, k: number, hx: number, hz: number): { x: number; z: number } {
  // a onda sai por DOIS portões vizinhos (o mais longe dele e o vizinho mais longe), um de cada lado: assim a
  // câmera mostra todo mundo saindo
  const todos = portoesDaArena(L, P);
  const longe = (g: { x: number; z: number }) => Math.hypot(g.x - hx, g.z - hz);
  const f = todos.reduce((m, g, n) => (longe(g) > longe(todos[m]!) ? n : m), 0);
  const viz = [f - 1, f + 1].filter((n) => n >= 0 && n < todos.length).sort((a, b) => longe(todos[b]!) - longe(todos[a]!))[0] ?? f;
  const ps = [todos[f]!, todos[viz]!];
  const g = ps[k % ps.length]!;
  const fila = Math.floor(k / ps.length);
  const fundo = 1.2 + fila * 1.1;
  const lado = fila === 0 ? 0 : fila % 2 ? 0.8 : -0.8;
  const p = dentroDoOval(L, P, g.x + g.ix * fundo - g.iz * lado, g.z + g.iz * fundo + g.ix * lado, 0.9);
  return { x: p.x, z: p.z };
}
const MEDIU = { id: '', t: -1 };
/** O gladiador está perto dele? Na diagonal mede no chão (x e fundura); de lado, só o x. */
export function pertoNoChao(s: EstadoAcao, i: Inimigo, raio: number): boolean {
  const ok = s.profundo ? noChao(s.heroi, i) < raio + (grandao(i) ? 0.6 : 0) : Math.abs(s.heroi.x - i.x) < raio;
  if (ok) {
    MEDIU.id = i.id;
    MEDIU.t = s.t;
  }
  return ok;
}
/** Um golpe de área (o ataque próprio): o desenho no chão já mediu, então vale mesmo longe do corpo dele. */
export function golpeDeArea(s: EstadoAcao, dano: number, deX: number, fogo: boolean, de: Inimigo): 'acertou' | 'refletiu' | 'falhou' {
  MEDIU.id = de.id;
  MEDIU.t = s.t;
  return golpearHeroi(s, dano, deX, fogo, de);
}
export function evento(s: EstadoAcao, tipo: EventoAcao['tipo'], x: number, y: number, valor?: number, texto?: string, z?: number) {
  s.seq += 1;
  s.eventos.push({ id: s.seq, t: s.t, tipo, x, y, valor, texto, ...(s.profundo ? { z: z ?? zPerto(s, x) } : {}) });
}
/** Na diagonal: a fundura de quem está mais perto deste x (o gladiador, se estiver perto). */
export function zPerto(s: EstadoAcao, x: number): number {
  let z = s.heroi.z ?? 0;
  let d = Math.abs(s.heroi.x - x) - 0.6;
  for (const i of s.inimigos)
    if (i.estado !== 'morto' && Math.abs(i.x - x) < d) {
      d = Math.abs(i.x - x);
      z = i.z ?? 0;
    }
  return z;
}
/** Na diagonal: a distância no chão entre duas coisas. */
export const noChao = (a: { x: number; z?: number }, b: { x: number; z?: number }) => Math.hypot(a.x - b.x, (a.z ?? 0) - (b.z ?? 0));

/** Uma luta da história: quem luta, quem pode trocar, os inimigos e os atributos do save. */
/**
 * A PRIMEIRA LUTA DA HISTÓRIA (21/12/2026, os jogadores de teste: "mais de 2 minutos e a barra do Incinerador quase
 * não desce"): na Biblioteca, o Incinerador tem só esta parte da vida e não lê os golpes (a memória). Com o golpe
 * carregado (21/12/2026): ele não solta o golpe terrível e o ataque forte vem bem menos (FORTE_COMECO), e qualquer
 * defesa com o escudo segura até o forte (é a aula da Lívia).
 */
export const COMECO = { vida: 0.5 };
export function novaLutaHistoria(o: { quem: Quem; equipe: Quem[]; inimigos: DefInimigo[]; vida?: number; forca?: number; defesa?: number; treino?: boolean; escuro?: boolean; vidaInicial?: number; lugar?: string; arvore?: EstadoAcao['arvore']; comeco?: boolean }): EstadoAcao {
  const s = novaLutaAcao(o.quem, 'ondas');
  const chefeDaArena = o.inimigos.find((d) => CHEFES_ACAO[d.id] || d.id === 'leao-mecanico' || d.id === 'fornalha' || d.id === 'arquivista')?.id;
  const equipe = o.equipe.includes(o.quem) ? o.equipe : [o.quem, ...o.equipe];
  const nivelMedio = equipe.reduce((n, q) => n + (o.arvore?.[q]?.nivel ?? 0), 0) / Math.max(1, equipe.length);
  const leviata = equipe.some((q) => o.arvore?.[q]?.poderes.includes('emblema.leviata'));
  const vida = Math.round((o.vida ?? 100) * 1.2 + 6 * nivelMedio + (leviata ? 12 : 0));
  const pronto: EstadoAcao = {
    ...s,
    modo: 'historia',
    equipe: o.equipe.includes(o.quem) ? o.equipe : [o.quem, ...o.equipe],
    heroi: { ...s.heroi, vida, vidaMax: vida },
    inimigos: o.inimigos.map((d, k) => {
      const i0 = inimigoDaHistoria(d, 11 + k * 1.8, `${d.id}-${k}`, 1.4 + k * 0.5);
      const i = o.comeco ? { ...i0, vida: Math.round(i0.vida * COMECO.vida), vidaMax: Math.round(i0.vidaMax * COMECO.vida) } : i0;
      // O duelo do chefão começa com ele já enfraquecido (a armadura caiu na primeira etapa), na fase certa.
      if (o.vidaInicial === undefined || o.vidaInicial >= 1) return i;
      const vida = Math.round(i.vidaMax * o.vidaInicial);
      const fr = vida / i.vidaMax;
      const fase = i.gen ? Math.min(i.gen.fases.length - 1, i.gen.trocas.filter((lim) => fr <= lim).length) : fr <= 0.33 ? 2 : fr <= 0.66 ? 1 : 0;
      return { ...i, vida, fase };
    }),
    mult: { dano: 1 + ((o.forca ?? 1) - 1) * 0.2, defesa: 1 + ((o.defesa ?? 1) - 1) * 0.15 },
    arvore: o.arvore,
    naoPerde: !!o.treino,
    ...(o.comeco ? { comeco: true } : {}),
    escuro: !!o.escuro || o.inimigos.some((d) => CHEFES_ACAO[d.id]?.escuro),
    tema: temaDoLugar(o.lugar),
    aderecos: o.inimigos.some((d) => d.id === 'fornalha')
      ? barrisDeAgua()
      : o.inimigos.some((d) => CHEFES_ACAO[d.id])
      ? aderecosDoChefe(o.inimigos.find((d) => CHEFES_ACAO[d.id])!.id)
      : o.inimigos.some((d) => d.id === 'leao-mecanico')
      ? aderecosDoLeao()
      : // o Arquivista precisa de uma LUZ no cenário (ela desfaz as cópias)
        criarAderecos(o.inimigos.some((d) => d.id === 'arquivista') && !ADERECOS[temaDoLugar(o.lugar)].some((a) => a.efeito === 'clarao') ? 'subterraneo' : temaDoLugar(o.lugar)),
  };
  const pronta = naArena(pronto, chefeDaArena);
  // a ESCAMA DO LEVIATÃ: a vida a mais do começo aparece na tela
  if (leviata) avisarEmblema(pronta, 'leviata', pronta.heroi.x);
  return pronta;
}

/** O "tipo de resposta" de cada golpe (a sequência conta como uma resposta só). */
const respostaDe = (m: Momento) => (m === 'seq1' || m === 'seq2' || m === 'seq3' ? 'golpe' : m);

/** Quanto tempo o inimigo lembra de um golpe (o ANOTAR do Cassius faz esquecer mais rápido). */
export const tempoDaMemoria = (s: EstadoAcao) => (tem(s, 'cassius.livros.1') ? MEMORIA.lembraAnotar : MEMORIA.lembra);
/** Esquece o que passou do tempo. */
export function esquecerVelhos(s: EstadoAcao) {
  const m = s.memoria;
  const dura = tempoDaMemoria(s);
  for (const k of Object.keys(m.vistos)) {
    const v = m.vistos[k]!.filter((t) => s.t - t < dura);
    if (v.length) m.vistos[k] = v;
    else delete m.vistos[k];
  }
  if (m.resposta && s.t >= m.resposta.ate) m.resposta = undefined;
}
/** Quantas vezes ele já viu este golpe (dentro do tempo da memória). */
export const vezesVisto = (s: EstadoAcao, r: string) => s.memoria.vistos[r]?.filter((t) => s.t - t < tempoDaMemoria(s)).length ?? 0;
/**
 * Lembra o golpe. O mesmo golpe MEMORIA.repete vezes dentro do tempo da memória = ele LEU: vai responder com o
 * ATAQUE FORTE (golpes no ar seguidos: o GOLPE TERRÍVEL que pega no ar). Depois de ler, a conta desse golpe zera.
 */
function lembrar(s: EstadoAcao, r: string) {
  // a onda de TREINO das Ondas não aprende nada (20/12/2026: quem está aprendendo a bater não leva resposta)
  if (s.semFim && s.onda === 0) return;
  // nem a primeira luta da História (COMECO)
  if (s.comeco) return;
  // o especial, o contra-ataque e as coisas do cenário não contam (não são "ficar repetindo")
  if (r === 'especial' || r === 'devolver' || r === 'cenario') return;
  // só conta com algum inimigo de verdade por perto (bater no vento não ensina nada)
  if (!s.inimigos.some((i) => i.estado !== 'morto' && i.tipo !== 'boneco' && !i.copia && noChao(i, s.heroi) < 5)) return;
  esquecerVelhos(s);
  const m = s.memoria;
  const v = [...(m.vistos[r] ?? []), s.t];
  if (v.length < (r === 'forte' ? MEMORIA.repeteCarregado : MEMORIA.repete)) {
    m.vistos[r] = v;
    return;
  }
  delete m.vistos[r];
  // leu o mesmo golpe outra vez, logo depois de ler: quem continua repetindo leva o TERRÍVEL
  const deNovo = !!m.lido && m.lido.golpe === r && s.t < m.lido.ate;
  m.resposta = { tipo: r === 'ar' || deNovo ? 'terrivel' : 'forte', alto: r === 'ar', ate: s.t + MEMORIA.respostaDura };
  m.lido = { golpe: r, desde: s.t, ate: s.t + tempoDaMemoria(s) };
}
/** Ele já conhece este golpe (viu duas vezes há pouco, ou acabou de ler)? (A Resposta Única do Titã.) */
export const conhece = (s: EstadoAcao, r: string) => vezesVisto(s, r) >= 2 || leu(s, r);
/** Logo depois de ler, ele defende o golpe lido (por MEMORIA.defende segundos). */
const defendeLido = (s: EstadoAcao, r: string) => leu(s, r) && s.t < s.memoria.lido!.desde + MEMORIA.defende;
/** Ele acabou de LER este golpe (e ainda não esqueceu)? */
export const leu = (s: EstadoAcao, r: string) => !!s.memoria.lido && s.memoria.lido.golpe === r && s.t < s.memoria.lido.ate;

/** Dano num inimigo e o atordoamento. (O último parâmetro sobrou das páginas, que saíram: não faz nada.) */
function bater(s: EstadoAcao, i: Inimigo, g0: DefGolpe, resposta: string, dir: number, _semUso?: boolean) {
  let g = g0;
  const h = s.heroi;
  if (i.escondido) return;
  // O GOLPE LIDO (a memória): logo depois de ler, o golpe lido não entra: ele defende (a faísca do escudo) por
  // MEMORIA.defende segundos, mesmo zonzo de apanhar (e sai do zonzo: é assim que a repetição para de prender ele).
  // ABERTO de verdade (defesa na hora certa, cansado do terrível) ou preso na rede, ele não defende nada.
  // (O Titã tem a RESPOSTA ÚNICA dele, que cuida disso e ainda revida: chefesAcao.ts.)
  if (resposta !== 'especial' && resposta !== 'cenario' && resposta !== 'devolver' && i.tipo !== 'boneco' && !(i.tipo === 'feito' && (i.chefe ?? '').startsWith('censor-tita')) && !i.copia && s.t >= (i.abertoAte ?? 0) && s.t >= i.presoAte && defendeLido(s, resposta)) {
    evento(s, 'defendeu', i.x, 2.6);
    i.vx = dir * 1.5;
    if (i.estado === 'atordoado') {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.2;
    }
    return;
  }
  let dano = g.dano;
  // A ÁRVORE DE BRONZE (06/12/2026): os níveis que mudam o golpe
  dano *= 1 + 0.04 * nivelAgora(s);
  // NO ESCURO DO ECLIPSE (18/12/2026): o Helios tira 50% a mais em quem está cego
  if (h.quem === 'helios' && resposta !== 'especial' && i.cego > 0 && s.t < (h.eclipseAte ?? 0)) dano *= 1.5;
  // PONTO FRACO (Cassius 3): o tonto mostra o ponto brilhando; ali tira o dobro (e uma engrenagem a mais por tonto)
  if (tem(s, 'cassius.livros.3') && i.estado === 'atordoado' && i.tipo !== 'boneco') {
    dano *= 2;
    evento(s, 'ponto', i.x, 2.8, undefined, 'PONTO FRACO!');
    if (i.pontoEm !== i.estadoAte && !s.semFim) {
      i.pontoEm = i.estadoAte;
      s.pecas = s.pecas ?? [];
      s.seq += 1;
      s.pecas.push({ id: s.seq, x: i.x, y: 1.6, vx: -h.dir * 2, vy: 6 });
    }
  }
  // PRESO É ALVO (Octavius 3): preso na rede leva mais; a estocada final do tridente FINALIZA (e solta da rede)
  if (tem(s, 'octavius.tridente.3') && s.t < i.presoAte) {
    if (h.golpe?.momento === 'seq3' || resposta === 'devolver') {
      dano *= 2.5;
      i.presoAte = 0;
      evento(s, 'contra', i.x, 2.8, undefined, 'FINALIZOU!');
    } else dano *= 1.5;
  }
  // O CONTROLE (o jeito do Octavius): quem está preso na rede leva mais
  const presoBonus = GLADIADORES_ACAO[h.quem].presoBonus;
  if (presoBonus && s.t < i.presoAte && i.tipo !== 'boneco') dano *= presoBonus;
  // ECLIPSE ESCONDIDO (Helios final 2): escondido no escuro, os golpes saem mais fortes
  if (s.t < (h.escondidoAte ?? 0)) dano *= 1.5;
  // GOLPE CARREGADO (Cassius 2): com os 3 brilhos, quebra o escudo
  if (g.quebraEscudo && (i.tipo === 'pretoriano' || i.gen?.escudo) && !i.semEscudo) {
    i.semEscudo = true;
    evento(s, 'quebrou', i.x, 2.8, undefined, 'ESCUDO QUEBRADO!');
  }
  // OS EMBLEMAS (29/11/2026): as peças raras equipadas
  // (16/12/2026) cada um que age avisa na tela ("EMBLEMA: <nome>"), com uma espera para não piscar sem parar
  if (resposta === 'forte' && emblemaAge(s, 'fornalha', i.x)) dano *= 1.2;
  if (resposta === 'correndo' && emblemaAge(s, 'leao-mecanico', i.x)) dano *= 1.25;
  if (resposta === 'especial' && emblemaAge(s, 'censor-tita', i.x)) dano *= 1.2;
  if (resposta === 'cenario' && emblemaAge(s, 'almirante-aco', i.x)) dano *= 1.3;
  if (resposta === 'ar' && emblemaAge(s, 'censor-tita-octavius', i.x)) dano *= 1.2;
  if (resposta === 'devolver' && emblemaAge(s, 'censor-tita-helios', i.x)) dano *= 1.25;
  if (h.golpe?.momento === 'seq3' && emblemaAge(s, 'feitor-tambor', i.x)) dano *= 1.2;
  if (Math.sign(h.x - i.x) !== i.dir && emblemaAge(s, 'cacador-sombras', i.x)) dano *= 1.3;
  if (h.vida < h.vidaMax * 0.3 && emblemaAge(s, 'gigante-sombras', i.x)) dano *= 1.2;
  if (emblemaAge(s, 'nucleo', i.x, 14)) dano *= 1.06;
  // PERFURAR (Helios): a lança passa por qualquer escudo e armadura
  const perfura = tem(s, 'helios.lanca.3') && resposta !== 'cenario';
  const guarda = perfura ? 'especial' : resposta;
  // O PRETORIANO ESCUDEIRO defende de frente: só os golpes que quebram a guarda passam (ou nas costas).
  const deFrente = Math.sign(h.x - i.x) === i.dir;
  if ((i.tipo === 'pretoriano' || i.gen?.escudo) && !i.semEscudo && i.estado !== 'atordoado' && s.t >= i.presoAte && deFrente && !QUEBRA_GUARDA.has(guarda)) {
    i.vx = dir * 1;
    evento(s, 'defendeu', i.x, 2.2);
    ganharAnimo(h, ANIMO_GANHO.defendido);
    return;
  }
  if (i.copia) {
    // a CÓPIA estoura em tinta: era falsa
    i.vida = 0;
    i.estado = 'morto';
    evento(s, 'falsa', i.x, 2.4);
    return;
  }
  if (i.tipo === 'feito') {
    const c = CHEFES_ACAO[i.chefe ?? '']!;
    const r = c.apanhou?.(s, i, dano, guarda);
    if (r !== undefined) {
      if (r <= 0) return;
      dano = r;
    }
  }
  if (i.gen?.familia) {
    const r = FAMILIAS[i.gen.familia]?.apanhou?.(s, i, dano, guarda);
    if (r !== undefined) {
      if (r <= 0) return;
      dano = r;
    }
  }
  if (i.tipo === 'arquivista' || i.tipo === 'feito') {
    const copias = s.inimigos.filter((c) => c.copia && c.tipo === i.tipo && c.chefe === i.chefe && c.estado !== 'morto');
    if (copias.length) {
      // ACHOU O VERDADEIRO: as cópias somem e ele cansa
      for (const c of copias) {
        c.estado = 'morto';
        c.vida = 0;
        evento(s, 'sumiu', c.x, 1.4);
      }
      i.estado = 'atordoado';
      i.ataque = null;
      i.vx = 0;
      i.estadoAte = s.t + 2.2;
      evento(s, 'achou', i.x, 3);
    }
  }
  if ((i.gen?.chefe || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito') && i.estado === 'atordoado') dano = Math.round(dano * 1.5);
  if (i.tipo === 'leao') {
    if (i.estado === 'atordoado') dano = Math.round(dano * 1.5);
    if (deFrente && !i.noAr && !i.garraQuebrada) {
      i.garraDano = (i.garraDano ?? 0) + dano;
      if (i.garraDano >= DANO_PARA_QUEBRAR_GARRA) {
        i.garraQuebrada = true;
        evento(s, 'quebrou', i.x, 2.6);
      }
    }
  }
  // A BATIDA: o tempo anda a 12% por este tanto (0,045 aqui = quase 0,4 s de verdade). Nas Ondas, com a arena cheia
  // e golpe o tempo todo, ela é bem mais curta (20/12/2026: os robôs de teste mostraram ondas que se arrastavam)
  s.paradaAte = s.t + (g.dano >= 12 ? 0.08 : 0.045) * (s.semFim ? PARADA_NAS_ONDAS : 1);
  s.combo = s.t < s.comboAte ? s.combo + 1 : 1;
  s.comboAte = s.t + 1.6;
  dano = Math.max(1, Math.round(dano * s.mult.dano));
  i.vida -= dano;
  // se preparando para o forte ou o terrível, ele quase não sai do lugar (e não fica tonto: o golpe vem mesmo assim)
  i.vx = dir * g.empurra * (i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' || i.pesado ? 0.15 : 1);
  i.apanhouEm = s.t;
  if (i.gen && i.gen.trocas.length) {
    const fr = i.vida / i.vidaMax;
    const nf = i.gen.trocas.filter((lim) => fr <= lim).length;
    if (nf > (i.fase ?? 0) && nf < i.gen.fases.length && i.vida > 0) {
      i.fase = nf;
      evento(s, 'fase', i.x, 3, nf + 1);
    }
  }
  if (i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito') {
    const novaFase = i.vida / i.vidaMax <= 0.33 ? 2 : i.vida / i.vidaMax <= 0.66 ? 1 : 0;
    if (novaFase > (i.fase ?? 0) && i.vida > 0) {
      i.fase = novaFase;
      evento(s, 'fase', i.x, 3, novaFase + 1);
    }
  }
  if (g.cega) {
    i.cego = Math.max(i.cego, g.cega);
    evento(s, 'cego', i.x, 2.2);
  }
  // O CHÃO MOLHADO (Âncora do Porto): quem apanha escorrega e cai
  const molhado = s.t < (s.molhadoAte ?? 0) && i.tipo !== 'boneco';
  if (molhado && !(i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' || i.gen?.chefe) && i.estado !== 'morto') {
    i.estado = 'atordoado';
    i.estadoAte = s.t + 1;
    i.ataque = null;
    evento(s, 'escorregou', i.x, 2.6, undefined, 'ESCORREGOU!');
  }
  if (i.tipo === 'boneco') i.vida = i.vidaMax;
  else if (molhado && i.estado === 'atordoado') {
    /* já caiu escorregando */
  } else if (i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' || i.gen?.chefe) {
    /* o chefão não fica tonto com golpe: só cansa (depois do bote, da investida, ou de vários golpes) */
  } else if (i.pesado) {
    /* no meio do forte ou do terrível: aguenta firme (não dá para cancelar o golpe dele batendo sem parar) */
  } else if (i.estado !== 'ataca') {
    // já tonto (cansado depois do golpe terrível, preso, tonto da defesa perfeita): o golpe não encurta o tonto
    i.estadoAte = i.estado === 'atordoado' ? Math.max(i.estadoAte, s.t + g.atordoa) : s.t + g.atordoa;
    i.estado = 'atordoado';
    i.ataque = null;
  }
  // o especial não enche o próprio Ânimo (senão ele volta antes da muralha cair)
  if (resposta !== 'especial') ganharAnimo(h, ANIMO_GANHO.acerto);
  evento(s, 'acerto', i.x, 1.8, dano);
  // para os TREINOS: o que acertou (o jeito e o nome do golpe)
  evento(s, 'meta', i.x, 0, undefined, `${resposta}|${g.nome}`);
  morreu(s, i);
}

/** Quantas peças cada um solta quando cai (chefão solta muito mais). */
export function pecasDe(i: Inimigo): number {
  if (i.copia || i.tipo === 'boneco') return 0;
  if (i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' || i.gen?.chefe) return 12;
  if (i.id.startsWith('pedaco-') || i.id.startsWith('escudeiro-')) return 1;
  return 3;
}
function soltarPecas(s: EstadoAcao, i: Inimigo) {
  // AS ONDAS (11/12/2026, o Lucas: "32 engrenagens na onda 3"): nas Ondas ninguém solta peça no chão; quem paga
  // é a arena, por onda vencida (ondasColiseu.ts: premioDasOndas)
  if (s.semFim) return;
  const n = pecasDe(i);
  if (!n) return;
  s.pecas = s.pecas ?? [];
  for (let k = 0; k < n; k++) {
    s.seq += 1;
    const ang = (k / n) * Math.PI + 0.3;
    s.pecas.push({ id: s.seq, x: i.x, y: 1.2, vx: Math.cos(ang) * (2 + (k % 3)), vy: 4 + (k % 4) });
  }
}
/** As peças que sobraram no chão no fim: o Brutus recolhe metade. */
export const pecasDoFim = (s: EstadoAcao) => (s.pegas ?? 0) + Math.floor((s.pecas?.length ?? 0) / 2);

function morreu(s: EstadoAcao, i: Inimigo) {
  if (i.vida <= 0 && i.tipo !== 'boneco' && i.estado !== 'morto') {
    i.vida = 0;
    i.estado = 'morto';
    evento(s, 'caiu', i.x, 1);
    // a carta ÂNIMO DA VITÓRIA (o intervalo das Ondas): cada um que cai devolve um pedaço da vida
    const kc = quantasVantagens(s, 'cura');
    const cura = kc ? Math.max(4 * kc, Math.round(s.heroi.vidaMax * CARTAS.cura(kc))) : 0;
    if (cura && !i.copia && s.heroi.vida > 0) {
      s.heroi.vida = Math.min(s.heroi.vidaMax, s.heroi.vida + cura);
      evento(s, 'cura', s.heroi.x, 2.8, cura);
    }
    if (i.cego > 0) evento(s, 'meta', i.x, 0, undefined, 'caiu-cego');
    soltarPecas(s, i);
    if (i.gen?.familia) FAMILIAS[i.gen.familia]?.morreu?.(s, i);
    // o Arquivista caiu: as cópias e o apagão vão junto
    if ((i.tipo === 'arquivista' || i.tipo === 'feito') && !i.copia)
      for (const c of s.inimigos)
        if (c.copia && c.tipo === i.tipo && c.estado !== 'morto') {
          c.estado = 'morto';
          c.vida = 0;
        }
  }
}

/** Na diagonal: vira o gladiador para o inimigo mais perto (até 4,5 de distância; prefere quem está na frente). */
export function mirar(s: EstadoAcao) {
  const h = s.heroi;
  let melhor: Inimigo | undefined;
  let nota = Infinity;
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || i.escondido || i.tipo === 'boneco') continue;
    const vx = i.x - h.x;
    const vz = (i.z ?? 0) - (h.z ?? 0);
    const d = Math.hypot(vx, vz);
    if (d > 4.5) continue;
    const frente = d > 0 ? (vx * (h.fx ?? h.dir) + vz * (h.fz ?? 0)) / d : 1;
    const n = d * (1.6 - frente);
    if (n < nota) {
      nota = n;
      melhor = i;
    }
  }
  if (!melhor) return;
  const vx = melhor.x - h.x;
  const vz = (melhor.z ?? 0) - (h.z ?? 0);
  const d = Math.hypot(vx, vz) || 1;
  h.fx = vx / d;
  h.fz = vz / d;
  if (Math.abs(vx) > 0.05) h.dir = vx > 0 ? 1 : -1;
}

/**
 * NA LUTA DE LADO: vira o gladiador para o inimigo mais perto quando não tem ninguém na frente e tem alguém logo atrás
 * (20/12/2026, o Thiago: "o bote do Leão passa por cima e você fica batendo no vento virado para o lado errado").
 * É a mesma regra da diagonal (mirar), só que de lado: vale no golpe, quando nenhuma seta está apertada.
 */
export function virarNaLinha(s: EstadoAcao, alcance = 4.5) {
  const h = s.heroi;
  let atras: Inimigo | undefined;
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || i.escondido || i.tipo === 'boneco' || i.vida <= 0) continue;
    const dx = i.x - h.x;
    if (Math.abs(dx) > alcance) continue;
    if (dx * h.dir > -0.2) return; // tem alguém na frente: fica como está
    if (!atras || Math.abs(dx) < Math.abs(atras.x - h.x)) atras = i;
  }
  if (atras) h.dir = atras.x > h.x ? 1 : -1;
}

function comecarGolpe(s: EstadoAcao, m: Momento, lembrarAgora = true) {
  const h = s.heroi;
  const g = golpeDe(h, m);
  // cansado: o golpe forte, o do ar, a investida e o giro não saem; a sequência sai (fraquinha, sem gastar), e o
  // fôlego continua voltando (bater sem parar não deixa ninguém preso no cansaço)
  if (h.cansado && GOLPE_GRANDE.has(m)) {
    avisarCansado(s);
    return;
  }
  if (!h.cansado) {
    if (!podeGastar(h, g.folego)) return;
    gastarFolego(s, g.folego, GOLPE_GRANDE.has(m));
  }
  h.golpe = { momento: m, t: 0, acertou: [], caiu: false };
  // na diagonal, o golpe MIRA SOZINHO no inimigo mais perto que está mais ou menos na frente (como no Minecraft Dungeons)
  if (s.profundo) mirar(s);
  if (lembrarAgora) lembrar(s, respostaDe(m));
  evento(s, 'golpe', h.x, 1, undefined, m);
  if (g.queda) {
    h.vy = g.queda.vy;
    h.vx = (g.queda.vx ?? 0) * h.dir;
  }
}

/** A COISA DO CENÁRIO foi usada: só ajuda (o Octavius faz valer o dobro, e ela volta mais rápido). */
function usarAdereco(s: EstadoAcao, a: Adereco) {
  const h = s.heroi;
  evento(s, 'meta', a.x, 0, undefined, `adereco|${a.id}`);
  // ENGENHEIRO e ACENDER (árvore): a coisa volta mais rápido
  const luz = a.def.efeito === 'clarao' && tem(s, 'helios.luz.3');
  const mestre = tem(s, 'octavius.planos.1') || luz;
  const forca = 1;
  // ACENDER (Helios 3): a luz fica acesa um tempo, e quem passa perto dela fica lento
  if (luz) s.luzes = [...(s.luzes ?? []).filter((l) => l.ate > s.t), { x: a.x, ate: s.t + 6 }];
  a.prontoEm = s.t + (mestre ? RECARGA_ADERECO / 2 : RECARGA_ADERECO);
  const efeito = a.def.efeito;
  const golpe: DefGolpe = { nome: a.def.nome, dano: 0, alcance: 0, antes: 0, ativo: 0, depois: 0, empurra: 4, atordoa: 1.2, folego: 0 };
  for (const b of s.inimigos) {
    if (b.tipo !== 'feito' || b.copia || b.estado === 'morto') continue;
    if (CHEFES_ACAO[b.chefe ?? '']?.usouAdereco?.(s, b, a)) return;
  }
  if (efeito === 'tambor' || efeito === 'comporta') {
    evento(s, 'errou', a.x, 2.4);
    a.prontoEm = s.t + 1;
    return;
  }
  if (efeito === 'agua') {
    const forno = s.inimigos.find((i) => i.tipo === 'fornalha' && i.estado !== 'morto' && Math.abs(i.x - a.x) < 4);
    if (!forno) {
      evento(s, 'errou', a.x, 2.4);
      a.prontoEm = s.t + 1;
      return;
    }
    forno.calor = 0;
    forno.superAte = undefined;
    forno.estado = 'atordoado';
    forno.ataque = null;
    forno.estadoAte = s.t + (mestre ? 3 : 2.2);
    evento(s, 'esfriou', forno.x, 3);
    return;
  }
  if (efeito === 'cura') {
    const cura = 18 * forca;
    h.vida = Math.min(h.vidaMax, h.vida + cura);
    evento(s, 'cura', a.x, 2.4, cura, a.def.nome);
    return;
  }
  if (efeito === 'clarao') {
    // a luz deixa tontos (ou cegos, se for chefão) os inimigos por perto
    evento(s, 'clarao', a.x, 2.4, undefined, a.def.nome);
    for (const i of s.inimigos) {
      if (i.estado === 'morto' || i.tipo === 'boneco' || Math.abs(i.x - a.x) > (i.copia ? 6 : luz ? 6 : 4)) continue;
      if (i.copia) {
        i.estado = 'morto';
        i.vida = 0;
        evento(s, 'sumiu', i.x, 1.4);
      } else if (i.tipo === 'leao' || i.tipo === 'arquivista' || i.gen?.chefe) i.cego = Math.max(i.cego, forca);
      else {
        i.escondido = false;
        i.golpe = undefined;
        i.estado = 'atordoado';
        i.estadoAte = s.t + 1.5 * forca;
        i.ataque = null;
      }
    }
    return;
  }
  // O BARRIL ROLA (29/11/2026): sai rolando para o lado do golpe e explode quando encosta num inimigo
  if (efeito === 'explode' && a.def.desenho === 'barril') {
    a.origem = a.origem ?? a.x;
    a.rolando = s.profundo ? { vx: (h.fx ?? h.dir) * 6.5, vz: (h.fz ?? 0) * 6.5, ate: s.t + 1.8 } : { vx: h.dir * 6.5, ate: s.t + 1.8 };
    evento(s, 'rolou', a.x, 2.4, undefined, a.def.nome);
    return;
  }
  // O CANHÃO DISPARA uma bala de verdade para o lado que você está olhando
  if (efeito === 'explode' && a.def.desenho === 'canhao') {
    s.seq += 1;
    s.projeteis.push({ id: s.seq, tipo: 'tiro', x: a.x + h.dir * 0.8, y: 0.9, vx: h.dir * 13, vy: 0, dano: 22 * forca, de: 'heroi', resta: 22, acertou: [], forma: 'bola' });
    evento(s, 'disparou', a.x, 2.4, undefined, a.def.nome);
    evento(s, 'impacto', a.x, 0, 1);
    return;
  }
  // explode (em volta) ou cai (na frente): primeiro avisa (pisca e marca o chão), depois acontece
  a.armadoAte = s.t + AVISO_ADERECO;
  a.centro = efeito === 'explode' ? a.x : a.x + h.dir * 1.2;
  // O JEITO DO CASSIUS (29/11/2026): com o escudo, ele EMPURRA o que cai para longe, e cai mais rápido
  if (efeito === 'cai' && h.quem === 'cassius' && h.golpe?.momento === 'forte') empurrarEstante(s, a);
  evento(s, 'armado', a.centro, 2, raioDe(a), a.def.nome);
  void golpe;
}

/**
 * O PASSO DO FORTE (21/12/2026): com o golpe na hora, o golpe rápido do aperto empurra o inimigo antes do forte
 * sair; o golpe forte de perto dá um passo até ele (até 1,8 a mais que o alcance) durante o "antes" do golpe.
 */
function passoDoForte(s: EstadoAcao) {
  const h = s.heroi;
  if (h.golpe?.momento !== 'forte') return;
  const g = golpeDaArvore(s, 'forte');
  if (g.tiro || g.queda) return;
  const fx = s.profundo ? (h.fx ?? h.dir) : h.dir;
  const fz = s.profundo ? (h.fz ?? 0) : 0;
  const perto = s.inimigos
    .filter((i) => i.estado !== 'morto' && !i.escondido && !i.copia)
    .map((i) => {
      const dx = i.x - h.x;
      const dz = s.profundo ? (i.z ?? 0) - (h.z ?? 0) : 0;
      return { i, dx, dz, d: Math.hypot(dx, dz) };
    })
    .filter((o) => (o.dx * fx + o.dz * fz) / Math.max(0.01, o.d) > 0.5)
    .sort((a, b) => a.d - b.d)[0];
  if (!perto) return;
  const alcance = g.alcance + 0.3 + (s.profundo && grandao(perto.i) ? 0.9 : 0);
  if (perto.d <= alcance || perto.d > alcance + 1.8) return;
  const k = (perto.d - alcance) / Math.max(0.05, g.antes);
  h.golpe.passo = { vx: (perto.dx / perto.d) * k, vz: (perto.dz / perto.d) * k };
}

/** O Cassius empurra com o escudo o que vai cair: cai longe, para a frente, e mais rápido. */
function empurrarEstante(s: EstadoAcao, a: Adereco) {
  const h = s.heroi;
  a.centro = a.x + h.dir * 2.8;
  a.armadoAte = s.t + 0.4;
  a.empurrado = true;
  evento(s, 'empurrou', a.x, 2.4, undefined, a.def.nome);
}

const raioDe = (a: Adereco) => (a.def.efeito === 'explode' ? 2.2 : 1.7);

/** A hora chegou: explode (ou cai) e pega todo mundo perto, inclusive o gladiador (metade do dano nele). */
function detonar(s: EstadoAcao, a: Adereco) {
  const h = s.heroi;
  const forca = 1;
  const centro = a.centro ?? a.x;
  const raio = raioDe(a);
  const explode = a.def.efeito === 'explode';
  const dano = explode ? 18 : 22;
  a.armadoAte = undefined;
  a.empurrado = undefined;
  // na diagonal a explosão é um círculo no chão em volta da coisa
  const cz = s.profundo ? a.z : undefined;
  const longe = (x: number, z?: number) => (cz !== undefined ? Math.hypot(x - centro, (z ?? 0) - cz) : Math.abs(x - centro));
  evento(s, explode ? 'explosao' : 'queda', centro, 0, raio, a.def.nome, cz);
  const golpe: DefGolpe = { nome: 'EXPLOSÃO', dano: dano * forca, alcance: 0, antes: 0, ativo: 0, depois: 0, empurra: 4, atordoa: 1.2, folego: 0 };
  const pegou: string[] = [];
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || longe(i.x, i.z) > raio) continue;
    pegou.push(i.id);
    bater(s, i, golpe, 'cenario', Math.sign(i.x - centro || 1), false);
  }
  if (longe(h.x, h.z) <= raio && h.y < 1.6) golpearHeroi(s, Math.round(dano / 2), centro, explode);
  // REAÇÃO EM CADEIA (Octavius planos 3): acertou alguém? a coisa quica para o próximo (até 3 pulos)
  if (pegou.length && tem(s, 'octavius.planos.3')) {
    let x = centro;
    for (let pulo = 0; pulo < 3; pulo++) {
      const prox = s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco' && !pegou.includes(i.id) && Math.abs(i.x - x) < 7).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0];
      if (!prox) break;
      pegou.push(prox.id);
      evento(s, 'quicou', (x + prox.x) / 2, 3, undefined, 'QUICOU!');
      evento(s, explode ? 'explosao' : 'queda', prox.x, 0, raio * 0.8, a.def.nome);
      x = prox.x;
      bater(s, prox, golpe, 'cenario', Math.sign(prox.x - centro || 1), false);
    }
  }
}

/** Quanto tempo a barra do golpe carregado leva para encher (a CARGA DE BRONZE do Cassius enche mais rápido). */
export const cargaCheiaDe = (s: EstadoAcao) => (s.heroi.quem === 'cassius' && tem(s, 'cassius.gladio.2') ? CARGA_CHEIA_BRONZE : CARGA_CHEIA);
/** A carga de agora (0 a 1), ou null se ele não está carregando (para a barrinha em cima dele). */
export function cargaDoHeroi(s: EstadoAcao): number | null {
  const h = s.heroi;
  if (h.carregandoDesde === null || h.carregandoDesde === undefined) return null;
  return cargaDe(s.t - h.carregandoDesde, cargaCheiaDe(s));
}
/** O nome do golpe carregado de cada um (o que aparece quando ele sai). RASCUNHO */
export const NOME_CARREGADO: Record<Quem, string> = { cassius: 'ESMAGADA DE GLÁDIO', octavius: 'GIRO DO TRIDENTE', helios: 'RAIO DE LUZ' };
/**
 * O GOLPE CARREGADO de cada gladiador com esta carga (0 a 1). O dano vai de CARREGADO.min a CARREGADO.max vezes o
 * primeiro golpe da sequência. Cada um do seu jeito:
 * - CASSIUS: esmaga com o gládio; passa pela guarda (escudo de frente) e empurra longe. Com a CARGA DE BRONZE
 *   (gládio 2) e a barra cheia, quebra o escudo de vez;
 * - OCTAVIUS: gira o tridente (pega quem está em volta) e a corrente puxa o inimigo de longe até ele;
 * - HELIOS: a lança vira um raio de luz que atravessa a fila e vai mais longe quanto mais carga (o FEIXE, luz 2,
 *   vai até o fim da arena e tira mais).
 */
export function golpeCarregado(s: EstadoAcao, carga: number): DefGolpe {
  const h = s.heroi;
  const gd = GLADIADORES_ACAO[h.quem];
  const base = gd.golpes.forte;
  const c = Math.max(0, Math.min(1, carga));
  const dano = gd.golpes.seq1.dano * (CARREGADO.min + (CARREGADO.max - CARREGADO.min) * c);
  const g: DefGolpe = { ...base, nome: NOME_CARREGADO[h.quem], dano, atordoa: base.atordoa + 0.5 * c };
  if (h.quem === 'cassius') return { ...g, empurra: 5 + 6 * c, quebraEscudo: c >= 0.99 && tem(s, 'cassius.gladio.2') };
  if (h.quem === 'octavius') return { ...g, tiro: base.tiro && { ...base.tiro, alcance: base.tiro.alcance + 3 * c } };
  const feixe = tem(s, 'helios.luz.2');
  return { ...g, nome: feixe ? 'FEIXE' : g.nome, dano: dano * (feixe ? 1.3 : 1), tiro: base.tiro && { ...base.tiro, alcance: feixe ? 18 : 6 + 10 * c } };
}

/** O golpe com os poderes da árvore do gladiador de agora. */
function golpeDaArvore(s: EstadoAcao, m: Momento): DefGolpe {
  const h = s.heroi;
  let g = golpeDe(h, m);
  const seq = m === 'seq1' || m === 'seq2' || m === 'seq3';
  // O CONTRA PESADO (o jeito do Cassius): logo depois da defesa perfeita, o contra-ataque pesa mais e deixa tonto
  const dh = GLADIADORES_ACAO[h.quem];
  if (m === 'devolver' && dh.contraForte && s.t - (h.perfeitaEm ?? -9) < (dh.contraDura ?? 0.6) + 0.3) g = { ...g, nome: 'CONTRA PESADO', dano: g.dano * dh.contraForte, atordoa: Math.max(g.atordoa, 1) };
  // CONTRA-GOLPE (Cassius escudo 3): logo depois da defesa perfeita, o contra vira pancada de escudo que deixa tonto
  if (m === 'devolver' && h.quem === 'cassius' && tem(s, 'cassius.escudo.3') && s.t - (h.perfeitaEm ?? -9) < 0.9) g = { ...g, nome: 'CONTRA-GOLPE', dano: g.dano * 1.3, empurra: 6, atordoa: 1.6 };
  // O GOLPE CARREGADO: a força vem da carga (o tempo segurando)
  if (m === 'forte' && h.golpe?.momento === 'forte' && h.golpe.carga !== undefined) g = golpeCarregado(s, h.golpe.carga);
  // INVESTIDA (Cassius gládio 3): atravessa todos da frente e derruba
  if (m === 'correndo' && tem(s, 'cassius.gladio.3')) g = { ...g, nome: 'INVESTIDA', atordoa: 1.4, empurra: 1.5, alcance: g.alcance + 3.5 };
  // CONTRA-ATAQUE À VISTA (Octavius tridente 1): o contra derruba
  if (m === 'devolver' && h.quem === 'octavius' && tem(s, 'octavius.tridente.1')) g = { ...g, dano: g.dano * 1.3, atordoa: 1.5, empurra: 5 };
  // ALCANCE (Helios lança 1): a lança vai mais longe, também no ar
  if (tem(s, 'helios.lanca.1') && h.quem === 'helios') {
    if (seq) g = { ...g, nome: 'LANÇA LONGA', alcance: g.alcance + 0.7 };
    if (m === 'ar' && g.queda) g = { ...g, queda: { ...g.queda, raio: g.queda.raio + 0.6 } };
  }
  // GOLPE DA SOMBRA (Helios sombra 3): pelas costas tira o dobro
  if (m === 'giro' && tem(s, 'helios.sombra.3')) g = { ...g, nome: 'GOLPE DA SOMBRA', dano: g.dano * 2, atordoa: 1 };
  return g;
}

/** O golpe de perto pega quem está na frente (ou dos dois lados, no giro), dentro do alcance. */
/** Na diagonal: a coisa está na frente do gladiador (num arco de uns 140 graus), até esta distância no chão? */
function naFrente(h: Heroi, o: { x: number; z?: number }, alcance: number, emVolta: boolean): boolean {
  const vx = o.x - h.x;
  const vz = (o.z ?? 0) - (h.z ?? 0);
  const d = Math.hypot(vx, vz);
  if (d > alcance) return false;
  if (emVolta || d < 0.6) return true;
  return (vx * (h.fx ?? h.dir) + vz * (h.fz ?? 0)) / d > 0.34;
}

/** Na onda de treino, o ânimo enche este tanto mais rápido. */
export const ANIMO_TREINO = 2;

/**
 * BATEU NO AR (20/12/2026, os jogadores: "batia e a barra não baixava"): o golpe de perto acabou sem pegar ninguém,
 * mas tinha inimigo por perto. Um ERROU! pequeno no gladiador (no máximo um a cada 1,2 s) mostra que faltou chegar.
 */
function golpeNoAr(s: EstadoAcao, g: DefGolpe) {
  const h = s.heroi;
  if (!h.golpe || g.tiro || g.queda) return;
  if (h.golpe.acertou.some((id) => s.inimigos.some((i) => i.id === id))) return;
  if (!s.inimigos.some((i) => i.estado !== 'morto' && i.tipo !== 'boneco' && !i.escondido && noChao(i, h) < 4.5)) return;
  if (s.eventos.some((ev) => ev.tipo === 'errou' && ev.texto === 'heroi' && s.t - ev.t < 1.2)) return;
  evento(s, 'errou', h.x, 2.4, undefined, 'heroi', h.z);
}

/** OS REFORÇOS: quando só sobra um de pé, entra o próximo (por um portão, longe do gladiador). */
export function chegarReforco(s: EstadoAcao) {
  if (!s.reforcos?.length) return;
  const vivos = s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco').length;
  if (vivos > 1) return;
  const [i, ...resto] = s.reforcos;
  s.reforcos = resto;
  const h = s.heroi;
  const L = s.largura ?? ARENA.largura;
  const lugar = s.profundo ? lugarNoPortao(L, s.profundo, 0, h.x, h.z ?? 0) : { x: h.x < L / 2 ? L - 1.2 : 1.2 };
  s.inimigos = [...s.inimigos, { ...i!, id: `${i!.id}-r${s.seq}`, ...lugar, dir: (lugar.x > h.x ? -1 : 1) as 1 | -1, estadoAte: s.t + 1 }];
  evento(s, 'onda', h.x, 3, undefined, 'MAIS UM!');
}

/**
 * NINGUÉM ATRAVESSA NINGUÉM (20/12/2026, os jogadores: "o Cassius passa por dentro deles"): nas Ondas, quem
 * encosta no gladiador é empurrado de leve para fora (o chefão, grande, empurra o gladiador).
 */
export function empurrarDoHeroi(s: EstadoAcao) {
  const h = s.heroi;
  if (h.y > 0.5) return;
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || i.tipo === 'boneco' || i.escondido || i.y > 0.5) continue;
    const min = grandao(i) ? 1.5 : 0.9;
    const dx = i.x - h.x;
    const dz = (i.z ?? 0) - (h.z ?? 0);
    const d = Math.hypot(dx, dz);
    if (d >= min) continue;
    const ux = d > 0.001 ? dx / d : (h.fx ?? h.dir);
    const uz = d > 0.001 ? dz / d : (h.fz ?? 0);
    const falta = (min - d) * 0.5;
    if (grandao(i)) {
      h.x -= ux * falta;
      h.z = (h.z ?? 0) - uz * falta;
    } else {
      i.x += ux * falta;
      i.z = (i.z ?? 0) + uz * falta;
    }
  }
}

function acertarDePerto(s: EstadoAcao) {
  const h = s.heroi;
  const golpe = h.golpe;
  if (!golpe) return;
  const g = golpeDaArvore(s, golpe.momento);
  if (g.queda || g.tiro) return;
  if (golpe.t < g.antes || golpe.t > g.antes + g.ativo) return;
  for (const a of s.aderecos) {
    // O GOLPE NA HORA (21/12/2026): segurando para o forte, o golpe rápido do aperto já derrubou a estante; o golpe
    // forte do Cassius que pega nela ainda caindo EMPURRA para longe (como quando o forte era o primeiro a pegar)
    if (a.armadoAte !== undefined && !a.empurrado && golpe.momento === 'forte' && h.quem === 'cassius' && a.def.efeito === 'cai' && !golpe.acertou.includes(a.id)) {
      const dx = (a.x - h.x) * h.dir;
      if (s.profundo ? naFrente(h, a, g.alcance + 0.8, false) : dx > -0.3 && dx <= g.alcance + 0.6) {
        golpe.acertou.push(a.id);
        empurrarEstante(s, a);
      }
      continue;
    }
    if (s.t < a.prontoEm || a.armadoAte !== undefined || golpe.acertou.includes(a.id) || PARADOS.includes(a.def.efeito)) continue;
    const dx = (a.x - h.x) * h.dir;
    if (s.profundo ? naFrente(h, a, g.alcance + 0.8, false) : dx > -0.3 && dx <= g.alcance + 0.6) {
      golpe.acertou.push(a.id);
      usarAdereco(s, a);
    }
  }
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || golpe.acertou.includes(i.id)) continue;
    const dx = (i.x - h.x) * h.dir;
    const dentro = s.profundo ? naFrente(h, i, g.alcance + 0.5 + (grandao(i) ? 0.9 : 0), !!g.ambos) : g.ambos ? Math.abs(i.x - h.x) <= g.alcance + 0.4 : dx > -0.3 && dx <= g.alcance + 0.4;
    if (!dentro || Math.abs(i.y - h.y) > 1.8) continue;
    golpe.acertou.push(i.id);
    bater(s, i, g, respostaDe(golpe.momento), g.ambos ? Math.sign(i.x - h.x || h.dir) : h.dir, golpe.momento.startsWith('seq') || golpe.momento === 'correndo');
  }
}

/** O golpe do inimigo chega no herói: esquiva, muralha, defesa (perfeita ou não) ou dano. */
/** Na diagonal: os grandes (chefões) ocupam mais chão. */
export const grandao = (i: Inimigo) => !!(i.gen?.chefe || i.chefe || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'leao');
/** Na diagonal: até onde o golpe de perto dele alcança no chão. */
export const alcanceNoChao = (i: Inimigo) => (grandao(i) ? 3.2 : 2);

/**
 * O INTERVALO das Ondas: depois de quantas ondas vencidas (o treino conta como a 1). De 5 em 5 enquanto vêm os
 * comuns (5, 10, 15, 20); quando começam os chefões (depois da onda 21), de 10 em 10: 30, 40, 50...
 * (12/12/2026, o Lucas: "quando começar a aparecer os boss, pode ser de 10 em 10 o intervalo").
 */
export const ONDAS_DOS_COMUNS = 21;
export const ehIntervalo = (vencidas: number) => vencidas > 0 && (vencidas < ONDAS_DOS_COMUNS ? vencidas % 5 === 0 : vencidas % 10 === 0);
/** No intervalo, a vida volta metade (entre as outras ondas, 20%). */
export const CURA_INTERVALO = 0.5;
/** Quantas vezes esta vantagem foi escolhida nesta ida. */
export const quantasVantagens = (s: EstadoAcao, id: string) => (s.vantagens ?? []).filter((v) => v === id).length;
/**
 * O QUE CADA CARTA DO INTERVALO FAZ, por quantas vezes ela foi escolhida (12/12/2026, o Lucas: "todas as cartas
 * têm que acumular e fazer diferença de verdade, não só um nome"). Cada escolha soma (duas = o dobro).
 */
export const CARTAS = {
  /** BRAÇO FORTE: +25% de dano por carta. */
  forca: (k: number) => 1 + 0.25 * k,
  /** PELE DE BRONZE: -20% do dano que entra por carta (no máximo -60%). */
  defesa: (k: number) => Math.max(0.4, 1 - 0.2 * k),
  /** CORAÇÃO GRANDE: +25% de vida máxima por carta (e cura isso na hora). */
  vida: (k: number) => 1 + 0.25 * k,
  /** PLATEIA DO SEU LADO: o especial enche +50% mais rápido por carta. */
  animo: (k: number) => 1 + 0.5 * k,
  /** PULMÃO DE FERRO: +35% de fôlego máximo e +25% de fôlego voltando por carta. */
  folegoMax: (k: number) => 1 + 0.35 * k,
  folegoVolta: (k: number) => 1 + 0.25 * k,
  /** ÂNIMO DA VITÓRIA: cada inimigo que cai devolve 6% da vida máxima por carta. */
  cura: (k: number) => 0.06 * k,
};
/** Até quantas vezes cada carta ainda muda alguma coisa (a Pele de Bronze para em 3). */
export const CARTA_MAX: Record<string, number> = { defesa: 3 };

/** Os golpes que gastam fôlego como movimento grande (o fôlego espera um instante para voltar; cansado, não saem). */
const GOLPE_GRANDE = new Set<Momento>(['forte', 'ar', 'correndo', 'giro']);
/** Dá para gastar? Com fôlego, sempre (a última esquiva sai, mas cansa); cansado, só se tiver o custo inteiro. */
export const podeGastar = (h: Heroi, custo: number) => (h.cansado ? h.folego >= custo : h.folego > 0);
/** Gasta o fôlego. Acabou: CANSADO (só sai dele com FOLEGO.descansado da barra). */
export function gastarFolego(s: EstadoAcao, custo: number, grande: boolean) {
  const h = s.heroi;
  h.folego = Math.max(0, h.folego - custo);
  if (grande) h.gastouEm = s.t;
  if (h.folego <= 0.5 && !h.cansado) {
    h.folego = 0;
    h.cansado = true;
    h.gastouEm = s.t;
    evento(s, 'semfolego', h.x, 2.8, undefined, 'SEM FÔLEGO!');
  }
}
/** Apertou o que o cansaço não deixa: o aviso (no máximo um a cada meio segundo). */
/** Apertou o especial sem o Ânimo cheio: um aviso curto com quanto já tem (no máximo um a cada 0,4 s). */
function avisarSemAnimo(s: EstadoAcao) {
  if (s.eventos.some((ev) => ev.tipo === 'semanimo' && s.t - ev.t < 0.4)) return;
  const pct = Math.floor((s.heroi.animo / ANIMO_MAX) * 100);
  evento(s, 'semanimo', s.heroi.x, 2.8, pct, `ÂNIMO: ${pct}%`);
}
function avisarCansado(s: EstadoAcao) {
  if (s.eventos.some((ev) => ev.tipo === 'semfolego' && s.t - ev.t < 0.5)) return;
  evento(s, 'semfolego', s.heroi.x, 2.8, undefined, 'CANSADO!');
}
/** O fôlego volta: parado mais, andando menos; no ar, golpeando ou defendendo, não volta. */
function voltarFolego(s: EstadoAcao, andando: boolean, dt: number) {
  const h = s.heroi;
  const max = folegoMaxDe(h);
  if (h.folego > max) h.folego = max;
  const espera = s.t - (h.gastouEm ?? -9) < FOLEGO.espera;
  // a sequência (golpe leve) não para o fôlego: ele volta devagar, como andando
  const leve = !h.golpe || !GOLPE_GRANDE.has(h.golpe.momento);
  // carregando o golpe carregado, o fôlego também não volta (senão dava para soltar um atrás do outro)
  const carregando = h.carregandoDesde !== null && h.carregandoDesde !== undefined;
  if (!h.defendendo && leve && h.noChao && !espera && !carregando) {
    const base = h.cansado ? FOLEGO.voltaCansado : andando || h.golpe ? FOLEGO.voltaAndando : FOLEGO.voltaParado;
    const kf = quantasVantagens(s, 'folego');
    const guardiao = tem(s, 'emblema.guardiao-aqueduto');
    const mult = (guardiao ? 1.35 : 1) * CARTAS.folegoVolta(kf) * (max / FOLEGO_MAX);
    const antes = h.folego;
    h.folego = Math.min(max, h.folego + base * mult * dt);
    // o emblema do Guardião avisa quando o fôlego enche (depois de ter gastado bastante)
    if (guardiao && antes < max && h.folego >= max) avisarEmblema(s, 'guardiao-aqueduto', h.x, 12);
  }
  if (h.cansado && h.folego >= max * FOLEGO.descansado) h.cansado = false;
}
/** Nas Ondas: quanto tempo a queda do pulo demora para voltar (segundos). */
export const QUEDA_RECARGA = 1.6;
/** O raio da roda de livros (a Muralha de Livros nas Ondas). */
export const RAIO_MURALHA = 2;
/** O centro da muralha agora (a Muralha que Anda vai junto com ele). */
export function centroDaMuralha(s: EstadoAcao): { x: number; z: number } {
  const h = s.heroi;
  return tem(s, 'cassius.final.1') ? { x: h.x, z: h.z ?? 0 } : { x: h.muralhaX ?? h.x, z: h.muralhaZ ?? h.z ?? 0 };
}
/** Na diagonal: o gladiador está dentro da roda de livros (e ela ainda está de pé)? */
export function dentroDaMuralha(s: EstadoAcao): boolean {
  const h = s.heroi;
  if (s.t >= h.muralhaAte) return false;
  return noChao(h, centroDaMuralha(s)) < RAIO_MURALHA + 0.2;
}
/**
 * A MURALHA DE LIVROS NAS ONDAS (11/12/2026, o Lucas: "a parede não bloqueia nada"): enquanto ela está de pé,
 * ninguém entra na roda (quem encosta é empurrado para fora) e o tiro que bate nela volta para quem atirou.
 */
function segurarNaMuralha(s: EstadoAcao) {
  const h = s.heroi;
  if (!s.profundo || s.t >= h.muralhaAte) return;
  const c = centroDaMuralha(s);
  const L = s.largura ?? ARENA.largura;
  for (const i of s.inimigos) {
    if (i.estado === 'morto' || i.tipo === 'boneco' || i.escondido) continue;
    const min = RAIO_MURALHA + (grandao(i) ? 1.2 : 0.5);
    const dx = i.x - c.x;
    const dz = (i.z ?? 0) - c.z;
    const d = Math.hypot(dx, dz);
    if (d >= min) continue;
    const ux = d > 0.01 ? dx / d : 1;
    const uz = d > 0.01 ? dz / d : 0;
    const q = dentroDoOval(L, s.profundo, c.x + ux * min, c.z + uz * min, grandao(i) ? 1.3 : 0.8);
    i.x = q.x;
    i.z = Math.max(0.3, Math.min(s.profundo - 0.3, q.z));
    // o que corria para cima dele para na parede de livros
    i.corre = undefined;
  }
  for (const p of s.projeteis) {
    if (p.de !== 'inimigo' || p.z === undefined) continue;
    const d = Math.hypot(p.x - c.x, p.z - c.z);
    if (d > RAIO_MURALHA + 0.3) continue;
    // bateu nos livros: volta (metade da força) para o lado de onde veio
    p.de = 'heroi';
    p.vx = -p.vx;
    p.vz = -(p.vz ?? 0);
    p.dano = Math.max(1, Math.round(p.dano / 2));
    p.resta = 20;
    p.acertou = [];
    evento(s, 'reflexo', p.x, 2, undefined, undefined, p.z);
  }
}

/**
 * O golpe do inimigo chega no gladiador. `peso`: o ATAQUE FORTE quebra a defesa comum (só a perfeita ou a esquiva
 * seguram) e o GOLPE TERRÍVEL não dá para defender de jeito nenhum (só pular ou esquivar).
 */
export function golpearHeroi(s: EstadoAcao, dano: number, deX: number, fogo: boolean, de?: Inimigo, peso?: 'forte' | 'terrivel'): 'acertou' | 'refletiu' | 'falhou' {
  const h = s.heroi;
  const d = def(h);
  // NO INTERVALO DAS ONDAS (20/12/2026): as cartas estão na tela e o gladiador não pode andar; o fogo que ficou no
  // chão, o tiro que ainda voava ou a pedra do fundo não pegam nele
  if (s.intervalo) return 'falhou';
  // A DIFICULDADE: no FÁCIL bate mais fraco, no DIFÍCIL mais forte
  dano *= dificuldadeDe(s).dano;
  // nas Ondas, a força dele naquela onda (a curva)
  if (de?.danoMult) dano *= de.danoMult;
  // no ÚLTIMO RECURSO, o inimigo bate 25% mais forte
  if (de && (de.ultimo ?? 0) > 0) dano = Math.round(dano * 1.25);
  // na arena inclinada, o golpe de perto (que sai do corpo dele) não pega quem está em outra linha
  if (s.profundo && de && !(MEDIU.id === de.id && MEDIU.t === s.t) && Math.abs(deX - de.x) < 0.7 && noChao(h, de) > alcanceNoChao(de)) return 'falhou';
  if (de && de.cego > 0) {
    de.cego -= 1;
    evento(s, 'errou', h.x, 2.2);
    if (s.sombraFalsa && s.t < s.sombraFalsa.ate) evento(s, 'meta', h.x, 0, undefined, 'sombra');
    return 'falhou';
  }
  if (s.t < h.invulAte || s.t < h.esquivaAte) {
    // ESQUIVA PERFEITA do Octavius (rolar bem na hora): o próximo golpe vira contra-ataque.
    if (d.esquiva.tipo === 'rolar' && s.t - h.esquivaDesde <= (JANELA_PERFEITA + 0.1) * dificuldadeDe(s).janela) {
      h.devolverAte = s.t + 0.7;
      ganharAnimo(h, ANIMO_GANHO.perfeita);
      evento(s, 'perfeito', h.x, 2.4);
      // CONTRA-ATAQUE À VISTA (Octavius tridente 1): o brilho verde
      if (tem(s, 'octavius.tridente.1')) evento(s, 'contra', h.x, 3, undefined, 'CONTRA!');
    } else {
      if (s.t < h.esquivaAte) ganharAnimo(h, ANIMO_GANHO.esquiva);
      evento(s, 'esquivou', h.x, 2.2);
    }
    return 'falhou';
  }
  const deFrente = Math.sign(deX - h.x) === h.dir || deX === h.x;
  // A MURALHA: fica onde nasceu (a Muralha que Anda vai junto) e protege a frente (a Biblioteca Inteira, em volta)
  // NA DIAGONAL (as Ondas): a muralha é uma RODA de livros em volta dele; dentro dela, tudo é bloqueado
  const naMuralha = s.profundo ? dentroDaMuralha(s) : s.t < h.muralhaAte && (tem(s, 'cassius.final.1') || Math.abs(h.x - (h.muralhaX ?? h.x)) < 1.7) && (deFrente || tem(s, 'cassius.final.3'));
  if (naMuralha) {
    evento(s, 'reflexo', h.x, 2.2);
    if (tem(s, 'cassius.final.3')) h.animo = Math.min(ANIMO_MAX, h.animo + 10);
    if (de && !fogo) {
      de.vida -= Math.round(dano / 2);
      evento(s, 'acerto', de.x, 1.8, Math.round(dano / 2));
      morreu(s, de);
    }
    return 'refletiu';
  }
  // o GOLPE TERRÍVEL passa por qualquer defesa (escudo, espelho, na hora certa ou não)
  if (h.defendendo && deFrente && peso !== 'terrivel') {
    const perfeita = s.t - h.defesaDesde <= JANELA_PERFEITA * (tem(s, 'cassius.escudo.1') ? 1.5 : 1) * (d.janelaPerfeita ?? 1) * dificuldadeDe(s).janela;
    // o ATAQUE FORTE quebra a defesa comum (na primeira luta da História, qualquer escudo segura: é a aula)
    if (!perfeita && peso === 'forte' && !s.comeco) return guardaQuebrada(s, dano, deX, false);
    // SEM FÔLEGO NA DEFESA: a guarda quebra (passa metade do golpe e ele fica tonto um instante)
    if (!perfeita && (h.cansado || h.folego <= 0)) return guardaQuebrada(s, dano, deX);
    h.devolverAte = s.t + (d.contraDura ?? 0.6);
    // a defesa perfeita devolve um pouco de fôlego; a outra gasta
    if (perfeita) h.folego = Math.min(folegoMaxDe(h), h.folego + FOLEGO.perfeita);
    else gastarFolego(s, FOLEGO.bloqueio, true);
    // LAMPEJO (Helios luz 1): a defesa perfeita com o espelho solta um clarão que cega quem está na frente
    if (perfeita && d.defesa.tipo === 'espelho' && tem(s, 'helios.luz.1')) {
      evento(s, 'clarao', h.x + h.dir, 2.2, undefined, 'LAMPEJO');
      for (const i of s.inimigos)
        if (i.estado !== 'morto' && i.tipo !== 'boneco' && (i.x - h.x) * h.dir > -0.3 && Math.abs(i.x - h.x) < 4) {
          i.cego = Math.max(i.cego, 1);
          evento(s, 'cego', i.x, 2.2, undefined, 'LAMPEJO');
        }
    }
    if (d.defesa.tipo === 'espelho' && fogo) {
      evento(s, 'reflexo', h.x, 2.2);
      if (perfeita) h.perfeitaEm = s.t;
      return 'refletiu';
    }
    // ESCUDO QUE DEVOLVE (Cassius escudo 2): a defesa perfeita devolve pedra, fogo e páginas
    if (perfeita && !de && d.defesa.tipo === 'escudo' && tem(s, 'cassius.escudo.2')) {
      h.perfeitaEm = s.t;
      evento(s, 'reflexo', h.x, 2.6, undefined, 'DEVOLVEU!');
      return 'refletiu';
    }
    if (perfeita) {
      h.perfeitaEm = s.t;
      // A DEFESA PERFEITA DEIXA ELE TONTO (21/12/2026, no lugar das páginas e da luz): fica aberto um instante
      if (de) deixarTonto(s, de);
      ganharAnimo(h, ANIMO_GANHO.perfeita);
      if (emblemaAge(s, 'arquivista', h.x)) h.animo = Math.min(ANIMO_MAX, h.animo + 8);
      if (de && emblemaAge(s, 'eclipse', de.x, 3)) {
        de.cego += 1;
        evento(s, 'cego', de.x, 2.2);
      }
      evento(s, 'perfeito', h.x, 2.4);
      return 'falhou';
    }
    ganharAnimo(h, ANIMO_GANHO.bloqueio);
    // O escudo do Cassius segura o soco inteiro e 75% do fogo; o espelho do Helios segura metade do soco.
    const passa = Math.round(d.defesa.tipo === 'espelho' ? dano * 0.5 : fogo ? dano * 0.25 : 0);
    if (passa) h.vida = Math.max(s.naoPerde ? 1 : 0, h.vida - passa);
    evento(s, 'bloqueio', h.x, 2.2, passa || undefined);
    if (h.vida <= 0) s.fim = 'derrota';
    return 'falhou';
  }
  if (emblemaAge(s, 'pretor-de-aco', h.x, 10)) dano *= 0.9;
  if (!de && emblemaAge(s, 'sibila-corrompida', h.x)) dano *= 0.85;
  const real = Math.round((dano * d.fragil) / s.mult.defesa);
  h.vida = Math.max(s.naoPerde ? 1 : 0, h.vida - real);
  h.feridoAte = s.t + 0.3;
  h.invulAte = s.t + 0.6;
  perderCarga(s);
  h.vx = Math.sign(h.x - deX || -h.dir) * 4;
  h.golpe = null;
  s.combo = 0;
  s.paradaAte = s.t + 0.06 * (s.semFim ? PARADA_NAS_ONDAS : 1);
  evento(s, 'dano', h.x, 2.2, real);
  ganharAnimo(h, ANIMO_GANHO.apanhou);
  if (h.vida <= 0) s.fim = 'derrota';
  return 'acertou';
}

/** A GUARDA QUEBRADA (sem fôlego na defesa, ou o ataque forte na defesa comum): passa metade e ele fica tonto. */
function guardaQuebrada(s: EstadoAcao, dano: number, deX: number, cansa = true): 'acertou' {
  const h = s.heroi;
  const d = def(h);
  const real = Math.round((dano * FOLEGO.guardaPassa * d.fragil) / s.mult.defesa);
  h.vida = Math.max(s.naoPerde ? 1 : 0, h.vida - real);
  h.defendendo = false;
  // (sem fôlego, ele fica cansado; o ATAQUE FORTE só abre a guarda e empurra)
  if (cansa) {
    h.folego = 0;
    h.cansado = true;
  }
  h.gastouEm = s.t;
  h.feridoAte = s.t + FOLEGO.guardaTonto;
  h.invulAte = s.t + 0.6;
  h.vx = Math.sign(h.x - deX || -h.dir) * 5;
  h.golpe = null;
  s.combo = 0;
  evento(s, 'guarda', h.x, 2.9, undefined, 'GUARDA QUEBRADA!');
  evento(s, 'dano', h.x, 2.2, real);
  ganharAnimo(h, ANIMO_GANHO.apanhou);
  if (h.vida <= 0) s.fim = 'derrota';
  return 'acertou';
}
/** Apanhou carregando o golpe: perde a carga e fica tonto um instante (o risco do golpe carregado). */
function perderCarga(s: EstadoAcao) {
  const h = s.heroi;
  if (h.carregandoDesde === null || h.carregandoDesde === undefined) return;
  h.carregandoDesde = null;
  h.segurandoDesde = null;
  h.feridoAte = Math.max(h.feridoAte, s.t + CARREGADO.tonto);
  evento(s, 'descarregou', h.x, 2.6);
}
/** Quanto tempo o inimigo fica tonto com a defesa perfeita (o chefão, só depois do ataque forte, e menos). */
export const TONTO_PERFEITA = { comum: 0.8, chefe: 0.6 };
/** A defesa perfeita deixa o inimigo tonto (o chefão só fica quando a defesa foi no ataque forte dele). */
function deixarTonto(s: EstadoAcao, i: Inimigo) {
  if (i.estado === 'morto' || i.tipo === 'boneco' || i.copia) return;
  const forte = i.pesado?.tipo === 'forte';
  if (grandao(i) && !forte) return;
  // o chefão feito à mão tem o golpe dele no meio: só abre se não estiver no meio de um golpe próprio
  if (i.tipo === 'feito' && i.golpe && !forte) return;
  i.pesado = undefined;
  i.golpe = i.tipo === 'feito' ? undefined : i.golpe;
  i.estado = 'atordoado';
  i.ataque = null;
  i.vx = 0;
  i.estadoAte = s.t + (grandao(i) ? TONTO_PERFEITA.chefe : TONTO_PERFEITA.comum);
  i.abertoAte = i.estadoAte;
  evento(s, 'tonto', i.x, 3);
}

/**
 * NA DIAGONAL, o inimigo anda pelo chão todo. A IA de sempre decide a velocidade "para a frente" (vx com o sinal de
 * dir: positivo = indo para o gladiador, negativo = recuando); aqui ela vira um passo no chão, na direção do eixo:
 * para o gladiador (ou para a vaga onde ele espera a vez). Durante o golpe o eixo fica parado (a investida vai reto).
 */
function moverNoChao(s: EstadoAcao, i: Inimigo, dt: number) {
  const P = s.profundo ?? 0;
  const h = s.heroi;
  const z = i.z ?? P / 2;
  if (i.estado !== 'ataca' || !i.eixo) {
    const alvo = i.estado === 'anda' && i.vaga ? i.vaga : { x: h.x, z: h.z ?? 0 };
    const dx = alvo.x - i.x;
    const dz = alvo.z - z;
    const d = Math.hypot(dx, dz);
    if (d > 0.05) i.eixo = { x: dx / d, z: dz / d };
    else i.eixo ??= { x: i.dir, z: 0 };
  }
  // empurrado (apanhou) ou recuando: vx tem o sinal contrário de dir
  let f = i.vx * i.dir;
  // o Coliseu é grande: quem está longe anda mais depressa até chegar perto (não fica meio minuto andando)
  if (f > 0 && i.estado !== 'ataca') f *= 1 + Math.max(0, Math.min(1.2, (noChao(h, i) - 5) * 0.2));
  const L = s.largura ?? ARENA.largura;
  const q = dentroDoOval(L, P, i.x + i.eixo.x * f * dt, z + i.eixo.z * f * dt, grandao(i) ? 1.3 : 0.8);
  i.x = Math.max(0.6, Math.min(L - 0.6, q.x));
  i.z = Math.max(0.3, Math.min(P - 0.3, q.z));
  i.vaga = undefined;
}

function passoInimigo(s: EstadoAcao, i: Inimigo, dt: number) {
  const h = s.heroi;
  if (s.profundo) moverNoChao(s, i, dt);
  else i.x = Math.max(0.6, Math.min(ARENA.largura - 0.6, i.x + i.vx * dt));
  // gravidade (o rato pula)
  if (i.y > 0 || i.vy > 0) {
    i.vy -= GRAVIDADE * dt;
    i.y = Math.max(0, i.y + i.vy * dt);
    if (i.y === 0) i.vy = 0;
  } else i.vx *= Math.pow(0.02, dt);
  if (i.tipo === 'boneco' || i.estado === 'morto') return;
  if (s.t < i.presoAte) return;
  // na diagonal, a distância é no chão (para os lados e para o fundo)
  const dist = s.profundo ? noChao(h, i) : Math.abs(h.x - i.x);
  // AS ONDAS: quem não tem a vez não ataca; ronda em volta, longe (só dois atacam de cada vez)
  if (s.semFim && s.profundo && i.estado === 'anda' && comumDasOndas(i) && !i.golpe && !i.escondido && i.y === 0 && !vezDeAtacar(s, i)) return rondar(s, i);
  // OS TRÊS TIPOS DE ATAQUE: o forte (amarelo) e o terrível (vermelho)
  if (passoPesado(s, i, dist)) return;
  // NA DIAGONAL (as Ondas): o ataque próprio de cada um, desenhado no chão
  if (s.profundo && passoProprio(s, i, dist)) return;
  if (i.tipo === 'rato') return passoRato(s, i, dist);
  if (i.tipo === 'pretoriano') return passoPretoriano(s, i, dist, dt);
  if (i.tipo === 'besteiro') return passoBesteiro(s, i, dist, dt);
  if (i.tipo === 'leao') return passoLeao(s, i, dist);
  if (i.tipo === 'fornalha') return passoFornalha(s, i, dist, dt);
  if (i.tipo === 'arquivista') return i.copia ? passoCopia(s, i, dist) : passoArquivista(s, i, dist);
  if (i.tipo === 'feito') return passoFeito(s, i, dist, dt);
  if (i.tipo === 'generico') return passoGenerico(s, i, dist, dt);
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.5;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    if (dist > 1.5) i.x += i.dir * 1.5 * dt;
    if (s.t >= i.estadoAte) {
      const querFogo = dist > 3 || (dist > 1.6 && i.vez % 3 === 2);
      if (dist < 1.9 || querFogo) {
        i.estado = 'aviso';
        i.ataque = querFogo && dist > 1.6 ? 'fogo' : 'soco';
        i.estadoAte = s.t + (i.ataque === 'fogo' ? 0.75 : 0.6);
        i.acertou = false;
        i.vez += 1;
      }
    }
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    i.estadoAte = s.t + (i.ataque === 'fogo' ? 0.2 : 0.18);
    if (i.ataque === 'fogo') {
      if (i.cego > 0) {
        i.cego -= 1;
        evento(s, 'errou', i.x, 2.2);
      } else {
        s.seq += 1;
        s.projeteis.push({ id: s.seq, tipo: 'fogo', x: i.x + i.dir * 0.8, y: 0.9, vx: i.dir * 6.5, vy: 0, dano: 14, de: 'inimigo', resta: 20, acertou: [] });
      }
    }
    return;
  }
  if (i.estado === 'ataca') {
    if (i.ataque === 'soco' && !i.acertou) {
      const dx = (h.x - i.x) * i.dir;
      if (dx > -0.2 && dx < 1.7 && h.y < 1.5) {
        i.acertou = true;
        golpearHeroi(s, 12, i.x, false, i);
        if ((i.estado as Inimigo['estado']) === 'morto') return;
      }
    }
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.ataque = null;
      i.estadoAte = s.t + 0.9;
    }
  }
}

/** O RATO: corre até perto e pula em você. */
function passoRato(s: EstadoAcao, i: Inimigo, dist: number) {
  const h = s.heroi;
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte && i.y === 0) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.4;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    if (dist > 2.2) i.vx = i.dir * 3;
    else i.vx = 0;
    if (dist < 3.2 && s.t >= i.estadoAte) {
      i.estado = 'aviso';
      i.ataque = 'pulo';
      i.estadoAte = s.t + 0.4;
      i.vx = 0;
      i.acertou = false;
    }
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    i.estadoAte = s.t + 0.7;
    i.vy = 6.5;
    i.vx = i.dir * 7;
    return;
  }
  if (i.estado === 'ataca') {
    if (!i.acertou && pertoNoChao(s, i, 0.7) && Math.abs(h.y - i.y) < 1.2) {
      i.acertou = true;
      golpearHeroi(s, 7, i.x, false, i);
    }
    if (s.t >= i.estadoAte && i.y === 0) {
      i.estado = 'anda';
      i.ataque = null;
      i.estadoAte = s.t + 0.9;
    }
  }
}

/** O PRETORIANO ESCUDEIRO: anda devagar com o escudo na frente e dá uma estocada de lança. */
function passoPretoriano(s: EstadoAcao, i: Inimigo, dist: number, dt: number) {
  const h = s.heroi;
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.6;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    if (dist > 2) i.x += i.dir * 1.2 * dt;
    if (dist < 2.5 && s.t >= i.estadoAte) {
      i.estado = 'aviso';
      i.ataque = 'lanca';
      i.estadoAte = s.t + 0.7;
      i.acertou = false;
    }
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    i.estadoAte = s.t + 0.2;
    return;
  }
  if (i.estado === 'ataca') {
    const dx = (h.x - i.x) * i.dir;
    if (!i.acertou && dx > -0.2 && dx < 2.5 && h.y < 1.5) {
      i.acertou = true;
      golpearHeroi(s, 14, i.x, false, i);
      if ((i.estado as Inimigo['estado']) === 'morto') return;
    }
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.ataque = null;
      i.estadoAte = s.t + 1.1;
    }
  }
}

/** O BESTEIRO: fica longe (foge se você chega perto) e atira virotes retos. */
function passoBesteiro(s: EstadoAcao, i: Inimigo, dist: number, dt: number) {
  const h = s.heroi;
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.6;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    if (dist < 4) i.x -= i.dir * 2 * dt;
    else if (dist > 7.5) i.x += i.dir * 1.6 * dt;
    if (s.t >= i.estadoAte && dist > 2) {
      i.estado = 'aviso';
      i.ataque = 'virote';
      i.estadoAte = s.t + 0.65;
    }
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    i.estadoAte = s.t + 0.15;
    if (i.cego > 0) {
      i.cego -= 1;
      evento(s, 'errou', i.x, 2.2);
    } else {
      s.seq += 1;
      s.projeteis.push({ id: s.seq, tipo: 'virote', x: i.x + i.dir * 0.6, y: 1.1, vx: i.dir * 9, vy: 0, dano: 10, de: 'inimigo', resta: 20, acertou: [] });
    }
    return;
  }
  if (i.estado === 'ataca' && s.t >= i.estadoAte) {
    i.estado = 'anda';
    i.ataque = null;
    i.estadoAte = s.t + 2;
  }
}

/**
 * A VEZ DE ATACAR (06/12/2026, o Lucas: "não quero que todos ataquem ao mesmo tempo"). Nas Ondas, só DOIS comuns
 * atacam de cada vez (com um chefão na arena, só UM, porque o chefão ataca sempre). Os outros esperam a vez
 * rondando por perto, um pouco afastados, cada um no seu jeito. Fora das Ondas, todo mundo ataca como sempre.
 */
export function vezDeAtacar(s: EstadoAcao, i: Inimigo): boolean {
  if (!s.semFim || i.gen?.chefe || i.chefe) return true;
  // NA DIAGONAL (11/12/2026): a vez é uma ficha (distribuirVez): só quem tem a ficha ataca
  if (s.profundo) return grandao(i) || i.copia === true || (i.vezAte !== undefined && s.t < i.vezAte);
  const vivos = s.inimigos.filter((o) => o.estado !== 'morto' && o.tipo !== 'boneco');
  const temChefe = vivos.some((o) => o.gen?.chefe || o.chefe || o.tipo === 'fornalha' || o.tipo === 'arquivista' || o.tipo === 'leao');
  const atacando = vivos.filter((o) => o !== i && !(o.gen?.chefe || o.chefe) && (o.estado === 'aviso' || o.estado === 'ataca')).length;
  return atacando < (temChefe ? 1 : 2);
}
/** Quantos comuns atacam ao mesmo tempo nas Ondas: 2 (3 depois da onda 20); com chefão na arena, só 1. */
export function maxAtacantes(s: EstadoAcao): number {
  const chefe = s.inimigos.some((o) => o.estado !== 'morto' && !o.copia && grandao(o));
  // a onda de TREINO: um de cada vez (é para aprender)
  return chefe || s.onda === 0 ? 1 : s.onda >= 20 ? 3 : 2;
}
const semente = (i: Inimigo) => [...i.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
/** Comum das Ondas (não é chefão, cópia nem boneco): é quem precisa da vez. */
const comumDasOndas = (i: Inimigo) => i.estado !== 'morto' && i.tipo !== 'boneco' && !i.copia && !grandao(i);

/**
 * A VEZ DE ATACAR NAS ONDAS (11/12/2026, o Lucas: "vêm todos de uma vez"). A cada quadro: quem já atacou (ou
 * passou do tempo) devolve a vez e descansa um pouco; a vez livre vai para quem está mais perto e descansado.
 * Assim só 2 (ou 3, ou 1 com chefão) atacam, e eles vão se revezando.
 */
export function distribuirVez(s: EstadoAcao) {
  if (!s.semFim || !s.profundo) return;
  const h = s.heroi;
  const comuns = s.inimigos.filter(comumDasOndas);
  for (const i of comuns) {
    if (i.vezAte === undefined) continue;
    const atacando = i.estado === 'aviso' || i.estado === 'ataca' || !!i.golpe;
    if (atacando) {
      i.vezUsou = true;
      continue;
    }
    if (i.vezUsou || s.t >= i.vezAte) {
      i.vezAte = undefined;
      i.vezUsou = false;
      // no treino, quem atacou descansa mais (dá tempo de bater de volta)
      i.descansaAte = s.t + 1.4 + (semente(i) % 10) / 10 + (s.onda === 0 ? 1.4 : 0);
    }
  }
  // quem está no meio de um golpe sem a vez (ficou tonto e voltou, por exemplo) também conta
  let ocupados = comuns.filter((i) => i.vezAte !== undefined || i.estado === 'aviso' || i.estado === 'ataca').length;
  const max = maxAtacantes(s);
  if (ocupados >= max) return;
  const livres = comuns
    .filter((i) => i.vezAte === undefined && s.t >= (i.descansaAte ?? 0) && i.estado === 'anda' && !i.escondido)
    .sort((a, b) => noChao(a, h) - noChao(b, h));
  for (const i of livres) {
    if (ocupados >= max) break;
    i.vezAte = s.t + 6;
    i.vezUsou = false;
    ocupados += 1;
  }
}

/** O RAIO DA RODA: quem espera a vez ronda a uns 5 passos do gladiador (cada um no seu raio). */
export const RAIO_DA_RODA = 5.2;
const temAVez = (s: EstadoAcao, i: Inimigo) => i.vezAte !== undefined && s.t < i.vezAte;
const angulo = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/**
 * RONDAR (as Ondas): quem não tem a vez anda em roda em volta do gladiador, longe. Os que esperam dividem a roda
 * entre eles (cada um no seu lugar, uns ao lado dos outros, até cercar), e a roda gira devagar.
 */
export function rondar(s: EstadoAcao, i: Inimigo) {
  const h = s.heroi;
  const P = s.profundo ?? 0;
  const L = s.largura ?? ARENA.largura;
  const hz = h.z ?? 0;
  const k = semente(i);
  const ang = (o: Inimigo) => Math.atan2((o.z ?? 0) - hz, o.x - h.x);
  // quem está esperando agora, em ordem em volta do gladiador
  const espera = s.inimigos.filter((o) => comumDasOndas(o) && !temAVez(s, o) && o.estado !== 'aviso' && o.estado !== 'ataca');
  if (!espera.includes(i)) espera.push(i);
  const meio = Math.atan2(espera.reduce((n, o) => n + Math.sin(ang(o)), 0), espera.reduce((n, o) => n + Math.cos(ang(o)), 0));
  espera.sort((a, b) => angulo(ang(a) - meio) - angulo(ang(b) - meio));
  const n = espera.length;
  const abre = Math.min((Math.PI * 2) / n, 1.3);
  const lugar = meio + (espera.indexOf(i) - (n - 1) / 2) * abre + Math.sin(s.t * 0.25) * 0.35;
  // vai pela roda (não corta pelo meio, por cima do gladiador)
  const falta = angulo(lugar - ang(i));
  const alvo = ang(i) + Math.max(-0.7, Math.min(0.7, falta));
  const R = RAIO_DA_RODA + (k % 3) * 0.5;
  let tx = h.x + Math.cos(alvo) * R;
  let tz = hz + Math.sin(alvo) * R;
  // longe dos outros
  for (const o of s.inimigos) {
    if (o === i || o.estado === 'morto' || o.tipo === 'boneco') continue;
    const d = noChao(i, o);
    const min = 2 + (grandao(o) ? 1.4 : 0);
    if (d >= min || d < 0.001) continue;
    tx += ((i.x - o.x) / d) * (min - d);
    tz += (((i.z ?? 0) - (o.z ?? 0)) / d) * (min - d);
  }
  const q = dentroDoOval(L, P, tx, tz, 1);
  i.vaga = { x: q.x, z: Math.max(0.5, Math.min(P - 0.5, q.z)) };
  const longe = noChao(i, i.vaga);
  i.dir = i.vaga.x < i.x ? -1 : 1;
  // perto demais (acabou de atacar): sai depressa; já na roda, anda devagar
  const vel = (i.gen?.vel ?? 1.6) * (noChao(i, h) < R - 1.2 ? 1.3 : 0.85);
  i.vx = longe > 0.35 ? i.dir * Math.min(vel, longe * 2) : 0;
}

/** NINGUÉM EM CIMA DE NINGUÉM (as Ondas): quem ficou colado no outro é afastado um pouco a cada quadro. */
export function separar(s: EstadoAcao) {
  if (!s.semFim || !s.profundo) return;
  const P = s.profundo;
  const L = s.largura ?? ARENA.largura;
  const vivos = s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco' && !i.escondido && !i.corre && i.y < 0.5);
  for (let a = 0; a < vivos.length; a++)
    for (let b = a + 1; b < vivos.length; b++) {
      const i = vivos[a]!;
      const o = vivos[b]!;
      const min = 1.2 + (grandao(i) || grandao(o) ? 1 : 0);
      let dx = o.x - i.x;
      let dz = (o.z ?? 0) - (i.z ?? 0);
      let d = Math.hypot(dx, dz);
      if (d >= min) continue;
      if (d < 0.001) {
        // um em cima do outro: separa para um lado qualquer (sempre o mesmo para os dois)
        const ang = (semente(o) % 360) * (Math.PI / 180);
        dx = Math.cos(ang);
        dz = Math.sin(ang);
        d = 0.001;
      }
      const empurra = ((min - d) / 2) * 0.5;
      const ux = dx / Math.max(d, 0.001);
      const uz = dz / Math.max(d, 0.001);
      // o grandão quase não se mexe (o pequeno é que sai do caminho)
      const pi = grandao(i) && !grandao(o) ? 0.2 : grandao(o) && !grandao(i) ? 1.8 : 1;
      const qi = dentroDoOval(L, P, i.x - ux * empurra * pi, (i.z ?? 0) - uz * empurra * pi, grandao(i) ? 1.3 : 0.8);
      const qo = dentroDoOval(L, P, o.x + ux * empurra * (2 - pi), (o.z ?? 0) + uz * empurra * (2 - pi), grandao(o) ? 1.3 : 0.8);
      i.x = qi.x;
      i.z = Math.max(0.3, Math.min(P - 0.3, qi.z));
      o.x = qo.x;
      o.z = Math.max(0.3, Math.min(P - 0.3, qo.z));
    }
}

/** Quem está esperando a vez: não encosta (fica a uns 3 passos, indo e voltando). */
export function esperarVez(s: EstadoAcao, i: Inimigo, dist: number, vel: number) {
  if (s.profundo) {
    // na diagonal: cada um tem a sua vaga numa roda em volta do gladiador (uns 3,4 de distância)
    const h = s.heroi;
    const n = (i.id.length * 37 + i.id.charCodeAt(i.id.length - 1) * 11) % 12;
    const ang = (n / 12) * Math.PI * 2 + s.t * 0.15;
    const P = s.profundo;
    const vaga = { x: Math.max(1, Math.min(ARENA.largura - 1, h.x + Math.cos(ang) * 3.4)), z: Math.max(0.5, Math.min(P - 0.5, (h.z ?? 0) + Math.sin(ang) * 3.4)) };
    i.vaga = vaga;
    i.dir = vaga.x < i.x ? -1 : 1;
    i.vx = noChao(i, vaga) > 0.4 ? i.dir * vel * 0.8 : 0;
    i.estadoAte = s.t + 0.2;
    return;
  }
  const k = (i.id.length * 37 + i.vez * 13) % 10;
  const longe = 2.6 + k * 0.12;
  i.vx = dist < longe ? -i.dir * vel * 0.7 : dist > longe + 1.2 ? i.dir * vel * 0.6 : 0;
  i.estadoAte = s.t + 0.25 + k * 0.03;
}

/** O INIMIGO DA HISTÓRIA: anda até perto e usa os golpes que tinha na luta antiga, um de cada vez. */
function passoGenerico(s: EstadoAcao, i: Inimigo, dist: number, dt: number) {
  const h = s.heroi;
  const gen = i.gen!;
  if (passoFamilia(s, i, dist, dt)) return;
  const lista = gen.fases[Math.min(i.fase ?? 0, gen.fases.length - 1)] ?? gen.fases[0] ?? [];
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.5;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    const proximo = lista[i.vez % Math.max(1, lista.length)];
    const querPerto = !proximo || proximo.tipo === 'soco' || proximo.tipo === 'finta';
    i.vx = (querPerto && dist > 1.6) || dist > 7 ? i.dir * gen.vel : 0;
    if (!proximo || s.t < i.estadoAte) return;
    const pode = proximo.tipo === 'fogo' ? dist > 1.5 : proximo.tipo === 'investida' ? dist < 8 : dist < 2;
    if (!pode) {
      // De perto, o fogo vira soco (se ele tiver soco); de longe, ele só anda.
      if (proximo.tipo === 'fogo' && lista.some((a) => a.tipo === 'soco')) i.vez += 1;
      return;
    }
    if (!vezDeAtacar(s, i)) return esperarVez(s, i, dist, gen.vel);
    i.estado = 'aviso';
    i.ataque = proximo.tipo;
    i.acertou = false;
    i.vx = 0;
    i.comboResta = proximo.combo - 1;
    i.estadoAte = s.t + proximo.aviso * (1 - 0.12 * (i.fase ?? 0));
    i.vez += 1;
    return;
  }
  const atual = lista[(i.vez - 1 + lista.length) % Math.max(1, lista.length)];
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    if (i.ataque === 'soco') i.estadoAte = s.t + 0.18;
    else if (i.ataque === 'fogo') {
      i.estadoAte = s.t + 0.2;
      if (i.cego > 0) {
        i.cego -= 1;
        evento(s, 'errou', i.x, 2.2);
      } else {
        s.seq += 1;
        s.projeteis.push({ id: s.seq, tipo: 'fogo', x: i.x + i.dir * 0.8, y: 0.9, vx: i.dir * 6.5, vy: 0, dano: atual?.dano ?? 12, de: 'inimigo', resta: 20, acertou: [] });
      }
    } else if (i.ataque === 'investida') {
      i.estadoAte = s.t + 0.7;
      i.vx = i.dir * 9;
    } else {
      // FINTA: avisou e não bateu (quem se defendeu à toa gastou a vez).
      i.estadoAte = s.t + 0.1;
      evento(s, 'finta', i.x, 2.4);
    }
    return;
  }
  if (i.estado !== 'ataca') return;
  if (i.ataque === 'soco' && !i.acertou) {
    const dx = (h.x - i.x) * i.dir;
    if ((s.profundo ? pertoNoChao(s, i, 1.9) : dx > -0.2 && dx < 1.8) && h.y < 1.5) {
      i.acertou = true;
      golpearHeroi(s, atual?.dano ?? 10, i.x, false, i);
      if ((i.estado as Inimigo['estado']) === 'morto') return;
    }
  }
  if (i.ataque === 'investida') {
    i.vx = i.dir * 9;
    if (!i.acertou && pertoNoChao(s, i, 1) && h.y < 1.2) {
      i.acertou = true;
      golpearHeroi(s, atual?.dano ?? 12, i.x, false, i);
    }
  }
  if (s.t >= i.estadoAte && i.estado === 'ataca') {
    if (i.ataque === 'investida') i.vx = 0;
    if ((i.comboResta ?? 0) > 0 && i.ataque === 'soco') {
      // o combo: o próximo golpe vem logo (aviso curto)
      i.comboResta = (i.comboResta ?? 0) - 1;
      i.estado = 'aviso';
      i.estadoAte = s.t + 0.32;
      i.acertou = false;
      return;
    }
    const corrida = i.ataque === 'investida';
    if (gen.chefe && (corrida || i.vez % 4 === 0)) {
      i.estado = 'atordoado';
      i.ataque = null;
      i.estadoAte = s.t + (corrida ? 1.3 : 1.1);
      evento(s, 'cansado', i.x, 3);
      return;
    }
    i.estado = 'anda';
    i.ataque = null;
    i.estadoAte = s.t + 0.9;
  }
}

/** A FORNALHA. */
function passoFornalha(s: EstadoAcao, i: Inimigo, dist: number, dt: number) {
  const h = s.heroi;
  const fase = i.fase ?? 0;
  // a explosão do superaquecimento
  if (i.superAte !== undefined) {
    if (s.t >= i.superAte) {
      i.superAte = undefined;
      i.calor = 0;
      evento(s, 'impacto', i.x, 0, 4);
      if (pertoNoChao(s, i, 4) && h.y < 2.2) golpearHeroi(s, 22, i.x, true, i);
      i.estado = 'atordoado';
      i.ataque = null;
      i.estadoAte = s.t + 2.5;
      evento(s, 'cansado', i.x, 3);
    }
    return;
  }
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.6;
    }
    return;
  }
  i.calor = Math.min(CALOR_MAX, (i.calor ?? 0) + dt * (fase === 2 ? 9 : fase === 1 ? 7 : 5));
  if ((i.calor ?? 0) >= CALOR_MAX && i.estado === 'anda') {
    i.superAte = s.t + 1.6;
    i.estado = 'aviso';
    i.ataque = 'explosao';
    i.vx = 0;
    evento(s, 'superaquecida', i.x, 3);
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    i.vx = dist > 3.2 ? i.dir * 1.1 : 0;
    if (s.t < i.estadoAte) return;
    const lista: NonNullable<Inimigo['ataque']>[] = fase === 0 ? ['bafo', 'rolar'] : fase === 1 ? ['bafo', 'onda', 'rolar'] : ['brasas', 'bafo', 'onda', 'rolar'];
    const ataque = lista[i.vez % lista.length]!;
    i.vez += 1;
    i.estado = 'aviso';
    i.ataque = ataque;
    i.acertou = false;
    i.vx = 0;
    i.estadoAte = s.t + { bafo: 0.9, rolar: 0.7, brasas: 0.7, onda: 0.8 }[ataque as 'bafo'] * (fase === 2 ? 0.85 : 1);
    if (ataque === 'bafo') {
      i.alvos = [h.x, Math.max(1, Math.min(ARENA.largura - 1, h.x + (i.vez % 2 ? 2.4 : -2.4)))];
      i.alvosZ = zDasMarcas(i.alvos);
    }
    return;
  }
  if (i.estado === 'aviso' && i.ataque !== 'explosao' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    const a = i.ataque as string;
    if (a === 'bafo') {
      i.estadoAte = s.t + 0.35;
      (i.alvos ?? []).forEach((x, k) => {
        evento(s, 'pilar', x, 0, undefined, undefined, i.alvosZ?.[k]);
        if (naMarca(s, x, i.alvosZ?.[k], 0.9) && h.y < 2.4) golpearHeroi(s, 14, x, true, i);
      });
      i.alvos = undefined;
      i.calor = Math.min(CALOR_MAX, (i.calor ?? 0) + 8);
    } else if (a === 'onda') {
      i.estadoAte = s.t + 0.5;
      for (const lado of [-1, 1]) {
        s.seq += 1;
        s.projeteis.push({ id: s.seq, tipo: 'onda', x: i.x + lado * 1.4, y: 0.3, vx: lado * 6.5, vy: 0, dano: 11, de: 'inimigo', resta: 20, acertou: [] });
      }
      i.calor = Math.min(CALOR_MAX, (i.calor ?? 0) + 6);
    } else if (a === 'rolar') {
      i.estadoAte = s.t + 3;
      i.vx = i.dir * 9;
    } else if (a === 'brasas') {
      i.estadoAte = s.t + 0.5;
      for (const off of [-1.6, 0, 1.6]) {
        const alvo = Math.max(0.5, Math.min(ARENA.largura - 0.5, h.x + off));
        const tempo = 1.2;
        s.seq += 1;
        s.projeteis.push({ id: s.seq, tipo: 'brasa', x: i.x, y: 2.6, vx: (alvo - i.x) / tempo, vy: 5, dano: 10, de: 'inimigo', resta: 40, acertou: [] });
      }
      i.calor = Math.min(CALOR_MAX, (i.calor ?? 0) + 6);
    }
    return;
  }
  if (i.estado !== 'ataca') return;
  if (i.ataque === 'rolar') {
    i.vx = i.dir * 9;
    if (!i.acertou && pertoNoChao(s, i, 1.3) && h.y < 1.4) {
      i.acertou = true;
      golpearHeroi(s, 16, i.x, false, i);
    }
    if (i.x <= 1.4 || i.x >= ARENA.largura - 1.4) {
      i.vx = 0;
      i.estado = 'anda';
      i.ataque = null;
      i.estadoAte = s.t + 0.8;
      i.calor = Math.min(CALOR_MAX, (i.calor ?? 0) + 15);
      evento(s, 'impacto', i.x, 0, 1);
      return;
    }
  }
  if (s.t >= i.estadoAte && i.estado === 'ataca') {
    i.estado = 'anda';
    i.ataque = null;
    i.estadoAte = s.t + 0.9;
  }
}

/** Uma página voando reto: baixa (pule) ou alta (fique no chão). */
function pagina(s: EstadoAcao, i: Inimigo, alta: boolean, dano: number) {
  s.seq += 1;
  const dir = s.heroi.x < i.x ? -1 : 1;
  s.projeteis.push({ id: s.seq, tipo: 'pagina', x: i.x + dir * 0.8, y: alta ? 1.9 : 0.6, vx: dir * 7.5, vy: 0, dano, de: 'inimigo', resta: 22, acertou: [] });
}

/** A CÓPIA do Arquivista: flutua, joga páginas fracas e some sozinha depois de um tempo. */
function passoCopia(s: EstadoAcao, i: Inimigo, dist: number) {
  const h = s.heroi;
  if (s.t >= (i.alvoX ?? 0)) {
    i.estado = 'morto';
    i.vida = 0;
    evento(s, 'sumiu', i.x, 1.4);
    return;
  }
  i.dir = h.x < i.x ? -1 : 1;
  i.vx = dist > 4.5 ? i.dir * 1 : dist < 2.5 ? -i.dir * 1 : 0;
  if (i.estado === 'anda' && s.t >= i.estadoAte) {
    i.estado = 'aviso';
    i.ataque = 'paginas';
    i.estadoAte = s.t + 0.75;
  } else if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    pagina(s, i, i.vez % 2 === 1, 6);
    i.vez += 1;
    i.estado = 'anda';
    i.ataque = null;
    i.estadoAte = s.t + 2.4;
  }
}

/** O ARQUIVISTA SOMBRIO. */
function passoArquivista(s: EstadoAcao, i: Inimigo, dist: number) {
  const h = s.heroi;
  const fase = i.fase ?? 0;
  if (i.estado === 'atordoado') {
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.6;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    // ele gosta de distância: chega perto só um pouco e foge quando você encosta
    i.vx = dist > 5.5 ? i.dir * 1.4 : dist < 2.6 ? -i.dir * 2.2 : 0;
    if (s.t < i.estadoAte) return;
    const temCopias = s.inimigos.some((c) => c.copia && c.estado !== 'morto');
    const lista: NonNullable<Inimigo['ataque']>[] = fase === 0 ? ['paginas', 'gavetas', 'copias'] : fase === 1 ? ['copias', 'paginas', 'gavetas'] : ['apagao', 'paginas', 'copias', 'gavetas'];
    let ataque = lista[i.vez % lista.length]!;
    if (ataque === 'copias' && temCopias) ataque = 'paginas';
    if (ataque === 'apagao' && s.t < (i.apagaoAte ?? 0)) ataque = 'gavetas';
    i.vez += 1;
    i.estado = 'aviso';
    i.ataque = ataque;
    i.acertou = false;
    i.vx = 0;
    i.estadoAte = s.t + { paginas: 0.7, gavetas: 0.95, copias: 0.8, apagao: 0.9 }[ataque as 'paginas'] * (fase === 2 ? 0.85 : 1);
    if (ataque === 'gavetas') {
      const lado = i.vez % 2 ? 2.3 : -2.3;
      i.alvos = [h.x, h.x + lado, h.x - lado * 2].map((x) => Math.max(1, Math.min(ARENA.largura - 1, x)));
      i.alvosZ = zDasMarcas(i.alvos);
    }
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    const a = i.ataque as string;
    if (a === 'paginas') {
      // três páginas, uma atrás da outra (o combo conta quantas faltam)
      i.estado = 'ataca';
      i.comboResta = 3;
      i.estadoAte = s.t;
    } else if (a === 'gavetas') {
      i.estado = 'ataca';
      i.estadoAte = s.t + 0.4;
      (i.alvos ?? []).forEach((x, k) => {
        evento(s, 'gaveta', x, 0, undefined, undefined, i.alvosZ?.[k]);
        if (naMarca(s, x, i.alvosZ?.[k], 0.9) && h.y < 2.4) golpearHeroi(s, 15, x, false, i);
      });
      i.alvos = undefined;
    } else if (a === 'copias') {
      // some na tinta e aparece em vários lugares: só o verdadeiro tem sombra
      const n = COPIAS_POR_FASE[fase] ?? 2;
      const lugares = [3, 7, 12, 16.5].map((x) => (x + i.vez * 1.7) % (ARENA.largura - 2) + 1).filter((x) => Math.abs(x - h.x) > 2.2);
      while (lugares.length < n) lugares.push(h.x < ARENA.largura / 2 ? ARENA.largura - 1.5 - lugares.length : 1.5 + lugares.length);
      evento(s, 'sumiu', i.x, 1.4);
      const real = (i.vez * 7) % n;
      i.x = lugares[real]!;
      let k = 0;
      for (let c = 0; c < n; c++) {
        if (c === real) continue;
        s.seq += 1;
        k += 1;
        s.inimigos.push({ ...novoInimigo('arquivista', lugares[c]!, `copia-${s.seq}`, s.t + 0.8 + k * 0.5), vida: 1, vidaMax: 1, copia: true, alvoX: s.t + 7 + fase, dir: h.x < lugares[c]! ? -1 : 1 });
        evento(s, 'sumiu', lugares[c]!, 1.4);
      }
      evento(s, 'sumiu', i.x, 1.4);
      i.estado = 'anda';
      i.ataque = null;
      i.estadoAte = s.t + 1.2;
      return;
    } else if (a === 'apagao') {
      i.apagaoAte = s.t + 4.5;
      evento(s, 'apagao', i.x, 3);
      i.estado = 'ataca';
      i.dir = h.x < i.x ? -1 : 1;
      i.vx = i.dir * 8;
      i.estadoAte = s.t + 1.1;
    }
    return;
  }
  if (i.estado !== 'ataca') return;
  if (i.ataque === 'paginas') {
    if (s.t >= i.estadoAte && (i.comboResta ?? 0) > 0) {
      const n = 3 - (i.comboResta ?? 0);
      // fase 1: só baixas; depois, misturadas (alta no meio)
      pagina(s, i, fase >= 1 && n === 1, 9);
      i.comboResta = (i.comboResta ?? 0) - 1;
      i.estadoAte = s.t + 0.32;
      return;
    }
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.ataque = null;
      i.estadoAte = s.t + 0.9;
    }
    return;
  }
  if (i.ataque === 'apagao') {
    i.vx = i.dir * 8;
    if (!i.acertou && pertoNoChao(s, i, 1.2) && h.y < 1.6) {
      i.acertou = true;
      golpearHeroi(s, 18, i.x, false, i);
    }
    if (s.t >= i.estadoAte || i.x <= 1 || i.x >= ARENA.largura - 1) {
      i.vx = 0;
      i.estado = 'atordoado';
      i.ataque = null;
      i.estadoAte = s.t + 1.2;
      evento(s, 'cansado', i.x, 3);
    }
    return;
  }
  if (s.t >= i.estadoAte) {
    i.estado = 'anda';
    i.ataque = null;
    i.estadoAte = s.t + 0.9;
  }
}

/** O LEÃO MECÂNICO. */
/**
 * O LEÃO MECÂNICO, O CHEFÃO MAIS MARCANTE (29/11/2026, o Lucas: "a arena entra na luta"):
 * - A PLATEIA: torce por quem dá show (defesa perfeita, esquiva, usar o cenário, acertar); com a barra cheia, joga
 *   flores (vida e Ânimo). Apanhar faz a plateia esfriar.
 * - AS GRADES DOS PORTÕES: a investida dele termina na parede; se a grade daquele lado estiver pronta, ela CAI NELE.
 * - FASE 3: o fogo dele deixa o CHÃO EM BRASA por uns segundos, e os PORTÕES se abrem: saem dois filhotes de engrenagem.
 */
function plateiaDoLeao(s: EstadoAcao, i: Inimigo) {
  const h = s.heroi;
  let p = i.plateia ?? 40;
  for (const ev of s.eventos) {
    if (ev.id <= (i.vistoEv ?? 0)) continue;
    i.vistoEv = ev.id;
    if (ev.tipo === 'perfeito') p += 16;
    else if (ev.tipo === 'esquivou' && s.t - h.esquivaDesde < 0.8) p += 6;
    else if (ev.tipo === 'acerto') p += 2.5;
    else if (ev.tipo === 'empurrou' || ev.tipo === 'fisgou' || ev.tipo === 'acendeu' || ev.tipo === 'grade' || ev.tipo === 'especial') p += 12;
    else if (ev.tipo === 'dano') p -= 10;
  }
  if (p >= 100) {
    p = 30;
    h.vida = Math.min(h.vidaMax, h.vida + Math.round(h.vidaMax * 0.15));
    h.animo = Math.min(ANIMO_MAX, h.animo + 35);
    evento(s, 'plateia', h.x, 3, undefined, 'A PLATEIA ESTÁ COM VOCÊ! FLORES!');
  }
  i.plateia = Math.max(0, p);
}
/** A fase 1 do Leão Mecânico: o aviso dura esta conta a mais e a pausa entre ataques também. */
export const LEAO_FASE1 = { aviso: 1.4, pausa: 1.6 };
function passoLeao(s: EstadoAcao, i: Inimigo, dist: number) {
  const h = s.heroi;
  const fase = i.fase ?? 0;
  const rapido = fase === 2 ? 0.8 : 1;
  // O PRIMEIRO CHEFÃO MAIS CALMO (21/12/2026, os jogadores de teste: "o Leão me derrubou em 40 segundos"): na fase 1
  // ele avisa mais devagar (LEAO_FASE1.aviso) e espera mais entre um ataque e outro (LEAO_FASE1.pausa)
  const calmo = fase === 0 ? LEAO_FASE1 : { aviso: 1, pausa: 1 };
  plateiaDoLeao(s, i);
  // FASE 3: os portões abrem e saem os filhotes
  if (fase === 2 && !i.filhotes) {
    i.filhotes = true;
    for (const x of [0.8, ARENA.largura - 0.8]) {
      s.seq += 1;
      s.inimigos.push({ ...novoInimigo('rato', x, `filhote-${s.seq}`, s.t + 0.6), vida: 26, vidaMax: 26 });
    }
    evento(s, 'plateia', i.x, 3.4, undefined, 'OS PORTÕES ABRIRAM: FILHOTES DE ENGRENAGEM!');
  }
  if (i.estado === 'atordoado') {
    // cansado: parado, aberto
    if (s.t >= i.estadoAte) {
      i.estado = 'anda';
      i.estadoAte = s.t + 0.5 * rapido;
    }
    return;
  }
  if (i.estado === 'anda') {
    i.dir = h.x < i.x ? -1 : 1;
    if (dist > 2.2) i.vx = i.dir * (fase === 0 ? 1.6 : 2.2);
    else i.vx = 0;
    if (s.t < i.estadoAte) return;
    const lista: NonNullable<Inimigo['ataque']>[] = fase === 0 ? ['garra', 'bote'] : fase === 1 ? ['garra', 'rugido', 'bote', 'investida'] : ['garra', 'fogo3', 'investida', 'rugido', 'bote'];
    const possiveis = lista.filter((a) => !(a === 'garra' && (i.garraQuebrada || dist > 2.6)));
    const ataque = possiveis[i.vez % possiveis.length]!;
    i.vez += 1;
    i.estado = 'aviso';
    i.ataque = ataque;
    i.acertou = false;
    i.vx = 0;
    i.estadoAte = s.t + { garra: 0.65, bote: 0.8, rugido: 0.9, investida: 0.8, fogo3: 0.7 }[ataque as 'garra'] * rapido * calmo.aviso;
    if (ataque === 'bote') {
      i.alvoX = h.x;
      i.alvoZ = h.z;
    }
    return;
  }
  if (i.estado === 'aviso' && s.t >= i.estadoAte) {
    i.estado = 'ataca';
    const a = i.ataque;
    if (a === 'garra') i.estadoAte = s.t + 0.2;
    else if (a === 'bote') {
      i.estadoAte = s.t + 2;
      i.vy = 11;
      i.vx = ((i.alvoX ?? h.x) - i.x) / 0.85;
      if (s.profundo) {
        // na diagonal: pula reto até a marca no chão (x e fundura)
        const dx = (i.alvoX ?? h.x) - i.x, dz = (i.alvoZ ?? h.z ?? 0) - (i.z ?? 0), d = Math.hypot(dx, dz);
        i.eixo = d > 0.01 ? { x: dx / d, z: dz / d } : i.eixo;
        i.vx = (i.dir * d) / 0.85;
      }
      i.y = 0.01;
      i.noAr = true;
    } else if (a === 'rugido') {
      i.estadoAte = s.t + 0.5;
      for (const lado of [-1, 1]) {
        s.seq += 1;
        s.projeteis.push({ id: s.seq, tipo: 'onda', x: i.x + lado * 1.2, y: 0.3, vx: lado * 7, vy: 0, dano: 12, de: 'inimigo', resta: 20, acertou: [] });
      }
    } else if (a === 'investida') {
      i.estadoAte = s.t + 3;
      i.vx = i.dir * 10;
    } else if (a === 'fogo3') {
      i.estadoAte = s.t + 0.4;
      for (const y of [0.5, 1.3, 2.1]) {
        s.seq += 1;
        s.projeteis.push({ id: s.seq, tipo: 'fogo', x: i.x + i.dir * 1.4, y, vx: i.dir * 7, vy: 0, dano: 13, de: 'inimigo', resta: 20, acertou: [] });
      }
      // O CHÃO EM BRASA: o fogo cai no chão em três lugares (avisa, depois queima por 5 segundos)
      const xs = [h.x, h.x + 2.6, h.x - 2.6].map((x) => Math.max(0.8, Math.min(ARENA.largura - 0.8, x)));
      const zs = zDasMarcas(xs);
      s.chamas = [...(s.chamas ?? []), ...xs.map((x, k) => ({ x, ...(zs ? { z: zs[k] } : {}), desde: s.t + 0.9, ate: s.t + 5.9 }))];
    }
    return;
  }
  if (i.estado !== 'ataca') return;
  const a = i.ataque;
  if (a === 'garra') {
    const dx = (h.x - i.x) * i.dir;
    if (!i.acertou && (s.profundo ? pertoNoChao(s, i, 2.7) : dx > -0.3 && dx < 2.7) && h.y < 1.8) {
      i.acertou = true;
      golpearHeroi(s, 16, i.x, false, i);
    }
  } else if (a === 'bote') {
    if (i.noAr && i.y <= 0 && i.vy <= 0) {
      i.noAr = false;
      i.vx = 0;
      evento(s, 'impacto', i.x, 0, 1.8);
      if (pertoNoChao(s, i, 1.8) && h.y < 1) golpearHeroi(s, 20, i.x, false, i);
      i.estado = 'atordoado';
      i.estadoAte = s.t + 1.4 * rapido;
      evento(s, 'cansado', i.x, 3);
      return;
    }
  } else if (a === 'investida') {
    i.vx = i.dir * 10;
    if (!i.acertou && pertoNoChao(s, i, 1.2) && h.y < 1.2) {
      i.acertou = true;
      golpearHeroi(s, 18, i.x, false, i);
    }
    if ((i.x <= 1.3 && i.vx <= 0) || (i.x >= ARENA.largura - 1.3 && i.vx >= 0)) {
      i.vx = 0;
      i.estado = 'atordoado';
      i.estadoAte = s.t + 1.5 * rapido;
      evento(s, 'impacto', i.x, 0, 1);
      evento(s, 'cansado', i.x, 3);
      // A GRADE DO PORTÃO: se está pronta daquele lado, cai em cima dele
      const grade = s.aderecos.find((a) => a.def.desenho === 'grade' && (s.profundo && a.z !== undefined ? Math.hypot(a.x - i.x, a.z - (i.z ?? 0)) : Math.abs(a.x - i.x)) < 2.4 && s.t >= a.prontoEm && a.armadoAte === undefined);
      if (grade) {
        grade.prontoEm = s.t + RECARGA_ADERECO * 1.5;
        const dano = 40;
        i.vida = Math.max(0, i.vida - dano);
        i.apanhouEm = s.t;
        i.estadoAte = s.t + 3;
        evento(s, 'queda', i.x, 0);
        evento(s, 'acerto', i.x, 2, dano);
        evento(s, 'grade', i.x, 3, undefined, 'A GRADE CAIU NELE!');
        s.paradaAte = s.t + 0.25;
        if (i.vida <= 0) morreu(s, i);
        else {
          const nf = i.vida / i.vidaMax <= 0.33 ? 2 : i.vida / i.vidaMax <= 0.66 ? 1 : 0;
          if (nf > (i.fase ?? 0)) {
            i.fase = nf;
            evento(s, 'fase', i.x, 3, nf + 1);
          }
        }
      }
      return;
    }
  }
  if (s.t >= i.estadoAte && i.estado === 'ataca') {
    i.estado = 'anda';
    i.ataque = null;
    i.estadoAte = s.t + 0.9 * rapido * calmo.pausa;
  }
}

/**
 * O PLANO B solta: um barril no alvo (ou onde a mira do Plano Escolhido está). A Chuva de Barris solta mais dois,
 * um em cada outro inimigo; a Âncora do Porto derruba todos com uma onda e deixa o chão molhado.
 */
function soltarPlanoB(s: EstadoAcao, mira: number | undefined) {
  const h = s.heroi;
  // na diagonal a mira tem fundura (e o barril cai no ponto certo do chão)
  const mz = s.profundo ? (mira !== undefined ? h.miraZ : undefined) : undefined;
  const longe = (i: Inimigo) => (s.profundo ? Math.hypot(i.x - (mira ?? h.x), (i.z ?? 0) - (mz ?? h.z ?? 0)) : Math.abs(i.x - (mira ?? h.x)));
  const vivos = s.inimigos.filter((i) => i.estado !== 'morto').sort((a, b) => longe(a) - longe(b));
  const xs: number[] = [mira ?? vivos[0]?.x ?? h.x + h.dir * 3];
  const zs: (number | undefined)[] = [mira !== undefined ? mz : vivos[0]?.z ?? h.z];
  if (tem(s, 'octavius.final.2'))
    for (const i of vivos)
      if (xs.length < 3 && xs.every((x, k) => (s.profundo ? Math.hypot(x - i.x, (zs[k] ?? 0) - (i.z ?? 0)) : Math.abs(x - i.x)) > 1)) {
        xs.push(i.x);
        zs.push(i.z);
      }
  xs.forEach((x, k) => {
    s.seq += 1;
    s.projeteis.push({ id: s.seq, tipo: 'barril', x, y: 7, vx: 0, vy: -4, dano: 24, de: 'heroi', resta: 99, acertou: [], ...(s.profundo ? { z: zs[k] ?? h.z ?? 0, vz: 0 } : {}) });
  });
  if (tem(s, 'octavius.final.3')) {
    evento(s, 'onda', xs[0]!, 0, undefined, 'A ÂNCORA DO PORTO!');
    s.molhadoAte = s.t + 7;
    for (const i of s.inimigos) {
      if (i.estado === 'morto' || i.tipo === 'boneco') continue;
      bater(s, i, { ...golpeDe(h, 'forte'), dano: 16, empurra: 5, atordoa: 1.4 }, 'especial', Math.sign(i.x - xs[0]! || 1), false);
    }
  }
}

function atirar(s: EstadoAcao, tipo: Projetil['tipo'], dano: number, vel: number, alcance: number, carga?: number): Projetil {
  const h = s.heroi;
  s.seq += 1;
  const p: Projetil = { id: s.seq, tipo, x: h.x + h.dir * 0.7, y: 1.1, vx: h.dir * vel, vy: 0, dano, de: 'heroi', resta: alcance, acertou: [], ...(carga !== undefined ? { carga } : {}) };
  s.projeteis.push(p);
  return p;
}

/**
 * SOLTOU O GOLPE CARREGADO (21/12/2026). Precisa de CARREGADO.folego de fôlego (sem isso, só o aviso de cansado).
 * A PÁGINA VOADORA (Cassius estratégia 2): com o inimigo longe, o Cassius atira uma página que persegue ele.
 */
function soltarCarregado(s: EstadoAcao, carga: number, longeDe: Inimigo | undefined) {
  const h = s.heroi;
  if (h.cansado || h.folego < CARREGADO.folego) {
    avisarCansado(s);
    return;
  }
  if (h.quem === 'cassius' && longeDe && tem(s, 'cassius.livros.2') && h.noChao) {
    gastarFolego(s, CARREGADO.folego, true);
    h.dir = longeDe.x > h.x ? 1 : -1;
    s.seq += 1;
    s.projeteis.push({ id: s.seq, tipo: 'pagina', x: h.x + h.dir * 0.6, y: 1.5, vx: h.dir * 9, vy: 2, dano: Math.round(golpeCarregado(s, carga).dano * 1.2), de: 'heroi', resta: 30, acertou: [], persegue: longeDe.id });
    lembrar(s, 'forte');
    evento(s, 'golpe', h.x, 1, undefined, 'pagina');
    evento(s, 'carregou', h.x, 2.8, carga, 'PÁGINA VOADORA');
    return;
  }
  comecarGolpe(s, 'forte');
  if (!h.golpe) return;
  h.golpe.carga = carga;
  passoDoForte(s);
  evento(s, 'carregou', h.x, 2.8, carga, NOME_CARREGADO[h.quem]);
}

/** Um passo da luta. `e` é o que está apertado agora. */
export function passoAcao(s0: EstadoAcao, e: Entrada, dt0: number): EstadoAcao {
  if (s0.fim) return s0;
  ARENA.largura = s0.largura ?? 20;
  CHAO.x = s0.heroi.x;
  CHAO.z = s0.heroi.z ?? 0;
  CHAO.p = s0.profundo ?? 0;
  CHAO.l = s0.largura ?? ARENA.largura;
  const dt = Math.max(0, s0.t < s0.paradaAte ? dt0 * 0.12 : dt0); // o relógio nunca volta (um quadro pode chegar antes da hora)
  const s: EstadoAcao = {
    ...s0,
    t: s0.t + dt,
    heroi: { ...s0.heroi, golpe: s0.heroi.golpe ? { ...s0.heroi.golpe, acertou: [...s0.heroi.golpe.acertou] } : null },
    inimigos: s0.inimigos.map((i) => ({ ...i })),
    projeteis: s0.projeteis.map((p) => ({ ...p, acertou: [...p.acertou] })),
    aderecos: s0.aderecos.map((a) => ({ ...a })),
    fundo: s0.fundo && {
      ...s0.fundo,
      atual: s0.fundo.atual && {
        ...s0.fundo.atual,
        alvos: s0.fundo.atual.alvos && [...s0.fundo.atual.alvos],
        corredor: s0.fundo.atual.corredor && { ...s0.fundo.atual.corredor, acertou: [...s0.fundo.atual.corredor.acertou] },
      },
    },
    eventos: s0.eventos.filter((ev) => s0.t - ev.t < 1.4),
    memoria: { vistos: Object.fromEntries(Object.entries(s0.memoria.vistos ?? {}).map(([k, v]) => [k, [...v]])), resposta: s0.memoria.resposta, lido: s0.memoria.lido },
  };
  const h = s.heroi;
  const apertou = (k: keyof Entrada) => !!e[k] && !s0.antes[k];
  const soltou = (k: keyof Entrada) => !e[k] && !!s0.antes[k];
  const livre = s.t >= h.feridoAte;

  // Trocar de gladiador (com recarga): quem entra chega sem golpe começado.
  if (e.troca && e.troca !== h.quem && s0.equipe.includes(e.troca) && s.t >= h.trocaPronta && livre) {
    h.quem = e.troca;
    h.golpe = null;
    h.trocaPronta = s.t + TROCA_RECARGA;
    s.memoria = { vistos: {} };
    h.respostaPendente = undefined;
    h.segurandoDesde = null;
    h.carregandoDesde = null;
    evento(s, 'troca', h.x, 2.4, undefined, h.quem);
  } else if (e.troca && e.troca !== h.quem && s0.equipe.includes(e.troca) && s.t < h.trocaPronta && !s.eventos.some((ev) => ev.tipo === 'espera' && s.t - ev.t < 0.6)) {
    // apertou o número antes da hora: avisa quanto falta (antes não acontecia nada e parecia que a tecla não funcionava)
    evento(s, 'espera', h.x, 2.8, Math.ceil(h.trocaPronta - s.t), `TROCA EM ${Math.ceil(h.trocaPronta - s.t)}s`);
  }
  const g0 = GLADIADORES_ACAO[h.quem];

  // Esquiva: cada um do seu jeito.
  const custoEsquiva = (tem(s, 'helios.sombra.1') ? 9 : 18) - (tem(s, 'emblema.almirante-ferrugem') ? 5 : 0);
  if (livre && apertou('esquiva') && h.cansado) avisarCansado(s);
  else if (livre && apertou('esquiva') && s.t >= h.esquivaPronta && podeGastar(h, custoEsquiva)) {
    gastarFolego(s, custoEsquiva, true);
    emblemaAge(s, 'almirante-ferrugem', h.x, 8);
    // SOMBRA FALSA (Helios sombra 2): fica uma sombra parada, e quem está perto bate nela
    if (tem(s, 'helios.sombra.2')) {
      s.sombraFalsa = { x: h.x, ate: s.t + 1.6 };
      for (const i of s.inimigos) if (i.estado !== 'morto' && Math.abs(i.x - h.x) < 3.2) i.cego = Math.max(i.cego, 1);
    }
    // ARMADILHA (Octavius planos 2): rolar deixa um laço de corda no chão (até 2 de cada vez)
    if (tem(s, 'octavius.planos.2') && h.quem === 'octavius' && s.t >= (h.lacoPronto ?? 0)) {
      s.lacos = [...(s.lacos ?? []).filter((l) => l.ate > s.t), { x: h.x, ate: s.t + 9 }].slice(-2);
      h.lacoPronto = s.t + 3.5;
      evento(s, 'laco', h.x, 1.2, undefined, 'LAÇO!');
    }
    h.esquivaDesde = s.t;
    h.esquivaAte = s.t + g0.esquiva.dura;
    h.invulAte = Math.max(h.invulAte, s.t + g0.esquiva.dura + 0.08);
    h.esquivaPronta = s.t + 0.55;
    h.golpe = null;
    const lado = e.esq ? -1 : e.dir ? 1 : h.dir;
    if (g0.esquiva.tipo === 'sombra') {
      h.x = Math.max(0.5, Math.min(ARENA.largura - 0.5, h.x + lado * g0.esquiva.vel));
      h.vx = 0;
    } else h.vx = lado * g0.esquiva.vel;
  }
  // Especial (Ânimo cheio). Antes da hora: avisa quanto já tem ("ÂNIMO: 40%"), sem gastar nada.
  if (livre && apertou('especial') && h.animo < ANIMO_MAX) avisarSemAnimo(s);
  // apertou ainda tonto do golpe que levou: o pedido fica guardado e sai no primeiro instante livre
  if (!livre && apertou('especial') && h.animo >= ANIMO_MAX) h.especialPedidoAte = Math.max(s.t + 0.3, h.feridoAte + 0.05);
  const especialGuardado = h.especialPedidoAte !== undefined && s.t <= h.especialPedidoAte;
  if (h.especialPedidoAte !== undefined && (livre || !especialGuardado)) h.especialPedidoAte = undefined;
  if (livre && (apertou('especial') || especialGuardado) && h.animo >= ANIMO_MAX) {
    h.animo = 0;
    // O ESPECIAL DEVOLVE O FÔLEGO (18/12/2026, o Lucas: "o fôlego tem que ser mais crucial"): soltar enche tudo
    h.folego = folegoMaxDe(h);
    h.cansado = false;
    evento(s, 'especial', h.x, 2.4, undefined, g0.especial.tipo);
    if (g0.especial.tipo === 'muralha') {
      // MURALHA DE LIVROS: fica onde nasceu (a Muralha que Anda vai junto e dura mais); a Biblioteca Inteira pega em volta
      const anda = tem(s, 'cassius.final.1');
      const inteira = tem(s, 'cassius.final.3');
      h.muralhaAte = s.t + (anda ? 5.5 : 3.5);
      h.muralhaX = h.x;
      h.muralhaZ = h.z;
      // no fim os livros SEMPRE desabam para a frente; o treino O Desabamento deixa forte (8 → 22)
      h.muralhaDesaba = true;
      h.muralhaForte = tem(s, 'cassius.final.2');
      // na diagonal, a roda de livros nasce empurrando quem está em volta (um pouco mais longe)
      const raio = (inteira ? 3.6 : 2.6) + (s.profundo ? RAIO_MURALHA - 1.2 : 0);
      if (s.profundo) h.muralhaAte = s.t + (anda ? 5.5 : 4.5);
      for (const i of s.inimigos) {
        if (i.estado === 'morto' || (s.profundo ? noChao(i, h) : Math.abs(i.x - h.x)) > raio) continue;
        bater(s, i, { ...g0.golpes.forte, dano: inteira ? 22 : 14, empurra: 7, atordoa: 1 }, 'especial', Math.sign(i.x - h.x || 1), false);
      }
    } else if (g0.especial.tipo === 'planob') {
      // PLANO B: um barril cai do alto. O PLANO ESCOLHIDO deixa mirar antes (a mira anda com as setas).
      if (tem(s, 'octavius.final.1')) {
        const vivo = s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
        h.miraAte = s.t + 1.6;
        h.miraX = vivo?.x ?? Math.max(1, Math.min(ARENA.largura - 1, h.x + h.dir * 4));
        h.miraZ = s.profundo ? (vivo?.z ?? h.z) : undefined;
      } else soltarPlanoB(s, undefined);
    } else {
      // ECLIPSE: tudo escurece; os inimigos erram os próximos ataques e ficam tontos.
      const longo = tem(s, 'helios.final.1');
      h.eclipseAte = s.t + 4;
      h.eclipseFlash = tem(s, 'helios.final.3');
      if (tem(s, 'helios.final.2')) h.escondidoAte = s.t + 4;
      for (const i of s.inimigos) {
        if (i.estado === 'morto') continue;
        i.cego = longo ? 5 : 3;
        bater(s, i, { ...g0.golpes.forte, dano: 10, empurra: 1, atordoa: longo ? 1.4 : 0.8 }, 'especial', Math.sign(i.x - h.x || 1), false);
      }
    }
  }
  // Defesa: escudo e espelho seguram; a rede é atirada.
  if (apertou('defesa')) {
    h.defesaDesde = s.t;
    // REDE QUE PUXA (Octavius rede 2): com alguém preso, a REDE puxa ele até você (e quem estiver no caminho leva junto)
    const preso = g0.defesa.tipo === 'rede' && tem(s, 'octavius.rede.2') ? s.inimigos.filter((i) => i.estado !== 'morto' && s.t < i.presoAte && Math.abs(i.x - h.x) > 1.6).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0] : undefined;
    if (preso && livre && !h.golpe && podeGastar(h, 6)) {
      gastarFolego(s, 6, true);
      const de = preso.x;
      const para = Math.max(0.6, Math.min(ARENA.largura - 0.6, h.x + Math.sign(de - h.x) * 1.3));
      for (const o of s.inimigos)
        if (o !== preso && o.estado !== 'morto' && o.tipo !== 'boneco' && (o.x - Math.min(de, para)) * (o.x - Math.max(de, para)) < 0)
          bater(s, o, { ...golpeDe(h, 'forte'), dano: 10, empurra: 3, atordoa: 1 }, 'cenario', Math.sign(h.x - de), false);
      preso.x = para;
      evento(s, 'puxou', para, 2.4, undefined, 'PUXOU!');
    } else if (g0.defesa.tipo === 'rede' && livre && s.t >= h.redePronta && podeGastar(h, 12) && !h.golpe) {
      gastarFolego(s, 12, true);
      const longa = tem(s, 'octavius.rede.1');
      h.redePronta = s.t + (longa ? 1.8 : RECARGA_REDE);
      atirar(s, 'rede', 2, 11, longa ? 10 : 7);
    }
  }
  h.defendendo = g0.defesa.tipo !== 'rede' && livre && e.defesa && !h.golpe && s.t >= h.esquivaAte;
  // O PLANO ESCOLHIDO: enquanto mira, as setas andam com a mira (o Octavius fica parado); o tempo acabou, o barril cai
  const mirando = s.t < (h.miraAte ?? 0);
  if (mirando) {
    h.miraX = Math.max(0.8, Math.min(ARENA.largura - 0.8, (h.miraX ?? h.x) + ((e.dir ? 1 : 0) - (e.esq ? 1 : 0)) * 9 * dt));
    if (s.profundo) h.miraZ = Math.max(0.4, Math.min(s.profundo - 0.4, (h.miraZ ?? h.z ?? 0) + ((e.cima ? 1 : 0) - (e.baixo ? 1 : 0)) * 9 * dt));
  }
  else if (h.miraAte) {
    h.miraAte = 0;
    soltarPlanoB(s, h.miraX);
  }
  // Correndo: segurando um lado, no chão, por um tempinho.
  // carregando o golpe, ele fica parado (o risco do golpe carregado)
  const carregando = h.carregandoDesde !== null && h.carregandoDesde !== undefined;
  const querAndar = livre && s.t >= h.esquivaAte && !mirando && !carregando ? (e.dir ? 1 : 0) - (e.esq ? 1 : 0) : 0;
  if (querAndar !== 0 && h.noChao && !h.defendendo) h.correndoDesde = h.correndoDesde ?? s.t;
  else if (querAndar === 0) h.correndoDesde = null;
  // O GOLPE NA HORA (21/12/2026, o Lucas: "o golpe só sai quando eu solto"): apertou = o golpe rápido sai NESTE
  // quadro (a sequência, o contra-ataque ou a combinação: correndo, no ar, ESQUIVA + GOLPE). Continuou segurando =
  // depois que o golpe rápido acaba (e pelo menos CARREGAR_DEPOIS depois do aperto) ele CARREGA; soltou carregado =
  // GOLPE FORTE (como as artes de espada do Hollow Knight). Apertou no meio de outro golpe: o aperto fica guardado
  // um instante e sai quando o golpe acaba.
  const longe = (dist: number) => !s.inimigos.some((i) => i.estado !== 'morto' && i.tipo !== 'boneco' && Math.abs(i.x - h.x) < dist);
  const alvoLonge = () => s.inimigos.filter((i) => i.estado !== 'morto' && !i.escondido && !i.copia).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
  /** A memória do inimigo: o golpe rápido de um aperto só conta quando se sabe que ele não virou golpe forte. */
  const lembrarPendente = () => {
    if (h.respostaPendente) lembrar(s, h.respostaPendente);
    h.respostaPendente = undefined;
  };
  const pararDeCarregar = () => {
    lembrarPendente();
    h.segurandoDesde = null;
    h.carregandoDesde = null;
  };
  /** O golpe rápido (sem o forte). Devolve se saiu alguma coisa. */
  const golpeRapido = (): boolean => {
    if (s.t < (h.miraAte ?? 0)) {
      // o Plano Escolhido: GOLPE solta o barril onde a mira está
      soltarPlanoB(s, h.miraX);
      h.miraAte = 0;
      return true;
    }
    lembrarPendente();
    // a sequência inteira conta como UM golpe na memória do inimigo (só o primeiro golpe dela conta)
    let continuaSequencia = false;
    if (s.t < h.devolverAte) {
      h.devolverAte = 0;
      comecarGolpe(s, 'devolver', false);
    } else if (!h.noChao) {
      // nas Ondas, a queda tem recarga: antes dela voltar, o golpe no ar não sai
      if (!s.semFim || s.t >= (h.quedaPronta ?? 0)) comecarGolpe(s, 'ar', false);
    } else if (s.t - h.esquivaDesde < 0.45) {
      // GOLPE DA SOMBRA (Helios sombra 3): aparece atrás do inimigo e bate nas costas
      const perto = h.quem === 'helios' && tem(s, 'helios.sombra.3') ? s.inimigos.filter((i) => i.estado !== 'morto' && !i.escondido && Math.abs(i.x - h.x) < 5).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0] : undefined;
      if (perto) {
        const costas = perto.tipo === 'boneco' ? Math.sign(perto.x - h.x || 1) : -perto.dir;
        h.x = Math.max(0.5, Math.min(ARENA.largura - 0.5, perto.x + costas * 1));
        h.dir = perto.x > h.x ? 1 : -1;
        evento(s, 'costas', h.x, 2.6, undefined, 'PELAS COSTAS!');
      }
      comecarGolpe(s, 'giro', false);
    } else if (h.correndoDesde !== null && s.t - h.correndoDesde >= 0.4) comecarGolpe(s, 'correndo', false);
    else {
      // SEQUÊNCIA COMPLETA (Cassius gládio 1): o 4º golpe é um giro dos dois lados
      const quatro = h.quem === 'cassius' && tem(s, 'cassius.gladio.1');
      const idx = s.t < h.comboAte ? h.comboIndice : 0;
      continuaSequencia = idx > 0;
      // O COMBO LONGO (o jeito do Helios): 5 golpes rápidos, o último cega
      const ordem = ordemDaSequencia(g0);
      if (quatro && idx === 3) comecarGolpe(s, 'giro', false);
      else comecarGolpe(s, ordem[Math.min(idx, ordem.length - 1)]!, false);
      if (h.golpe) h.comboIndice = (idx + 1) % (quatro ? 4 : ordem.length);
    }
    if (h.golpe && h.golpe.t === 0 && !continuaSequencia) h.respostaPendente = respostaDe(h.golpe.momento);
    return !!h.golpe;
  };
  const podeGolpear = () => livre && !h.golpe && !h.defendendo;
  if (apertou('golpe')) {
    pararDeCarregar();
    h.segurandoDesde = s.t;
    h.golpeGuardado = undefined;
    if (podeGolpear()) {
      const mira = s.t < (h.miraAte ?? 0);
      // de lado: não tem ninguém na frente e tem alguém logo atrás (o Leão depois do bote), ele vira antes de bater
      if (!mira && !s.profundo && !e.esq && !e.dir) virarNaLinha(s);
      golpeRapido();
      // o barril do Plano Escolhido não carrega golpe forte
      if (mira) h.segurandoDesde = null;
    } else if (livre && h.golpe) h.golpeGuardado = s.t;
  }
  if (soltou('golpe') && h.segurandoDesde !== null) {
    const tempo = h.carregandoDesde !== null && h.carregandoDesde !== undefined ? s.t - h.carregandoDesde : -1;
    if (tempo >= CARGA_MIN && livre && !h.golpe && !h.defendendo) {
      // soltou carregado: o GOLPE CARREGADO (o golpe rápido deste aperto não conta na memória: a resposta foi o carregado)
      h.respostaPendente = undefined;
      h.segurandoDesde = null;
      h.carregandoDesde = null;
      soltarCarregado(s, cargaDe(tempo, cargaCheiaDe(s)), longe(3) ? alvoLonge() : undefined);
    } else pararDeCarregar();
  }
  // apanhou, trocou de gladiador ou esquivou: perde a carga
  if (h.segurandoDesde !== null && (!livre || s.t < h.esquivaAte || !e.golpe)) pararDeCarregar();
  // O golpe anda no tempo.
  if (h.golpe) {
    const g = golpeDaArvore(s, h.golpe.momento);
    if (g.queda && !h.golpe.caiu) {
      // Caindo com tudo: o golpe espera chegar no chão.
      h.golpe.t = Math.min(h.golpe.t + dt, g.antes);
    } else h.golpe.t += dt;
    // o passo do golpe forte (até o inimigo que o golpe rápido empurrou)
    if (h.golpe.passo && h.golpe.t <= g.antes) {
      h.x = Math.max(0.5, Math.min((s.largura ?? ARENA.largura) - 0.5, h.x + h.golpe.passo.vx * dt));
      if (s.profundo) h.z = Math.max(0, Math.min(s.profundo, (h.z ?? 0) + h.golpe.passo.vz * dt));
    }
    if (g.tiro && h.golpe.t >= g.antes && !h.golpe.acertou.includes('atirou')) {
      h.golpe.acertou.push('atirou');
      const p = atirar(s, g.tiro.tipo, g.dano, g.tiro.vel, g.tiro.alcance, h.golpe.carga);
      // O GIRO DO TRIDENTE (o golpe carregado do Octavius): o giro pega quem já está em volta dele; o arpão, o de longe
      if (h.quem === 'octavius' && h.golpe.momento === 'forte' && h.golpe.carga !== undefined) {
        evento(s, 'impacto', h.x, 0, 2);
        for (const i of s.inimigos) {
          if (i.estado === 'morto' || i.escondido || (s.profundo ? noChao(i, h) - (grandao(i) ? 0.6 : 0) : Math.abs(i.x - h.x)) > 2.1 || Math.abs(i.y - h.y) > 1.8) continue;
          p.acertou.push(i.id);
          bater(s, i, g, 'forte', Math.sign(h.x - i.x || -h.dir), false);
        }
      }
    }
    if (g.avanco && h.golpe.t >= g.antes && h.golpe.t <= g.antes + g.ativo) {
      h.vx = h.dir * g.avanco;
      // INVESTIDA (Cassius gládio 3): atravessa quem estiver na frente (nada pega nele no meio da corrida)
      if (h.golpe.momento === 'correndo' && h.quem === 'cassius' && tem(s, 'cassius.gladio.3')) h.invulAte = Math.max(h.invulAte, s.t + 0.06);
    }
    acertarDePerto(s);
    if (h.golpe && h.golpe.t >= g.antes + g.ativo + g.depois) {
      if (s.profundo) golpeNoAr(s, g);
      h.golpe = null;
      h.comboAte = s.t + 0.35;
    }
  }
  // o aperto guardado (no meio de outro golpe) sai assim que o golpe acaba
  if (h.golpeGuardado !== undefined) {
    if (s.t - h.golpeGuardado > GUARDA_APERTO || !livre) h.golpeGuardado = undefined;
    else if (podeGolpear()) {
      h.golpeGuardado = undefined;
      golpeRapido();
    }
  }
  // segurando o GOLPE: carrega quando o golpe rápido acabou (e passou um tempinho do aperto)
  if (h.segurandoDesde !== null && e.golpe && livre && !h.golpe && (h.carregandoDesde === null || h.carregandoDesde === undefined) && s.t - h.segurandoDesde >= CARREGAR_DEPOIS) {
    // sem fôlego para o GOLPE CARREGADO, nem começa a carregar (ele avisa e o fôlego continua voltando)
    if (h.cansado || h.folego < CARREGADO.folego) {
      avisarCansado(s);
      pararDeCarregar();
    } else h.carregandoDesde = s.t;
  }
  // Andar e pular.
  if (querAndar !== 0 && !h.golpe) h.dir = querAndar > 0 ? 1 : -1;
  // na diagonal: para onde ele está virado no chão (o lado que ele anda)
  if (s.profundo && !h.golpe && s.t >= h.esquivaAte && livre) {
    const qz0 = mirando ? 0 : (e.cima ? 1 : 0) - (e.baixo ? 1 : 0);
    if (querAndar !== 0 || qz0 !== 0) {
      const n = Math.hypot(querAndar, qz0);
      h.fx = querAndar / n;
      h.fz = qz0 / n;
    }
  }
  const caindoDeGolpe = !!(h.golpe && golpeDe(h, h.golpe.momento).queda && !h.golpe.caiu);
  const avancando = !!(h.golpe && golpeDe(h, h.golpe.momento).avanco && h.golpe.t >= golpeDe(h, h.golpe.momento).antes && h.golpe.t <= golpeDe(h, h.golpe.momento).antes + golpeDe(h, h.golpe.momento).ativo);
  if (s.t >= h.esquivaAte && livre && !caindoDeGolpe && !avancando) {
    const fator = (h.defendendo ? 0.4 : h.golpe ? 0.25 : 1) * (s.t < (h.lentoAte ?? 0) ? 0.45 : 1) * (h.cansado ? FOLEGO.lento : 1);
    h.vx = querAndar * g0.velocidade * fator;
    // A ARENA INCLINADA: para cima e para baixo (um pouco mais devagar que para os lados)
    if (s.profundo) {
      const qz = mirando ? 0 : (e.cima ? 1 : 0) - (e.baixo ? 1 : 0);
      h.z = Math.max(0, Math.min(s.profundo, (h.z ?? 0) + qz * g0.velocidade * fator * dt));
    }
  } else if (!livre) h.vx *= Math.pow(0.05, dt);
  if (livre && apertou('pular') && !h.golpe && h.cansado) avisarCansado(s);
  else if (livre && apertou('pular') && !h.golpe) {
    if (h.noChao) {
      if (podeGastar(h, FOLEGO.pulo)) gastarFolego(s, FOLEGO.pulo, true);
      h.vy = g0.pulo;
      h.noChao = false;
      h.pulosNoAr = 0;
    } else if (g0.puloDuplo && h.pulosNoAr < 1) {
      gastarFolego(s, FOLEGO.puloDuplo, true);
      h.vy = g0.pulo * 0.85;
      h.pulosNoAr += 1;
    }
  }
  h.vy -= GRAVIDADE * dt;
  {
    // OS DEGRAUS: o y do gladiador é a altura acima do chão onde ele está. Mudando de chão, ele sobe (se der) ou cai.
    const x0 = h.x;
    let x1 = Math.max(0.5, Math.min(ARENA.largura - 0.5, h.x + h.vx * dt));
    // na diagonal, o avanço do golpe, a esquiva e o empurrão vão na direção para onde ele está virado (não só para o lado)
    if (s.profundo && (h.golpe || s.t < h.esquivaAte || !livre) && (h.fz ?? 0) !== 0) {
      const f = h.vx * h.dir;
      x1 = Math.max(0.5, Math.min(ARENA.largura - 0.5, h.x + (h.fx ?? h.dir) * f * dt));
      h.z = Math.max(0, Math.min(s.profundo, (h.z ?? 0) + (h.fz ?? 0) * f * dt));
    }
    const c0 = chaoEm(s, x0);
    const c1 = chaoEm(s, x1);
    if (c1 > c0 + h.y + SOBE_ANDANDO) {
      x1 = x0; // a parede do degrau: só pulando
      h.vx = 0;
    } else if (c1 !== c0) {
      h.y = Math.max(0, h.y + c0 - c1);
      if (h.y > 0) h.noChao = false;
    }
    h.x = x1;
  }
  h.y += h.vy * dt;
  if (h.y <= 0) {
    const caiuForte = h.vy < -12;
    if (!h.noChao) {
      h.pousouEm = s.t;
      evento(s, 'pousou', h.x, 0, caiuForte ? 1 : 0);
    }
    h.y = 0;
    h.vy = 0;
    h.noChao = true;
    h.pulosNoAr = 0;
    // A QUEDA chegou no chão: bate em volta e a tela treme.
    if (h.golpe && !h.golpe.caiu) {
      const g = golpeDaArvore(s, h.golpe.momento);
      if (g.queda) {
        h.golpe.caiu = true;
        h.golpe.t = g.antes;
        h.vx = 0;
        evento(s, 'impacto', h.x, 0, g.queda.raio);
        // na diagonal, a queda pega em roda no chão (não a coluna inteira da arena)
        const longe = (i: Inimigo) => (s.profundo ? noChao(i, h) - (grandao(i) ? 0.6 : 0) : Math.abs(i.x - h.x));
        const pegos = s.inimigos.filter((i) => i.estado !== 'morto' && longe(i) <= g.queda!.raio).sort((a, b) => longe(a) - longe(b));
        // guardado antes: um dos pegos pode devolver o golpe e acabar com o golpe dele no meio da roda
        const momento = h.golpe.momento;
        pegos.forEach((i, n) => {
          // AS ONDAS (11/12/2026, o Lucas: "só pulava e batia e matava todo mundo"): a queda pega dois em cheio;
          // os outros da pilha levam metade e não ficam tontos
          const fraco = !!s.semFim && n >= 2;
          bater(s, i, fraco ? { ...g, dano: g.dano / 2, atordoa: 0, empurra: g.empurra / 2 } : g, respostaDe(momento), Math.sign(i.x - h.x || h.dir), false);
        });
        // e ela demora para voltar (pular e cair sem parar não vence a onda sozinho)
        if (s.semFim) h.quedaPronta = s.t + QUEDA_RECARGA;
      }
    }
  }
  // LANÇA DO CÉU (Helios lança 2): caindo com a lança em cima de um inimigo, o Helios quica e pode cair em outro
  if (h.golpe && h.golpe.momento === 'ar' && !h.golpe.caiu && h.quem === 'helios' && h.vy < 0 && tem(s, 'helios.lanca.2')) {
    const embaixo = s.inimigos.find((i) => i.estado !== 'morto' && !i.escondido && !h.golpe!.acertou.includes(i.id) && Math.abs(i.x - h.x) < 0.9 && h.y > 0.3 && h.y < 2.6);
    if (embaixo) {
      bater(s, embaixo, golpeDaArvore(s, 'ar'), 'ar', h.dir, false);
      h.golpe = null;
      h.vy = 11;
      h.pulosNoAr = 0;
      h.invulAte = Math.max(h.invulAte, s.t + 0.25);
      evento(s, 'quicou', h.x, h.y + 1, undefined, 'QUICOU!');
    }
  }
  // MURALHA QUE DESABA (Cassius final 2): no fim, os livros caem para a frente
  if (h.muralhaDesaba && s.t >= h.muralhaAte) {
    h.muralhaDesaba = false;
    const x0 = tem(s, 'cassius.final.1') ? h.x : h.muralhaX ?? h.x;
    evento(s, 'desabou', x0 + h.dir * 2.2, 0, h.muralhaForte ? 2.4 : 1.4, 'OS LIVROS DESABARAM!');
    for (const i of s.inimigos)
      if (i.estado !== 'morto' && (i.x - x0) * h.dir > -0.3 && Math.abs(i.x - x0) < 4.6) bater(s, i, { ...golpeDe(h, 'forte'), nome: 'DESABOU', dano: h.muralhaForte ? 22 : 8, empurra: h.muralhaForte ? 5 : 3, atordoa: h.muralhaForte ? 1.4 : 0.7 }, 'especial', h.dir, false);
  }
  // ECLIPSE TOTAL (Helios final 3): a luz volta num clarão que derruba todos
  if (h.eclipseFlash && s.t >= (h.eclipseAte ?? 0)) {
    h.eclipseFlash = false;
    evento(s, 'clarao', h.x, 3, undefined, 'ECLIPSE TOTAL!');
    for (const i of s.inimigos) if (i.estado !== 'morto') bater(s, i, { ...golpeDe(h, 'forte'), nome: 'ECLIPSE', dano: 20, empurra: 4, atordoa: 1.6 }, 'especial', Math.sign(i.x - h.x || 1), false);
  }
  // OS LAÇOS da Armadilha: quem pisa fica preso
  if (s.lacos?.length) {
    s.lacos = s.lacos.filter((l) => {
      if (l.ate <= s.t) return false;
      const pisou = s.inimigos.find((i) => i.estado !== 'morto' && !i.escondido && i.y < 0.5 && Math.abs(i.x - l.x) < 0.6 && s.t >= i.presoAte);
      if (!pisou) return true;
      const grande = pisou.tipo === 'leao' || pisou.tipo === 'fornalha' || pisou.tipo === 'arquivista' || pisou.tipo === 'feito' || !!pisou.gen?.chefe;
      pisou.presoAte = s.t + (grande ? 1 : 2.2);
      if (pisou.tipo !== 'boneco' && !grande) {
        pisou.estado = 'atordoado';
        pisou.estadoAte = pisou.presoAte;
        pisou.ataque = null;
      }
      evento(s, 'laco', pisou.x, 2.4, undefined, 'PRESO NO LAÇO!');
      return false;
    });
  }
  if (s.animoLivre) h.animo = Math.min(ANIMO_MAX, h.animo + 25 * dt);
  voltarFolego(s, querAndar !== 0 || (!!s.profundo && (!!e.cima || !!e.baixo)), dt);

  // ACENDER (Helios luz 3): perto da luz acesa, o inimigo fica lento
  if (s.luzes?.length) s.luzes = s.luzes.filter((l) => l.ate > s.t);
  distribuirVez(s);
  // o respiro depois da apresentação: os inimigos esperam parados (nem andam nem atacam)
  const preparando = s.preparoAte !== undefined && s.t < s.preparoAte;
  for (const i of s.inimigos) {
    if (preparando && i.estado !== 'morto') continue;
    const antes = s.projeteis.length;
    passoInimigo(s, i, s.luzes?.some((l) => Math.abs(l.x - i.x) < 3.2) ? dt * 0.5 : dt);
    // os tiros que ele soltou agora saem com a força dele naquela onda
    if (i.danoMult) for (let k = antes; k < s.projeteis.length; k++) if (s.projeteis[k]!.de === 'inimigo') s.projeteis[k]!.dano = Math.max(1, Math.round(s.projeteis[k]!.dano * i.danoMult));
  }
  // QUEM CAIU FICA CAÍDO (20/12/2026): a muralha devolve o golpe e derruba quem bateu no meio do golpe dele; o resto
  // do passo dele não pode levantá-lo de novo com vida 0 (senão a onda nunca acaba)
  for (const i of s.inimigos)
    if (i.vida <= 0 && i.tipo !== 'boneco' && i.estado !== 'morto') {
      i.vida = 0;
      i.estado = 'morto';
      i.ataque = null;
      i.golpe = undefined;
      i.areas = undefined;
      i.corre = undefined;
      i.escondido = false;
      i.vx = 0;
    }
  separar(s);
  segurarNaMuralha(s);
  if (s.pecas?.length) {
    s.pecas = s.pecas
      .map((p) => ({ ...p }))
      .filter((p) => {
        const dx = h.x - p.x;
        const dy = h.y + 0.8 - p.y;
        const ima = tem(s, 'emblema.cobrador') ? 4 : 2.6;
        if (Math.abs(dx) < ima && Math.abs(dy) < 3) {
          // o ímã do Cobrador puxou de longe (onde o ímã normal não pegava): avisa
          if (ima > 2.6 && Math.abs(dx) >= 2.6 && Math.abs(p.vx) < 9) avisarEmblema(s, 'cobrador', h.x, 8);
          // o ímã: perto do gladiador, a peça voa até ele
          p.vx = Math.sign(dx) * 9;
          p.vy = Math.sign(dy) * 6;
          if (Math.abs(dx) < 0.45 && Math.abs(dy) < 1.2) {
            s.pegas = (s.pegas ?? 0) + 1;
            evento(s, 'peca', h.x, 2.2, s.pegas);
            return false;
          }
        } else {
          p.vy -= GRAVIDADE * 0.6 * dt;
          if (p.y <= 0.1 && p.vy < 0) {
            p.y = 0.1;
            p.vy = Math.abs(p.vy) > 2 ? -p.vy * 0.4 : 0;
            p.vx *= 0.6;
          }
        }
        p.x = Math.max(0.3, Math.min(ARENA.largura - 0.3, p.x + p.vx * dt));
        p.y = Math.max(0.1, p.y + p.vy * dt);
        return true;
      });
  }
  for (const a of s.aderecos) {
    // o barril rolando: encostou num inimigo, na parede ou acabou o pavio, explode ali
    if (a.rolando) {
      a.x = Math.max(0.6, Math.min(ARENA.largura - 0.6, a.x + a.rolando.vx * dt));
      if (s.profundo && a.rolando.vz) a.z = Math.max(0.4, Math.min(s.profundo - 0.4, (a.z ?? 0) + a.rolando.vz * dt));
      const bateu = s.inimigos.some((i) => i.estado !== 'morto' && i.tipo !== 'boneco' && Math.abs(i.x - a.x) < 0.8 && !(s.profundo && a.z !== undefined && Math.abs((i.z ?? 0) - a.z) > 0.9) && i.y < 1.5);
      if (bateu || s.t >= a.rolando.ate || a.x <= 0.6 || a.x >= ARENA.largura - 0.6) {
        a.rolando = undefined;
        a.centro = a.x;
        a.armadoAte = s.t;
      }
    }
    if (a.armadoAte !== undefined && s.t >= a.armadoAte) {
      detonar(s, a);
      // o barril volta para o lugar dele (aparece de novo quando ficar pronto)
      if (a.origem !== undefined) a.x = a.origem;
    }
  }
  passoFundo(s, dt);
  if (s.chamas?.length) {
    s.chamas = s.chamas.filter((c) => c.ate > s.t);
    for (const c of s.chamas)
      if (s.t >= c.desde && s.t >= h.invulAte && s.t >= h.esquivaAte && naMarca(s, c.x, c.z, 0.8) && h.y < 0.4) {
        golpearHeroi(s, 6, c.x, true);
        // defendendo ou não, a próxima queimadura só vem daqui a meio segundo
        h.invulAte = Math.max(h.invulAte, s.t + 0.5);
      }
  }

  // Os tiros.
  // na arena inclinada, o tiro sai na linha de quem atirou (o do herói, na dele; o do inimigo, na do mais perto)
  // NA DIAGONAL: o tiro novo sai na fundura de quem atirou e vai na direção certa no chão (o do gladiador, para
  // onde ele está virado; o do inimigo, no gladiador). O que cai em arco cai onde o gladiador está.
  if (s.profundo)
    for (const p of s.projeteis) {
      if (p.z !== undefined) continue;
      const vel = Math.abs(p.vx);
      if (p.de === 'heroi') {
        p.z = h.z ?? 0;
        p.vx = (h.fx ?? h.dir) * vel;
        p.vz = (h.fz ?? 0) * vel;
        continue;
      }
      const quem = s.inimigos.filter((i) => i.estado !== 'morto').sort((q, r) => Math.abs(q.x - p.x) - Math.abs(r.x - p.x))[0];
      p.z = quem?.z ?? 0;
      const dx = h.x - p.x;
      const dz = (h.z ?? 0) - p.z;
      if (p.gravidade) {
        const T = (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * p.gravidade * Math.max(0, p.y)))) / p.gravidade || 1;
        p.vx = dx / T;
        p.vz = dz / T;
      } else {
        const d = Math.hypot(dx, dz) || 1;
        p.vx = (dx / d) * vel;
        p.vz = (dz / d) * vel;
      }
    }
  s.projeteis = s.projeteis.filter((p) => {
    // a PÁGINA VOADORA vira no ar atrás do inimigo
    if (p.persegue) {
      const alvo = s.inimigos.find((i) => i.id === p.persegue && i.estado !== 'morto');
      if (alvo) {
        const dx = alvo.x - p.x;
        const dy = 1.2 + alvo.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        p.vx += ((dx / d) * 11 - p.vx) * Math.min(1, dt * 6);
        p.vy += ((dy / d) * 11 - p.vy) * Math.min(1, dt * 6);
      }
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.vz) p.z = (p.z ?? 0) + p.vz * dt;
    if (p.tipo === 'barril') p.vy -= 18 * dt;
    if (p.tipo === 'brasa') p.vy -= 12 * dt;
    if (p.gravidade) p.vy -= p.gravidade * dt;
    p.resta -= Math.hypot(p.vx, p.vz ?? 0) * dt;
    if (s.profundo && p.z !== undefined && (p.z < -0.5 || p.z > s.profundo + 0.5 || dentroDoOval(s.largura ?? ARENA.largura, s.profundo, p.x, p.z, -0.6).fora)) return false;
    // O PLANO B NA DIAGONAL (11/12/2026): o barril que chega no chão arrebenta em roda (pega quem andou para o lado)
    if (s.profundo && p.tipo === 'barril' && p.de === 'heroi' && p.y <= 0.15 && p.z !== undefined) {
      evento(s, 'explosao', p.x, 0, 1.9, 'PLANO B', p.z);
      s.molhadoAte = Math.max(s.molhadoAte ?? 0, s.t + 3);
      const g = { ...golpeDe(h, 'forte'), nome: 'barril', dano: p.dano, empurra: 2.5, atordoa: 1.2 };
      for (const o of s.inimigos)
        if (o.estado !== 'morto' && !p.acertou.includes(o.id) && noChao(o, p) < 1.9 + (grandao(o) ? 0.7 : 0)) {
          p.acertou.push(o.id);
          // em cheio tira tudo; quem estava do lado leva a metade (12) e cai
          const cheio = noChao(o, p) < 0.9 + (grandao(o) ? 0.7 : 0);
          bater(s, o, cheio ? g : { ...g, dano: 12, empurra: 3 }, 'forte', Math.sign(o.x - p.x || 1), false);
        }
      return false;
    }
    // DE LADO: o barril que chega no chão sem acertar ninguém arrebenta ali mesmo (e molha o chão)
    if (!s.profundo && p.tipo === 'barril' && p.de === 'heroi' && p.y <= 0.1) {
      evento(s, 'explosao', p.x, 0, 1.3, 'PLANO B');
      s.molhadoAte = Math.max(s.molhadoAte ?? 0, s.t + 3);
      return false;
    }
    if (p.resta <= 0 || p.x < -1 || p.x > ARENA.largura + 1 || p.y < -0.5 || p.y > 9) return false;
    if (p.de === 'inimigo') {
      // o mastro, os caixotes ou a coluna no caminho seguram o tiro (esconda atrás)
      if (p.tipo === 'tiro' && s.aderecos.some((a) => (a.def.efeito === 'mastro' || a.def.efeito === 'coluna') && Math.abs(a.x - p.x) < 0.45 && p.y < 3 && !(s.profundo && Math.abs((a.z ?? 0) - (p.z ?? 0)) > 0.6))) {
        evento(s, 'bloqueio', p.x, p.y + 0.6);
        return false;
      }
      const alto = p.tipo === 'onda' ? 0.6 : p.y + 0.6;
      const baixo = p.tipo === 'onda' ? -1 : p.y - 1.6;
      if ((s.profundo && p.z !== undefined ? noChao(p, h) < 0.65 : Math.abs(p.x - h.x) < 0.5) && h.y < alto && h.y > baixo) {
        const r = golpearHeroi(s, p.dano, p.x - Math.sign(p.vx), p.tipo === 'fogo' || p.tipo === 'onda' || !!p.fogo, undefined);
        if (r === 'acertou' && p.prende) {
          h.lentoAte = s.t + 1.6;
          evento(s, 'preso', h.x, 2.4);
        }
        if (r === 'refletiu') {
          p.vx = -p.vx;
          if (p.vz) p.vz = -p.vz;
          p.de = 'heroi';
          p.resta = 20;
          return true;
        }
        return r === 'falhou' && s.t < h.esquivaAte;
      }
      return true;
    }
    // ARPÃO DE VOLTA (Octavius tridente 2): fisgou um poste (mastro, coluna)? o Octavius voa até ele
    if (p.tipo === 'arpao' && tem(s, 'octavius.tridente.2')) {
      const poste = s.aderecos.find((a) => Math.abs(a.x - p.x) < 0.5 && !(s.profundo && a.z !== undefined && p.z !== undefined && Math.abs(a.z - p.z) > 0.7) && (a.def.efeito === 'mastro' || a.def.efeito === 'coluna'));
      if (poste) {
        h.x = Math.max(0.5, Math.min(ARENA.largura - 0.5, poste.x - Math.sign(p.vx) * 0.7));
        h.vy = Math.max(h.vy, 6);
        evento(s, 'gancho', h.x, 2.4, undefined, 'GANCHO!');
        return false;
      }
    }
    // O JEITO DO OCTAVIUS (29/11/2026): o ARPÃO fisga o barril, o gancho ou a estante e manda em cima do inimigo mais perto
    if (p.tipo === 'arpao') {
      const coisa = s.aderecos.find((a) => Math.abs(a.x - p.x) < 0.6 && !(s.profundo && a.z !== undefined && p.z !== undefined && Math.abs(a.z - p.z) > 0.7) && s.t >= a.prontoEm && a.armadoAte === undefined && (a.def.efeito === 'explode' || a.def.efeito === 'cai'));
      const alvo = s.inimigos.filter((i) => i.estado !== 'morto' && i.tipo !== 'boneco').sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x))[0];
      if (coisa && alvo) {
        coisa.prontoEm = s.t + RECARGA_ADERECO;
        coisa.armadoAte = s.t + 0.55;
        coisa.centro = alvo.x;
        evento(s, 'fisgou', coisa.x, 2.4, undefined, coisa.def.nome);
        evento(s, 'armado', alvo.x, 2, raioDe(coisa), coisa.def.nome);
        return false;
      }
    }
    // O JEITO DO HELIOS (29/11/2026): o RAIO DE LUZ acende de longe a tocha, a lanterna, o lustre e o espelho
    if (p.tipo === 'raio') {
      const luz = s.aderecos.find((a) => Math.abs(a.x - p.x) < 0.6 && !(s.profundo && a.z !== undefined && p.z !== undefined && Math.abs(a.z - p.z) > 0.7) && s.t >= a.prontoEm && a.armadoAte === undefined && a.def.efeito === 'clarao' && !p.acertou.includes(a.id));
      if (luz) {
        p.acertou.push(luz.id);
        evento(s, 'acendeu', luz.x, 2.6, undefined, luz.def.nome);
        usarAdereco(s, luz);
      }
    }
    for (const i of s.inimigos) {
      if (i.estado === 'morto' || p.acertou.includes(i.id)) continue;
      const raio = (p.tipo === 'barril' ? 0.9 : 0.6) + (s.profundo && grandao(i) ? 0.7 : 0);
      const perto = (s.profundo && p.z !== undefined ? noChao(p, i) < raio : Math.abs(i.x - p.x) < raio) && (p.tipo !== 'barril' || p.y < 2);
      if (!perto) continue;
      p.acertou.push(i.id);
      if (p.tipo === 'rede') {
        const preso = 1.8;
        if (i.tipo !== 'boneco') i.presoAte = s.t + preso;
        i.estado = i.tipo === 'boneco' ? i.estado : 'atordoado';
        i.estadoAte = s.t + preso;
        i.ataque = null;
        evento(s, 'preso', i.x, 2.2);
        if (p.acertou.length === 2) evento(s, 'meta', i.x, 0, undefined, 'rede-dupla');
        // REDE DUPLA (Octavius rede 3): atravessa o primeiro e ainda prende o segundo
        if (tem(s, 'octavius.rede.3') && p.acertou.length < 2) continue;
        return false;
      }
      if (p.tipo === 'arpao') {
        const grande = i.tipo === 'leao' || i.tipo === 'fornalha' || i.tipo === 'arquivista' || i.tipo === 'feito' || !!i.gen?.chefe;
        if (grande && tem(s, 'octavius.tridente.2')) {
          // ARPÃO DE VOLTA (Octavius tridente 2): o grande não vem; o Octavius é que vai até ele
          h.x = Math.max(0.5, Math.min(ARENA.largura - 0.5, i.x - h.dir * 1.3));
          evento(s, 'gancho', h.x, 2.4, undefined, 'GANCHO!');
        } else {
          // O ARPÃO puxa o inimigo para perto do Octavius.
          i.x = Math.max(0.6, Math.min(ARENA.largura - 0.6, h.x + h.dir * 1.3));
          evento(s, 'puxou', i.x, 2.2);
        }
        bater(s, i, p.carga !== undefined && h.quem === 'octavius' ? golpeCarregado(s, p.carga) : golpeDe(h, 'forte'), 'forte', h.dir, false);
        return false;
      }
      const g = p.tipo === 'barril' ? { ...golpeDe(h, 'forte'), nome: 'barril', dano: p.dano, empurra: 2, atordoa: 1.2 } : { ...golpeDe(h, 'forte'), nome: p.tipo, dano: p.dano };
      bater(s, i, g, p.tipo === 'fogo' ? 'reflexo' : 'forte', Math.sign(p.vx || 1), false);
      if (p.tipo === 'barril') {
        evento(s, 'impacto', i.x, 0, 1.2);
        if (p.de === 'heroi') {
          evento(s, 'explosao', i.x, 0, 1.3, 'PLANO B');
          s.molhadoAte = Math.max(s.molhadoAte ?? 0, s.t + 3);
        }
        // o barril arrebenta e pega quem está colado (até 1,3 de distância): a metade (12) e cai
        for (const o of s.inimigos)
          if (o !== i && o.estado !== 'morto' && !p.acertou.includes(o.id) && (s.profundo ? noChao(o, i) < 1.6 : Math.abs(o.x - i.x) < 1.3)) {
            p.acertou.push(o.id);
            bater(s, o, { ...g, dano: 12, empurra: 3 }, 'forte', Math.sign(o.x - i.x || 1), false);
          }
        return false;
      }
      if (p.tipo !== 'raio') return false; // o raio de luz atravessa
    }
    return true;
  });

  if (s.semFim && !s.fim) chegarReforco(s);
  if (s.semFim && s.profundo) empurrarDoHeroi(s);
  const lutadores = s.inimigos.filter((i) => i.tipo !== 'boneco');
  if (!s.fim && s.renasce && lutadores.length > 0 && lutadores.every((i) => i.estado === 'morto')) {
    // O TREINO: todos caíram; um instante depois, levantam de novo (o treino só acaba quando a meta for feita)
    if (s.proximaOndaEm === null) s.proximaOndaEm = s.t + 1.6;
    else if (s.t >= s.proximaOndaEm) {
      s.proximaOndaEm = null;
      s.inimigos = [...s.inimigos.filter((i) => i.tipo === 'boneco'), ...s.renasce.map((i) => ({ ...i, id: `${i.id}-${s.seq}` }))];
      evento(s, 'onda', h.x, 3, undefined, 'DE PÉ DE NOVO!');
    }
  } else if (!s.fim && s.semFim && !s.reforcos?.length && lutadores.length > 0 && lutadores.every((i) => i.estado === 'morto')) {
    // AS ONDAS DO COLISEU: todos caíram; um respiro, um pouco de vida de volta, e entra a próxima onda
    if (s.proximaOndaEm === null) {
      s.proximaOndaEm = s.t + 2.2;
      s.onda += 1;
      // O INTERVALO (11/12/2026): de 5 em 5 ondas (o treino é a 1) a arena para, a vida volta bem mais e o
      // jogador escolhe uma vantagem; a próxima onda espera a escolha (ondasColiseu.ts: escolherVantagem)
      const intervalo = ehIntervalo(s.onda);
      const cura = Math.round(h.vidaMax * (intervalo ? CURA_INTERVALO : 0.2));
      h.vida = Math.min(h.vidaMax, h.vida + cura);
      evento(s, 'cura', h.x, 2.4, cura);
      if (intervalo) {
        s.intervalo = { onda: s.onda, desde: s.t };
        s.proximaOndaEm = Number.POSITIVE_INFINITY;
      }
    } else if (s.t >= s.proximaOndaEm) {
      s.proximaOndaEm = null;
      const fila = s.semFim;
      // ONDAS INFINITAS: passou do fim da fila, volta a última volta inteira, cada vez um pouco mais forte
      const volta = Math.min(fila.length, s.semFimVolta ?? 10);
      const alem = s.onda - (fila.length - 1);
      const idx = alem <= 0 ? s.onda : fila.length - volta + ((alem - 1) % volta);
      const base = fila[idx] ?? fila[fila.length - 1]!;
      const m = alem <= 0 ? 1 : 1 + (s.semFimVolta ? 0.012 : 0.06) * alem;
      // a onda do chefão traz as coisas dele para a arena (barris, luz, colunas...) e o escuro, se for o caso
      if (s.semFimCenas) {
        const cena = s.semFimCenas[idx] ?? s.semFimCenas[-1];
        if (cena) {
          s.aderecos = cena.aderecos.map((d) => ({ ...d }));
          s.escuro = cena.escuro;
        }
      }
      const molde = m === 1 ? base : base.map((i) => ({ ...i, vida: Math.round(i.vidaMax * m), vidaMax: Math.round(i.vidaMax * m), ...(i.gen ? { gen: { ...i.gen, fases: i.gen.fases.map((f) => f.map((a) => ({ ...a, dano: Math.round(a.dano * m) }))) } } : {}), ...(i.pesados ? { pesados: { forte: { ...i.pesados.forte, dano: Math.round(i.pesados.forte.dano * m) }, terrivel: { ...i.pesados.terrivel, dano: Math.round(i.pesados.terrivel.dano * m) } } } : {}) }));
      const L = s.largura ?? ARENA.largura;
      const daDireita = h.x < L / 2;
      const P = s.profundo;
      const novos = molde.map((i, k) => {
        // na diagonal, cada um sai de um portão da arena
        const lugar = P ? lugarNoPortao(L, P, k, h.x, h.z ?? 0) : { x: daDireita ? L - 1.2 - k * 1.6 : 1.2 + k * 1.6 };
        return { ...i, id: `${i.id}-${s.onda}-${s.seq}-${k}`, ...lugar, dir: (lugar.x > h.x ? -1 : 1) as 1 | -1, estadoAte: s.t + 1 + k * 0.35 };
      });
      s.inimigos = [...s.inimigos.filter((i) => i.tipo === 'boneco'), ...novos];
      // o que caía do fundo na onda que acabou não cai sem aviso nesta (o relógio do fundo começa de novo)
      if (s.fundo) s.fundo = { proximo: s.t + 9 };
      evento(s, 'onda', h.x, 3, s.onda + 1);
    }
  } else if (!s.fim && lutadores.length > 0 && lutadores.every((i) => i.estado === 'morto')) {
    // A próxima onda chega pela direita (ou a luta acaba, se era a última).
    if (s.modo !== 'ondas' || s.onda >= ONDAS.length - 1) {
      s.fim = 'vitoria';
      // venceu: as peças que ficaram no chão voam todas para o gladiador
      s.pegas = (s.pegas ?? 0) + (s.pecas?.length ?? 0);
      s.pecas = [];
    }
    else if (s.proximaOndaEm === null) s.proximaOndaEm = s.t + 1.6;
    else if (s.t >= s.proximaOndaEm) {
      s.onda += 1;
      s.proximaOndaEm = null;
      const novos = ONDAS[s.onda]!.map((tipo, k) => novoInimigo(tipo, Math.min(ARENA.largura - 0.8, Math.max(h.x + 6, 12) + k * 1.8), `${tipo}-${s.onda}-${k}`, 1 + k * 0.4));
      s.inimigos = [...s.inimigos.filter((i) => i.tipo === 'boneco'), ...novos];
      evento(s, 'onda', h.x, 3, s.onda + 1);
    }
  }
  // no Coliseu ninguém sai da oval (o gladiador, empurrado ou rolando, para no muro)
  if (s.profundo) {
    const L = s.largura ?? ARENA.largura;
    const q = dentroDoOval(L, s.profundo, h.x, h.z ?? 0, 0.6);
    if (q.fora) {
      h.x = q.x;
      h.z = q.z;
    }
  }
  // A ONDA DE TREINO (20/12/2026): o ânimo enche bem mais depressa, para dar para ver o especial logo
  if (s.semFim && s.onda === 0 && h.quem === s0.heroi.quem && h.animo > s0.heroi.animo) h.animo = Math.min(ANIMO_MAX, s0.heroi.animo + (h.animo - s0.heroi.animo) * ANIMO_TREINO);
  // A CARTA PLATEIA DO SEU LADO: o ânimo (o especial) enche mais depressa (o fôlego é no voltarFolego)
  if (s.vantagens?.length) {
    const ka = quantasVantagens(s, 'animo');
    const ganhoA = h.animo - s0.heroi.animo;
    if (ka && ganhoA > 0 && h.quem === s0.heroi.quem) h.animo = Math.min(ANIMO_MAX, s0.heroi.animo + ganhoA * CARTAS.animo(ka));
  }
  ajustarDificuldade(s, s0);
  s.antes = e;
  return s;
}

/** Os multiplicadores da dificuldade desta luta (NORMAL se ela não tem). */
export const dificuldadeDe = (s: Pick<EstadoAcao, 'dificuldade'>) => DIFICULDADES[s.dificuldade ?? 'normal'];

/**
 * A DIFICULDADE NO QUE OS INIMIGOS FAZEM (21/12/2026): a vida de cada um (uma vez, quando ele aparece: os reforços,
 * as ondas novas e os filhotes também) e o aviso de cada ataque que começa neste passo (o brilho e os desenhos no
 * chão duram mais no FÁCIL e menos no DIFÍCIL). O dano e a janela da defesa perfeita ficam no golpearHeroi.
 */
function ajustarDificuldade(s: EstadoAcao, s0: EstadoAcao) {
  const m = dificuldadeDe(s);
  if (m.vida === 1 && m.aviso === 1) return;
  const antes = new Map(s0.inimigos.map((i) => [i.id, i]));
  for (const i of s.inimigos) {
    if (!i.difVida && i.tipo !== 'boneco' && i.estado !== 'morto' && m.vida !== 1) {
      i.difVida = true;
      i.vidaMax = Math.max(1, Math.round(i.vidaMax * m.vida));
      i.vida = Math.max(1, Math.round(i.vida * m.vida));
    }
    const a = antes.get(i.id);
    if (m.aviso === 1 || i.estado !== 'aviso' || (a && a.estado === 'aviso')) continue;
    if (i.estadoAte > s.t) i.estadoAte = s.t + (i.estadoAte - s.t) * m.aviso;
    // os desenhos no chão que nasceram agora (ataquesProprios.ts)
    if (i.areas) i.areas = i.areas.map((ar) => (ar.desde >= s.t - 1e-9 && !ar.feito ? { ...ar, em: ar.desde + (ar.em - ar.desde) * m.aviso } : ar));
  }
}
