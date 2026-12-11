import * as THREE from 'three';
import { SALA, type SalaRoma } from '@/game/roma/romaNova';
import { PLACA_DAS_ONDAS } from '@/game/roma/dicaDasOndas';
import { sorteio, tela, textura } from './pixel3d';
import { escreverPixel, larguraDoTexto } from './letrasPixel';
import { cor, Malha, type Recorte } from './malha3d';

/**
 * O COLISEU POR DENTRO (11/12/2026, o Lucas: "melhorar o Coliseu em geral: o 3D de dentro está muito feio").
 * O prédio em volta da arena (os portões, a galeria de baixo, as arquibancadas...) agora parece o lado de dentro
 * de um anfiteatro de verdade:
 * - AS PAREDES viram ARCADAS de travertino: pilares de bloco, um arco entre cada dois, a pedra de cima mais
 *   escura (a sombra da abóbada) e a cornija. O desenho segue a parede pelo lugar dela no mundo (não estica).
 * - AS PORTAS entre os cômodos ganham um arco de pedra em cima; a galeria ganha a abóbada; cada cômodo, o teto.
 * - NAS PAREDES: tochas acesas (com a luz quente no chão), cartazes das lutas, estandartes, as escadas que sobem
 *   para a arquibancada (os vomitórios), as armas do vestiário, as jaulas das feras no depósito, os números
 *   romanos em cima das portas e as placas que mostram o caminho da arena: ARENA - AS ONDAS.
 * - O CHÃO: lajes gastas de travertino, a areia que entra da arena e as setas pintadas até o arco da arena.
 * Tudo numa malha por material (malha3d.ts): uns cinco desenhos a mais por quadro, não centenas.
 */

/** É um andar do prédio do Coliseu (o térreo dos portões ou o andar das arquibancadas)? */
export const ehDoColiseu = (sala: Pick<SalaRoma, 'id'>) => sala.id === 'casa-coliseu' || !!sala.id?.startsWith('casa-coliseu-');

/** O desenho da arcada se repete a cada 6 quadradinhos (dois arcos); os pilares ficam em x = 1, 4, 7... */
const PERIODO = 6;
const FASE = 1;
const COR_DA_PEDRA = new THREE.Color('#c8b898');

// ------------------------------------------------------------------------------------------------ a arcada
/** A tela da arcada: 96 × 80 pixels para 6 × 4,6 quadradinhos (dois arcos, cada um com um jeito). */
function telaDaArcada(alto: number) {
  const W = 96;
  const H = 80;
  const c = tela(W, H);
  const g = c.getContext('2d');
  if (!g) return c;
  const s = sorteio(77);
  const py = H / alto; // pixels por quadradinho na altura
  const Y = (h: number) => Math.round(H - h * py); // a altura (no mundo) na tela
  const r = (x: number, y: number, w: number, h: number, f: string) => {
    g.fillStyle = f;
    g.fillRect(x, y, w, h);
  };
  // o fundo: blocos de travertino em fiadas (a junta escura, cada bloco com um tom)
  r(0, 0, W, H, '#cdbb92');
  for (let y = Y(0.35); y > 0; y -= 7) {
    const des = Math.floor(s() * 10);
    for (let x = -des; x < W; x += 14 + Math.floor(s() * 6)) {
      r(x, y - 7, 15 + Math.floor(s() * 6), 7, ['#d4c29a', '#cab78c', '#d9c8a2', '#c6b288'][Math.floor(s() * 4)]!);
      r(x, y - 7, 1, 7, '#a8946a');
      if (s() < 0.3) r(x + 3 + Math.floor(s() * 8), y - 5, 2, 1, '#b8a47a'); // os furinhos do travertino
    }
    r(0, y - 1, W, 1, '#a8946a');
  }
  // os dois arcos (o meio em 24 e em 72): o vão fundo, mais escuro em cima, e as aduelas em volta
  const mola = 2.5; // onde o arco começa (a imposta)
  const raio = 18;
  const raioY = raio * (py / 16);
  for (const [k, mx] of [24, 72].entries()) {
    const yMola = Y(mola);
    for (let y = 0; y < H; y++)
      for (let x = mx - raio; x < mx + raio; x++) {
        const dentro = y >= yMola ? y < Y(0.35) : ((x + 0.5 - mx) / raio) ** 2 + ((y + 0.5 - yMola) / raioY) ** 2 <= 1;
        if (!dentro) continue;
        // o fundo do arco: pedra recuada, escura em cima (a sombra), com as fiadas
        const k2 = Math.max(0, Math.min(1, (y - (yMola - raioY)) / (Y(0.35) - (yMola - raioY))));
        const base = k2 < 0.25 ? '#5e4e38' : k2 < 0.45 ? '#76644a' : k2 < 0.7 ? '#8c7858' : '#9a8662';
        r(x, y, 1, 1, (y % 6 === 0 || (x + Math.floor(y / 6) * 5) % 13 === 0) && k2 > 0.25 ? '#6e5c42' : base);
      }
    // as aduelas: o anel de pedras clara em volta do arco, com as juntas para o centro
    for (let a = 0; a <= 180; a += 1) {
      const rad = (a * Math.PI) / 180;
      for (let e = 0; e < 4; e++) {
        const x = Math.round(mx + Math.cos(rad) * (raio + e));
        const y = Math.round(yMola - Math.sin(rad) * (raioY + e));
        r(x, y, 1, 1, a % 15 === 0 ? '#9c8862' : e === 0 ? '#ece0c2' : '#e0d2b0');
      }
    }
    // a pedra-chave
    r(mx - 2, Math.round(yMola - raioY - 5), 5, 6, '#efe4c8');
    r(mx - 2, Math.round(yMola - raioY + 1), 5, 1, '#9c8862');
    // a imposta (a pedra saliente onde o arco nasce), dos dois lados
    for (const x of [mx - raio - 5, mx + raio - 1]) {
      r(x, yMola - 1, 6, 3, '#eadcbc');
      r(x, yMola + 2, 6, 1, '#7a6848');
    }
    // cada arco com um jeito: um com a argola de ferro e o risco de um gladiador; o outro com a rachadura
    if (k === 0) {
      r(mx - raio - 3, Y(1.5), 2, 3, '#3a3430');
      r(mx - raio - 4, Y(1.5) + 3, 4, 4, '#4a4440');
      r(mx - raio - 3, Y(1.5) + 4, 2, 2, '#9c8862');
      // o desenho riscado na pedra, de quem esperou ali (um bonequinho com escudo)
      const gx = mx + 6;
      const gy = Y(1.3);
      r(gx, gy, 1, 4, '#5a4a36');
      r(gx - 1, gy - 2, 3, 2, '#5a4a36');
      r(gx - 2, gy + 1, 2, 1, '#5a4a36');
      r(gx + 2, gy, 2, 3, '#5a4a36');
      r(gx - 1, gy + 4, 1, 2, '#5a4a36');
      r(gx + 1, gy + 4, 1, 2, '#5a4a36');
    } else {
      let x = mx + 9;
      for (let y = Y(3.8); y < Y(2.9); y++) {
        r(x, y, 1, 1, '#7a6848');
        if (s() < 0.4) x += s() < 0.5 ? 1 : -1;
      }
    }
  }
  // os pilares entre os arcos (no 0 e no 48): a pilastra um pouco mais clara, com a luz de um lado
  for (const px of [0, 48]) {
    for (const x of [px - 6, px + 5]) r((x + W) % W, Y(2.5), 1, Y(0.35) - Y(2.5), '#a8946a');
    r((px - 5 + W) % W, Y(2.5), 2, Y(0.35) - Y(2.5), '#e2d2ae');
  }
  // as manchas escorridas da chuva de séculos (de cima para baixo)
  for (let k = 0; k < 14; k++) {
    const x = Math.floor(s() * W);
    const comp = 6 + Math.floor(s() * 26);
    g.fillStyle = 'rgba(70,52,30,0.22)';
    g.fillRect(x, Y(3.95), 1, comp);
  }
  // a cornija: a faixa saliente clara com a sombra embaixo
  r(0, Y(4.15), W, 3, '#eadcbc');
  r(0, Y(4.15) - 1, W, 1, '#f4ead2');
  r(0, Y(3.98), W, 2, '#6a5a40');
  // em cima da cornija, a pedra na sombra da abóbada
  for (let y = 0; y < Y(4.15); y++) {
    g.fillStyle = `rgba(30,20,10,${0.55 - (y / Y(4.15)) * 0.25})`;
    g.fillRect(0, y, W, 1);
  }
  // o rodapé (a base mais escura e gasta)
  r(0, Y(0.35), W, H - Y(0.35), '#a8946c');
  r(0, Y(0.35), W, 1, '#e2d2ae');
  for (let k = 0; k < 20; k++) r(Math.floor(s() * W), Y(0.3) + Math.floor(s() * 4), 2, 1, '#8a7652');
  return c;
}

