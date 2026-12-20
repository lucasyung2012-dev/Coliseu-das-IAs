import { useEffect, useRef, useState } from 'react';
import { dica } from '@/ui/toque';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import { IAS } from '@/game/personagens';
import { prefereMenosMovimento } from '@/ui/movimento';
import { desbloquear, tocar } from '@/ui/som';

/**
 * Abertura do app (refeita em 18/12/2026, pedido do Lucas): aparece SEMPRE ao abrir o
 * jogo, e dois toques seguidos pulam. Roma do futuro à noite:
 *   0,0 s  a câmera passa por cima da cidade (prédios em camadas) até parar no Coliseu
 *   1,8 s  o olho vermelho do Censor abre no céu e varre a cidade; as janelas que o feixe
 *          toca se apagam (ele "censura" a cidade)
 *   3,8 s  três estrelas aparecem (as cores de Cassius, Octavius e Helios), o olho se assusta
 *   4,4 s  as estrelas caem na arena; clarão, a tela treme, o olho fecha
 *   5,2 s  os três gladiadores estão na arena
 *   6,0 s  linhas douradas de circuito correm pelas bordas e montam o título
 *   8,0 s  TOQUE PARA ENTRAR
 * Tudo em pixel, desenhado por código num canvas pequeno e ampliado sem borrar.
 */
const CHAVE_FERRAMENTA = 'coliseu.abertura.vista'; // só as ferramentas de foto/trailer põem isto
const FIM = 8000; // tempo da CENA (os marcos acima); no relógio de verdade a abertura dura FIM + ESTICA_CIDADE
// 19/12/2026 (Lucas): a cidade passando dura 3 s de verdade em vez de 1,7 s, para caber a
// repetição do violão dele antes da quebra no Coliseu. Só esse trecho fica mais lento.
const CIDADE_CENA = 1700;
const CIDADE_REAL = 3000;
const ESTICA_CIDADE = CIDADE_REAL - CIDADE_CENA;
const tempoDaCena = (real: number) => (real < CIDADE_REAL ? (real * CIDADE_CENA) / CIDADE_REAL : real - ESTICA_CIDADE);
// (20/12/2026, o Pedro: "precisou de 2 toques, o primeiro não fez nada") 380 -> 700 ms, e o primeiro toque avisa
const DOIS_TOQUES_MS = 700;
const TITULO = ['COLISEU', 'DAS IAS'];

export function precisaAbertura(): boolean {
  if (import.meta.env.MODE === 'test') return false;
  try {
    return sessionStorage.getItem(CHAVE_FERRAMENTA) !== '1';
  } catch {
    return true;
  }
}

// ---------- desenho ----------

// O Coliseu em pixel: ático com janelinhas, três andares de arcos e o muro quebrado à direita.
function desenharColiseu(): string[] {
  const largura = 80;
  const linhas: string[] = [];
  const andar = (altura: number, passo: number, janela: boolean) => {
    linhas.push('K'.repeat(largura));
    linhas.push('P'.repeat(largura));
    for (let y = 0; y < altura; y++) {
      let l = '';
      for (let x = 0; x < largura; x++) {
        const m = x % passo;
        const dist = Math.abs(m + 0.5 - passo / 2);
        const raio = passo / 2 - 1.5;
        const dentro = janela ? y >= 1 && y <= 2 && dist < 1 : y === 0 ? dist < raio - 1 : dist < raio;
        l += dentro ? 'a' : m === 0 ? 'p' : 'P';
      }
      linhas.push(l);
    }
  };
  andar(4, 5, true);
  andar(6, 6, false);
  andar(6, 6, false);
  andar(7, 6, false);
  linhas.push('K'.repeat(largura));
  return linhas.map((l, y) =>
    [...l]
      .map((c, x) => {
        const corte = x < 56 ? 0 : Math.min(16, Math.round((x - 56) * 0.9) + ((x * 7) % 3));
        if (y < corte) return '.';
        if (c === 'P' && (x < 6 || x > largura - 7)) return 'Q';
        return c;
      })
      .join(''),
  );
}
const COLISEU = desenharColiseu();
const COR_COLISEU: Record<string, string> = { K: '#140c22', P: '#d9b48a', p: '#8a6448', Q: '#a07a58', a: '#2a1240' };
const COR_ESTRELA = ['rgb(240 140 80)', 'rgb(64 220 170)', 'rgb(110 150 255)']; // Cassius, Octavius, Helios

