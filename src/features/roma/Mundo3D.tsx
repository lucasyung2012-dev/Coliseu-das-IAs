import { memo, useEffect, useRef, useState, type MutableRefObject, type PointerEvent as EventoDoDedo } from 'react';
import { prefereMenosMovimento } from '@/ui/movimento';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import { SALA, andarDoElevador, aberto, presente, alturaDoPulo, baseDe, dentroDe, ehSala, heroiDe, passagemLivre, PEDACO, LARGURA, ALTURA, type EstadoRoma, type Hora, type Roma, horaDe, fracaoDoDia, RUA, BAIXO } from '@/game/roma/romaNova';
import { abaixarParedesNaFrente, montarCasaPorDentro, montarSala, velarComodos, type Interior } from './interiores3d';
import { Juntador, devolver, formaDe, separar, type Juntado } from './juntarRua3d';
import { emBlocos, enfeite3d } from './rua3d';
import { criarTrilha } from './trilha3d';
import { arrastoParaGiro, deCostas, distanciaLivre, ELEV_CASA_MIN, ELEV_CIDADE_MAX, ELEV_CIDADE_MIN, alcanceDaVista, alturaLivre, bracoDaCamera, ELEV_BAIXA, olharParaCima, pertoQuandoBaixa, vistaBaixa, ELEV_ARENA_MIN, ELEV_DENTRO_MAX, ELEV_DENTRO_MIN, encaixeNoPixel, folgaDaParede, giroAtras, giroComEspaco, giroDentroDoLimite, LIMITE_DENTRO, giroManualDaCidade, janelaDaVista, limitar, molaCritica, olhaParaEsquerda, olharDeBaixo, opacidadeDePerto, pesoDeRetomar, proximoGiro, retomarSeguir, seguirComFolga, suave } from './camera3d';
import { gradeGladiadorDeCostas, paletaGladiador } from '@/ui/pixel/sprites';
import { PERSONAGENS, type IaId } from '@/game/personagens';
import { montarPessoa, type Visual } from '@/ui/pixel/gente';
import { escalaDe, Retrato } from '../coliseu/Cenarios';
import { desenhoDoInimigo } from '../coliseu/Luta';
import { caixaDoEnfeite, caixaDoObstaculo, pintarEnfeite, pintarObstaculo, pintarPedaco, pintarSubida, PX } from './desenhoRoma';
import { montarPredio } from './predios3d';
import { montarDecalques, segredosDosPredios } from './decalques3d';
import { montarArquitetura } from './arquitetura3d';
import { solidosDoPedaco } from './solidos3d';
import { afundaDaEscada, alturaDaEscadaNaParede, eEscada, escadasDoPedaco } from './escada3d';
import { noTelhado } from './telhado3d';
import { ladeirasDoPedaco, sobeDoDegrau } from './ladeira3d';
import { montarEscadaria, sobeNaEscadaria } from './escadaria3d';
import { criarFiltro, sombraDoPredio } from './sombras3d';
import { criarLuzes } from './luz3d';
import { andar, criarPoeira } from './andar3d';
import { alturaComMorros, arvoresDoPedaco, eFora, juntarArvores, montarOstia, pintarFora } from './arredores3d';
import { criarMirante } from './mirante3d';
import { criarCeu, type Ceu } from './ceu3d';
import { PASSO_DO_ZOOM, arrastoDaLuneta, lenteVisivel, zoomDaPinca, type IdMirante } from '@/game/roma/lunetas';
import { ALTO_DA_TELA, geometriaDoChao, pintarFaixaDePedra } from './chao3d';
import { material, quad, tela, textura } from './pixel3d';
import { descartar, desbotar, ehFixo } from './descartar3d';
import { animarVapor, criarVapor } from './vapor3d';
import { raiosAteACamera } from './vista3d';
import { movel3d } from './moveis3d';
import { jeitoDoEnfeite, peDoQueVira, poseEmPe } from './emPe3d';
import { INCLINA, topoInclinado } from './iconeNaTela';
import { animarElevador } from './moveis3d/elevador';
import { tocar } from '@/ui/somHistoria';
import Icone from '@/ui/pixel/Icones';
import { svgDaOmbreira, visualDaRara } from '../coliseu/PecaVestida';
import { COR_DA_RARIDADE, raridadeDaRara } from '@/game/historia/extrasEquipamento';
import { ALTURA_DO_MORRO, alturaDoChao, alturaDoMorro, BASE_DO_MORRO, ENCOSTA, ESCADARIA, MORRO, elevDaZona, zonaDaCurva } from './relevo';
import { marcarEtapa } from './cargaRoma';

/**
 * ROMA EM 3D, COM CARA DE PIXEL (teste, 04/12/2026).
 *
 * O chão é o mesmo desenho da cidade, deitado (e subindo no morro do Observatório). Os prédios ganham
 * volume: a fachada em pixel na frente, paredes com janelas, o telhado de telha em duas águas. Árvores,
 * barracas, gente e o gladiador continuam desenhos em pixel em pé, sempre virados para a câmera.
 * A câmera fica inclinada de frente nas ruas e vira sozinha para a diagonal quando sobe o morro.
 */

/**
 * Do mapa para a tela (em % da caixa do jogo). `z` é a altura; com `emPe`, a altura é medida NO desenho em pé
 * inclinado para trás (a gente, iconeNaTela.ts), não reta para cima. `altoDe` diz a altura do desenho de cada
 * pessoa que está à vista (para o ícone ir bem em cima da cabeça).
 */
export type Projetor = ((x: number, y: number, z?: number, emPe?: boolean) => { x: number; y: number; s: number } | null) & { altoDe?: (id: string) => number | undefined };

/** As coisas em pé que balançam quando alguém passa perto. */
const MEXE = new Set(['pinheiro', 'cipreste', 'loureiro', 'vaso', 'banca', 'varal', 'bandeira', 'cartaz', 'boneco', 'boneco-couro', 'lamina', 'pergola']);

/** A água do rio: azul-esverdeada, meio transparente, com as linhas da correnteza (o desenho anda). */
function criarAgua(): THREE.MeshBasicMaterial {
  const c = tela(64, 64);
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#3f7486';
    g.fillRect(0, 0, 64, 64);
    for (let k = 0; k < 40; k++) {
      const x = (k * 37) % 64;
      const y = (k * 23) % 64;
      g.fillStyle = k % 3 === 0 ? '#7fb4c4' : '#346476';
      g.fillRect(x, y, k % 3 === 0 ? 6 : 10, 1);
    }
    g.fillStyle = '#cfe8ee';
    for (let k = 0; k < 6; k++) g.fillRect((k * 29) % 64, (k * 41) % 64, 2, 1);
  }
  const t = textura(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.86, depthWrite: false });
}

/** Os quadradinhos de rio de um pedaço, juntos numa malha só (ou nada, se não tem rio). */
function aguaDoPedaco(ro: Roma, px: number, py: number, mat: THREE.MeshBasicMaterial): THREE.Mesh | null {
  const pos: number[] = [];
  const uv: number[] = [];
  for (let j = 0; j < PEDACO; j++)
    for (let i = 0; i < PEDACO; i++) {
      const x = px * PEDACO + i;
      const y = py * PEDACO + j;
      if (x < 0 || y < 0 || x >= LARGURA || y >= ALTURA || ro.grades.rua[y * LARGURA + x] !== RUA.RIO) continue;
      const h = -0.2;
      pos.push(x, h, y, x, h, y + 1, x + 1, h, y, x + 1, h, y, x, h, y + 1, x + 1, h, y + 1);
      const u = x / 4;
      const v = y / 4;
      const q = 1 / 4;
      uv.push(u, v, u, v + q, u + q, v, u + q, v, u, v + q, u + q, v + q);
    }
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = -4;
  return m;
}

/** A altura da parede de pedra do esgoto (em 3D, as galerias são corredores cavados na rocha). */
const PAREDE_ESGOTO = 1.9;
const AGUA_ESGOTO = new Set<number>([BAIXO.CANAL, BAIXO.CISTERNA]);
/** A altura de um canto de quadradinho no esgoto: rocha em volta toda = alto; água em volta toda = fundo. */
function alturaNoEsgoto(ro: Roma, x: number, y: number) {
  let rocha = 0;
  let agua = 0;
  for (const [tx, ty] of [[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]] as const) {
    const t = tx < 0 || ty < 0 || tx >= LARGURA || ty >= ALTURA ? BAIXO.ROCHA : ro.grades.baixo[ty * LARGURA + tx]!;
    if (t === BAIXO.ROCHA) rocha++;
    if (AGUA_ESGOTO.has(t)) agua++;
  }
  if (rocha === 4) return PAREDE_ESGOTO + ((x * 7 + y * 13) % 5) * 0.06;
  if (agua === 4) return -0.55;
  return 0;
}

/** A água do esgoto (a Cloaca e a cisterna): um pouco abaixo da calçada. */
function aguaDoEsgoto(ro: Roma, px: number, py: number, mat: THREE.MeshBasicMaterial): THREE.Mesh | null {
  const pos: number[] = [];
  const uv: number[] = [];
  for (let j = 0; j < PEDACO; j++)
    for (let i = 0; i < PEDACO; i++) {
      const x = px * PEDACO + i;
      const y = py * PEDACO + j;
      if (x < 0 || y < 0 || x >= LARGURA || y >= ALTURA || !AGUA_ESGOTO.has(ro.grades.baixo[y * LARGURA + x]!)) continue;
      const h = -0.22;
      pos.push(x, h, y, x, h, y + 1, x + 1, h, y, x + 1, h, y, x, h, y + 1, x + 1, h, y + 1);
      const q = 1 / 4;
      const u = x / 4;
      const v = y / 4;
      uv.push(u, v, u, v + q, u + q, v, u + q, v, u, v + q, u + q, v + q);
    }
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = -4;
  return m;
}

/** O aparelho pediu menos movimento (as portas do elevador abrem de uma vez). */
// (20/12/2026) também a opção "Reduzir animações" das Configurações
const menosMovimento = () => {
  try {
    return prefereMenosMovimento();
  } catch {
    return false;
  }
};

interface Props {
  ro: Roma;
  /** (20/12) O caminho do GPS até o destino marcado (as curvas, em quadradinhos): as setinhas no chão (trilha3d.ts). */
  trilha?: readonly { x: number; y: number }[] | null;
  s: EstadoRoma;
  /** Quantos quadradinhos a tela mostra de altura (a câmera se afasta para caber). */
  alturaVisivel: number;
  /** Onde o jogo pergunta onde um ponto do mapa aparece na tela (para as luzes, o "!" e o resto por cima). */
  projetorRef: MutableRefObject<Projetor | null>;
  /** O giro da câmera agora (radianos), para o controle seguir a tela. */
  giroRef: MutableRefObject<number>;
  /** A luneta de um mirante (lunetas.ts): a câmera mostra a cidade lá do alto, com zoom. */
  mirante?: false | IdMirante;
  onSairMirante?: () => void;
  /** Para onde a câmera olha numa cena da cidade (ou nada: o gladiador). */
  foco?: [number, number] | null;
  /** Numa conversa: a câmera chega mais perto. */
  conversando?: boolean;
  /** Dormindo: o gladiador aparece deitado nesse quadradinho (a cama). */
  deitado?: [number, number] | null;
  /** Acabou de acordar: espreguiça. */
  espreguica?: boolean;
  /** Subindo ou descendo a escada da casa: a altura do pé acima do chão (negativa no buraco que desce). */
  naEscada?: number | null;
  /** O painel do elevador aberto: as portas fecham (ele está partindo). */
  noElevador?: boolean;
  /** Conta as trocas de gladiador: quando muda, quem entrou chega girando. */
  troca?: number;
  /**
   * Conta os arrastos de câmera do dedo (ou do botão direito) já aplicados: muda a cada quadro em que o dedo
   * girou a câmera, para o controle pegar a frente nova ("para cima" no joystick é a frente da câmera).
   */
  arrastoRef?: MutableRefObject<number>;
  /** Para onde o jogador quer ir agora (no mapa: x e z), ou null parado. Dentro de casa a câmera segue isto. */
  rumoRef?: MutableRefObject<{ x: number; z: number } | null>;
  /** O EQUIPAMENTO do gladiador (16/12/2026): a peça rara vestida (no ombro) e os emblemas (marquinhas no cinto). */
  equip?: { peca?: string; emblemas?: string[] };
  /** Entrou agora na cidade: a câmera faz a apresentação (desce girando) uma vez. */
  apresentar?: boolean;
}

/**
 * O EQUIPAMENTO NO DESENHO DO GLADIADOR (16/12/2026, o Lucas: "destaca mais os equipamentos"): a ombreira da
 * peça vestida vai pintada no próprio desenho (no ombro, como na luta), com o símbolo do chefão; cada emblema vira
 * uma marquinha brilhante no cinto. Pintado uma vez só (quando troca o gladiador ou o equipamento): não pesa.
 */
function camadasDoEquipamento(equip: Props['equip'], W: number, H: number): { svg: string; x: number; y: number; w: number; h: number }[] {
  if (!equip?.peca) return [];
  const v = visualDaRara(equip.peca);
  const px = (n: number) => Math.round(n / 4) * 4;
  // no ombro de verdade do desenho da cidade (um pouco mais alto e para dentro que na luta)
  const w = px(W * OMBRO_3D.w);
  const h = px((w * 14) / 20);
  const x = px(W * OMBRO_3D.x);
  const y = px(H * OMBRO_3D.y);
  const iw = px(w * 0.34);
  const icone = renderToStaticMarkup(<Icone nome={v.icone} />).match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? '';
  return [
    { svg: svgDaOmbreira(v.cor, '', 1.8), x, y, w, h },
    ...(icone ? [{ svg: icone, x: x + px((w - iw) / 2), y: y + px(h * 0.04), w: iw, h: iw }] : []),
  ];
}
/** Onde fica a ombreira no desenho do gladiador da cidade (de 0 a 1). */
const OMBRO_3D = { x: 0.3, y: 0.335, w: 0.28 };
/** As marquinhas dos emblemas no cinto (quadradinhos com a moldura da raridade). Onde ficam, de 0 a 1. */
const MARCAS_DOS_EMBLEMAS = [
  { x: 0.42, y: 0.66 },
  { x: 0.56, y: 0.66 },
];
function pintarEmblemas(c: HTMLCanvasElement, emblemas: string[]) {
  const g = c.getContext('2d');
  if (!g) return;
  emblemas.slice(0, 2).forEach((e, k) => {
    const m = MARCAS_DOS_EMBLEMAS[k]!;
    const x = Math.round((c.width * m.x) / 4) * 4;
    const y = Math.round((c.height * m.y) / 4) * 4;
    g.fillStyle = '#140c22';
    g.fillRect(x - 4, y - 4, 16, 16);
    g.fillStyle = COR_DA_RARIDADE[raridadeDaRara(e)];
    g.fillRect(x, y, 8, 8);
    g.fillStyle = visualDaRara(e).cor;
    g.fillRect(x + 2, y + 2, 4, 4);
    g.fillStyle = '#fff8d0';
    g.fillRect(x, y, 4, 4);
  });
}
/** Um brilho redondo (para o ombro e os emblemas): branco, a cor vem do material. */
let telaDoBrilhoEquip: HTMLCanvasElement | null = null;
function brilhoDoEquip(cor: string, tamanho: number) {
  if (!telaDoBrilhoEquip) {
    const n = 32;
    const c = tela(n, n);
    const g = c.getContext('2d');
    if (g) {
      const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gr.addColorStop(0, 'rgba(255,255,255,0.9)');
      gr.addColorStop(0.4, 'rgba(255,255,255,0.35)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, n, n);
    }
    telaDoBrilhoEquip = c;
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura(telaDoBrilhoEquip), color: new THREE.Color(cor), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }));
  sp.scale.set(tamanho, tamanho, 1);
  return sp;
}