const ARCADAS = new Map<string, THREE.MeshBasicMaterial>();
/**
 * O material da parede em arcada: o desenho vai pelo lugar no mundo (a parede comprida mostra os arcos um depois
 * do outro, sem esticar). As faces de cada bloco continuam com a luz delas (a cor de vértice).
 */
export function materialDaArcada(corDaParede: string, alto: number): THREE.MeshBasicMaterial {
  const chave = `${corDaParede}|${alto}`;
  const ja = ARCADAS.get(chave);
  if (ja) return ja;
  const tex = textura(telaDaArcada(alto));
  tex.wrapS = THREE.RepeatWrapping;
  // a cor da parede do cômodo tinge o travertino (o vestiário é mais escuro)
  const c = new THREE.Color(corDaParede);
  const tinta = new THREE.Color(Math.min(1, c.r / COR_DA_PEDRA.r), Math.min(1, c.g / COR_DA_PEDRA.g), Math.min(1, c.b / COR_DA_PEDRA.b));
  const m = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, color: tinta });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
#if defined( USE_INSTANCING ) && defined( USE_MAP )
  {
    vec4 arcP = instanceMatrix * vec4( position, 1.0 );
    float arcU = abs( normal.x ) > 0.5 ? arcP.z : arcP.x;
    vMapUv = vec2( ( arcU - ${FASE.toFixed(1)} ) / ${PERIODO.toFixed(1)}, abs( normal.y ) > 0.5 ? 0.99 : clamp( arcP.y / ${alto.toFixed(3)}, 0.0, 1.0 ) );
  }
#endif`,
    );
  };
  m.customProgramCacheKey = () => `arcada-do-coliseu-${alto}`;
  ARCADAS.set(chave, m);
  return m;
}

// ------------------------------------------------------------------------------------------------ o chão
/**
 * Pinta por cima do chão (depois do desenho da planta): as lajes grandes e gastas de travertino nos cômodos de
 * pedra, o caminho mais claro de tanto pé, a areia que entra pela porta da arena e as setas até ela.
 */
export function pintarChaoDoColiseu(c: CanvasRenderingContext2D, sala: SalaRoma, PX: number) {
  const s = sorteio(sala.w * 31 + sala.h);
  const r = (x: number, y: number, w: number, h: number, f: string) => {
    c.fillStyle = f;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const pisos = sala.pisos ?? [];
  const pisoEm = (x: number, y: number) => pisos.find((p) => x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1);
  const livre = (x: number, y: number) => x >= 0 && y >= 0 && x < sala.w && y < sala.h && sala.grade[y * sala.w + x] !== SALA.PAREDE && sala.grade[y * sala.w + x] !== SALA.NADA;
  // 1) as lajes: retângulos de 1 a 2 quadradinhos, cada uma com o seu tom, a junta escura e as bordas gastas
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      if (!livre(x, y) || pisoEm(x, y)?.tipo !== 'pedra') continue;
      const X = x * PX;
      const Y = y * PX;
      const tom = ['#bfae8a', '#b6a47e', '#c6b692', '#ad9c78', '#bcab86'][Math.floor(s() * 5)]!;
      r(X, Y, PX, PX, tom);
      // a laje comprida: metade das vezes a junta do meio some (vira uma pedra de 2)
      if ((x + y * 3) % 2 === 0) r(X + PX / 2, Y, 1, PX, '#8a7a5a');
      r(X, Y, PX, 1, '#8a7a5a');
      r(X, Y, 1, PX, '#8a7a5a');
      for (let k = 0; k < 4; k++) r(X + 1 + s() * (PX - 3), Y + 1 + s() * (PX - 3), 1 + Math.floor(s() * 2), 1, s() < 0.5 ? '#9c8b68' : '#d2c29e');
      if (s() < 0.12) {
        // uma rachadura
        let cx = X + 2 + s() * (PX - 4);
        for (let k = 0; k < PX - 3; k++) {
          r(cx, Y + 1 + k, 1, 1, '#7a6a4c');
          cx += s() < 0.3 ? (s() < 0.5 ? 1 : -1) : 0;
        }
      }
    }
  // 2) o caminho gasto: no meio de cada galeria (e do átrio até a galeria), a pedra fica mais clara e lisa
  for (const cm of sala.comodos ?? []) {
    if (!/galeria|átrio/.test(cm.nome)) continue;
    const deitada = cm.x1 - cm.x0 >= cm.y1 - cm.y0;
    const mx = ((cm.x0 + cm.x1 + 1) / 2) * PX;
    const my = ((cm.y0 + cm.y1 + 1) / 2) * PX;
    c.fillStyle = 'rgba(255,244,214,0.13)';
    if (deitada) c.fillRect(cm.x0 * PX, my - PX * 0.7, (cm.x1 - cm.x0 + 1) * PX, PX * 1.4);
    else c.fillRect(mx - PX * 0.7, cm.y0 * PX, PX * 1.4, (cm.y1 - cm.y0 + 1) * PX);
  }
  // 3) a areia da arena: espalhada no chão em frente da porta de dentro (a do térreo)
  for (const p of sala.portas ?? []) {
    if (!p.para.andar.startsWith('sala:arena')) continue;
    for (let k = 0; k < 260; k++) {
      const ang = s() * Math.PI;
      const d = Math.sqrt(s()) * 3.2;
      const x = (p.x + 0.5 + Math.cos(ang) * d) * PX;
      const y = (p.y + 1 + Math.sin(ang) * d * 0.9) * PX;
      if (!livre(Math.floor(x / PX), Math.floor(y / PX))) continue;
      r(x, y, 1 + Math.floor(s() * 2), 1, ['#dcc08a', '#e6cc98', '#c8a870'][Math.floor(s() * 3)]!);
    }
  }
  // 4) AS SETAS PINTADAS: da porta da rua até o arco da arena, uma seta amarela a cada dois passos
  const seta = (x: number, y: number) => {
    const X = x * PX + PX / 2;
    const Y = y * PX + 3;
    for (let k = 0; k < 6; k++) r(X - k, Y + k, 2 * k + 1, 1, 'rgba(226,176,64,0.85)');
    r(X - 2, Y + 6, 5, 6, 'rgba(226,176,64,0.85)');
  };
  const ocupado = (x: number, y: number) => sala.moveis.some((m) => x >= m.x && x < m.x + (m.w ?? 1) && y >= m.y && y < m.y + (m.h ?? 1));
  for (const pl of PLACA_DAS_ONDAS.setas) if (sala.id === pl.sala) for (const [x, y] of pl.pontos) if (livre(x, y) && !ocupado(x, y)) seta(x, y);
}