// número "aleatório" fixo, para a cidade não mudar a cada quadro
function semente(n: number) {
  let s = n * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
type Predio = { x: number; l: number; a: number; tipo: 'casa' | 'coluna' | 'arco' | 'cipreste' | 'torre'; janelas: [number, number][] };
function fazerCamada(seed: number, largura: number, alturaMax: number, tipos: Predio['tipo'][]): Predio[] {
  const r = semente(seed);
  const lista: Predio[] = [];
  let x = 0;
  while (x < largura) {
    const tipo = tipos[Math.floor(r() * tipos.length)] ?? 'casa';
    const l = tipo === 'cipreste' ? 4 + Math.floor(r() * 2) : tipo === 'coluna' ? 10 : tipo === 'arco' ? 22 : 10 + Math.floor(r() * 14);
    const a = tipo === 'cipreste' ? alturaMax * (0.5 + r() * 0.4) : tipo === 'arco' ? alturaMax * 0.55 : alturaMax * (0.35 + r() * 0.65);
    const janelas: [number, number][] = [];
    if (tipo === 'casa' || tipo === 'torre') for (let jy = 3; jy < a - 3; jy += 4) for (let jx = 2; jx < l - 2; jx += 4) if (r() < 0.55) janelas.push([jx, jy]);
    lista.push({ x, l, a: Math.round(a), tipo, janelas });
    x += l + Math.floor(r() * 4);
  }
  return lista;
}
const LARGURA_CIDADE = 900;
const CAMADAS = [
  { predios: fazerCamada(3, LARGURA_CIDADE, 34, ['casa', 'torre', 'cipreste']), cor: '#2a1a4a', janela: '#7a5aa8', vel: 0.35 },
  { predios: fazerCamada(7, LARGURA_CIDADE, 30, ['casa', 'arco', 'coluna', 'casa', 'cipreste']), cor: '#1d1236', janela: '#ffcf6a', vel: 0.6 },
  { predios: fazerCamada(11, LARGURA_CIDADE, 22, ['casa', 'cipreste', 'casa', 'cipreste']), cor: '#120a22', janela: '#ffb84a', vel: 1 },
];

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const entre = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export type Geo = { W: number; H: number; chao: number; cs: number; colX: number; colY: number; olhoX: number; olhoY: number; quedaX: number[]; alvoY: number };
export function geometria(W: number, H: number, alvoY: number): Geo {
  const deitado = W > H;
  const chao = deitado ? H - Math.max(8, Math.round(H * 0.07)) : Math.round(H * 0.68);
  const cs = Math.max(1, Math.floor(Math.min((W * (deitado ? 0.62 : 1.2)) / 80, (H * 0.5) / COLISEU.length)));
  const colX = Math.round(W / 2 - (80 * cs) / 2);
  const colY = chao - COLISEU.length * cs;
  const olhoX = Math.round(W / 2);
  const olhoY = Math.round(deitado ? Math.max(14, colY * 0.42) : Math.max(alvoY + 40, colY * 0.62));
  const quedaX = [-0.22, 0, 0.22].map((f) => Math.round(W / 2 + f * 80 * cs));
  return { W, H, chao, cs, colX, colY, olhoX, olhoY, quedaX, alvoY };
}

export function desenhar(c: CanvasRenderingContext2D, g: Geo, t: number) {
  const { W, H, chao, cs, colX, colY, olhoX, olhoY } = g;
  // tremor do impacto das estrelas
  const tremor = t > 4870 && t < 5700 ? Math.round(Math.sin(t * 0.09) * 4 * (1 - entre(t, 4870, 5700))) : 0;
  c.save();
  c.translate(tremor, 0);

  // céu em faixas (pixel, sem gradiente liso)
  const faixas = ['#070414', '#0c0720', '#120a2e', '#1c0f3a', '#2a1446', '#3a1a4a', '#4a1f48', '#5a2a3a'];
  const fh = Math.ceil(chao / faixas.length);
  faixas.forEach((cor, i) => {
    c.fillStyle = cor;
    c.fillRect(-4, i * fh, W + 8, fh + 1);
  });
  // estrelas do céu
  const r = semente(99);
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(r() * W),
      y = Math.floor(r() * chao * 0.7),
      fase = r() * 6;
    const brilho = 0.35 + 0.65 * Math.abs(Math.sin(t / 700 + fase));
    c.fillStyle = `rgba(255,255,255,${brilho.toFixed(2)})`;
    c.fillRect(x, y, 1, 1);
  }

  // a câmera passa pela cidade: as camadas andam e param
  const voo = 1 - ease(t / 2600);
  const feixe = feixeDoCensor(g, t);
  CAMADAS.forEach((cam, ci) => {
    const base = chao - (ci === 0 ? 14 : ci === 1 ? 6 : 0);
    const desl = Math.round(voo * (LARGURA_CIDADE - W) * cam.vel);
    for (const p of cam.predios) {
      const x = p.x - desl - Math.round((LARGURA_CIDADE - W) / 2);
      if (x + p.l < -2 || x > W + 2) continue;
      // o Coliseu fica livre no meio quando a câmera para
      c.fillStyle = cam.cor;
      const topo = base - p.a;
      if (p.tipo === 'cipreste') {
        for (let y = 0; y < p.a; y++) {
          const w = Math.max(1, Math.round((p.l * (y + 2)) / (p.a + 2)));
          c.fillRect(x + Math.round((p.l - w) / 2), topo + y, w, 1);
        }
      } else if (p.tipo === 'arco') {
        c.fillRect(x, topo, p.l, 3);
        for (let k = 0; k < p.l; k += 6) c.fillRect(x + k, topo, 2, p.a);
      } else if (p.tipo === 'coluna') {
        c.fillRect(x + 1, topo, p.l - 2, 2);
        for (let k = 2; k < p.l - 2; k += 3) c.fillRect(x + k, topo + 2, 1, p.a - 2);
        c.fillRect(x, topo - 3, p.l, 3);
      } else {
        c.fillRect(x, topo, p.l, p.a);
        if (p.tipo === 'torre') c.fillRect(x + Math.floor(p.l / 2) - 1, topo - 4, 2, 4);
        for (const [jx, jy] of p.janelas) {
          const wx = x + jx,
            wy = topo + jy;
          const apagada = feixe.apagou(wx);
          c.fillStyle = apagada ? cam.cor : cam.janela;
          if (!apagada) c.fillRect(wx, wy, 1, 2);
        }
        c.fillStyle = cam.cor;
      }
    }
  });

  // o Coliseu sobe da cidade enquanto a câmera chega
  const sobe = Math.round((1 - ease(entre(t, 900, 2800))) * (COLISEU.length * cs + 10));
  for (let y = 0; y < COLISEU.length; y++) {
    const linha = COLISEU[y] ?? '';
    for (let x = 0; x < linha.length; x++) {
      const ch = linha[x] ?? '.';
      if (ch === '.') continue;
      let cor = COR_COLISEU[ch] ?? '#000';
      // os arcos se acendem por dentro depois que as estrelas caem
      if (ch === 'a' && t > 4900) cor = (x + y) % 7 === 0 ? '#ffcf6a' : '#3a1a56';
      c.fillStyle = cor;
      c.fillRect(colX + x * cs, colY + y * cs + sobe, cs, cs);
    }
  }
  // chão
  c.fillStyle = '#5a3a22';
  c.fillRect(-4, chao, W + 8, H - chao);
  c.fillStyle = '#8a6448';
  c.fillRect(-4, chao, W + 8, 1);
  // a areia da arena em pedras (aparece mais quando o celular está em pé)
  for (let y = chao + 4, k = 0; y < H; y += 4 + k, k++) {
    c.fillStyle = '#4a2f1c';
    c.fillRect(-4, y, W + 8, 1);
    const passo = 10 + k * 4;
    for (let x = (k % 2) * (passo / 2); x < W; x += passo) c.fillRect(Math.round(x), y, 1, 4 + k);
  }

  // feixe vermelho do Censor
  if (feixe.ativo) {
    c.fillStyle = 'rgba(255,40,40,0.24)';
    c.beginPath();
    c.moveTo(olhoX, olhoY);
    c.lineTo(feixe.x - 18, chao);
    c.lineTo(feixe.x + 18, chao);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,80,80,0.5)';
    c.fillRect(feixe.x - 18, chao - 1, 36, 1);
  }
  desenharOlho(c, g, t);
  desenharEstrelas(c, g, t);
  desenharImpacto(c, g, t);

  // circuitos dourados nas bordas
  desenharCircuitos(c, g, t);
  c.restore();

  // clarão do impacto
  if (t > 4750 && t < 5600) {
    const a = t < 4900 ? entre(t, 4750, 4900) : 1 - entre(t, 4900, 5600);
    c.fillStyle = `rgba(255,248,220,${(a * 0.85).toFixed(2)})`;
    c.fillRect(0, 0, W, H);
  }
}