/**
 * O quanto a câmera gira na curva. Só nos lugares que pedem (relevo.ts, ZONAS_DA_CURVA); o LADO muda sozinho
 * (o Lucas, 05/12/2026): entrando no lugar, o lado dele; andando um tempinho para a direita ou para a
 * esquerda, acompanha; para cima ou para baixo, fica de frente; se um prédio tapar o gladiador, troca.
 */
const GIRO_DIAGONAL = (38 * Math.PI) / 180;
/** Quanto tempo andando para um lado até a câmera trocar de lado (ms). */
const TROCA_DE_LADO = 900;
// (20/12/2026) 50 -> 42 graus: os jogadores de teste achavam que a cidade era "2D vista de cima". Um pouco mais
// baixa, aparecem mais as fachadas (o dedo continua subindo e descendo a câmera como antes).
const ELEVACAO_FRENTE = (42 * Math.PI) / 180;
/**
 * A APRESENTAÇÃO DA CIDADE (20/12/2026): na entrada, a câmera começa mais alta e virada para o lado e desce
 * girando até o lugar dela (APRESENTA_MS). Mostra que é 3D. Não mexe no giro do dedo (é só um a mais que some).
 */
const APRESENTA_MS = 1700;
const APRESENTA_GIRO = 1.0;
const APRESENTA_ELEV = 0.38;
/** O quanto falta da apresentação (1 no começo, 0 no fim), com uma saída suave. */
function faltaDaApresentacao(passou: number) {
  const k = Math.max(0, Math.min(1, passou / APRESENTA_MS));
  return Math.pow(1 - k, 3);
}
const ELEVACAO_DIAGONAL = (30 * Math.PI) / 180;
const CAMPO = 28;
const ESCALA_GENTE = 1.3;
const RAIO = 40;
/** Quanto o desenho da gente vem na direção da câmera (para não entrar na subida nem na parede de trás). */
const PUXA_PARA_CAMERA = 1.6;

/**
 * A CÂMERA DE DENTRO DE CASA (09/12/2026, o Lucas): atrás do gladiador, baixa, virando junto com ele
 * (camera3d.ts). O campo de visão é mais aberto (de perto, o de 28 graus da cidade mostrava pouco).
 */
const CAMPO_DENTRO = 48;
/** A distância dela até ele, no chão (quando não tem parede no caminho). */
const LONGE_DENTRO = 4.6;
/**
 * O quanto ela olha para baixo (09/12, o Lucas: "quero inclinada para trás, uma terceira pessoa de verdade"):
 * sempre a mesma, baixa, perto ou longe. Ela nunca sobe por cima da cabeça.
 */
const ELEVACAO_DENTRO = (15 * Math.PI) / 180;
/** 11/12: na arena, a câmera fica mais baixa (olhando mais para a frente): a arquibancada aparece em volta. */
const ELEVACAO_ARENA = (5 * Math.PI) / 180;
/** O ponto para onde ela olha: à frente dele e na altura do peito. */
const OLHA_A_FRENTE = 1.2;
const ALTURA_DO_OLHAR = 1.0;
/** As molas da câmera de dentro (ms): o ponto que ela segue, a distância. */
const MOLA_DO_ALVO = 110;
const MOLA_DA_DISTANCIA = 220;
/** A coleira do ponto que ela segue: mexidinhas menores que isto (a parede empurrando) não mexem a câmera. */
const FOLGA_DO_ALVO = 0.12;
/** O raio "de verdade" (a câmera nunca chega mais perto de uma parede que isto, nem com a mola atrasada). */
const RAIO_DURO = 0.12;
/** A mola de quando a quina aparece de repente atrás dele (ms): rápida, sem pulo. */
const MOLA_DA_QUINA = 45;
/** O quanto ela vira por segundo para desviar da quina de uma porta (radianos). */
const GIRO_DESVIA = 1.4;
/** Quanto à frente dele (quadradinhos, para onde anda) ela confere se vai ter espaço atrás. */
const OLHA_O_PASSO = 1.2;
/** Do pé (o ponto dele no mapa) até o meio do corpo, no chão (a caixa de bater vai de y - 0,32 a y - 0,02). */
const MEIO_DO_CORPO = 0.17;

/**
 * AS MOLAS PELO TEMPO DE VERDADE (10/12/2026, o Lucas: "o andar tá meio wobbly"): antes a câmera da cidade
 * andava uma fração fixa POR QUADRO até o alvo (0,15, 0,025...). Num quadro mais lento (o celular ocupado), ele
 * andava mais e a câmera ficava mais para trás: o gladiador sacudia na tela. Agora tudo é pelo tempo (ms para
 * chegar a ~2/3), o mesmo a 60, a 30 ou a 120 quadros por segundo. Os tempos são os de antes a 60 por segundo.
 */
const TEMPO_DO_ALVO = 100;
const TEMPO_DO_ALVO_CENA = 410;
const TEMPO_DO_GIRO_CIDADE = 660;
const TEMPO_DA_ELEVACAO = 410;
const TEMPO_DO_OLHA_FRENTE = 550;
const TEMPO_DO_PERTO = 325;
const TEMPO_DO_RUMO = 90;
const TEMPO_DO_BALANCO_DA_PLANTA = 270;

/** Os três gladiadores e o desenho de cada um. */
const IA_DO_HEROI: Record<string, IaId> = { cassius: 'claude', octavius: 'chatgpt', helios: 'gemini' };

/** O gladiador de costas (desenho em pixel na mesma escala do de frente: 4 por quadradinho). */
function desenhoDeCostas(quem: string): HTMLCanvasElement | null {
  const ia = IA_DO_HEROI[quem];
  if (!ia) return null;
  const grade = gradeGladiadorDeCostas(ia);
  const paleta = paletaGladiador(PERSONAGENS[ia].cor, undefined, ia);
  const c = tela(Math.max(...grade.map((l) => l.length)) * 4, grade.length * 4);
  const cx = c.getContext('2d');
  if (!cx) return null;
  grade.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x++) {
      const cor = paleta[linha[x]!];
      if (!cor) continue;
      cx.fillStyle = cor;
      cx.fillRect(x * 4, y * 4, 4, 4);
    }
  });
  return c;
}

/** A rocha do morro em pixel: camadas de pedra, rachaduras e a beirada de grama caindo em cima. */
function pintarRocha(larg: number, alt: number): HTMLCanvasElement {
  const c = tela(larg, alt);
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = '#8a7660';
  g.fillRect(0, 0, larg, alt);
  let semente = 7;
  const sorte = () => ((semente = (semente * 9301 + 49297) % 233280) / 233280);
  for (let y = 0; y < alt; y += 6) {
    g.fillStyle = y % 12 ? '#7c6a56' : '#94806a';
    g.fillRect(0, y, larg, 3);
  }
  for (let k = 0; k < (larg * alt) / 90; k++) {
    const x = Math.floor(sorte() * larg);
    const y = Math.floor(sorte() * alt);
    g.fillStyle = sorte() < 0.5 ? '#6a5a48' : '#a08a72';
    g.fillRect(x, y, 2 + Math.floor(sorte() * 4), 1 + Math.floor(sorte() * 2));
  }
  g.fillStyle = '#4e6a3a';
  g.fillRect(0, 0, larg, 3);
  for (let x = 0; x < larg; x += 3) {
    g.fillStyle = sorte() < 0.5 ? '#5e7e44' : '#4e6a3a';
    g.fillRect(x, 3, 3, 1 + Math.floor(sorte() * 4));
  }
  g.fillStyle = '#5a4a3a';
  g.fillRect(0, alt - 2, larg, 2);
  return c;
}

/** A rocha do morro: a frente (inclinada, até o platô) e a parede do lado da escadaria. */
function montarMorro(): THREE.Group {
  const g = new THREE.Group();
  const H = ALTURA_DO_MORRO;
  const larg = MORRO.x1 - ESCADARIA.x1;
  // a frente: rocha no mesmo plano do chão da encosta
  const frente = material(textura(pintarRocha(larg * PX, Math.hypot(H, ENCOSTA.baixo - ENCOSTA.cima) * PX)));
  frente.polygonOffset = true;
  frente.polygonOffsetFactor = -1;
  frente.polygonOffsetUnits = -4;
  g.add(new THREE.Mesh(quad([ESCADARIA.x1, 0, ENCOSTA.baixo], [MORRO.x1, 0, ENCOSTA.baixo], [MORRO.x1, H, ENCOSTA.cima], [ESCADARIA.x1, H, ENCOSTA.cima]), frente));
  // a parede do lado da escadaria: em cima, a beirada do platô; embaixo, o degrau onde se está
  const passos = 10;
  for (let k = 0; k < passos; k++) {
    const ya = ESCADARIA.cima + ((ENCOSTA.baixo - ESCADARIA.cima) * k) / passos;
    const yb = ESCADARIA.cima + ((ENCOSTA.baixo - ESCADARIA.cima) * (k + 1)) / passos;
    const ta = alturaDoMorro(ESCADARIA.x1 + 0.01, ya);
    const tb = alturaDoMorro(ESCADARIA.x1 + 0.01, yb);
    const ba = alturaDoMorro(ESCADARIA.x1, ya);
    const bb = alturaDoMorro(ESCADARIA.x1, yb);
    if (ta - ba < 0.05 && tb - bb < 0.05) continue;
    const lado = material(textura(pintarRocha(PX * 2, Math.max(4, (ta - ba) * PX))), 0.78);
    g.add(new THREE.Mesh(quad([ESCADARIA.x1, ba, ya], [ESCADARIA.x1, bb, yb], [ESCADARIA.x1, tb, yb], [ESCADARIA.x1, ta, ya]), lado));
  }
  // a parede do fim do morro, a leste
  const fundo = material(textura(pintarRocha((ENCOSTA.baixo) * PX, H * PX)), 0.84);
  g.add(new THREE.Mesh(quad([MORRO.x1, 0, ENCOSTA.baixo], [MORRO.x1, 0, 0], [MORRO.x1, H, 0], [MORRO.x1, H, ENCOSTA.cima]), fundo));
  // o morro fica em cima do relevo da cidade (a Baixada e o pé da escadaria já são mais altos que o rio)
  g.position.y = BASE_DO_MORRO();
  return g;
}

/** Um desenho em pé (árvore, barraca, lampião...), de frente para o sul. A âncora é o pé. */
function emPe(c: HTMLCanvasElement, larg: number, alt: number) {
  const geo = new THREE.PlaneGeometry(larg, alt);
  geo.translate(0, alt / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  m.userData.tam = { w: larg, h: alt };
  return m;
}

/**
 * AS COISAS NÃO GIRAM MAIS ATRÁS DA CÂMERA (08/12/2026, o Lucas: "quando a câmera vira, os vasos, as
 * plantas e as placas viram junto, fica muito estranho"). O que tem modelo 3D (moveis3d.ts) vira 3D de
 * verdade; as plantas viram dois desenhos cruzados (de qualquer lado parecem uma planta).
 * (16/12/2026, o Lucas: "os objetos tão deitados") com a câmera dando a volta inteira, o resto (a banca, a
 * estátua, a placa) olha para a câmera e fica em pé de qualquer lado; o que é chato de verdade (portão, varal,
 * cartaz na parede) fica parado, mas nunca deitado (emPe3d.ts).
 */
/** Os enfeites que têm um móvel 3D parecido (o tipo do modelo e a pegada em quadradinhos). */
const MODELO_DO_ENFEITE: Record<string, { tipo: string; w: number; h: number }> = {
  vaso: { tipo: 'vaso-grande', w: 1, h: 1 },
  barris: { tipo: 'barril', w: 1, h: 1 },
  'anforas-cais': { tipo: 'anforas-vinho', w: 1, h: 1 },
  banco: { tipo: 'banco', w: 2, h: 1 },
  alvo: { tipo: 'alvo-palha', w: 1, h: 1 },
  pesos: { tipo: 'pesos-pedra', w: 1, h: 1 },
};


/** Para onde fica virado um desenho parado nesse lugar: o sul, ou o lado fixo da câmera da zona (Óstia). */
function frenteFixa(x: number, y: number) {
  const z = zonaDaCurva(x, y);
  return z && z.zona.giro !== undefined && z.peso > 0.5 ? z.zona.giro : 0;
}

/** Um segundo desenho atravessado no primeiro (a planta cruzada), com o mesmo desenho. */
function cruzar(m: THREE.Mesh) {
  const outro = new THREE.Mesh(m.geometry, m.material);
  outro.rotation.y = Math.PI / 2;
  m.add(outro);
  m.userData.cruz = true;
  return m;
}

/**
 * (23/12/2026) Um inimigo de ronda (rondas.ts) numa tela: o mesmo desenho da luta, com o contorno vermelho do mapa 2D
 * (quem é inimigo se vê de longe). Sem desenho conhecido, nada (fica o desenho do guarda).
 */
function desenhoDoInimigoNaTela(id: string): HTMLCanvasElement | null {
  const d = desenhoDoInimigo(id);
  if (!d) return null;
  const larg = Math.max(...d.grade.map((l) => l.length));
  const P = 4;
  const c = tela((larg + 2) * P, (d.grade.length + 2) * P);
  const cx = c.getContext('2d');
  if (!cx) return c;
  const cheio = (x: number, y: number) => !!d.paleta[d.grade[y]?.[x] ?? ''];
  cx.fillStyle = '#ff5a3a';
  d.grade.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x++) if (cheio(x, y)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (!cheio(x + dx, y + dy)) cx.fillRect((x + dx + 1) * P, (y + dy + 1) * P, P, P);
  });
  d.grade.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x++) {
      const cor = d.paleta[linha[x]!];
      if (!cor) continue;
      cx.fillStyle = cor;
      cx.fillRect((x + 1) * P, (y + 1) * P, P, P);
    }
  });
  return c;
}