// ------------------------------------------------------------------------------------------------ os enfeites
/** A tela dos enfeites (cartazes, estandartes, jaulas, escadas, armas, placas), 16 pixels por quadradinho. */
const ATLAS = { W: 256, H: 192 };
const BRANCO: Recorte = { x: 0, y: 0, w: 4, h: 4 };
const CARTAZES: Recorte[] = [0, 1, 2, 3].map((i) => ({ x: 8 + i * 26, y: 0, w: 24, h: 34 }));
const ESTANDARTES: Recorte[] = [0, 1, 2].map((i) => ({ x: 116 + i * 18, y: 0, w: 16, h: 48 }));
const JAULA: Recorte = { x: 0, y: 52, w: 36, h: 40 };
const VOMITORIO: Recorte = { x: 40, y: 52, w: 36, h: 48 };
const ARMAS: Recorte[] = [{ x: 80, y: 52, w: 32, h: 32 }, { x: 114, y: 52, w: 32, h: 32 }];
const PLACA_ONDAS: Recorte = { x: 150, y: 52, w: 64, h: 32 };
const PLACA_ARENA: Recorte = { x: 0, y: 104, w: 72, h: 13 };
const NUMEROS = ['XXIII', 'XXIV', 'XXV', 'XXVI', 'LII', 'LIII', 'LIV', 'LXXVI'];
const NUMERO: Recorte[] = NUMEROS.map((_, i) => ({ x: (i % 4) * 34, y: 120 + Math.floor(i / 4) * 12, w: 32, h: 10 }));

const PALAVRAS_DOS_CARTAZES: [string, string][] = [['JOGOS', 'HOJE'], ['LUTA', 'XII'], ['ONDAS', 'GONGO'], ['FERAS', 'NOITE']];