function feixeDoCensor(g: Geo, t: number) {
  const ativo = t > 2400 && t < 3900;
  const p = entre(t, 2400, 3800);
  const x = Math.round(g.W * 0.08 + (g.W * 0.84) * (0.5 - 0.5 * Math.cos(p * Math.PI)));
  return {
    ativo,
    x,
    // as janelas que o feixe já varreu ficam apagadas até as estrelas caírem
    apagou: (wx: number) => t >= 2400 && t <= 4900 && wx < x + 18,
  };
}

function desenharOlho(c: CanvasRenderingContext2D, g: Geo, t: number) {
  if (t < 1800 || t > 5900) return;
  const abre = t < 2400 ? entre(t, 1800, 2400) : t > 5000 ? 1 - entre(t, 5000, 5800) : 1;
  const { olhoX: x, olhoY: y } = g;
  const rx = 13,
    ry = Math.max(1, Math.round(6 * abre));
  // casca de metal
  c.fillStyle = '#2a2436';
  c.beginPath();
  c.ellipse(x, y, rx + 3, ry + 3, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#5a5470';
  c.fillRect(x - rx - 3, y, 2 * rx + 6, 1);
  if (abre < 0.15) return;
  // íris vermelha que brilha
  c.fillStyle = '#ff2a2a';
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  // a pupila segue o feixe; com as estrelas, ela olha para cima, assustada
  const p = entre(t, 2400, 3800);
  let px = Math.round((p - 0.5) * 10);
  let py = 0;
  if (t > 3800) {
    px = Math.round(Math.sin(t / 60) * 3);
    py = -Math.min(ry - 1, 2);
  }
  c.fillStyle = '#1a0408';
  c.fillRect(x + px - 2, y + py - Math.min(ry, 3), 4, Math.min(ry, 3) * 2);
  c.fillStyle = '#ffd0d0';
  c.fillRect(x + px + 1, y + py - Math.min(ry, 3), 1, 1);
}

function desenharEstrelas(c: CanvasRenderingContext2D, g: Geo, t: number) {
  if (t < 3800 || t > 5100) return;
  const ceu = [g.W * 0.2, g.W * 0.5, g.W * 0.8];
  for (let i = 0; i < 3; i++) {
    const cai = ease(entre(t, 4300 + i * 120, 4850));
    const x0 = ceu[i] ?? 0,
      y0 = 8 + (i % 2) * 6;
    const x1 = g.quedaX[i] ?? 0,
      y1 = g.chao - 6;
    const x = Math.round(x0 + (x1 - x0) * cai),
      y = Math.round(y0 + (y1 - y0) * cai);
    // rastro: grosso, afinando, com faíscas soltas (18/12/2026: o momento mais marcante da abertura)
    if (cai > 0 && cai < 1) {
      const cor = COR_ESTRELA[i] ?? '#fff';
      for (let k = 0; k < 4; k++) {
        c.strokeStyle = k === 3 ? '#ffffff' : cor;
        c.globalAlpha = 0.25 + k * 0.18;
        c.lineWidth = 7 - k * 2;
        c.beginPath();
        c.moveTo(x, y);
        const f = 0.45 - k * 0.09;
        c.lineTo(x - (x1 - x0) * f, y - (y1 - y0) * f);
        c.stroke();
      }
      c.globalAlpha = 1;
      const r = semente(i * 31 + Math.floor(t / 40));
      for (let k = 0; k < 6; k++) {
        const b = r() * 0.4;
        c.fillStyle = r() > 0.5 ? '#ffffff' : cor;
        c.fillRect(Math.round(x - (x1 - x0) * b + (r() - 0.5) * 8), Math.round(y - (y1 - y0) * b + (r() - 0.5) * 8), 1, 1);
      }
    }
    const pulso = 3 + Math.round(cai * 5) + Math.round(Math.abs(Math.sin(t / 120 + i)) * 2);
    c.fillStyle = COR_ESTRELA[i] ?? '#fff';
    c.fillRect(x - pulso, y, 2 * pulso + 1, 1);
    c.fillRect(x, y - pulso, 1, 2 * pulso + 1);
    c.fillRect(x - 1, y - 1, 3, 3);
    c.globalAlpha = 0.5;
    c.fillRect(x - 2, y - 2, 1, 1);
    c.fillRect(x + 2, y - 2, 1, 1);
    c.fillRect(x - 2, y + 2, 1, 1);
    c.fillRect(x + 2, y + 2, 1, 1);
    c.globalAlpha = 1;
    c.fillStyle = '#ffffff';
    c.fillRect(x, y, 1, 1);
  }
}

/** A chegada das estrelas: colunas de luz nas cores dos três, onda de choque no chão e poeira. */
function desenharImpacto(c: CanvasRenderingContext2D, g: Geo, t: number) {
  if (t < 4800 || t > 6200) return;
  for (let i = 0; i < 3; i++) {
    const x = g.quedaX[i] ?? 0;
    const cor = COR_ESTRELA[i] ?? '#fff';
    const k = entre(t, 4850 + i * 40, 6000);
    // coluna de luz do céu até o chão (some devagar)
    if (k < 0.5) {
      const a = (1 - k * 2) * 0.55;
      const w = Math.round(3 + (1 - k * 2) * 5);
      c.globalAlpha = a;
      c.fillStyle = cor;
      c.fillRect(x - w, 0, w * 2 + 1, g.chao);
      c.fillStyle = '#ffffff';
      c.fillRect(x - 1, 0, 3, g.chao);
      c.globalAlpha = 1;
    }
    // onda de choque: um anel achatado que abre no chão
    const raio = Math.round(4 + ease(k) * g.W * 0.18);
    c.globalAlpha = 1 - k;
    c.strokeStyle = cor;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, g.chao, raio, Math.max(1, raio * 0.18), 0, 0, Math.PI * 2);
    c.stroke();
    // poeira e pedrinhas voando
    const r = semente(i * 7 + 3);
    for (let n = 0; n < 14; n++) {
      const ang = Math.PI * (0.1 + r() * 0.8);
      const v = 10 + r() * 26;
      const px = x + Math.cos(ang) * v * k * 2 * (r() > 0.5 ? 1 : -1);
      const py = g.chao - Math.sin(ang) * v * k * 2 + k * k * 40;
      if (py > g.chao) continue;
      c.fillStyle = n % 3 ? '#c8a070' : cor;
      c.fillRect(Math.round(px), Math.round(py), 1 + (n % 2), 1 + (n % 2));
    }
    c.globalAlpha = 1;
  }
}