/** Um personagem em pixel numa tela (desenho do jogo, por SVG, ou montado do povo). */
function desenhoDaGente(quem: string, visual: Visual | undefined, pronto: () => void, equip?: Props['equip']): HTMLCanvasElement {
  if (visual) {
    const { grade, paleta } = montarPessoa(visual);
    const larg = Math.max(...grade.map((l) => l.length));
    const c = tela(larg * 4, grade.length * 4);
    const cx = c.getContext('2d');
    if (cx)
      grade.forEach((linha, y) => {
        for (let x = 0; x < linha.length; x++) {
          const cor = paleta[linha[x]!];
          if (cor) {
            cx.fillStyle = cor;
            cx.fillRect(x * 4, y * 4, 4, 4);
          }
        }
      });
    return c;
  }
  const html = renderToStaticMarkup(<Retrato quem={quem as Parameters<typeof Retrato>[0]['quem']} />);
  // pode vir mais de um desenho por cima um do outro (o corpo, a expressão...): desenha todos
  const svgs = html.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
  const vb = /viewBox="([\d.\s-]+)"/.exec(svgs[0] ?? '')?.[1]?.split(/\s+/).map(Number) ?? [0, 0, 16, 16];
  const W = (vb[2] ?? 16) * 4;
  const H = (vb[3] ?? 16) * 4;
  const c = tela(W, H);
  // as camadas do equipamento (a ombreira e o símbolo) vão por cima do corpo, cada uma no seu lugar
  const camadas = [...svgs.map((svg) => ({ svg, x: 0, y: 0, w: W, h: H })), ...camadasDoEquipamento(equip, W, H)];
  let faltam = camadas.length;
  const imagens = camadas.map(({ svg, w: Wc, h: Hc }) => {
    const limpo = svg
      .replace(/^<svg([^>]*?)\swidth="[^"]*"/, '<svg$1')
      .replace(/^<svg([^>]*?)\sheight="[^"]*"/, '<svg$1')
      .replace(/^<svg/, `<svg xmlns="http://www.w3.org/2000/svg" width="${Wc}" height="${Hc}"`)
      .replace(/^(<svg[^>]*?)\sxmlns="http:\/\/www.w3.org\/2000\/svg"([^>]*?xmlns=)/, '$1$2');
    const img = new Image();
    img.onload = () => {
      faltam--;
      if (faltam > 0) return;
      const cx = c.getContext('2d');
      if (!cx) return;
      cx.imageSmoothingEnabled = false;
      imagens.forEach((im, k) => cx.drawImage(im, camadas[k]!.x, camadas[k]!.y, camadas[k]!.w, camadas[k]!.h));
      if (equip?.peca || equip?.emblemas?.length) pintarEmblemas(c, equip.emblemas ?? []);
      pronto();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(limpo)}`;
    return img;
  });
  return c;
}

/**
 * Para que lados (direção no chão, a partir da cidade) fica o mar: lá o horizonte do céu não tem morro (ceu3d.ts).
 * O mar fica para o sul e o sudoeste (Óstia).
 */
export const ladoDoMar = (x: number, z: number) => z > 0.5 && x < 0.45;

/**
 * A caixa de um prédio para a câmera e para o "o que tapa desbota" (16/12/2026): sem o que não é parede, como a
 * luz do farol (um cone de 34 quadradinhos por cima do mar). Antes a caixa do farol pegava a luz inteira e o farol
 * ficava transparente (e a câmera baixa subia) de qualquer lugar perto dele.
 */
function caixaDoPredio(g: THREE.Object3D) {
  const fora = g.children.filter((o) => o.userData.semCaixa);
  for (const o of fora) g.remove(o);
  const caixa = new THREE.Box3().setFromObject(g);
  for (const o of fora) g.add(o);
  return caixa;
}

/**
 * A MOLDURA DA LENTE (16/12/2026): o círculo da luneta em pixel, com o aro de bronze, as marquinhas de mirar e o
 * escuro em volta. Uma grade de 64 × 64 (cada linha é um retângulo escuro de cada lado e o aro), desenhada uma vez.
 */
const N_LENTE = 64;
const LenteDaLuneta = memo(function LenteDaLuneta() {
  const R = 29;
  const R2 = 31.6;
  const linhas: JSX.Element[] = [];
  for (let y = 0; y < N_LENTE; y++) {
    const dy = y + 0.5 - N_LENTE / 2;
    const meia = (r: number) => (Math.abs(dy) < r ? Math.round(Math.sqrt(r * r - dy * dy)) : 0);
    const dentro = meia(R);
    const aro = meia(R2);
    const m = N_LENTE / 2;
    if (!aro) {
      linhas.push(<rect key={`e${y}`} x={0} y={y} width={N_LENTE} height={1} fill="#05060c" />);
      continue;
    }
    linhas.push(<rect key={`e${y}`} x={0} y={y} width={m - aro} height={1} fill="#05060c" />, <rect key={`d${y}`} x={m + aro} y={y} width={m - aro} height={1} fill="#05060c" />);
    const claro = dy < 0 ? '#e0b858' : '#a8803a';
    if (!dentro) linhas.push(<rect key={`a${y}`} x={m - aro} y={y} width={aro * 2} height={1} fill={claro} />);
    else {
      linhas.push(<rect key={`a${y}`} x={m - aro} y={y} width={aro - dentro} height={1} fill={claro} />, <rect key={`b${y}`} x={m + dentro} y={y} width={aro - dentro} height={1} fill={dy < 0 ? '#c8962a' : '#7a5a22'} />);
      // a beirada escura de dentro do aro
      linhas.push(<rect key={`s${y}`} x={m - dentro} y={y} width={1} height={1} fill="#3a2a12" />, <rect key={`t${y}`} x={m + dentro - 1} y={y} width={1} height={1} fill="#3a2a12" />);
    }
  }
  const m = N_LENTE / 2;
  return (
    <>
      <div className="h-full flex-1 bg-[#05060c]" />
      <svg viewBox={`0 0 ${N_LENTE} ${N_LENTE}`} className="aspect-square h-full flex-none" shapeRendering="crispEdges">
        {linhas}
        {/* as marquinhas de mirar */}
        <rect x={m - 0.5} y={m - R + 2} width={1} height={3} fill="#1a140c" opacity={0.7} />
        <rect x={m - 0.5} y={m + R - 5} width={1} height={3} fill="#1a140c" opacity={0.7} />
        <rect x={m - R + 2} y={m - 0.5} width={3} height={1} fill="#1a140c" opacity={0.7} />
        <rect x={m + R - 5} y={m - 0.5} width={3} height={1} fill="#1a140c" opacity={0.7} />
        <rect x={m - 1} y={m - 0.5} width={2} height={1} fill="#1a140c" opacity={0.45} />
        <rect x={m - 0.5} y={m - 1} width={1} height={2} fill="#1a140c" opacity={0.45} />
        {/* o brilho do vidro, em cima à esquerda */}
        <rect x={m - 20} y={m - 21} width={6} height={1} fill="#ffffff" opacity={0.22} />
        <rect x={m - 22} y={m - 19} width={3} height={1} fill="#ffffff" opacity={0.18} />
      </svg>
      <div className="h-full flex-1 bg-[#05060c]" />
    </>
  );
});

export default function Mundo3D({ ro, s, alturaVisivel, projetorRef, giroRef, mirante = false, onSairMirante, foco = null, conversando = false, deitado = null, espreguica = false, troca = 0, naEscada = null, noElevador = false, arrastoRef, rumoRef, equip, apresentar = false, trilha = null }: Props) {
  const apresentacao = useRef<number | null>(apresentar && !menosMovimento() ? -300 : null);
  const caixa = useRef<HTMLDivElement>(null);
  // POR BAIXO DE ROMA (05/12/2026): o esgoto também em 3D. O jogo monta o mundo de novo ao descer ou subir
  // um bueiro; lá embaixo não tem céu, nem prédio, nem campo: só os corredores cavados na rocha e a água.
  const embaixo = useRef(s.andar === 'baixo').current;
  // DENTRO DE UM PRÉDIO GRANDE (06/12/2026): a sala também em 3D (o jogo monta de novo a cada sala)
  const naSala = useRef(ehSala(s.andar)).current;
  const andarAqui = useRef(s.andar).current;
  const fechado = embaixo || naSala;
  // EM CIMA DOS TELHADOS (07/12/2026): a rua é a mesma, mas o gladiador (e quem anda lá em cima) fica na
  // altura do telhado, e a linha do mapa vira a linha em cima da caixa do prédio (telhado3d.ts)
  const noAlto = andarAqui === 'telhado';
  const pe3 = (x: number, y: number, andar: string = andarAqui) => (noAlto && andar === 'telhado' ? noTelhado(ro, x, y) : { z: y, alt: chao(x, y) });
  const chao = (x: number, y: number) => (fechado ? 0 : alturaDoChao(x, y) - afundaDaEscada(ro, x, y) + sobeDoDegrau(ro, x, y) + sobeNaEscadaria(x, y));
  const motor = useRef<{
    r: THREE.WebGLRenderer;
    cena: THREE.Scene;
    cam: THREE.PerspectiveCamera;
    chao: Map<string, THREE.Mesh>;
    heroi: { grupo: THREE.Group; corpo: THREE.Mesh; quem: string; frente: THREE.Texture; costas: THREE.Texture | null; deCostas: boolean; brilhos: THREE.Sprite[] } | null;
    gente: Map<string, THREE.Group>;
    ceu: Ceu;
    hora: Hora | null;
    giro: number;
    elev: number;
    /** O giro e a inclinação que aparecem (na cidade: o da câmera sozinha mais o do dedo). */
    giroVisto: number;
    elevVista: number;
    /** O relógio do jogo no quadro de antes (para o tempo de verdade de cada quadro). */
    relogio: number | null;
    /** Como ele anda (pela posição de verdade, suavizado): para a câmera e para o lado do desenho. */
    mov: { antes: { x: number; z: number } | null; vel: { x: number; z: number }; rumo: { x: number; z: number }; rapido: number; esquerda: boolean; dir: string };
    /** A câmera do dedo: o que falta aplicar, o giro e a inclinação a mais, e a volta a seguir (dentro de casa). */
    manual: { dGiro: number; dElev: number; giro: number; elev: number; arrastando: boolean; segura: boolean; forca: number };
    alvo: THREE.Vector3;
    obstaculos: Map<string, { m: THREE.Object3D; abriu: boolean }>;
    subidas: Map<string, THREE.Object3D>;
    emPe: THREE.Object3D[];
    /** (20/12) As coisas da rua em 3D, numa malha só por pedaço (rua3d.ts, juntarRua3d.ts). */
    rua3d: Juntado[];
    /** (20/12) As setinhas de luz no chão até o destino (trilha3d.ts). */
    trilha: ReturnType<typeof criarTrilha>;
    /** Os arcos e o aqueduto de pedra (arquitetura3d.ts): desbotam quando tapam o gladiador. */
    pedras: THREE.Object3D[];
    /** (14/12) as colunas de vapor das oficinas (vapor3d.ts), que sobem a cada quadro. */
    vapores: THREE.Points[];
    predios: Map<string, { g: THREE.Group; caixa: THREE.Box3; esfera: THREE.Sphere; apagado: boolean; sombra: THREE.Mesh | null; horaSombra: Hora | null }>;
    filtro: ReturnType<typeof criarFiltro>;
    /** (20/12) a luz dos lugares escuros: porão, esgoto, casa por dentro (luz3d.ts) */
    luz: ReturnType<typeof criarLuzes>;
    poeira: ReturnType<typeof criarPoeira>;
    arvores: Map<string, THREE.Mesh[]>;
    solidos: Map<string, THREE.Object3D[]>;
    farol: THREE.Object3D | null;
    mirante: ReturnType<typeof criarMirante>;
    perto: number;
    /** (16/12) A câmera baixa da cidade chega mais perto quando um prédio fica atrás (1 = a distância de sempre). */
    encurta: number;
    trocaVista: number;
    trocaDesde: number;
    olhaFrente: THREE.Vector3;
    lado: number;
    andandoLado: { dir: number; desde: number };
    zona: string | null;
    conferiuVista: number;
    /** Quanto da altura do desenho aparece na tela, de cima (no celular deitado, o de baixo fica escondido). */
    visivel: number;
    agua: THREE.MeshBasicMaterial;
    aguaEsgoto: THREE.MeshBasicMaterial | null;
    sala: Interior | null;
    casa: { id: string; i: Interior } | null;
    /** A câmera de dentro de casa: o passo dele (suavizado), a distância livre e o relógio do quadro. */
    dentro: { eParede: (x: number, y: number) => boolean; ceuAberto?: boolean; dist: number; distV: number; ponto: { x: number; z: number } | null; alvoV: { x: number; z: number } } | null;
    /** (21/12) A carga (cargaRoma.ts): o chão do primeiro quadro já contou; quando os prédios por perto ficaram prontos. */
    cargaChao: boolean;
    cargaPredios: number;
  } | null>(null);

  // monta a cidade uma vez
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let r: THREE.WebGLRenderer;
    try {
      r = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    } catch {
      return;
    }
    r.setPixelRatio(1);
    // (14/12/2026) só no modo de desenvolvimento: para medir as chamadas de desenho de cada bairro
    if (import.meta.env.DEV) (window as unknown as { __rendererRoma?: THREE.WebGLRenderer }).__rendererRoma = r;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.style.width = '100%';
    r.domElement.style.height = '100%';
    r.domElement.style.imageRendering = 'pixelated';
    el.appendChild(r.domElement);
    // o iPhone pode tirar o desenho 3D (pouca memória): pede de volta em vez de ficar preto para sempre
    const perdeu = (ev: Event) => ev.preventDefault();
    r.domElement.addEventListener('webglcontextlost', perdeu);
    const cena = new THREE.Scene();
    cena.background = new THREE.Color(embaixo ? '#08070a' : naSala ? '#0e0a08' : '#cddcec');
    cena.fog = embaixo ? new THREE.Fog('#08070a', 12, 30) : naSala ? new THREE.Fog('#0e0a08', 40, 90) : new THREE.Fog('#cddcec', 34, 72);
    const cam = new THREE.PerspectiveCamera(CAMPO, 1, 1, 400);
    // (21/12) quanto cada pedaço da montagem leva (só no console do modo de desenvolvimento: cargaRoma.ts)
    const tempos: string[] = [];
    let tMedida = performance.now();
    const medida = (nome: string) => {
      const t = performance.now();
      tempos.push(`${nome}=${Math.round(t - tMedida)}`);
      tMedida = t;
    };
    // o céu (16/12/2026, ceu3d.ts): o domo pintado em volta da câmera, com as nuvens, os morros longe e o sol
    const ceu = criarCeu(300, ladoDoMar);
    cena.add(ceu.grupo);
    ceu.grupo.visible = !fechado;
    medida('ceu');
    const ostia = montarOstia();
    if (!fechado) {
      cena.add(ostia);
      // o morro (os prédios são montados aos poucos, perto do gladiador)
      cena.add(montarMorro());
      // a escadaria do Observatório com degraus de verdade (escadaria3d.ts)
      cena.add(montarEscadaria());
    }
    medida('ostia+morro+escadaria');
    // as coisas em pé
    const lista: THREE.Object3D[] = [];
    const pedras: THREE.Object3D[] = [];
    const vapores: THREE.Points[] = [];
    const juntadores = new Map<string, Juntador>();
    for (const e of fechado ? [] : ro.enfeites) {
      // (14/12) o vapor das oficinas sobe de verdade (vapor3d.ts), em vez do desenho parado; (20/12) o do caldário também
      if (e.tipo === 'vapor-forte' || e.tipo === 'vapor') {
        const v = criarVapor(e.x + 0.5, chao(e.x + 0.5, e.y + 0.5) + (e.alto ?? 0), e.y + 0.5, e.x + e.y);
        vapores.push(v);
        cena.add(v);
        continue;
      }
      const k = caixaDoEnfeite(e);
      const c = tela(k.w * PX, k.h * PX);
      const cx = c.getContext('2d');
      if (cx) pintarEnfeite(cx, e);
      const px = e.x + k.dx + k.w / 2;
      const pz = e.y + k.dy + k.h;
      // (20/12) as coisas da rua de um pedaço numa malha só (juntarRua3d.ts)
      const juntador = () => {
        const chave = `${Math.floor(px / PEDACO)},${Math.floor((pz - 0.5) / PEDACO)}`;
        let j = juntadores.get(chave);
        if (!j) juntadores.set(chave, (j = new Juntador()));
        return j;
      };
      // (14/12) o 'movel' e a 'peca': um móvel de dentro posto na rua (largura por `w` ou até `ate`, fundura `h`, virado para `frente`)
      const modelo = (e.tipo === 'movel' || e.tipo === 'peca') && e.modelo ? { tipo: e.modelo, w: e.w ?? Math.max(1, (e.ate ?? e.x + 1) - e.x), h: e.h ?? 1 } : MODELO_DO_ENFEITE[e.tipo];
      const m3 = modelo ? movel3d(modelo.tipo, e.x, e.y, chao(e.x + 0.5, e.y + 0.5), e.frente ?? 0, modelo.w, modelo.h) : null;
      if (m3) {
        const raiz = new THREE.Group();
        raiz.add(m3);
        juntador().por(formaDe(raiz), new THREE.Matrix4());
        continue;
      }
      // (10/12) os arcos e o aqueduto viram pedra de verdade, em 3D (arquitetura3d.ts): a câmera dá a volta
      const arq = montarArquitetura(e, c, chao);
      if (arq) {
        cena.add(arq);
        pedras.push(arq);
        continue;
      }
      // (20/12) TUDO EM 3D (rua3d.ts): a banca, a fonte, as árvores, o lampião... ficam parados no mundo, com corpo
      const r3 = enfeite3d(e, k, chao, frenteFixa(px, pz), () => c);
      if (r3) {
        juntador().por(r3.forma, r3.matriz);
        continue;
      }
      const m = emPe(c, k.w, k.h);
      // (16/12) o jeito de ficar em pé (emPe3d.ts): as plantas cruzadas ficam retas (um pouco mais altas, para não
      // achatar); o chato de verdade fica parado; o resto olha para a câmera, com o pé na beirada da pegada do
      // lado dela (o meio da pegada é meio quadradinho para o norte do pé de sempre)
      const jeito = jeitoDoEnfeite(e.tipo);
      if (jeito === 'cruz') cruzar(m).scale.y = 1.2;
      else if (jeito === 'vira') {
        m.userData.vira = true;
        m.userData.meio = { x: px, z: pz - 0.5 };
      }
      m.position.set(px, chao(px, pz), pz);
      // de frente para onde a câmera fica nesse lugar (em Óstia ela olha para o mar, do norte): fixo
      m.userData.giro = frenteFixa(px, pz);
      // o que balança quando o gladiador passa raspando (plantas, bancas, varais, bandeiras)
      if (MEXE.has(e.tipo)) m.userData.mexe = { x: e.x + 0.5, y: e.y + 0.5, forca: 0 };
      lista.push(m);
      cena.add(m);
    }
    medida(`enfeites(${fechado ? 0 : ro.enfeites.length})`);
    const setas = criarTrilha();
    cena.add(setas.grupo);
    const rua3d: Juntado[] = [];
    for (const j of juntadores.values()) {
      const jj = j.montar();
      cena.add(jj.malha);
      rua3d.push(jj);
    }
    medida('juntar');
    const sombraGeo = new THREE.CircleGeometry(0.42, 12);
    sombraGeo.rotateX(-Math.PI / 2);
    const sombraMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.35, depthWrite: false });
    // a sala do prédio grande: o chão, as paredes em blocos e os móveis em pé
    let sala: Interior | null = null;
    const salaRoma = naSala ? ro.salas[andarAqui.slice(5)] : undefined;
    if (salaRoma) {
      sala = montarSala(salaRoma, ro.passagens.filter((g) => g.b.andar === andarAqui && g.tipo !== 'barco').map((g) => g.b));
      cena.add(sala.g);
      // 09/12: a câmera vira em volta dele. (16/12) o desenho em pé olha para ela (antes eram duas placas
      // cruzadas: de quina, pareciam quebradas)
      // (20/12) o desenho que virou blocos (interiores3d.ts) fica parado: só a placa de sobra (sem tela) vira
      for (const o of sala.emPe) if (!o.userData.cruz && !o.userData.solido) o.userData.vira = true;
      lista.push(...sala.emPe);
      cam.fov = CAMPO_DENTRO;
      cam.near = 0.1;
    }
    if (salaRoma) medida('sala');
    // as paredes da sala, para a câmera não entrar nelas (em Óstia, o "muro" de baixo é o mar)
    const dentro = salaRoma
      ? {
          eParede: (x: number, y: number) => x < 0 || y < 0 || x >= salaRoma.w || y >= salaRoma.h || salaRoma.grade[y * salaRoma.w + x] === SALA.SAIDA || (salaRoma.grade[y * salaRoma.w + x] === SALA.PAREDE && !(salaRoma.estilo === 'ostia' && y >= 2)),
          ceuAberto: salaRoma.estilo === 'arena',
          dist: LONGE_DENTRO,
          distV: 0,
          ponto: null,
          alvoV: { x: 0, z: 0 },
        }
      : null;
    // para conferir a cena de fora (os testes de tela olham o que foi montado)
    (window as unknown as { __motor: unknown }).__motor = motor;
    motor.current = {
      r,
      cena,
      cam,
      chao: new Map(),
      heroi: null,
      gente: new Map(),
      ceu,
      hora: null,
      giro: 0,
      elev: ELEVACAO_FRENTE,
      giroVisto: 0,
      elevVista: ELEVACAO_FRENTE,
      relogio: null,
      mov: { antes: null, vel: { x: 0, z: -1 }, rumo: { x: 0, z: -1 }, rapido: 0, esquerda: s.dir === 'esq', dir: s.dir },
      manual: { dGiro: 0, dElev: 0, giro: 0, elev: 0, arrastando: false, segura: false, forca: 1 },
      alvo: new THREE.Vector3(),
      obstaculos: new Map(),
      subidas: new Map(),
      emPe: lista,
      rua3d,
      trilha: setas,
      pedras,
      vapores,
      predios: new Map(),
      filtro: criarFiltro(),
      luz: criarLuzes(cena, ro, andarAqui, salaRoma),
      poeira: criarPoeira(cena),
      arvores: new Map(),
      solidos: new Map(),
      farol: null,
      mirante: criarMirante(ro),
      perto: 0,
      encurta: 1,
      trocaVista: 0,
      trocaDesde: 0,
      olhaFrente: new THREE.Vector3(),
      lado: 0,
      andandoLado: { dir: 0, desde: 0 },
      zona: null,
      conferiuVista: 0,
      visivel: 1,
      agua: criarAgua(),
      aguaEsgoto: null,
      sala,
      casa: null,
      dentro,
      cargaChao: false,
      cargaPredios: 0,
    };
    (motor.current as unknown as { sombra: [THREE.BufferGeometry, THREE.Material] }).sombra = [sombraGeo, sombraMat];
    medida('motor');
    marcarEtapa('rua', `${andarAqui}: ${tempos.join(' ')}`);
    const medir = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;
      r.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      const caixa = el.getBoundingClientRect();
      if (motor.current && caixa.height > 0) motor.current.visivel = Math.max(0.35, Math.min(1, (window.innerHeight - caixa.top) / caixa.height));
    };
    medir();
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    obs?.observe(el);
    window.addEventListener('resize', medir);
    return () => {
      obs?.disconnect();
      window.removeEventListener('resize', medir);
      projetorRef.current = null;
      giroRef.current = 0;
      r.domElement.removeEventListener('webglcontextlost', perdeu);
      // o material pode ser uma lista (uma caixa com um desenho por face) e o que é de todos fica (descartar3d.ts)
      descartar(cena);
      r.dispose();
      // devolve o desenho 3D na hora (ir e voltar da cidade várias vezes não junta telas 3D presas)
      r.forceContextLoss();
      r.domElement.remove();
      motor.current = null;
    };
  }, [ro, projetorRef, giroRef]);

  // A LUNETA DO MIRANTE (16/12/2026, mirante3d.ts e lunetas.ts): um laço próprio de desenho enquanto está aberta (o
  // jogo fica parado). Arrastar olha em volta; dois dedos, a rodinha ou + e - dão o zoom; a lente aparece de perto.
  const lente = useRef<HTMLDivElement>(null);
  const rotuloZoom = useRef<HTMLSpanElement>(null);
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const pinca = useRef<{ dist: number; zoom: number } | null>(null);
  const [legenda, setLegenda] = useState(true);
  /** Quanto da altura do desenho aparece (no celular deitado, a parte de baixo fica fora da tela): a tela da luneta fica na parte que aparece. */
  const [visivelMirante, setVisivelMirante] = useState(1);
  const sairDoMirante = useRef(onSairMirante);
  sairDoMirante.current = onSairMirante;
  useEffect(() => {
    const m = motor.current;
    if (!m || !mirante) return;
    setLegenda(true);
    // o quanto do desenho aparece agora (medido na hora: a tela pode ter mudado de lugar depois de montar)
    const medirVisivel = () => {
      const r = m.r.domElement.getBoundingClientRect();
      if (r.height > 0) m.visivel = Math.max(0.35, Math.min(1, (window.innerHeight - r.top) / r.height));
      setVisivelMirante(m.visivel);
    };
    medirVisivel();
    window.addEventListener('resize', medirVisivel);
    dedos.current.clear();
    pinca.current = null;
    m.mirante.preparar();
    m.mirante.ponto(mirante);
    const h = horaDe(s.relogio);
    m.mirante.hora(h, fracaoDoDia(s.relogio));
    m.filtro.hora(h);
    const abriu = performance.now();
    let antes = abriu;
    let id = 0;
    const quadro = (agora: number) => {
      m.mirante.desenhar(m.r, m.filtro, agora, abriu, Math.min(100, agora - antes), m.visivel);
      antes = agora;
      const z = m.mirante.zoomVisto();
      if (lente.current) lente.current.style.opacity = String(lenteVisivel(z));
      if (rotuloZoom.current) rotuloZoom.current.textContent = z < 1.05 ? 'OLHO' : `ZOOM ${Math.round(z * 10) / 10}X`;
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    // no computador: + e - (zoom), as setas (olhar em volta) e Esc (voltar)
    const tecla = (ev: KeyboardEvent) => {
      const mm = motor.current?.mirante;
      if (!mm) return;
      if (ev.key === '+' || ev.key === '=') mm.zoomPara(mm.zoomAlvo() * PASSO_DO_ZOOM);
      else if (ev.key === '-' || ev.key === '_') mm.zoomPara(mm.zoomAlvo() / PASSO_DO_ZOOM);
      else if (ev.key === 'Escape') sairDoMirante.current?.();
      else if (ev.key.startsWith('Arrow')) {
        const passo = 0.12 / mm.zoomVisto();
        mm.arrastar(ev.key === 'ArrowLeft' ? passo : ev.key === 'ArrowRight' ? -passo : 0, ev.key === 'ArrowUp' ? passo : ev.key === 'ArrowDown' ? -passo : 0);
      } else return;
      ev.preventDefault();
      setLegenda(false);
    };
    window.addEventListener('keydown', tecla);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', tecla);
      window.removeEventListener('resize', medirVisivel);
      // de volta: a luz da hora de antes (dentro de uma sala, a de sempre)
      m.filtro.hora(fechado ? 'manha' : (m.hora ?? h));
    };
  }, [mirante]);
  const fraseDoMirante = mirante ? ro.coisas.find((c) => c.mirante === mirante)?.falas[0]?.texto : undefined;

  // a cada quadro: chão por perto, gente, gladiador, câmera e o desenho. Um erro num quadro não derruba o
  // mundo inteiro (antes: a tela preta); fica no console uma vez e o próximo quadro tenta de novo.
  const errou = useRef(false);
  useEffect(() => {
    try {
      desenharQuadro();
    } catch (e) {
      if (!errou.current) console.error('Mundo3D: um quadro falhou', e);
      errou.current = true;
    }
  });
  const desenharQuadro = () => {
    const m = motor.current;
    if (!m || mirante) return;
    const { cena, cam } = m;
    // o céu da hora
    const hora = horaDe(s.relogio);
    if (!fechado) {
      // o sol anda com o relógio; a névoa e o fundo ficam da cor do horizonte do céu (o que some longe some no céu)
      m.ceu.hora(hora, fracaoDoDia(s.relogio));
      if (m.hora !== hora) {
        m.hora = hora;
        (cena.background as THREE.Color).copy(m.ceu.horizonte);
        (cena.fog as THREE.Fog).color.copy(m.ceu.horizonte);
        m.filtro.hora(hora);
      }
    }
    // o chão: os pedaços em volta do gladiador, mais longe para o lado que a câmera olha (ela dá a volta
    // inteira: janelaDaVista). Monta o que entra na janela; só joga fora o que saiu de uma janela um pouco
    // maior (girando a câmera para lá e para cá, nada fica montando e desmontando)
    // (16/12) com a câmera baixa (olhando para o horizonte), a janela vai mais longe para a frente e a névoa também
    // (camera3d.ts, alcanceDaVista): de cima, o mesmo de sempre
    const vista = alcanceDaVista(m.elevVista);
    if (!fechado) {
      const nevoa = cena.fog as THREE.Fog;
      nevoa.near = vista.nevoaPerto;
      nevoa.far = vista.nevoaLonge;
    }
    const jv = janelaDaVista(s.x, s.y, m.giroVisto, RAIO, vista.frente);
    const jl = janelaDaVista(s.x, s.y, m.giroVisto, RAIO + PEDACO, vista.frente);
    const px0 = Math.floor(jv.x0 / PEDACO);
    const px1 = Math.floor(jv.x1 / PEDACO);
    const py0 = Math.floor(jv.y0 / PEDACO);
    const py1 = Math.floor(jv.y1 / PEDACO);
    const quero = new Set<string>();
    const t0Chao = performance.now();
    let novosChao = 0;
    const fica = (chave: string) => {
      const [cx0, cy0] = chave.split(',').map(Number) as [number, number];
      return (cx0 + 1) * PEDACO > jl.x0 && cx0 * PEDACO < jl.x1 && (cy0 + 1) * PEDACO > jl.y0 && cy0 * PEDACO < jl.y1;
    };
    for (let px = Math.max(-8, px0); px <= Math.min(Math.ceil(LARGURA / PEDACO) + 6, px1) && !naSala; px++) {
      for (let py = Math.max(-8, py0); py <= Math.min(Math.ceil(ALTURA / PEDACO) + 8, py1); py++) {
        const chave = `${px},${py}`;
        quero.add(chave);
        if (m.chao.has(chave)) continue;
        novosChao++;
        // (14/12) na cidade, a tela tem uma faixa a mais embaixo: a pedra do pódio dos patamares (chao3d.ts)
        const c = tela(PEDACO * PX, embaixo ? PEDACO * PX : ALTO_DA_TELA);
        const cx = c.getContext('2d');
        let vazado = false;
        if (cx) {
          const naCidade = px >= 0 && py >= 0 && px * PEDACO < LARGURA && py * PEDACO < ALTURA;
          if (naCidade) pintarPedaco(cx, ro, embaixo ? 'baixo' : 'rua', px, py, false);
          // o campo em volta (e entre os bairros): no lugar da névoa preta
          for (let j = 0; j < PEDACO && !embaixo; j++) {
            for (let i = 0; i < PEDACO; i++) {
              const x = px * PEDACO + i;
              const y = py * PEDACO + j;
              if (eFora(ro, x, y)) pintarFora(cx, i * PX, j * PX, x, y);
            }
          }
          // AS LADEIRAS FORTES viram escadarias de pedra de verdade (ladeira3d.ts)
          // a escada que desce: o chão fica vazado ali (os degraus de verdade ficam embaixo)
          for (let j = 0; j < PEDACO && !embaixo; j++)
            for (let i = 0; i < PEDACO; i++) if (eEscada(ro, px * PEDACO + i, py * PEDACO + j)) {
              vazado = true;
              cx.clearRect(i * PX, j * PX, PX, PX);
            }
          if (!embaixo) pintarFaixaDePedra(cx);
        }
        let geo: THREE.BufferGeometry;
        if (embaixo) {
          geo = new THREE.PlaneGeometry(PEDACO, PEDACO, PEDACO, PEDACO);
          geo.rotateX(-Math.PI / 2);
          geo.translate(px * PEDACO + PEDACO / 2, 0, py * PEDACO + PEDACO / 2);
          const pos = geo.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < pos.count; i++) pos.setY(i, alturaNoEsgoto(ro, Math.round(pos.getX(i)), Math.round(pos.getZ(i))));
        } else geo = geometriaDoChao(ro, px, py); // os patamares e a pedra do pódio na beira deles
        const malha = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c), alphaTest: vazado ? 0.5 : 0, side: embaixo ? THREE.FrontSide : THREE.DoubleSide }));
        malha.renderOrder = -5;
        // a água do Tibre por cima do fundo do rio (um pouco abaixo da margem); no esgoto, a água verde da Cloaca
        if (embaixo && !m.aguaEsgoto) m.aguaEsgoto = new THREE.MeshBasicMaterial({ map: m.agua.map, color: '#8aa878', transparent: true, opacity: 0.9, depthWrite: false });
        const agua = embaixo ? aguaDoEsgoto(ro, px, py, m.aguaEsgoto!) : aguaDoPedaco(ro, px, py, m.agua);
        if (agua) malha.add(agua);
        cena.add(malha);
        m.chao.set(chave, malha);
        const arvores = embaixo ? [] : juntarArvores(arvoresDoPedaco(ro, px, py, PEDACO));
        // o que bloqueia fica em pé (muros, muretas, cercas vivas, bancos, fontes...): nada de parede invisível
        for (const o of embaixo ? [] : [...solidosDoPedaco(ro, px, py, PEDACO), ...escadasDoPedaco(ro, px, py, PEDACO), ...ladeirasDoPedaco(ro, px, py, PEDACO)]) {
          cena.add(o);
          m.solidos.set(chave, [...(m.solidos.get(chave) ?? []), o]);
        }
        for (const a of arvores) cena.add(a);
        m.arvores.set(chave, arvores);
      }
    }
    if (!m.cargaChao) {
      m.cargaChao = true;
      marcarEtapa('chao', `${novosChao} pedaços em ${Math.round(performance.now() - t0Chao)} ms`);
    }
    for (const [chave, malha] of m.chao) {
      if (quero.has(chave) || (!naSala && fica(chave))) continue;
      cena.remove(malha);
      malha.geometry.dispose();
      for (const f of malha.children) (f as THREE.Mesh).geometry?.dispose();
      const mat = malha.material as THREE.MeshBasicMaterial;
      mat.map?.dispose();
      mat.dispose();
      m.chao.delete(chave);
      for (const a of m.arvores.get(chave) ?? []) {
        cena.remove(a);
        // (16/12) as árvores do pedaço são uma malha só, com a geometria dele (juntarArvores)
        if (!ehFixo(a.geometry)) a.geometry.dispose();
      }
      m.arvores.delete(chave);
      for (const o of m.solidos.get(chave) ?? []) {
        cena.remove(o);
        (o as THREE.InstancedMesh).dispose?.();
      }
      m.solidos.delete(chave);
    }
    // os prédios por perto: monta até 4 por quadro (sem travar) e desmonta os que ficaram longe
    let montados = 0;
    for (const p of fechado ? [] : ro.predios) {
      // o farol é o marco de longe (10/12/2026, o Lucas: "farol visível"): fica montado sempre
      const ehFarol = p.id === 'farol';
      const perto = ehFarol || (p.x + p.w > jv.x0 && p.x < jv.x1 && baseDe(p) > jv.y0 && p.y < jv.y1);
      const longe = !ehFarol && !(p.x + p.w > jl.x0 && p.x < jl.x1 && baseDe(p) > jl.y0 && p.y < jl.y1);
      const tem = m.predios.get(p.id);
      // (21/12) atrás da tela de carregamento ninguém vê o quadro travar: monta mais de uma vez
      if (perto && !tem && montados < (m.cargaPredios === -1 ? 4 : 12)) {
        montados++;
        const g = montarPredio(p);
        // (20/12) os detalhes colados nas paredes de fora: cartazes, avisos da Lei, grafites, varais (decalques3d.ts)
        const dec = montarDecalques(p, segredosDosPredios(ro.predios).get(p.id), ro.predios);
        if (dec) g.add(dec);
        cena.add(g);
        const caixa = caixaDoPredio(g);
        m.predios.set(p.id, { g, caixa, esfera: caixa.getBoundingSphere(new THREE.Sphere()), apagado: false, sombra: null, horaSombra: null });
      } else if (longe && tem) {
        cena.remove(tem.g);
        if (tem.sombra) {
          cena.remove(tem.sombra);
          tem.sombra.geometry.dispose();
          (tem.sombra.material as THREE.Material).dispose();
        }
        descartar(tem.g);
        m.predios.delete(p.id);
      }
    }
    // (21/12) todos os prédios por perto montados: a tela de carregamento já pode sair (no próximo quadro)
    if (m.cargaPredios === 0 && montados === 0) m.cargaPredios = performance.now();
    else if (m.cargaPredios > 0 && m.cargaPredios !== -1) {
      m.cargaPredios = -1;
      marcarEtapa('predios', `${m.predios.size} prédios`);
      marcarEtapa('pronto');
    }
    // DENTRO DE UMA CASA PEQUENA: o prédio de fora some e aparece a casa cortada, com os móveis em pé
    const casa = fechado ? null : dentroDe(ro, s);
    if ((casa?.id ?? null) !== (m.casa?.id ?? null)) {
      if (m.casa) {
        cena.remove(m.casa.i.g);
        m.emPe = m.emPe.filter((o) => !m.casa!.i.emPe.includes(o));
        // (08/12) antes isto quebrava com os móveis 3D (material em lista): o mundo caía, ficava o fantasma
        // da casa por cima da rua e depois a tela preta. Agora descartar3d.ts sabe jogar fora qualquer coisa.
        descartar(m.casa.i.g);
        m.casa = null;
      }
      if (casa) {
        const i = montarCasaPorDentro(ro, casa);
        for (const o of i.emPe) if (!o.userData.solido) o.userData.vira = true;
        cena.add(i.g);
        m.emPe.push(...i.emPe);
        m.casa = { id: casa.id, i };
      }
    }
    // (10/12) o prédio que fica inteiro além da neblina (a câmera agora olha para todo lado) nem é desenhado
    const longe = (cena.fog as THREE.Fog | null)?.far ?? Infinity;
    for (const [id, pr] of m.predios) {
      const perto = id === 'farol' || pr.esfera.distanceToPoint(cam.position) < longe;
      pr.g.visible = id !== m.casa?.id && perto;
      if (pr.sombra) pr.sombra.visible = perto;
    }
    // (16/12) o mesmo para as árvores e as coisas em pé: com a câmera baixa olhando para o horizonte, centenas delas
    // entravam na vista (mais de 2000 desenhos por quadro, pesado no iPhone), mas além da neblina nem aparecem
    if (!fechado) {
      const lx = cam.position.x;
      const lz = cam.position.z;
      const l2 = (longe + 3) * (longe + 3);
      const ver = (o: THREE.Object3D) => {
        const dx = o.position.x - lx;
        const dz = o.position.z - lz;
        o.visible = dx * dx + dz * dz < l2;
      };
      for (const l of m.arvores.values())
        for (const a of l) {
          const c = a.userData.meio as THREE.Vector3 | undefined;
          const r = a.geometry.boundingSphere?.radius ?? 0;
          a.visible = !c || Math.hypot(c.x - lx, c.z - lz) - r < longe + 3;
        }
      for (const o of m.emPe) ver(o);
      for (const j of m.rua3d) {
        const c = j.malha.userData.meio as THREE.Vector3;
        const r = j.malha.geometry.boundingSphere?.radius ?? 0;
        j.malha.visible = Math.hypot(c.x - lx, c.z - lz) - r < longe + 3;
      }
    }
    m.casa?.i.janela?.(fracaoDoDia(s.relogio));
    // (09/12) as paredes das salas ficam inteiras e paradas: quem chega perto, quando precisa, é a câmera
    m.sala?.janela?.(fracaoDoDia(s.relogio));
    // 11/12: a arena é a céu aberto: o fundo e a névoa ficam da cor do céu da hora (arena3d.ts)
    const corDoFundo = m.sala?.fundo?.(fracaoDoDia(s.relogio));
    if (corDoFundo) {
      (cena.background as THREE.Color).set(corDoFundo);
      (cena.fog as THREE.Fog).color.set(corDoFundo);
    }
    // O ELEVADOR (08/12/2026): as portas abrem quando o gladiador está na frente (chegando de elevador ou
    // andando até ele) e fecham quando ele vai embora; o ponteiro anda até o andar; os botões acendem
    if (m.sala)
      for (const o of m.sala.moveis) {
        if (!o.userData.elevador) continue;
        const e = (ro.elevadores ?? []).find((q) => andarDoElevador(q, s.andar) >= 0 && Math.abs(q.x + (q.w ?? 1) / 2 - o.position.x) < 0.1 && Math.abs(q.y + 0.5 - o.position.z) < 0.1);
        if (!e) continue;
        const k = andarDoElevador(e, s.andar);
        const meio = e.x + (e.w ?? 1) / 2;
        const naFrente = !noElevador && Math.abs(s.x - meio) < 1.4 && s.y > e.y + 1 && s.y < e.y + 2.9;
        if (animarElevador(o, e.id, naFrente, k, k < e.andares.length - 1, k > 0, performance.now(), menosMovimento()) === 'abriu') tocar('elevadorPorta');
      }
    // a sombra de cada prédio, para o lado contrário do sol desta hora
    for (const [id, pr] of m.predios) {
      if (pr.horaSombra === hora) continue;
      const p = ro.predios.find((q) => q.id === id);
      if (!p) continue;
      if (pr.sombra) {
        cena.remove(pr.sombra);
        pr.sombra.geometry.dispose();
        (pr.sombra.material as THREE.Material).dispose();
      }
      pr.sombra = sombraDoPredio(p, hora);
      pr.horaSombra = hora;
      cena.add(pr.sombra);
    }
    const [sombraGeo, sombraMat] = (m as unknown as { sombra: [THREE.BufferGeometry, THREE.Material] }).sombra;
    // os caminhos fechados (mudam de cara quando abrem)
    for (const o of ro.obstaculos) {
      if (o.andar !== andarAqui && !(noAlto && o.andar === 'rua')) continue;
      const abriu = aberto(s, o.id);
      const some = abriu && (o.tipo === 'escada-recolhida' || o.tipo === 'escuro' || o.tipo === 'portao-chave');
      const tem = m.obstaculos.get(o.id);
      if (tem && (tem.abriu !== abriu || some)) {
        cena.remove(tem.m);
        m.emPe = m.emPe.filter((x) => x !== tem.m);
        m.obstaculos.delete(o.id);
      }
      if (some || m.obstaculos.has(o.id)) continue;
      const k = caixaDoObstaculo(o);
      const c = tela(k.w * PX, k.h * PX);
      const cx = c.getContext('2d');
      if (cx) pintarObstaculo(cx, o, abriu);
      // (20/12) o caminho fechado também com corpo: o desenho em blocos (rua3d.ts), parado no mundo
      const bl = emBlocos(c, k.w, k.h, 0.35);
      const malha = bl ?? emPe(c, k.w, k.h);
      const ax = o.x + k.dx + k.w / 2;
      const az = o.y + k.dy + k.h;
      malha.position.set(ax, chao(ax, az), az - (bl ? 0.25 : 0));
      if (!fechado) malha.userData.giro = frenteFixa(ax, az);
      if (bl) {
        bl.userData.solido = true;
        bl.userData.tam = { w: k.w, h: k.h };
        bl.rotation.y = (bl.userData.giro as number | undefined) ?? 0;
      }
      cena.add(malha);
      m.emPe.push(malha);
      m.obstaculos.set(o.id, { m: malha, abriu });
    }
    // as escadas encostadas nas paredes
    for (const g of fechado ? [] : ro.passagens) {
      // (16/12) só a escada da rua até o telhado fica em pé na parede (a do farol e as de dentro dos prédios não)
      const altura = alturaDaEscadaNaParede(g);
      if (altura === null) continue;
      const livre = passagemLivre(ro, s, g);
      const tem = m.subidas.get(g.id);
      if (!livre) {
        if (tem) {
          cena.remove(tem);
          m.emPe = m.emPe.filter((x) => x !== tem);
          m.subidas.delete(g.id);
        }
        continue;
      }
      if (tem) continue;
      const c = tela(PX, altura * PX);
      const cx = c.getContext('2d');
      if (cx) pintarSubida(cx, g.tipo === 'escada' ? 'escada' : 'escadaMao', altura);
      // (20/12) a escada encostada na parede também com corpo (rua3d.ts): parada, não inclina mais com a câmera
      const blEsc = emBlocos(c, 1, altura, 0.16);
      if (blEsc) {
        blEsc.userData.solido = true;
        blEsc.userData.tam = { w: 1, h: altura };
      }
      const malha = blEsc ?? emPe(c, 1, altura);
      malha.position.set(g.a.x + 0.5, chao(g.a.x, g.a.y), g.a.y + 1.4 - (blEsc ? 0.08 : 0));
      cena.add(malha);
      m.emPe.push(malha);
      m.subidas.set(g.id, malha);
    }
    // a gente da rua
    const altoGente = (quem: string) => 1.15 * escalaDe(quem as Parameters<typeof escalaDe>[0]) * ESCALA_GENTE;
    const vistos = new Set<string>();
    for (const p of ro.pessoas) {
      if ((p.andar !== andarAqui && !(noAlto && p.andar === 'rua')) || !presente(p, s)) continue;
      const at = s.pessoas[p.id];
      if (!at || at.x < jv.x0 || at.x > jv.x1 || at.y < jv.y0 || at.y > jv.y1) continue;
      vistos.add(p.id);
      let grupo = m.gente.get(p.id);
      if (!grupo) {
        grupo = new THREE.Group();
        const corpoMesh = new THREE.Mesh();
        const doInimigo = p.inimigo ? desenhoDoInimigoNaTela(p.inimigo) : null;
        const c =
          doInimigo ??
          desenhoDaGente(p.quem, p.visual, () => {
            const mat = corpoMesh.material as THREE.MeshBasicMaterial;
            if (mat.map) mat.map.needsUpdate = true;
          });
        // o inimigo: o pixel do mesmo tamanho do pixel da gente (o desenho de 16 colunas tem a largura de uma pessoa)
        const largura = doInimigo ? (doInimigo.width / 4 / 16) * 1.15 * ESCALA_GENTE : p.visual ? (p.visual.corpo === 'crianca' ? 0.6 : 0.8) * 1.15 * ESCALA_GENTE : altoGente(p.quem);
        const alt = (largura * c.height) / c.width;
        const geo = new THREE.PlaneGeometry(largura, alt);
        geo.translate(0, alt / 2, 0);
        corpoMesh.geometry = geo;
        grupo.userData.alto = alt;
        corpoMesh.material = new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
        corpoMesh.name = 'corpo';
        grupo.add(corpoMesh);
        grupo.add(new THREE.Mesh(sombraGeo, sombraMat));
        cena.add(grupo);
        m.gente.set(p.id, grupo);
      }
      const corpo = grupo.getObjectByName('corpo')!;
      corpo.userData.balanco = andar(corpo, grupo.children[1], { andando: !!at.andando, correndo: false, esquerda: at.dir === 'esq', tempo: s.tempo, pulo: 0, semente: p.id.length });
      const ond = pe3(at.x, at.y, p.andar);
      grupo.position.set(at.x, ond.alt, ond.z);
    }
    for (const [id, grupo] of m.gente) {
      if (vistos.has(id)) continue;
      cena.remove(grupo);
      m.gente.delete(id);
    }
    // o gladiador (e o contorno dourado que aparece através das paredes)
    // (16/12/2026) o desenho muda também quando troca o equipamento (a peça vestida ou os emblemas)
    const quem = `${heroiDe(s)}|${equip?.peca ?? ''}|${(equip?.emblemas ?? []).join(',')}`;
    if (!m.heroi || m.heroi.quem !== quem) {
      if (m.heroi) cena.remove(m.heroi.grupo);
      const grupo = new THREE.Group();
      const corpo = new THREE.Mesh();
      const c = desenhoDaGente(heroiDe(s), undefined, () => {
        const mat = corpo.material as THREE.MeshBasicMaterial;
        if (mat.map) mat.map.needsUpdate = true;
      }, equip);
      const largura = altoGente(heroiDe(s));
      const alt = (largura * c.height) / c.width;
      const geo = new THREE.PlaneGeometry(largura, alt);
      geo.translate(0, alt / 2, 0);
      const t = textura(c);
      corpo.geometry = geo;
      corpo.material = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
      // sem contorno dourado (o Lucas: "não deixa ele dourado")
      // (06/12/2026) mas nunca some: um "fantasma" fraquinho do próprio desenho, por cima de tudo. À vista, ele cai
      // em cima do gladiador e não muda nada; atrás de um muro, de uma coluna ou de uma árvore, aparece a silhueta.
      const fantasma = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.38, alphaTest: 0.15, side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
      fantasma.renderOrder = 999;
      corpo.add(fantasma);
      grupo.add(corpo, new THREE.Mesh(sombraGeo, sombraMat));
      cena.add(grupo);
      // de costas (só dentro de casa, com a câmera atrás dele)
      const cc = naSala ? desenhoDeCostas(heroiDe(s)) : null;
      // O BRILHO DO EQUIPAMENTO: no ombro (na cor da raridade da peça) e um pontinho em cada emblema do cinto
      const brilhos: THREE.Sprite[] = [];
      if (equip?.peca) {
        const b = brilhoDoEquip(COR_DA_RARIDADE[raridadeDaRara(equip.peca)], largura * 0.5);
        b.position.set((OMBRO_3D.x + OMBRO_3D.w / 2 - 0.5) * largura, alt * (1 - OMBRO_3D.y - 0.07), -0.03);
        b.userData.forte = raridadeDaRara(equip.peca) === 'lendaria' ? 0.75 : 0.5;
        brilhos.push(b);
      }
      (equip?.emblemas ?? []).slice(0, 2).forEach((e, k) => {
        const mk = MARCAS_DOS_EMBLEMAS[k]!;
        const b = brilhoDoEquip(COR_DA_RARIDADE[raridadeDaRara(e)], largura * 0.22);
        b.position.set((mk.x + 0.03 - 0.5) * largura, alt * (1 - mk.y - 0.03), -0.03);
        b.userData.forte = 0.6;
        b.userData.fase = k * 1.7 + 1;
        brilhos.push(b);
      });
      for (const b of brilhos) corpo.add(b);
      m.heroi = { grupo, corpo, quem, frente: t, costas: cc ? textura(cc) : null, deCostas: false, brilhos };
    }
    const ondeHeroi = pe3(s.x, s.y);
    const chaoAqui = ondeHeroi.alt + (naEscada ?? 0);
    const heroiZ = ondeHeroi.z;
    const pulo = alturaDoPulo(s);
    // (20/12) as setinhas do caminho no chão (só na rua, fora de conversa e de cena)
    m.trilha.mostrar(fechado || noAlto || foco || conversando ? null : trilha, s.x, s.y - 0.3, chao, s.tempo);
    // O TEMPO DE VERDADE DESTE QUADRO: pelo relógio do jogo (o mesmo que anda com ele), não pelo número de quadros
    const dt = m.relogio === null ? 1000 / 60 : limitar(s.tempo - m.relogio, 0, 100);
    // a cidade já está aparecendo (a dica da primeira vez espera por isto: DicasDaCidade.tsx)
    if (!m.r.domElement.dataset.pronto) m.r.domElement.dataset.pronto = '1';
    m.relogio = s.tempo;
    // COMO ELE ANDA (cidade e casa): o passo de verdade (pela posição, suavizado) diz para onde ele vai; o lado
    // da tela para onde o desenho olha vem disso e do giro da câmera (andando para a direita no mapa pode ser a
    // esquerda da tela), com folga para não ficar virando de um lado para o outro
    const mv = m.mov;
    if (mv.antes && dt > 0) {
      const mx = s.x - mv.antes.x;
      const mz = s.y - mv.antes.z;
      const passo = Math.hypot(mx, mz);
      const k = suave(dt, 90);
      // a velocidade de verdade (quadradinhos por segundo): batendo na parede ela cai a quase zero, e o
      // empurrãozinho da parede (um passo minúsculo) não muda para onde ele vai
      const rapidez = passo < 0.6 ? (passo / dt) * 1000 : 0;
      mv.rapido += (rapidez - mv.rapido) * k;
      if (passo > 1e-4 && passo < 0.6 && rapidez > 1.2) {
        mv.vel.x += (mx / passo - mv.vel.x) * k;
        mv.vel.z += (mz / passo - mv.vel.z) * k;
      }
    }
    mv.antes = { x: s.x, z: s.y };
    // para onde ele QUER ir (o controle): escorregando na parede, o passo de verdade fica mudando de direção
    // (ora reto, ora de lado); a câmera de dentro segue o que ele quer, e não fica balançando com a parede
    const quer = rumoRef?.current;
    if (quer && s.andando && Math.hypot(quer.x, quer.z) > 1e-3) {
      const n = Math.hypot(quer.x, quer.z);
      const k = suave(dt, TEMPO_DO_RUMO);
      mv.rumo.x += (quer.x / n - mv.rumo.x) * k;
      mv.rumo.z += (quer.z / n - mv.rumo.z) * k;
    } else if (s.andando) {
      mv.rumo.x = mv.vel.x;
      mv.rumo.z = mv.vel.z;
    }
    // o jogo virou ele sem andar (numa cena): o desenho acompanha
    if (s.dir !== mv.dir) {
      if (!s.andando && (s.dir === 'esq' || s.dir === 'dir')) mv.esquerda = s.dir === 'esq';
      mv.dir = s.dir;
    }
    // A CÂMERA DO DEDO: o que o dedo arrastou desde o quadro de antes
    const man = m.manual;
    const dG = man.dGiro;
    const dE = man.dElev;
    man.dGiro = 0;
    man.dElev = 0;
    const arrastou = dG !== 0 || dE !== 0;
    const dd = m.dentro;
    if (s.andando) mv.esquerda = olhaParaEsquerda(mv.vel, m.giroVisto, mv.esquerda);
    if (dd) {
      if (s.andando) {
        if (m.heroi.costas) m.heroi.deCostas = deCostas(mv.vel, m.giroVisto, m.heroi.deCostas);
      } else if (conversando) m.heroi.deCostas = false;
      const mapa = m.heroi.deCostas && m.heroi.costas ? m.heroi.costas : m.heroi.frente;
      const mat = m.heroi.corpo.material as THREE.MeshBasicMaterial;
      if (mat.map !== mapa) {
        mat.map = mapa;
        const f = m.heroi.corpo.children[0] as THREE.Mesh | undefined;
        if (f) (f.material as THREE.MeshBasicMaterial).map = mapa;
      }
    }
    const jeito = { andando: !!s.andando, correndo: !!s.correndo, esquerda: mv.esquerda, tempo: s.tempo, pulo, semente: 0 };
    const balancoHeroi = andar(m.heroi.corpo, m.heroi.grupo.children[1], jeito);
    // o brilho do equipamento pulsa devagar (de costas, dentro de casa, ele some)
    for (const b of m.heroi.brilhos) {
      const mat = b.material as THREE.SpriteMaterial;
      mat.opacity = m.heroi.deCostas ? 0 : (b.userData.forte as number) * (0.65 + 0.35 * Math.sin(s.tempo / 420 + ((b.userData.fase as number | undefined) ?? 0)));
    }
    m.heroi.grupo.position.set(s.x, chaoAqui, heroiZ);
    // A CÂMERA DE DENTRO DE CASA (09/12/2026): atrás dele, baixa, vira junto quando ele anda para a frente ou
    // para o lado (camera3d.ts). Sempre na mesma inclinação (nunca sobe por cima da cabeça); com parede atrás,
    // chega mais perto devagar (a mola) e ele fica meio transparente. Fora (a cidade), a câmera de sempre.
    if (dd && !foco) {
      m.perto += ((conversando ? 1 : 0) - m.perto) * suave(dt, TEMPO_DO_PERTO);
      // (10/12) o dedo gira a câmera em volta dele (para qualquer lado) e inclina um pouco; ela fica onde o
      // dedo deixou até ele andar de novo, e aí volta a seguir atrás dele bem devagarinho (retomarSeguir)
      if (arrastou) {
        m.giro += dG;
        const base = dd.ceuAberto ? ELEVACAO_ARENA : ELEVACAO_DENTRO;
        man.elev = limitar(base + man.elev + dE, dd.ceuAberto ? ELEV_ARENA_MIN : ELEV_DENTRO_MIN, ELEV_DENTRO_MAX) - base;
        man.segura = true;
        man.forca = 0;
      }
      // só vira andando de verdade (batendo na parede, ou escorregando nela bem devagar, não vira)
      const andandoMesmo = !!s.andando && !naEscada && !deitado && Math.hypot(mv.rumo.x, mv.rumo.z) > 0.35 && mv.rapido > 1.5;
      if (andandoMesmo && !man.arrastando) man.segura = false;
      if (!man.segura && !man.arrastando) man.forca = retomarSeguir(man.forca, andandoMesmo, dt);
      const peso = man.segura || man.arrastando ? 0 : pesoDeRetomar(man.forca);
      // (21/12) no máximo 90 graus para cada lado do norte (camera3d.ts, LIMITE_DENTRO): nada de câmera ao contrário
      const lim = dd.ceuAberto ? undefined : LIMITE_DENTRO;
      m.giro = proximoGiro(m.giro, andandoMesmo ? mv.rumo : null, dt, peso, lim);
      // entrando numa porta de lado, ela vira um pouco para o lado que tem espaço (em vez de colar nele)
      if (andandoMesmo && peso > 0 && m.alvo.lengthSq() > 0) {
        const quer0 = LONGE_DENTRO * (1 - m.perto * 0.3);
        // olha também um pouquinho à frente (para onde ele vai): começa a virar antes de ele entrar na porta
        const fx = m.alvo.x + mv.vel.x * OLHA_O_PASSO;
        const fz = m.alvo.z + mv.vel.z * OLHA_O_PASSO;
        const passo = giroAtras(mv.rumo.x, mv.rumo.z);
        const g = giroComEspaco(dd.eParede, m.alvo.x, m.alvo.z, m.giro, quer0, passo) ?? (folgaDaParede(dd.eParede, fx, fz) > 0.2 ? giroComEspaco(dd.eParede, fx, fz, m.giro, quer0, passo) : null);
        if (g !== null) {
          const max = (GIRO_DESVIA * dt * peso) / 1000;
          m.giro += Math.max(-max, Math.min(max, g - m.giro));
        }
      }
      if (lim !== undefined) m.giro = giroDentroDoLimite(m.giro, dt, peso, lim);
      m.giroVisto = m.giro;
      giroRef.current = m.giro;
      const elevDentro = (dd.ceuAberto ? ELEVACAO_ARENA : ELEVACAO_DENTRO) + man.elev;
      const sg = Math.sin(m.giro);
      const cg = Math.cos(m.giro);
      // o ponto dele: na coleira (a parede empurrando não mexe) e numa mola (o passo não sacode)
      // (o meio do corpo dele, não o pé: o pé chega a 0,02 da parede de baixo, e aí não cabia câmera atrás)
      const meio = { x: s.x, z: heroiZ - MEIO_DO_CORPO };
      dd.ponto = dd.ponto ? seguirComFolga(dd.ponto, meio, FOLGA_DO_ALVO) : meio;
      if (m.alvo.lengthSq() === 0) m.alvo.set(dd.ponto.x, chaoAqui, dd.ponto.z);
      const ax = molaCritica(m.alvo.x, dd.alvoV.x, dd.ponto.x, dt, MOLA_DO_ALVO);
      const az = molaCritica(m.alvo.z, dd.alvoV.z, dd.ponto.z, dt, MOLA_DO_ALVO);
      m.alvo.set(ax.x, chaoAqui, az.x);
      dd.alvoV = { x: ax.v, z: az.v };
      // até onde ela pode ir para trás: a mola vai até a distância livre (igual para chegar e para voltar);
      // a distância "dura" (o raio pequeno) ela nunca passa, nem com a mola atrasada
      const longe = LONGE_DENTRO * (1 - m.perto * 0.3);
      const livre = distanciaLivre(dd.eParede, m.alvo.x, m.alvo.z, m.giro, longe);
      const duro = distanciaLivre(dd.eParede, m.alvo.x, m.alvo.z, m.giro, longe, RAIO_DURO);
      const md = molaCritica(dd.dist, dd.distV, livre, dt, MOLA_DA_DISTANCIA);
      dd.dist = md.x;
      dd.distV = md.v;
      // passou do duro (a quina apareceu de repente atrás dele): chega bem rápido, mas sem pular
      if (dd.dist > duro) {
        const rapida = molaCritica(dd.dist, Math.min(0, dd.distV), duro, dt, MOLA_DA_QUINA);
        dd.dist = Math.max(duro, Math.min(dd.dist, rapida.x));
        dd.distV = rapida.v;
      }
      const olhar0 = new THREE.Vector3(m.alvo.x - sg * OLHA_A_FRENTE, m.alvo.y + ALTURA_DO_OLHAR, m.alvo.z - cg * OLHA_A_FRENTE);
      const alcance = dd.dist + OLHA_A_FRENTE;
      const deBaixo = olharDeBaixo(olhar0.y + Math.tan(elevDentro) * alcance, olhar0.y);
      olhar0.y = deBaixo.olharY;
      cam.position.set(m.alvo.x + sg * dd.dist, deBaixo.camY, m.alvo.z + cg * dd.dist);
      cam.lookAt(olhar0);
      // o pedaço de baixo do desenho pode ficar fora da tela (no celular deitado): o meio do que APARECE é que
      // olha para o ponto (senão o pé dele some embaixo e a inclinação de verdade fica menor)
      if (m.visivel < 0.999) cam.rotateX(-Math.atan((1 - m.visivel) * Math.tan((cam.fov * Math.PI) / 360)));
      m.elev = elevDentro;
      m.elevVista = elevDentro;
      // bem perto: ele fica meio transparente (para não tapar a tela), em vez de a câmera subir
      const op = opacidadeDePerto(dd.dist);
      const matH = m.heroi.corpo.material as THREE.MeshBasicMaterial;
      if (Math.abs(matH.opacity - op) > 0.01) {
        matH.opacity = op;
        matH.alphaTest = 0.5 * op;
      }
    } else {
      // a câmera: de frente nas ruas, gira para a diagonal no morro; segue com suavidade
      // A CÂMERA NA CURVA (só nos lugares que pedem): entrando, vai para o lado do lugar; andando para os lados,
      // acompanha; andando para cima ou para baixo, volta para a frente; se algo tapar o gladiador, troca de lado.
      const aqui = fechado || casa ? null : zonaDaCurva(s.x, s.y);
      const d = aqui?.peso ?? 0;
      if ((aqui?.zona.id ?? null) !== m.zona) {
        m.zona = aqui?.zona.id ?? null;
        m.lado = aqui ? aqui.zona.lado : 0;
      }
      const dirAgora = !s.andando ? null : s.dir === 'dir' ? -1 : s.dir === 'esq' ? 1 : 0;
      if (dirAgora !== m.andandoLado.dir) m.andandoLado = { dir: dirAgora ?? 99, desde: s.tempo };
      else if (dirAgora !== null && s.tempo - m.andandoLado.desde > TROCA_DE_LADO) m.lado = dirAgora;
      if (aqui && aqui.zona.giro === undefined && s.tempo - m.conferiuVista > 500) {
        m.conferiuVista = s.tempo;
        const pe = new THREE.Vector3(s.x, chao(s.x, s.y) + 0.7, s.y);
        const tapa = (lado: number) => {
          const g = GIRO_DIAGONAL * lado * d + man.giro;
          const dirCam = new THREE.Vector3(Math.sin(g) * Math.cos(m.elevVista), Math.sin(m.elevVista), Math.cos(g) * Math.cos(m.elevVista));
          const raio = new THREE.Ray(pe, dirCam);
          const toque = new THREE.Vector3();
          for (const pr of m.predios.values()) if (raio.intersectBox(pr.caixa, toque) && toque.distanceTo(pe) > 0.4 && toque.distanceTo(pe) < 14) return true;
          return false;
        };
        if (tapa(m.lado)) {
          const outro = [-m.lado || -1, 0, m.lado ? -m.lado : 1].find((l) => l !== m.lado && !tapa(l));
          if (outro !== undefined) m.lado = outro;
        }
      }
      // (20/12) o giro fixo vale pelo `pesoGiro` (o farol dentro de Óstia: a câmera não dá meia-volta na beirada)
      const dGiro = aqui?.pesoGiro ?? 0;
      const giroAlvo = aqui?.zona.giro !== undefined ? aqui.zona.giro * dGiro : GIRO_DIAGONAL * m.lado * d;
      // numa conversa, a câmera desce um pouco e chega perto (cena de cinema); numa cena da cidade, vai até o lugar
      m.perto += ((conversando ? 1 : 0) - m.perto) * suave(dt, TEMPO_DO_PERTO);
      // (14/12) a zona pode pedir a própria inclinação (o Aqueduto: de cima, para não entrar nos telhados)
      let elevAlvo = ELEVACAO_FRENTE + (((aqui ? elevDaZona(aqui.zona, s.x, s.y) : undefined) ?? ELEVACAO_DIAGONAL) - ELEVACAO_FRENTE) * (aqui?.zona.giro !== undefined ? dGiro : d) - m.perto * 0.22;
      // a distância da câmera até o ponto que ela olha (na inclinação `ev`): bem baixa, ela chega mais perto
      const alto = Math.min(1, alturaDoMorro(s.x, s.y) / ALTURA_DO_MORRO);
      const distDa = (ev: number) =>
        ((alturaVisivel * 1.05) / Math.tan(((CAMPO / 2) * Math.PI) / 180) / 2 + d * 3 + alto * 10 + (aqui?.zona.longe ?? 0) * d) * (1 - m.perto * 0.35) * (ro.salas[s.andar.slice(5)]?.estilo === 'casa' ? 0.62 : 1) * pertoQuandoBaixa(ev);
      // se o morro, um patamar ou a subida fica entre a câmera e ele (atrás de um paredão), a câmera sobe até ver
      // por cima (16/12: com ela bem baixa, olha a linha inteira até a câmera, de pouquinho em pouquinho)
      if (!foco && s.andar === 'rua') {
        const quer = elevAlvo + man.elev;
        const livre = alturaLivre((x, z) => alturaComMorros(ro, x, z), s.x, chaoAqui + 0.9, s.y, m.giroVisto, quer, distDa(quer));
        if (livre > quer) elevAlvo += livre - quer;
      }
      // (16/12) e não atravessa os prédios: bate longe, chega mais perto; bate perto, sobe até passar por cima
      const deOnde = new THREE.Vector3(s.x, chaoAqui + 0.9, heroiZ);
      const raioCam = new THREE.Ray(deOnde, new THREE.Vector3());
      const toque = new THREE.Vector3();
      const bate = (e: number, dmax: number) => {
        raioCam.direction.set(Math.sin(m.giroVisto) * Math.cos(e), Math.sin(e), Math.cos(m.giroVisto) * Math.cos(e));
        let t = Infinity;
        for (const [id, pr] of m.predios) {
          if (id === m.casa?.id || !pr.g.visible || pr.esfera.distanceToPoint(deOnde) > dmax || pr.caixa.containsPoint(deOnde)) continue;
          if (raioCam.intersectBox(pr.caixa, toque)) t = Math.min(t, toque.distanceTo(deOnde));
        }
        return t;
      };
      if (!foco && !noAlto && !casa) {
        const quer = elevAlvo + man.elev;
        if (quer < ELEV_BAIXA) {
          const braco = bracoDaCamera(bate, quer, distDa, 0.2, 0.7);
          if (braco.elev > quer) elevAlvo += braco.elev - quer;
        }
      }
      // (20/12/2026) "Menos movimento": a câmera não fica girando sozinha ao entrar num lugar (vira de uma vez) e,
      // nas cenas da cidade, corta direto (sem voar até lá)
      const calmo = menosMovimento();
      const corta = !!foco && calmo;
      m.giro += (giroAlvo - m.giro) * (calmo ? 1 : suave(dt, TEMPO_DO_GIRO_CIDADE));
      m.elev += (elevAlvo - m.elev) * (corta ? 1 : suave(dt, TEMPO_DA_ELEVACAO));
      // (10/12) O DEDO GIRA A CIDADE TAMBÉM, a volta inteira: os prédios têm os quatro lados e o telhado de
      // verdade (predios3d.ts). O giro do dedo fica (não volta sozinho); a inclinação também, entre um mínimo
      // e um máximo.
      const frente = aqui?.zona.giro !== undefined ? aqui.zona.giro * dGiro : 0;
      man.giro = giroManualDaCidade(man.giro + dG, m.giro, frente);
      // (16/12) bem mais baixa que antes (até quase atrás do ombro); dentro da casa pequena cortada, a de antes
      man.elev = limitar(m.elev + man.elev + dE, Math.min(m.elev, casa ? ELEV_CASA_MIN : ELEV_CIDADE_MIN), Math.max(m.elev, ELEV_CIDADE_MAX)) - m.elev;
      m.giroVisto = m.giro + man.giro;
      m.elevVista = m.elev + man.elev;
      if (apresentacao.current !== null && !foco && s.andar === 'rua') {
        // conta pelo tempo de cada quadro (os primeiros, pesados, carregando, não comem a apresentação); começa
        // depois de uns quadros desenhados
        apresentacao.current += Math.min(dt, 34);
        const f = faltaDaApresentacao(apresentacao.current);
        m.giroVisto += APRESENTA_GIRO * f;
        m.elevVista += APRESENTA_ELEV * f;
        if (f <= 0) apresentacao.current = null;
      }
      giroRef.current = m.giroVisto;
      // a câmera olha um pouco à frente para onde ele anda (pelo passo de verdade, suave: antes ia pela direção
      // mais forte do controle e pulava de um lado para o outro andando na diagonal)
      const frenteX = s.andando ? mv.vel.x : 0;
      const frenteZ = s.andando ? mv.vel.z : 0;
      m.olhaFrente.lerp(new THREE.Vector3(frenteX * 1.6, 0, frenteZ * 1.2), suave(dt, TEMPO_DO_OLHA_FRENTE));
      const fx = foco ? foco[0] : s.x + m.olhaFrente.x;
      const fz = foco ? foco[1] : heroiZ - 0.4 + m.olhaFrente.z;
      const alvo = new THREE.Vector3(fx, (foco ? chao(fx, fz) : chaoAqui) + 0.9 + (foco ? 0 : (aqui?.zona.olhaAlto ?? 0) * d), fz);
      if (m.alvo.lengthSq() === 0) m.alvo.copy(alvo);
      m.alvo.lerp(alvo, corta ? 1 : suave(dt, foco ? TEMPO_DO_ALVO_CENA : TEMPO_DO_ALVO));
      const gv = m.giroVisto;
      const ev = m.elevVista;
      // o prédio atrás (com a câmera baixa): ela chega mais perto na hora e volta devagar
      const dLivre = distDa(ev);
      const t = !foco && !noAlto && !casa && ev < ELEV_BAIXA ? bate(ev, dLivre) : Infinity;
      const frac = t >= dLivre ? 1 : Math.max(0.18, (t - 0.4) / dLivre);
      m.encurta = frac < m.encurta ? frac : m.encurta + (frac - m.encurta) * suave(dt, 300);
      const dist = dLivre * m.encurta;
      cam.position.set(m.alvo.x + Math.sin(gv) * Math.cos(ev) * dist, m.alvo.y + Math.sin(ev) * dist, m.alvo.z + Math.cos(gv) * Math.cos(ev) * dist);
      // nunca dentro do chão (no meio da subida, enquanto a inclinação ainda está chegando)
      if (!fechado) cam.position.y = Math.max(cam.position.y, alturaComMorros(ro, cam.position.x, cam.position.z) + 0.8);
      cam.lookAt(m.alvo);
      // (16/12) bem baixa, ela levanta um pouco o olhar: ele fica mais embaixo na tela e a rua lá na frente (e o
      // horizonte) aparece em cima
      const sobe = foco ? 0 : olharParaCima(vistaBaixa(ev), m.visivel, CAMPO);
      if (sobe !== 0) cam.rotateX(sobe);
    }
    if (arrastou && arrastoRef) arrastoRef.current++;
    m.ceu.seguir(cam.position, s.tempo);
    // a gente olha para a câmera (só gira em volta do eixo de pé) e inclina para trás junto com ela
    const olhar = new THREE.Euler(-(m.elevVista * INCLINA), m.giroVisto, 0, 'YXZ');
    // AS COISAS EM PÉ (16/12/2026, emPe3d.ts): ficam em pé de qualquer lado da câmera. As plantas cruzadas ficam
    // retas. O balanço quando alguém passa raspando continua.
    for (const o of m.emPe) {
      if (o.userData.solido) continue;
      const mx = o.userData.mexe as { x: number; y: number; forca: number } | undefined;
      let balanco = 0;
      if (mx) {
        if (s.andando && Math.hypot(mx.x - s.x, mx.y - s.y) < 1.3) mx.forca = 1;
        mx.forca *= 1 - suave(dt, TEMPO_DO_BALANCO_DA_PLANTA);
        balanco = mx.forca > 0.02 ? Math.sin(s.tempo / 70) * 0.07 * mx.forca : 0;
      }
      // (16/12) em pé de qualquer lado (emPe3d.ts): o que vira olha para a câmera; o fixo nunca deita
      const pose = poseEmPe(o.userData.vira ? 'vira' : o.userData.cruz ? 'cruz' : 'fixo', (o.userData.giro as number | undefined) ?? 0, m.giroVisto, olhar.x);
      o.rotation.set(pose.x, pose.y, balanco, 'YXZ');
      const meio = o.userData.meio as { x: number; z: number } | undefined;
      if (meio) {
        const p = peDoQueVira(meio.x, meio.z, m.giroVisto);
        o.position.x = p.x;
        o.position.z = p.z;
      }
    }
    for (const g of m.gente.values()) {
      const c = g.children[0]!;
      c.rotation.set(olhar.x, olhar.y, (c.userData.balanco as number) ?? 0, 'YXZ');
    }
    m.heroi.corpo.rotation.set(olhar.x, olhar.y, deitado ? Math.PI / 2 : balancoHeroi, 'YXZ');
    if (deitado) {
      const [bx, by] = deitado;
      m.heroi.grupo.position.set(bx + 1.0, chao(bx, by) + 0.32, by + 0.55);
    } else if (espreguica) {
      // espreguiçando: estica para cima duas vezes
      m.heroi.corpo.scale.y *= 1 + 0.14 * Math.abs(Math.sin(s.tempo / 260));
    }
    // A TROCA: quem entrou chega girando (fica fino e volta, três meias-voltas) e cresce do chão
    if (troca !== m.trocaVista) {
      m.trocaVista = troca;
      m.trocaDesde = troca ? performance.now() : 0;
    }
    if (m.trocaDesde) {
      const t = Math.min(1, (performance.now() - m.trocaDesde) / 500);
      m.heroi.corpo.scale.x *= Math.max(0.08, Math.abs(Math.cos((1 - t) * Math.PI * 1.5)));
      m.heroi.corpo.scale.y *= 0.7 + 0.3 * t;
      if (t >= 1) m.trocaDesde = 0;
    }
    // PARA A CÂMERA (05/12/2026): o desenho da gente é inclinado para trás; numa subida ou encostado numa parede
    // ao norte, a cabeça entrava no chão ou na parede e a pessoa sumia pela metade. Puxa o desenho pela linha que
    // vai da câmera até o pé: na tela fica no mesmo lugar e do mesmo tamanho, mas não atravessa mais nada.
    const puxar = (grupo: THREE.Object3D, corpo: THREE.Object3D) => {
      const pe = grupo.position;
      const v = new THREE.Vector3().subVectors(cam.position, pe);
      const dist = v.length();
      if (dist < 2) return;
      const k = Math.min(dd ? 0.5 : PUXA_PARA_CAMERA, dist * 0.25);
      v.multiplyScalar(k / dist);
      const f = (dist - k) / dist;
      corpo.position.set(v.x, corpo.position.y * f + v.y, v.z);
      corpo.scale.multiplyScalar(f);
    };
    {
      puxar(m.heroi.grupo, m.heroi.corpo);
      for (const g of m.gente.values()) puxar(g, g.getObjectByName('corpo')!);
    }
    m.poeira.quadro(s.x, chaoAqui, heroiZ, jeito, olhar);
    // O QUE TAPA O GLADIADOR DESBOTA (08/12/2026, o Lucas: "a parede tapa a visão"): os prédios, os móveis e
    // as coisas altas entre a câmera e ele somem devagar até virar um vidro fraquinho (descartar3d.ts). Olha
    // do pé, da cintura e da cabeça (antes era um raio só, da cintura: o prédio tapava a cabeça e ficava).
    const tapa = raiosAteACamera(cam.position, new THREE.Vector3(s.x, chaoAqui, heroiZ));
    for (const pr of m.predios.values()) {
      const bate = tapa(pr.caixa, noAlto);
      desbotar(pr.g, bate);
      if (bate === pr.apagado) continue;
      pr.apagado = bate;
      // o prédio moderno que tapa: some tudo acima do térreo
      const alto = pr.g.getObjectByName('alto-da-torre');
      if (alto) alto.visible = !bate;
    }
    // (14/12, "os arcos tapam o brejo") no brejo embaixo dos arcos do aqueduto, os arcos perto dele viram vidro
    // inteiros (não só o pedaço na frente dele): o brejo inteiro aparece, com a bica, a lavadeira e os juncos
    const sb = s.andar === 'rua' ? zonaDaCurva(s.x, s.y)?.zona.sobeAoNorte : undefined;
    const noBrejo = sb && s.y < sb.y + 1.5 && s.x > sb.x0 - 1 && s.x < sb.x1 + 1 ? sb : null;
    for (const o of m.pedras) {
      const cx0 = (o.userData.caixa as THREE.Box3 | undefined) ?? (o.userData.caixa = new THREE.Box3().setFromObject(o));
      const sobreOBrejo = !!noBrejo && cx0.max.x > s.x - 9 && cx0.min.x < s.x + 9 && cx0.max.z > noBrejo.y - 5 && cx0.min.z < noBrejo.y + 2;
      desbotar(o, sobreOBrejo || tapa(cx0));
    }
    for (const o of [...(m.sala?.moveis ?? []), ...(m.casa?.i.moveis ?? [])]) {
      const cx0 = (o.userData.caixa as THREE.Box3 | undefined) ?? (o.userData.caixa = new THREE.Box3().setFromObject(o));
      // só o que é alto (a mesa e a cama baixinhas não tapam ninguém); a escada em que ele está subindo não some
      desbotar(o, cx0.max.y - cx0.min.y > 0.9 && !(naEscada !== null && o.userData.escada) && tapa(cx0));
    }
    // (20/12/2026, o Lucas: "dentro de casa eu sumo" e "vejo por cima das paredes os outros cômodos") a parede
    // entre ele e a câmera abaixa até o rodapé (de qualquer lado que a câmera esteja), e os outros cômodos da casa
    // grande ficam com um véu escuro (interiores3d.ts)
    if (m.sala) {
      abaixarParedesNaFrente(m.sala, s.x, heroiZ - MEIO_DO_CORPO, cam.position.x, cam.position.z);
      velarComodos(m.sala, s.x, s.y - 0.3);
    }
    // (16/12) a câmera dá a volta e desce: o que pode tapar é o que está entre ele e a câmera, de qualquer lado
    const camChao = Math.hypot(cam.position.x - s.x, cam.position.z - heroiZ);
    for (const o of m.emPe) {
      const t = o.userData.tam as { w: number; h: number } | undefined;
      if (!t || t.h < 1.6 || Math.hypot(o.position.x - s.x, o.position.z - heroiZ) > camChao + 1.5) {
        if (o.userData.desbote) desbotar(o, false);
        continue;
      }
      // o que vira para a câmera pode estar de qualquer lado: a caixa cobre a largura nos dois sentidos
      const lz = o.userData.vira ? t.w / 2 : 0.3;
      const b = new THREE.Box3(new THREE.Vector3(o.position.x - t.w / 2, o.position.y, o.position.z - lz), new THREE.Vector3(o.position.x + t.w / 2, o.position.y + t.h, o.position.z + lz));
      desbotar(o, tapa(b));
    }
    // (20/12) as coisas da rua em 3D: a alta que tapa o gladiador sai da malha juntada e fica de vidro (juntarRua3d.ts)
    for (const j of m.rua3d) {
      const c = j.malha.userData.meio as THREE.Vector3;
      const perto = j.malha.visible && Math.hypot(c.x - s.x, c.z - heroiZ) - (j.malha.geometry.boundingSphere?.radius ?? 0) < camChao + 2;
      if (!perto && !j.itens.some((it) => it.copia)) continue;
      for (const it of j.itens) {
        const b = it.caixa;
        let bate = false;
        if (perto && b.max.y - b.min.y >= 1.6 && Math.hypot((b.min.x + b.max.x) / 2 - s.x, (b.min.z + b.max.z) / 2 - heroiZ) <= camChao + 1.5) bate = tapa(b);
        if (bate && !it.copia) cena.add(separar(j, it));
        if (it.copia) {
          const cp = it.copia;
          if (desbotar(cp, bate) >= 1 && !bate) {
            cena.remove(cp);
            devolver(j, it);
          }
        }
      }
    }
    m.agua.map!.offset.set(Math.sin(s.tempo / 4000) * 0.03, -s.tempo / 9000);
    for (const v of m.vapores) animarVapor(v, s.tempo);
    // O FAROL DE NOITE: a luz gira devagar por cima do mar (o farol é um prédio; a torre fica transparente
    // como os outros quando tapa o gladiador)
    const farol = m.predios.get('farol');
    if (farol) {
      const feixe = farol.g.getObjectByName('feixe-do-farol');
      if (feixe) {
        feixe.visible = m.hora === 'noite' || m.hora === 'tarde';
        feixe.rotation.y = s.tempo / 1400;
      }
    }
    // O GLADIADOR NO PIXEL CERTO (10/12/2026, camera3d.ts): a câmera anda o pedacinho de pixel que falta para o
    // desenho dele cair certinho num pixel da tela (senão os pixels do desenho mudam de largura e ele "treme")
    {
      const w = m.r.domElement.width;
      const h = m.r.domElement.height;
      cam.clearViewOffset();
      cam.updateMatrixWorld();
      m.heroi.grupo.updateMatrixWorld(true);
      const p = m.heroi.corpo.getWorldPosition(new THREE.Vector3()).project(cam);
      if (w > 0 && h > 0 && Math.abs(p.x) < 1.5 && Math.abs(p.y) < 1.5 && p.z < 1) {
        const e = encaixeNoPixel(p.x, p.y, w, h);
        cam.setViewOffset(w, h, e.x, e.y, w, h);
      }
    }
    m.luz.quadro({ filtro: m.filtro, cam, hx: s.x, hy: chaoAqui + 0.8, hz: heroiZ, tempo: s.tempo, hora, fracao: fracaoDoDia(s.relogio), veus: m.sala?.veus, paredes: m.sala?.fileiras });
    m.filtro.desenhar(m.r, cena, cam, m.luz.porCima);
    // para o jogo pôr as luzes e o "!" no lugar certo
    const v = new THREE.Vector3();
    const elevDaGente = m.elevVista;
    const giroDaGente = m.giroVisto;
    const projetor: Projetor = (x, y, z = 0, emPe = false) => {
      const o = noAlto && ro.grades.telhado[Math.floor(y) * LARGURA + Math.floor(x)] ? noTelhado(ro, x, y) : { z: y, alt: chao(x, y) };
      // em pé: o ponto vai no desenho inclinado (o mesmo `olhar` da gente, lá em cima), não reto para cima
      const d = emPe ? topoInclinado(z, elevDaGente, giroDaGente) : { dx: 0, dy: z, dz: 0 };
      v.set(x + d.dx, o.alt + d.dy, o.z + d.dz).project(cam);
      if (v.z > 1) return null;
      const longe = cam.position.distanceTo(new THREE.Vector3(x + d.dx, o.alt + d.dy, o.z + d.dz));
      return { x: ((v.x + 1) / 2) * 100, y: ((1 - v.y) / 2) * 100, s: Math.max(0.2, Math.min(2.5, 22 / longe)) };
    };
    projetor.altoDe = (id) => m.gente.get(id)?.userData.alto as number | undefined;
    projetorRef.current = projetor;
  };

  // MEXER A CÂMERA (10/12/2026, o Lucas): arrastando o dedo na tela (o joystick e os botões ficam por cima e
  // pegam o dedo deles), ou no computador segurando o botão direito do mouse. Só um dedo por vez gira.
  const dedoNaCamera = useRef<{ id: number; x: number; y: number } | null>(null);
  const soltarCamera = (ev: EventoDoDedo) => {
    if (dedoNaCamera.current?.id !== ev.pointerId) return;
    dedoNaCamera.current = null;
    if (motor.current) motor.current.manual.arrastando = false;
  };

  return (
    <>
      <div
        ref={caixa}
        className="absolute inset-0"
        aria-hidden
        style={{ touchAction: 'none' }}
        onContextMenu={(ev) => ev.preventDefault()}
        onPointerDown={(ev) => {
          if (mirante || dedoNaCamera.current) return;
          if (ev.pointerType === 'mouse' && ev.button !== 2) return;
          ev.preventDefault();
          try {
            ev.currentTarget.setPointerCapture?.(ev.pointerId);
          } catch {
            // sem captura (um dedo que o navegador já soltou): segue sem ela
          }
          dedoNaCamera.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
          if (motor.current) motor.current.manual.arrastando = true;
        }}
        onPointerMove={(ev) => {
          const a = dedoNaCamera.current;
          const m = motor.current;
          if (!a || a.id !== ev.pointerId || !m) return;
          const r = ev.currentTarget.getBoundingClientRect();
          const g = arrastoParaGiro(ev.clientX - a.x, ev.clientY - a.y, r.width, r.height);
          m.manual.dGiro += g.giro;
          m.manual.dElev += g.elev;
          a.x = ev.clientX;
          a.y = ev.clientY;
        }}
        onPointerUp={soltarCamera}
        onPointerCancel={soltarCamera}
        onLostPointerCapture={soltarCamera}
      />
      {mirante && (
        <div
          className="absolute inset-x-0 top-0 z-[600] touch-none select-none"
          style={{ height: `${visivelMirante * 100}%` }}
          role="dialog"
          aria-label="Olhando pela luneta"
          onPointerDown={(ev) => {
            dedos.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
            try {
              (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
            } catch {
              // segue sem a captura
            }
            const mm = motor.current?.mirante;
            if (dedos.current.size === 2 && mm) {
              const [a, b] = [...dedos.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
              pinca.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: mm.zoomAlvo() };
            }
          }}
          onPointerMove={(ev) => {
            const antes = dedos.current.get(ev.pointerId);
            const mm = motor.current?.mirante;
            if (!antes || !mm) return;
            dedos.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
            if (dedos.current.size >= 2 && pinca.current) {
              // A PINÇA: afastar os dedos aproxima
              const [a, b] = [...dedos.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
              mm.zoomPara(zoomDaPinca(pinca.current.zoom, pinca.current.dist, Math.hypot(a.x - b.x, a.y - b.y), mm.zoomMax()));
            } else {
              const r = ev.currentTarget.getBoundingClientRect();
              const d = arrastoDaLuneta(ev.clientX - antes.x, ev.clientY - antes.y, r.width, r.height, mm.zoomVisto());
              mm.arrastar(d.giro, d.incl);
            }
            setLegenda(false);
          }}
          onPointerUp={(ev) => {
            dedos.current.delete(ev.pointerId);
            if (dedos.current.size < 2) pinca.current = null;
          }}
          onPointerCancel={(ev) => {
            dedos.current.delete(ev.pointerId);
            if (dedos.current.size < 2) pinca.current = null;
          }}
          onWheel={(ev) => {
            const mm = motor.current?.mirante;
            if (!mm || ev.deltaY === 0) return;
            mm.zoomPara(mm.zoomAlvo() * (ev.deltaY < 0 ? 1.2 : 1 / 1.2));
            setLegenda(false);
          }}
        >
          {/* a moldura redonda da lente (em pixel): aparece quando se chega perto */}
          <div ref={lente} className="pointer-events-none absolute inset-0 flex" style={{ opacity: 0 }} aria-hidden>
            <LenteDaLuneta />
          </div>
          <div className="pointer-events-none absolute bottom-[3%] left-1/2 flex max-w-[56%] -translate-x-1/2 flex-col items-center gap-1 text-center">
            {legenda && fraseDoMirante && <p className="rounded bg-black/70 px-2 py-1 text-[9px] leading-snug text-[#f4e2b4] sm:text-xs">{fraseDoMirante}</p>}
            <div className="rounded border-2 border-[#c8962a] bg-black/65 px-2 py-1 font-pixel text-[8px] text-[#f2c14e] sm:text-[11px]">
              <span className="flex items-center justify-center gap-1.5">
                <span className="block w-3 sm:w-4">
                  <Icone nome="luneta-mirante" className="w-full" />
                </span>
                {motor.current?.mirante.nome() ?? ''}
              </span>
              <span ref={rotuloZoom} className="mt-0.5 block text-[7px] text-[#f4e2b4] sm:text-[9px]">
                OLHO
              </span>
            </div>
            {legenda && <p className="rounded bg-black/60 px-1.5 py-0.5 font-pixel text-[6px] leading-relaxed text-[#f4e2b4] sm:text-[8px]">ARRASTE PARA OLHAR. DOIS DEDOS, A RODINHA OU + E - PARA O ZOOM</p>}
          </div>
          {/* VOLTAR: tira o olho da luneta e volta a andar */}
          <button
            type="button"
            onPointerDown={(ev) => ev.stopPropagation()}
            onClick={() => onSairMirante?.()}
            className="pixel-hover absolute bottom-[4%] left-[3%] flex items-center gap-1.5 rounded border-2 border-[#c8962a] bg-black/75 px-2.5 py-1.5 font-pixel text-[9px] text-[#f2c14e] sm:text-[12px]"
          >
            <span className="block w-3.5 sm:w-5">
              <Icone nome="voltar" className="w-full" />
            </span>
            VOLTAR
          </button>
          {/* o zoom: + e - */}
          <div className="absolute right-[3%] top-1/2 flex -translate-y-1/2 flex-col gap-2">
            {(['mais', 'menos'] as const).map((qual) => (
              <button
                key={qual}
                type="button"
                aria-label={qual === 'mais' ? 'Aproximar' : 'Afastar'}
                onPointerDown={(ev) => ev.stopPropagation()}
                onClick={() => {
                  const mm = motor.current?.mirante;
                  if (!mm) return;
                  mm.zoomPara(qual === 'mais' ? mm.zoomAlvo() * PASSO_DO_ZOOM : mm.zoomAlvo() / PASSO_DO_ZOOM);
                  setLegenda(false);
                }}
                className="pixel-hover flex h-10 w-10 items-center justify-center rounded border-2 border-[#c8962a] bg-black/75 sm:h-12 sm:w-12"
              >
                <span className="block w-5 sm:w-6">
                  <Icone nome={qual} className="w-full" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