function pintarAtlas(c: CanvasRenderingContext2D) {
  const s = sorteio(5);
  const r = (x: number, y: number, w: number, h: number, f: string) => {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
  };
  r(BRANCO.x, BRANCO.y, BRANCO.w, BRANCO.h, '#ffffff');
  // OS CARTAZES DAS LUTAS: papel de papiro colado, o título em vermelho, dois gladiadores e embaixo o dia
  CARTAZES.forEach((q, i) => {
    r(q.x, q.y, q.w, q.h, '#e6d6ac');
    r(q.x, q.y, q.w, 1, '#c8b47e');
    r(q.x, q.y + q.h - 1, q.w, 1, '#b8a470');
    for (let k = 0; k < 10; k++) r(q.x + Math.floor(s() * q.w), q.y + Math.floor(s() * q.h), 2, 1, '#d4c294');
    const [cima, baixo] = PALAVRAS_DOS_CARTAZES[i]!;
    r(q.x + 1, q.y + 2, q.w - 2, 8, i === 2 ? '#3a5a8a' : '#a8302a');
    escreverPixel(c, cima, q.x + Math.round((q.w - larguraDoTexto(cima)) / 2), q.y + 3, '#f6ecd0');
    // os dois gladiadores de frente um para o outro
    const gl = (x: number, y: number, vira: number, corpo: string) => {
      r(x, y, 3, 3, '#6a4a30');
      r(x - 1, y + 3, 5, 5, corpo);
      r(x, y + 8, 1, 3, '#4a3020');
      r(x + 2, y + 8, 1, 3, '#4a3020');
      r(x + (vira > 0 ? 4 : -3), y + 3, 3, 1, '#8a8a90'); // a espada
      r(x + (vira > 0 ? -3 : 4), y + 2, 2, 5, '#c8862a'); // o escudo
    };
    if (i === 3) {
      // o das feras: o leão
      r(q.x + 6, q.y + 15, 12, 6, '#c8862a');
      r(q.x + 4, q.y + 12, 6, 6, '#8a4a1a');
      r(q.x + 5, q.y + 14, 1, 1, '#140c08');
      r(q.x + 7, q.y + 21, 2, 3, '#a86a2a');
      r(q.x + 15, q.y + 21, 2, 3, '#a86a2a');
      r(q.x + 18, q.y + 14, 3, 1, '#c8862a');
    } else {
      gl(q.x + 5, q.y + 12, 1, i === 1 ? '#3a6ab4' : '#a8302a');
      gl(q.x + 16, q.y + 12, -1, i === 2 ? '#e8e0cc' : '#4a8a4a');
    }
    escreverPixel(c, baixo, q.x + Math.round((q.w - larguraDoTexto(baixo)) / 2), q.y + 26, '#4a3020');
    // as pontas rasgadas (sem papel)
    c.clearRect(q.x, q.y, 2, 1);
    c.clearRect(q.x + q.w - 3, q.y + q.h - 1, 3, 1);
    c.clearRect(q.x + q.w - 1, q.y + q.h - 3, 1, 3);
  });
  // OS ESTANDARTES: pano pendurado da cornija, com a borda dourada, o desenho e a franja
  const panos = ['#9a2a24', '#5a2a6a', '#2a5a7a'];
  ESTANDARTES.forEach((q, i) => {
    r(q.x, q.y, q.w, 3, '#5a3a1e'); // a vara
    r(q.x + 1, q.y + 3, q.w - 2, q.h - 7, panos[i]!);
    r(q.x + 1, q.y + 3, 1, q.h - 7, '#d8a838');
    r(q.x + q.w - 2, q.y + 3, 1, q.h - 7, '#d8a838');
    r(q.x + 2, q.y + 6, q.w - 4, 1, '#d8a838');
    for (let x = q.x + 1; x < q.x + q.w - 1; x += 2) r(x, q.y + q.h - 4, 1, 3 + (x % 4 === 0 ? 1 : 0), '#d8a838'); // a franja
    const cx = q.x + q.w / 2;
    if (i === 0) escreverPixel(c, 'SPQR', q.x + 1, q.y + 10, '#f2c14e');
    if (i === 1) {
      // a coroa de louros
      for (let a = 0; a < 360; a += 30) r(Math.round(cx - 1 + Math.cos((a * Math.PI) / 180) * 4), Math.round(q.y + 16 + Math.sin((a * Math.PI) / 180) * 4), 2, 2, '#7ab04a');
    }
    if (i === 2) {
      // as três marcas dos três: o escudo, a rede e o sol
      r(cx - 2, q.y + 10, 4, 5, '#c84a3a');
      for (let k = 0; k < 3; k++) r(cx - 3 + k * 2, q.y + 18, 1, 5, '#e8e0cc');
      r(cx - 3, q.y + 20, 6, 1, '#e8e0cc');
      r(cx - 2, q.y + 27, 4, 4, '#f2c14e');
    }
    r(cx - 3, q.y + q.h - 14, 6, 1, '#d8a838');
  });
  // A JAULA DAS FERAS (no arco da parede): o fundo escuro, a palha, o leão de olhos acesos, a moldura de pedra
  {
    const q = JAULA;
    const mx = q.x + q.w / 2;
    for (let y = 0; y < q.h; y++)
      for (let x = 0; x < q.w; x++) {
        const dx = x + 0.5 - q.w / 2;
        const arco = y >= 16 || dx * dx + (y - 16) ** 2 <= 16 * 16;
        const moldura = y >= 16 || dx * dx + (y - 16) ** 2 <= 18 * 18;
        if (!moldura) continue;
        if (!arco || x < 2 || x >= q.w - 2) r(q.x + x, q.y + y, 1, 1, (Math.floor(y / 5) + (x < q.w / 2 ? 0 : 1)) % 2 ? '#e0d2b0' : '#cdbb92');
        else r(q.x + x, q.y + y, 1, 1, y < 22 ? '#120c08' : y < 32 ? '#1e140c' : '#2a1c10');
      }
    for (let k = 0; k < 30; k++) r(q.x + 3 + Math.floor(s() * (q.w - 6)), q.y + 33 + Math.floor(s() * 6), 3, 1, s() < 0.5 ? '#8a7030' : '#6a5426'); // a palha
    // o leão deitado no escuro: a juba, o corpo e os olhos
    r(mx - 9, q.y + 22, 8, 8, '#3a240e');
    r(mx - 2, q.y + 26, 12, 5, '#4a3014');
    r(mx - 7, q.y + 24, 2, 1, '#f8d040');
    r(mx - 4, q.y + 24, 2, 1, '#f8d040');
    r(mx - 6, q.y + 27, 2, 1, '#1a0e06');
  }
  // O VOMITÓRIO: o arco com a escada subindo para a arquibancada e a luz lá em cima
  {
    const q = VOMITORIO;
    for (let y = 0; y < q.h; y++)
      for (let x = 0; x < q.w; x++) {
        const dx = x + 0.5 - q.w / 2;
        const arco = y >= 16 || dx * dx + (y - 16) ** 2 <= 15 * 15;
        const moldura = y >= 16 || dx * dx + (y - 16) ** 2 <= 18 * 18;
        if (!moldura) continue;
        if (!arco || x < 3 || x >= q.w - 3) r(q.x + x, q.y + y, 1, 1, (Math.floor(y / 5) + (x < q.w / 2 ? 0 : 1)) % 2 ? '#e0d2b0' : '#cdbb92');
        else {
          // os degraus: de baixo (perto, escuros) para cima (longe, na luz da arquibancada)
          const k = y / q.h;
          const degrau = Math.floor(y / 4) % 2 === 0;
          const cl = k < 0.22 ? '#fff0c0' : k < 0.3 ? '#f2d898' : k < 0.45 ? (degrau ? '#c8a870' : '#a88a58') : k < 0.7 ? (degrau ? '#8a7050' : '#6a5438') : degrau ? '#5a4630' : '#3e2e1e';
          r(q.x + x, q.y + y, 1, 1, cl);
        }
      }
    // a plateia lá em cima, no fim da escada (cabecinhas contra a luz)
    for (let x = q.x + 6; x < q.x + q.w - 6; x += 3) r(x, q.y + 9 + (x % 2), 2, 2, ['#6a3a2a', '#3a2a4a', '#5a4a2a'][x % 3]!);
    // as paredes de dentro, escuras dos lados
    r(q.x + 3, q.y + 20, 3, q.h - 20, '#2a1e14');
    r(q.x + q.w - 6, q.y + 20, 3, q.h - 20, '#2a1e14');
  }
  // AS ARMAS: a prateleira de madeira com as lanças, o escudo redondo e a espada; a outra com o tridente e a rede
  ARMAS.forEach((q, i) => {
    r(q.x, q.y + 6, q.w, 3, '#6a4426');
    r(q.x, q.y + 24, q.w, 3, '#6a4426');
    r(q.x, q.y + 9, q.w, 1, '#3a2414');
    if (i === 0) {
      for (const x of [3, 7, 11]) {
        r(q.x + x, q.y + 2, 1, 29, '#8a5a2a');
        r(q.x + x - 1, q.y, 3, 4, '#b8c0cc');
      }
      r(q.x + 15, q.y + 10, 11, 11, '#a86a2a');
      r(q.x + 16, q.y + 11, 9, 9, '#c8862a');
      r(q.x + 19, q.y + 14, 3, 3, '#f2c14e');
      r(q.x + 28, q.y + 4, 2, 16, '#d8dce4');
      r(q.x + 26, q.y + 20, 6, 2, '#c8a040');
      r(q.x + 28, q.y + 22, 2, 5, '#6a4426');
    } else {
      r(q.x + 4, q.y + 1, 1, 30, '#8a5a2a');
      for (const x of [2, 4, 6]) r(q.x + x, q.y, 1, 5, '#b8c0cc');
      r(q.x + 2, q.y + 4, 5, 1, '#b8c0cc');
      for (let y = 10; y < 24; y += 3) r(q.x + 9, q.y + y, 9, 1, '#c8b890');
      for (let x = 9; x < 19; x += 3) r(q.x + x, q.y + 10, 1, 14, '#c8b890');
      r(q.x + 21, q.y + 8, 8, 13, '#a8302a');
      r(q.x + 21, q.y + 8, 8, 1, '#f2c14e');
      r(q.x + 24, q.y + 12, 2, 5, '#f2c14e');
      r(q.x + 22, q.y + 1, 6, 5, '#b8c0cc');
      r(q.x + 23, q.y + 3, 4, 1, '#3a3430');
    }
  });
  // A PLACA DE MADEIRA: ARENA / AS ONDAS, com a seta para a frente
  {
    const q = PLACA_ONDAS;
    r(q.x, q.y + 2, q.w, q.h - 4, '#3a2414');
    r(q.x + 1, q.y + 3, q.w - 2, q.h - 6, '#7a5030');
    for (let y = q.y + 6; y < q.y + q.h - 4; y += 6) r(q.x + 2, y, q.w - 4, 1, '#6a4426');
    r(q.x + 1, q.y + 3, q.w - 2, 1, '#9a6a40');
    // a seta (para cima: em frente)
    const sx = q.x + 9;
    for (let k = 0; k < 6; k++) r(sx - k, q.y + 6 + k, 2 * k + 1, 1, '#f2c14e');
    r(sx - 2, q.y + 12, 5, 12, '#f2c14e');
    r(sx - 2, q.y + 23, 5, 1, '#b08020');
    escreverPixel(c, 'ARENA', q.x + 20, q.y + 6, '#f6e8c0', 2);
    escreverPixel(c, 'AS ONDAS', q.x + 22, q.y + 19, '#f6e8c0');
    // os pregos
    for (const x of [q.x + 3, q.x + q.w - 4]) r(x, q.y + q.h / 2, 1, 1, '#2a1a10');
  }
  // A PLACA DE PEDRA em cima do arco da arena
  {
    const q = PLACA_ARENA;
    r(q.x, q.y, q.w, q.h, '#e8dcc0');
    r(q.x, q.y + q.h - 1, q.w, 1, '#a8946c');
    r(q.x, q.y, 1, q.h, '#f6eedc');
    const t = 'ARENA - AS ONDAS';
    escreverPixel(c, t, q.x + Math.round((q.w - larguraDoTexto(t)) / 2), q.y + 4, '#5a2a1a');
  }
  // OS NÚMEROS DOS ARCOS (como nas entradas do Coliseu de verdade)
  NUMERO.forEach((q, i) => {
    r(q.x, q.y, q.w, q.h, '#ece2c8');
    r(q.x, q.y + q.h - 1, q.w, 1, '#a8946c');
    escreverPixel(c, NUMEROS[i]!, q.x + Math.round((q.w - larguraDoTexto(NUMEROS[i]!)) / 2), q.y + 2, '#4a3a2a');
  });
}