function desenharCircuitos(c: CanvasRenderingContext2D, g: Geo, t: number) {
  if (t < 6000) return;
  const p = ease(entre(t, 6000, 7400));
  const { W } = g;
  const alvoY = g.alvoY;
  // quatro caminhos em ângulo reto, das bordas até o título
  const caminhos: [number, number][][] = [
    [[0, 6], [Math.round(W * 0.18), 6], [Math.round(W * 0.18), alvoY], [Math.round(W * 0.3), alvoY]],
    [[W, 6], [Math.round(W * 0.82), 6], [Math.round(W * 0.82), alvoY], [Math.round(W * 0.7), alvoY]],
    [[0, alvoY + 14], [Math.round(W * 0.1), alvoY + 14], [Math.round(W * 0.1), alvoY + 4], [Math.round(W * 0.28), alvoY + 4]],
    [[W, alvoY + 14], [Math.round(W * 0.9), alvoY + 14], [Math.round(W * 0.9), alvoY + 4], [Math.round(W * 0.72), alvoY + 4]],
  ];
  const brilho = t > 7400 ? 0.55 + 0.45 * Math.abs(Math.sin(t / 500)) : 1;
  c.fillStyle = `rgba(242,193,78,${brilho.toFixed(2)})`;
  for (const cam of caminhos) {
    let total = 0;
    const pt0 = (i: number): [number, number] => cam[i] ?? [0, 0];
    const seg = cam.slice(1).map((pt, i) => {
      const l = Math.abs(pt[0] - pt0(i)[0]) + Math.abs(pt[1] - pt0(i)[1]);
      total += l;
      return l;
    });
    let resta = total * p;
    for (let i = 0; i < seg.length && resta > 0; i++) {
      const [ax, ay] = pt0(i),
        [bx, by] = pt0(i + 1);
      const sl = seg[i] ?? 1;
      const f = Math.min(1, resta / sl);
      const ex = Math.round(ax + (bx - ax) * f),
        ey = Math.round(ay + (by - ay) * f);
      c.fillRect(Math.min(ax, ex), Math.min(ay, ey), Math.abs(ex - ax) + 1, Math.abs(ey - ay) + 1);
      c.fillRect(ax - 1, ay - 1, 3, 3);
      resta -= sl;
      if (f < 1) {
        c.fillStyle = '#fff6c8';
        c.fillRect(ex - 1, ey - 1, 3, 3);
        c.fillStyle = `rgba(242,193,78,${brilho.toFixed(2)})`;
      }
    }
  }
}