/** A tela da chama (dois quadros, um do lado do outro) e a do brilho redondo. */
function telaDaChama() {
  const c = tela(16, 16);
  const g = c.getContext('2d');
  if (!g) return c;
  for (const [f, des] of [[0, 0], [8, 1]] as const) {
    const r = (x: number, y: number, w: number, h: number, cl: string) => {
      g.fillStyle = cl;
      g.fillRect(f + x, y, w, h);
    };
    r(2 - des, 4, 4, 4, '#e8582a');
    r(1, 8, 6, 7, '#e8582a');
    r(3 + des, 1, 2, 4, '#f08a2a');
    r(2, 6, 4, 8, '#f8a830');
    r(3, 9, 2, 5, '#fff0a0');
    r(3 - des, 3, 1, 2, '#f8a830');
  }
  return c;
}
export function telaDoBrilho(n = 32) {
  const c = tela(n, n);
  const g = c.getContext('2d');
  if (!g) return c;
  const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, n, n);
  return c;
}

/** A tela dos blocos de pedra (os arcos das portas, a abóbada e o teto): fiadas de travertino, repete. */
function telaDosBlocos() {
  const c = tela(32, 32);
  const g = c.getContext('2d');
  if (!g) return c;
  const s = sorteio(19);
  g.fillStyle = '#c8b690';
  g.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y += 8) {
    const des = (y / 8) % 2 ? 0 : 8;
    for (let x = -16 + des; x < 32; x += 16) {
      g.fillStyle = ['#d0be98', '#c4b28a', '#d8c8a2'][Math.floor(s() * 3)]!;
      g.fillRect(x + 1, y + 1, 15, 7);
    }
    g.fillStyle = '#9a8662';
    g.fillRect(0, y, 32, 1);
    for (let x = des; x < 32; x += 16) g.fillRect(x, y, 1, 8);
  }
  return c;
}

/** Uma parede do cômodo, vista do chão: o quadradinho de chão (x, y) e o lado onde fica a parede. */
interface Face {
  x: number;
  y: number;
  /** Para onde a face olha (para dentro do cômodo). */
  nx: number;
  nz: number;
  /** O meio da face, no chão. */
  cx: number;
  cz: number;
  /** A posição ao longo da parede (x nas paredes de cima e de baixo, y nas dos lados). */
  ao: number;
  /** Sem móvel no chão da frente. */
  livre: boolean;
}

export interface EnfeitesDoColiseu {
  g: THREE.Group;
  /** As chamas tremem (chamado a cada quadro). */
  quadro: (agora: number) => void;
  /** O que desbota quando fica entre a câmera e o gladiador (a placa da coluna). */
  moveis: THREE.Object3D[];
}

/** Os temas de cada cômodo: o que vai nos arcos das paredes. */
type Coisa = 'cartaz' | 'estandarte' | 'jaula' | 'vomitorio' | 'armas';
function temaDo(nome: string): { tochas: boolean; arcos: Coisa[] } | null {
  if (/galeria/.test(nome)) return { tochas: true, arcos: ['cartaz', 'vomitorio', 'estandarte', 'cartaz', 'vomitorio'] };
  if (/átrio/.test(nome)) return { tochas: true, arcos: ['estandarte', 'cartaz'] };
  if (/bilheteria|arauto/.test(nome)) return { tochas: true, arcos: ['cartaz', 'cartaz'] };
  if (/vestiário|descanso/.test(nome)) return { tochas: true, arcos: ['armas', 'cartaz', 'armas'] };
  if (/depósito dos cenários/.test(nome)) return { tochas: true, arcos: ['jaula', 'jaula'] };
  if (/camarote|estandartes/.test(nome)) return { tochas: true, arcos: ['estandarte'] };
  if (/despensa/.test(nome)) return { tochas: true, arcos: [] };
  return null;
}

/**
 * Monta os enfeites do Coliseu num andar dele: os arcos das portas, a abóbada da galeria, o teto, as tochas, os
 * cartazes, as jaulas, as escadas, as armas, as placas e os números. `alto` é a altura da parede.
 */