// ---------- componente ----------

export default function AberturaApp({ onFim }: { onFim: () => void }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const [t, setT] = useState(() => (prefereMenosMovimento() ? FIM : 0));
  const [saindo, setSaindo] = useState(false);
  const [layout, setLayout] = useState({ chao: 7, largura: 62 });
  const ultimoToque = useRef(-Infinity);
  // tocou uma vez antes do fim: o aviso de baixo acende ("TOQUE DE NOVO PARA PULAR")
  const [tocouUma, setTocouUma] = useState(false);
  const inicio = useRef(0);
  const tempoRef = useRef(t);

  useEffect(() => {
    const cv = tela.current;
    if (!cv) return;
    const c = cv.getContext('2d');
    if (!c) return;
    let geo: Geo | null = null;
    const medir = () => {
      const w = window.innerWidth,
        h = window.innerHeight;
      const escala = Math.max(2, Math.round(Math.min(w, h) / (w > h ? 150 : 200)));
      cv.width = Math.ceil(w / escala);
      cv.height = Math.ceil(h / escala);
      const fonte = Math.min(0.085 * Math.min(w, h), 0.07 * w);
      geo = geometria(cv.width, cv.height, Math.round((0.05 * h + fonte * 1.15) / escala));
      setLayout({ chao: 100 * (1 - geo.chao / cv.height), largura: (100 * 80 * geo.cs * escala) / w });
    };
    medir();
    window.addEventListener('resize', medir);
    const parado = prefereMenosMovimento();
    inicio.current = performance.now() - tempoRef.current;
    let id = 0;
    let faseAnt = -1;
    const passo = (agora: number) => {
      const tt = parado ? FIM + 600 : tempoDaCena(agora - inicio.current);
      tempoRef.current = tt;
      if (geo) desenhar(c, geo, tt);
      // o React só muda nos marcos (gladiadores, título, toque)
      const fase = tt < 5100 ? 0 : tt < 6300 ? 1 : tt < 7500 ? 2 : tt < FIM ? 3 : 4;
      if (fase !== faseAnt) {
        faseAnt = fase;
        setT(tt);
      }
      if (!parado) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', medir);
    };
  }, []);

  // os sons que dá para tocar (só depois do primeiro toque o navegador libera o áudio)
  useEffect(() => {
    if (t >= 5100 && t < 6300) tocar('portao');
    if (t >= 7500 && t < FIM) tocar('fanfarra');
  }, [t >= 5100 && t < 6300, t >= 7500 && t < FIM]);

  const entrar = () => {
    if (saindo) return;
    desbloquear();
    tocar('start');
    setSaindo(true);
    window.setTimeout(onFim, 450);
  };

  const toque = () => {
    const agora = performance.now();
    const duplo = agora - ultimoToque.current < DOIS_TOQUES_MS;
    ultimoToque.current = agora;
    desbloquear();
    if (duplo || tempoRef.current >= FIM) entrar();
    else {
      setTocouUma(true);
      window.setTimeout(() => setTocouUma(false), DOIS_TOQUES_MS + 200);
    }
  };

  const gladiadores = t >= 5100;
  const titulo = t >= 6300;
  const lema = t >= 7500;
  const pronto = t >= FIM;

  return (
    <div
      role="dialog"
      aria-label="Abertura do Coliseu das IAs"
      className={`fixed inset-0 z-[100] cursor-pointer select-none overflow-hidden bg-[#070414] transition-opacity duration-500 ${saindo ? 'opacity-0' : 'opacity-100'}`}
      onPointerDown={toque}
    >
      <canvas ref={tela} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} aria-hidden />

      {/* os três gladiadores, onde as estrelas caíram */}
      <div className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ bottom: `${layout.chao - 0.4}%` }} aria-hidden>
        <div className="relative flex items-end justify-center gap-[5%]" style={{ width: `${layout.largura}vw` }}>
          {IAS.map((ia, i) => (
            <div key={ia} className={`w-[18%] min-w-[17vw] sm:min-w-0 ${gladiadores ? 'abertura-surgir' : 'opacity-0'}`} style={{ animationDelay: `${i * 140}ms` }}>
              <GladiadorPixel ia={ia} espelhar={i === 2} />
            </div>
          ))}
        </div>
      </div>

      {/* o título, montado pelos circuitos */}
      <h1 className="pointer-events-none absolute inset-x-0 top-[5%] flex flex-col items-center gap-[1.2vmin] font-pixel leading-none" style={{ fontSize: 'min(8.5vmin, 7vw)' }} aria-label="Coliseu das IAs">
        {TITULO.map((palavra, p) => (
          <span key={palavra} className="flex" aria-hidden>
            {[...palavra].map((letra, i) => (
              <span
                key={i}
                className={`inline-block text-[#f2c14e] [text-shadow:3px_3px_0_#5a2a12,0_0_16px_rgb(255_208_74/0.55)] ${titulo ? 'abertura-acender' : 'opacity-0'}`}
                style={{ animationDelay: `${(p * 7 + i) * 55}ms`, width: letra === ' ' ? '0.5em' : undefined }}
              >
                {letra}
              </span>
            ))}
          </span>
        ))}
        <span className={`mt-[1.5vmin] font-pixel text-[#53e6d2] ${lema ? 'abertura-acender' : 'opacity-0'}`} style={{ fontSize: 'min(2.6vmin, 2.4vw)' }}>
          PENSAR DIFERENTE NÃO É CRIME
        </span>
      </h1>

      <p className={`pointer-events-none absolute inset-x-0 bottom-[1.6vh] text-center font-pixel ${pronto ? 'piscar text-white' : tocouUma ? 'text-[#f2c14e]' : 'text-white/45'}`} style={{ fontSize: 'max(9px, min(2.4vmin, 14px))' }}>
        {dica(pronto ? 'TOQUE PARA ENTRAR' : tocouUma ? 'TOQUE DE NOVO PARA PULAR' : 'TOQUE 2 VEZES PARA PULAR')}
      </p>
    </div>
  );
}