export function enfeitarColiseu(sala: SalaRoma, alto: number): EnfeitesDoColiseu {
  const g = new THREE.Group();
  g.name = 'enfeites-do-coliseu';
  const { W, H } = ATLAS;
  const atlas = tela(W, H);
  const ca = atlas.getContext('2d');
  if (ca) pintarAtlas(ca);
  const decor = new Malha(W, H);
  const estrutura = new Malha(32, 32);
  const chamas = new Malha(16, 16);
  const pocas = new Malha(32, 32);
  const brilhos: number[] = [];
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
  const parede = (x: number, y: number) => t(x, y) === SALA.PAREDE;
  const ocupado = new Set<number>();
  for (const m of sala.moveis) {
    if (/^(tapete|passadeira)/.test(m.tipo)) continue;
    for (let y = m.y; y < m.y + (m.h ?? 1); y++) for (let x = m.x; x < m.x + (m.w ?? 1); x++) ocupado.add(y * sala.w + x);
  }
  const proprias = sala.paredesDosComodos ?? [];
  const deParedePropria = (x: number, y: number) => proprias.some((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1 && q.estilo !== 'pedra');

  // --- 1) AS FACES de parede de cada cômodo, com o chão livre na frente
  const faces = (cm: NonNullable<SalaRoma['comodos']>[number]): Face[][] => {
    const lados: Face[][] = [[], [], [], []];
    for (let y = cm.y0; y <= cm.y1; y++)
      for (let x = cm.x0; x <= cm.x1; x++) {
        const livre = !ocupado.has(y * sala.w + x);
        if (y === cm.y0 && parede(x, y - 1)) lados[0]!.push({ x, y, nx: 0, nz: 1, cx: x + 0.5, cz: y, ao: x, livre });
        if (y === cm.y1 && parede(x, y + 1)) lados[1]!.push({ x, y, nx: 0, nz: -1, cx: x + 0.5, cz: y + 1, ao: x, livre });
        if (x === cm.x0 && parede(x - 1, y)) lados[2]!.push({ x, y, nx: 1, nz: 0, cx: x, cz: y + 0.5, ao: y, livre });
        if (x === cm.x1 && parede(x + 1, y)) lados[3]!.push({ x, y, nx: -1, nz: 0, cx: x + 1, cz: y + 0.5, ao: y, livre });
      }
    return lados;
  };
  const tochas: [number, number][] = [];
  const tocha = (cx: number, cz: number, nx: number, nz: number) => {
    if (tochas.some(([x, z]) => Math.hypot(x - cx, z - cz) < 1.2)) return;
    tochas.push([cx, cz]);
    const y = 2.15;
    const ferro = cor('#2e2a26');
    const fx = cx + nx * 0.02;
    const fz = cz + nz * 0.02;
    // a plaquinha presa na parede, o braço e o copo de ferro
    const caixa = (a0: number, a1: number, y0: number, y1: number, o0: number, o1: number, c: THREE.Color) => {
      const rx = nz;
      const rz = -nx;
      const xs = [fx + rx * a0 + nx * o0, fx + rx * a1 + nx * o1];
      const zs = [fz + rz * a0 + nz * o0, fz + rz * a1 + nz * o1];
      decor.caixa(Math.min(...xs), y0, Math.min(...zs), Math.max(...xs), y1, Math.max(...zs), BRANCO, c);
    };
    caixa(-0.07, 0.07, y - 0.35, y + 0.05, 0, 0.04, ferro);
    caixa(-0.03, 0.03, y - 0.2, y - 0.14, 0.04, 0.28, ferro);
    caixa(-0.05, 0.05, y - 0.32, y + 0.04, 0.24, 0.34, cor('#5a3a1e'));
    caixa(-0.09, 0.09, y + 0.02, y + 0.1, 0.2, 0.38, ferro);
    // a chama: duas placas cruzadas
    const px = cx + nx * 0.29;
    const pz = cz + nz * 0.29;
    const ch: Recorte = { x: 0, y: 0, w: 8, h: 16 };
    chamas.placa(px, y + 0.3, pz, nx, nz, 0.26, 0.42, ch, cor('#ffffff'));
    chamas.placa(px, y + 0.3, pz, nz, -nx, 0.26, 0.42, ch, cor('#ffffff'));
    brilhos.push(px, y + 0.28, pz);
    // a luz no chão e na parede
    const lx = cx + nx * 0.9;
    const lz = cz + nz * 0.9;
    const R = 1.5;
    pocas.quad([lx - R, 0.025, lz + R], [lx + R, 0.025, lz + R], [lx + R, 0.025, lz - R], [lx - R, 0.025, lz - R], [0, 0, 1, 0, 1, 1, 0, 1], cor('#ff9a40'));
    pocas.placa(cx + nx * 0.03, y - 0.1, cz + nz * 0.03, nx, nz, 2.2, 2.6, { x: 0, y: 0, w: 32, h: 32 }, cor('#ff8a30'));
  };
  /** Uma coisa pendurada num arco da parede (o meio em `ao`, na face). */
  const noArco = (f: Face, ao: number, coisa: Coisa, k: number) => {
    const ax = f.nx === 0 ? ao : f.cx;
    const az = f.nx === 0 ? f.cz : ao;
    const px = ax + f.nx * 0.03;
    const pz = az + f.nz * 0.03;
    const branco = cor('#ffffff');
    if (coisa === 'cartaz') decor.placa(px, 1.75, pz, f.nx, f.nz, 1.2, 1.7, CARTAZES[k % CARTAZES.length]!, branco);
    else if (coisa === 'estandarte') decor.placa(px + f.nx * 0.02, 2.55, pz + f.nz * 0.02, f.nx, f.nz, 0.95, 2.85, ESTANDARTES[k % ESTANDARTES.length]!, branco);
    else if (coisa === 'vomitorio') decor.placa(px, 1.5, pz, f.nx, f.nz, 2.1, 2.8, VOMITORIO, branco);
    else if (coisa === 'armas') {
      decor.placa(px + f.nx * 0.05, 1.35, pz + f.nz * 0.05, f.nx, f.nz, 1.8, 1.8, ARMAS[k % ARMAS.length]!, branco);
    } else if (coisa === 'jaula') {
      decor.placa(px, 1.25, pz, f.nx, f.nz, 2.1, 2.35, JAULA, branco);
      // as barras de ferro de verdade, na frente do vão
      for (let b = -0.75; b <= 0.76; b += 0.25) {
        const bx = ax + f.nz * b + f.nx * 0.1;
        const bz = az - f.nx * b + f.nz * 0.1;
        decor.caixa(bx - 0.035, 0.05, bz - 0.035, bx + 0.035, 2.05, bz + 0.035, BRANCO, cor('#3a3634'));
      }
      // a travessa de cima das barras
      const ao0 = -0.85;
      const ao1 = 0.85;
      const xs = f.nx === 0 ? [ax + ao0, ax + ao1] : [ax + f.nx * 0.06, ax + f.nx * 0.14];
      const zs = f.nx === 0 ? [az + f.nz * 0.06, az + f.nz * 0.14] : [az + ao0, az + ao1];
      decor.caixa(Math.min(...xs), 1.95, Math.min(...zs), Math.max(...xs), 2.05, Math.max(...zs), BRANCO, cor('#3a3634'));
    }
  };

  // as tochas dos dois lados do arco da arena (primeiro: as dos pilares de perto não repetem)
  for (const p of sala.portas ?? []) {
    if (!p.para.andar.startsWith('sala:arena')) continue;
    const [nx, nz] = !parede(p.x, p.y + 1) ? [0, 1] : !parede(p.x, p.y - 1) ? [0, -1] : !parede(p.x + 1, p.y) ? [1, 0] : [-1, 0];
    const cx = p.x + 0.5 + nx * 0.5;
    const cz = p.y + 0.5 + nz * 0.5;
    tocha(cx + nz * 1.45, cz - nx * 1.45, nx, nz);
    tocha(cx - nz * 1.45, cz + nx * 1.45, nx, nz);
  }
  const comodos = sala.comodos ?? [];
  let n = 0;
  for (const cm of comodos) {
    if (deParedePropria(cm.x0, cm.y0)) continue;
    const tema = temaDo(cm.nome);
    if (!tema) continue;
    const lados = faces(cm);
    for (const lado of lados) {
      const por = new Map(lado.map((f) => [f.ao, f]));
      for (const f of lado) {
        const u = f.ao - FASE;
        // as tochas: em um pilar sim, um não (o pilar fica entre dois quadradinhos)
        if (tema.tochas && ((u % 6) + 6) % 6 === 0 && por.has(f.ao - 1)) tocha(f.nx === 0 ? f.ao : f.cx, f.nx === 0 ? f.cz : f.ao, f.nx, f.nz);
        // os arcos: o meio do arco fica no meio do quadradinho do meio (u = 1, 4, 7...)
        if (tema.arcos.length && ((u % 3) + 3) % 3 === 1 && f.livre && por.has(f.ao - 1) && por.has(f.ao + 1)) {
          const coisa = tema.arcos[n % tema.arcos.length]!;
          noArco(f, f.ao + 0.5, coisa, n);
          n++;
        }
      }
    }
  }

  // --- 2) AS PORTAS entre os cômodos: o arco de pedra em cima do vão (e o número dele)
  const dentroDeComodo = (x: number, y: number) => comodos.some((c) => x >= c.x0 && x <= c.x1 && y >= c.y0 && y <= c.y1);
  const ehVao = (x: number, y: number) => {
    const v = t(x, y);
    return (v === SALA.PISO || v === SALA.TAPETE || v === SALA.MOVEL) && !dentroDeComodo(x, y);
  };
  const vistos = new Set<number>();
  const pedra = cor('#e2d4b2');
  const sombraDoArco = cor('#8a7856');
  let numero = 0;
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      if (vistos.has(y * sala.w + x) || !ehVao(x, y)) continue;
      // a porta corre em x (parede deitada) ou em y (parede em pé)?
      // os cômodos ficam em cima e embaixo do vão: a parede corre em x
      const deitada = dentroDeComodo(x, y - 1) && dentroDeComodo(x, y + 1);
      let a0 = deitada ? x : y;
      let a1 = a0;
      while (deitada ? ehVao(a1 + 1, y) : ehVao(x, a1 + 1)) a1++;
      for (let k = a0; k <= a1; k++) vistos.add(deitada ? y * sala.w + k : k * sala.w + x);
      a1 += 1;
      const largura = a1 - a0;
      const mola = 2.0;
      const raio = largura / 2;
      const meio = (a0 + a1) / 2;
      const NS = 10;
      const ponto = (i: number) => {
        const ang = Math.PI - (i / NS) * Math.PI;
        return [meio + Math.cos(ang) * raio, mola + Math.sin(ang) * raio] as const;
      };
      // as duas faces do arco (cada uma virada para o seu cômodo) e o intradorso (o de baixo do arco)
      for (const lado of [0, 1]) {
        const p = deitada ? (lado ? y + 1 : y) : lado ? x + 1 : x;
        const P = (a: number, h: number): readonly [number, number, number] => (deitada ? [a, h, p] : [p, h, a]);
        for (let i = 0; i < NS; i++) {
          const [a, h] = ponto(i);
          const [b, h2] = ponto(i + 1);
          const uv = [a / 2, h / 2, b / 2, h2 / 2, b / 2, alto / 2, a / 2, alto / 2] as const;
          // cada face com a frente para fora do vão: no lado 1 a ordem vira
          const olhaMais = lado === 1;
          const frente = deitada ? olhaMais : !olhaMais;
          if (frente) estrutura.quad(P(a, h), P(b, h2), P(b, alto), P(a, alto), uv, pedra);
          else estrutura.quad(P(b, h2), P(a, h), P(a, alto), P(b, alto), [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]], pedra);
        }
      }
      for (let i = 0; i < NS; i++) {
        const [a, h] = ponto(i);
        const [b, h2] = ponto(i + 1);
        const p0 = deitada ? y : x;
        const p1 = p0 + 1;
        const P = (aa: number, hh: number, pp: number): readonly [number, number, number] => (deitada ? [aa, hh, pp] : [pp, hh, aa]);
        const uv = [0, a / 2, 0.5, a / 2, 0.5, b / 2, 0, b / 2] as const;
        if (deitada) estrutura.quad(P(a, h, p1), P(a, h, p0), P(b, h2, p0), P(b, h2, p1), uv, sombraDoArco);
        else estrutura.quad(P(a, h, p0), P(a, h, p1), P(b, h2, p1), P(b, h2, p0), uv, sombraDoArco);
      }
      // o número romano em cima de cada porta (dos dois lados), menos onde vai a placa da arena
      const placaAqui = PLACA_DAS_ONDAS.portas.find((q) => q.sala === sala.id && (deitada ? q.y === y && q.x >= a0 && q.x < a1 : q.x === x && q.y >= a0 && q.y < a1));
      for (const lado of [0, 1]) {
        const p = deitada ? (lado ? y + 1 : y) : lado ? x + 1 : x;
        const sinal = lado ? 1 : -1;
        const nx = deitada ? 0 : sinal;
        const nz = deitada ? sinal : 0;
        const cx = deitada ? meio : p + nx * 0.02;
        const cz = deitada ? p + nz * 0.02 : meio;
        const h = Math.min(alto - 0.35, mola + raio + 0.42);
        if (placaAqui && placaAqui.lado === lado) decor.placa(cx, h + 0.1, cz, nx, nz, 3, 0.55, PLACA_ARENA, cor('#ffffff'));
        else decor.placa(cx, h, cz, nx, nz, 1.3, 0.4, NUMERO[numero % NUMERO.length]!, cor('#ffffff'));
      }
      numero++;
    }

  // --- 3) A PLACA DA ARENA em cima do arco de dentro (a porta da arena, na galeria) e a placa de madeira na coluna
  for (const p of sala.portas ?? []) {
    if (!p.para.andar.startsWith('sala:arena')) continue;
    // a face da parede da porta, virada para o chão de onde se chega
    const [nx, nz] = !parede(p.x, p.y + 1) ? [0, 1] : !parede(p.x, p.y - 1) ? [0, -1] : !parede(p.x + 1, p.y) ? [1, 0] : [-1, 0];
    // a plaquinha pendurada no alto do arco, com as duas correntes (dá para ler chegando na porta)
    const px = p.x + 0.5 + nx * 0.62;
    const pz = p.y + 0.5 + nz * 0.62;
    decor.placa(px, 2.22, pz, nx, nz, 1.15, 0.21, PLACA_ARENA, cor('#ffffff'));
    for (const lado of [-0.45, 0.45]) {
      const qx = px + nz * lado;
      const qz = pz - nx * lado;
      decor.caixa(qx - 0.015, 2.32, qz - 0.015, qx + 0.015, 2.47, qz + 0.015, BRANCO, cor('#3a3430'));
    }
  }
  const placas = new Malha(W, H);
  for (const pl of PLACA_DAS_ONDAS.colunas) {
    if (pl.sala !== sala.id) continue;
    // a placa de madeira pregada na coluna, virada para quem entra (o sul), com a seta para a frente
    placas.placa(pl.x + 0.5, 1.75, pl.y + 0.5 + 0.36, 0, 1, 1.7, 0.85, PLACA_ONDAS, cor('#ffffff'));
    placas.caixa(pl.x + 0.5 - 0.84, 1.3, pl.y + 0.5 + 0.3, pl.x + 0.5 + 0.84, 2.2, pl.y + 0.5 + 0.35, BRANCO, cor('#3a2414'));
  }

  // --- 4) O TETO de cada cômodo e a ABÓBADA da galeria (só a face de baixo: de cima, a câmera vê através)
  const teto = cor('#5a4a38');
  for (const cm of comodos) {
    const x0 = cm.x0;
    const x1 = cm.x1 + 1;
    const z0 = cm.y0;
    const z1 = cm.y1 + 1;
    const galeria = /galeria/.test(cm.nome) && Math.min(x1 - x0, z1 - z0) <= 3;
    if (!galeria) {
      const h = alto - 0.04;
      estrutura.quad([x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], [x0 / 2, z0 / 2, x1 / 2, z0 / 2, x1 / 2, z1 / 2, x0 / 2, z1 / 2], teto);
      continue;
    }
    // a abóbada rebaixada: nasce na cornija (4,0) e sobe meio quadradinho no meio
    const deitada = x1 - x0 > z1 - z0;
    const larg = deitada ? z1 - z0 : x1 - x0;
    const flecha = 0.5;
    const R = ((larg / 2) ** 2 + flecha ** 2) / (2 * flecha);
    const base = Math.min(alto - 0.1, 4.0) + flecha - R;
    const meio = deitada ? (z0 + z1) / 2 : (x0 + x1) / 2;
    const meia = Math.asin(larg / 2 / R);
    const NS = 8;
    const [c0, c1] = deitada ? [x0, x1] : [z0, z1];
    for (let i = 0; i < NS; i++) {
      const a = -meia + (i / NS) * 2 * meia;
      const b = -meia + ((i + 1) / NS) * 2 * meia;
      const pa = [meio + Math.sin(a) * R, base + Math.cos(a) * R] as const;
      const pb = [meio + Math.sin(b) * R, base + Math.cos(b) * R] as const;
      const luz = teto.clone().multiplyScalar(0.85 + 0.3 * Math.cos(a * 2));
      const P = (c: number, p: readonly [number, number]): readonly [number, number, number] => (deitada ? [c, p[1], p[0]] : [p[0], p[1], c]);
      const uv = [c0 / 2, i / 4, c1 / 2, i / 4, c1 / 2, (i + 1) / 4, c0 / 2, (i + 1) / 4] as const;
      // virada para baixo (para dentro da abóbada)
      if (deitada) estrutura.quad(P(c0, pa), P(c1, pa), P(c1, pb), P(c0, pb), uv, luz);
      else estrutura.quad(P(c1, pa), P(c0, pa), P(c0, pb), P(c1, pb), uv, luz);
      // as nervuras (os arcos de reforço), um em cada pilar
      for (let c = Math.ceil((c0 - FASE) / 3) * 3 + FASE; c < c1; c += 3) {
        if (c <= c0) continue;
        const dz = 0.06;
        const pa2 = [meio + Math.sin(a) * (R - dz), base + Math.cos(a) * (R - dz)] as const;
        const pb2 = [meio + Math.sin(b) * (R - dz), base + Math.cos(b) * (R - dz)] as const;
        const claro = pedra.clone().multiplyScalar(0.8);
        if (deitada) estrutura.quad(P(c - 0.2, pa2), P(c + 0.2, pa2), P(c + 0.2, pb2), P(c - 0.2, pb2), [0, 0, 0.4, 0, 0.4, 0.25, 0, 0.25], claro);
        else estrutura.quad(P(c + 0.2, pa2), P(c - 0.2, pa2), P(c - 0.2, pb2), P(c + 0.2, pb2), [0, 0, 0.4, 0, 0.4, 0.25, 0, 0.25], claro);
      }
    }
  }

  // --- as malhas
  const texBlocos = textura(telaDosBlocos());
  texBlocos.wrapS = THREE.RepeatWrapping;
  texBlocos.wrapT = THREE.RepeatWrapping;
  if (!estrutura.vazia) {
    const m = new THREE.Mesh(estrutura.geometria(), new THREE.MeshBasicMaterial({ map: texBlocos, vertexColors: true }));
    m.name = 'arcos-e-teto';
    g.add(m);
  }
  const matAtlas = new THREE.MeshBasicMaterial({ map: textura(atlas), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
  if (!decor.vazia) {
    const m = new THREE.Mesh(decor.geometria(), matAtlas);
    m.name = 'enfeites';
    g.add(m);
  }
  // a placa da coluna fica à parte: ela desbota quando fica entre a câmera e o gladiador (como os móveis)
  const moveis: THREE.Object3D[] = [];
  if (!placas.vazia) {
    const m = new THREE.Mesh(placas.geometria(), matAtlas.clone());
    m.name = 'placa-das-ondas';
    g.add(m);
    moveis.push(m);
  }
  const texChama = textura(telaDaChama());
  texChama.wrapS = THREE.RepeatWrapping;
  texChama.repeat.set(0.5, 1);
  let matBrilho: THREE.PointsMaterial | null = null;
  if (!chamas.vazia) {
    const m = new THREE.Mesh(chamas.geometria(), new THREE.MeshBasicMaterial({ map: texChama, alphaTest: 0.5, side: THREE.DoubleSide }));
    m.name = 'chamas';
    g.add(m);
    const brilho = textura(telaDoBrilho());
    const pocasM = new THREE.Mesh(pocas.geometria(), new THREE.MeshBasicMaterial({ map: brilho, vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
    pocasM.name = 'luz-das-tochas';
    pocasM.renderOrder = 2;
    g.add(pocasM);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(brilhos, 3));
    matBrilho = new THREE.PointsMaterial({ map: brilho, color: '#ffb060', size: 1.1, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, matBrilho);
    pts.name = 'brilho-das-tochas';
    pts.renderOrder = 3;
    g.add(pts);
  }
  let antes = 0;
  const quadro = (agora: number) => {
    if (agora - antes < 90) return;
    antes = agora;
    texChama.offset.x = Math.floor(agora / 130) % 2 ? 0.5 : 0;
    if (matBrilho) matBrilho.opacity = 0.55 + 0.08 * Math.sin(agora * 0.011) + 0.05 * Math.sin(agora * 0.037);
  };
  return { g, quadro, moveis };
}
