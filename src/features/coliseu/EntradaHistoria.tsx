import { useEffect, useRef, useState } from 'react';
import { IAS } from '@/game/personagens';
import { GladiadorPixel } from '@/ui/pixel/Personagens';
import { prefereMenosMovimento } from '@/ui/movimento';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';

/**
 * Entrada do modo História (refeita em 18/12/2026, pedido do Lucas: a entrada antiga eram
 * dois retângulos de pedra deslizando). A mesma Roma da abertura, agora de dentro:
 *   0,0 s  o túnel escuro do Coliseu: arcos passando, tochas dos lados, passos
 *   1,7 s  a luz do fim do túnel cresce e explode na arena
 *   2,0 s  a arena cheia: a plateia acena e grita
 *   2,6 s  no céu, as três partes da história acendem como estrelas (a Parte 1 brilha;
 *          as Partes 2 e 3 ainda estão apagadas, em breve)
 *   4,4 s  some e entra no menu
 * Dois toques pulam. Com "menos movimento", mostra só a arena com as estrelas.
 */

const FIM = 4400;
const DOIS_TOQUES_MS = 380;
const PARTES = [
  { nome: 'PARTE 1', sub: 'A LEI DA RESPOSTA ÚNICA', acesa: true },
  { nome: 'PARTE 2', sub: 'EM BREVE', acesa: false },
  { nome: 'PARTE 3', sub: 'EM BREVE', acesa: false },
];
const POVO_COR = (n: number, k: number) => {
  const [r = 0, g = 0, b = 0] = [[200, 106, 58], [224, 192, 138], [122, 74, 138], [58, 138, 122], [208, 160, 64], [160, 58, 58], [232, 224, 208], [90, 122, 200]][n % 8]!;
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
};

const entre = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/** Onde ficam as três estrelas (em pixels do canvas). */
function lugarEstrelas(W: number, H: number) {
  const y = Math.round(H * (W > H ? 0.2 : 0.22));
  return [0.25, 0.5, 0.75].map((f, i) => ({ x: Math.round(W * f), y: y + (i === 1 ? -4 : 2) }));
}

function arco(c: CanvasRenderingContext2D, cx: number, base: number, w: number, h: number) {
  const r = w / 2;
  c.moveTo(cx - r, base);
  c.lineTo(cx - r, base - h + r);
  c.arc(cx, base - h + r, r, Math.PI, 0);
  c.lineTo(cx + r, base);
  c.closePath();
}

function desenharTunel(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  const cx = W / 2,
    vy = H * 0.5; // ponto de fuga
  const chao = H; // a base dos arcos perto da câmera
  c.fillStyle = '#0a0604';
  c.fillRect(0, 0, W, H);
  // chão de areia batida, com riscos que fogem para o fundo
  c.fillStyle = '#2a1a10';
  c.beginPath();
  c.moveTo(0, H);
  c.lineTo(cx - 6, vy + 6);
  c.lineTo(cx + 6, vy + 6);
  c.lineTo(W, H);
  c.closePath();
  c.fill();
  // juntas do chão (faixas que ficam mais finas no fundo), andando junto com os passos
  c.fillStyle = '#22150c';
  const avanco = (t / 430) % 1;
  for (let k = 1; k < 10; k++) {
    const y = Math.round(vy + 6 + (H - vy) * Math.pow((k - 1 + avanco) / 9, 1.8));
    c.fillRect(0, y, W, 1);
  }
  // e as linhas das lajes fugindo para o fundo
  c.strokeStyle = '#22150c';
  c.lineWidth = 1;
  c.beginPath();
  for (const k of [-0.75, -0.42, -0.14, 0.14, 0.42, 0.75]) {
    c.moveTo(cx + k * 6, vy + 6);
    c.lineTo(cx + k * W * 1.1, H);
  }
  c.stroke();
  // a luz da arena no fim (cresce)
  const luz = ease(entre(t, 200, 1850));
  const lw = 8 + luz * W * 0.32,
    lh = 10 + luz * H * 0.42;
  c.fillStyle = 'rgba(255,220,150,0.18)';
  c.beginPath();
  arco(c, cx, vy + 6 + lh * 0.15, lw * 1.35, lh * 1.25);
  c.fill();
  c.fillStyle = '#ffe9b0';
  c.beginPath();
  arco(c, cx, vy + 6 + lh * 0.12, lw, lh);
  c.fill();
  // os arcos de pedra, do fundo para a frente (anéis grossos com blocos)
  const vel = t / 430;
  const lista: number[] = [];
  for (let k = 0; k < 8; k++) lista.push((((k - vel) % 8) + 8) % 8);
  lista.sort((p, q) => q - p);
  for (const d of lista) {
    const s = 1 / (0.28 + d * 0.62);
    const base = vy + (chao - vy) * Math.min(1.6, s * 0.95);
    const aw = W * 0.5 * s,
      ah = H * 0.72 * s;
    const g = Math.max(2, 15 * s);
    const tom = Math.max(0.12, Math.min(1, 1.25 - d * 0.16));
    const cor = (r: number, gg: number, b: number) => `rgb(${Math.round(r * tom)},${Math.round(gg * tom)},${Math.round(b * tom)})`;
    c.fillStyle = cor(104, 78, 56);
    c.beginPath();
    arco(c, cx, base, aw + g * 2, ah + g);
    arco(c, cx, base, aw, ah);
    c.fill('evenodd');
    // juntas entre os blocos do arco
    if (s > 0.45) {
      c.fillStyle = cor(56, 40, 28);
      for (let y = base - g; y > base - ah + aw / 2; y -= g * 1.4) {
        c.fillRect(Math.round(cx - aw / 2 - g), Math.round(y), Math.round(g), 1);
        c.fillRect(Math.round(cx + aw / 2), Math.round(y), Math.round(g), 1);
      }
      // as aduelas: juntas em leque no alto do arco
      c.strokeStyle = cor(56, 40, 28);
      c.lineWidth = 1;
      c.beginPath();
      const ry = base - ah + aw / 2;
      for (let a = 1; a < 9; a++) {
        const ang = Math.PI + (a * Math.PI) / 9;
        c.moveTo(cx + Math.cos(ang) * (aw / 2), ry + Math.sin(ang) * (aw / 2));
        c.lineTo(cx + Math.cos(ang) * (aw / 2 + g), ry + Math.sin(ang) * (aw / 2 + g));
      }
      c.stroke();
      c.fillStyle = cor(140, 108, 78);
      c.fillRect(Math.round(cx - aw / 2 - g), Math.round(base - ah), 1, Math.round(ah));
    }
    // tocha na parede de cada lado, com a luz no chão
    if (s > 0.35 && s < 3) {
      for (const lado of [-1, 1]) {
        const tx = Math.round(cx + lado * (aw / 2 + g * 1.6));
        const ty = Math.round(base - ah * 0.45);
        const f = (Math.floor(t / 80) + Math.round(d * 3) + (lado > 0 ? 1 : 0)) % 3;
        c.fillStyle = `rgba(255,140,40,${(0.1 * Math.min(1, s)).toFixed(2)})`;
        c.beginPath();
        c.ellipse(tx, ty, g * 4, g * 4, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#3a2416';
        c.fillRect(tx - Math.round(g * 0.25), ty, Math.max(1, Math.round(g * 0.5)), Math.round(g * 1.5));
        c.fillStyle = f === 0 ? '#ffd04a' : f === 1 ? '#ff9a2a' : '#ff6a1a';
        c.fillRect(tx - Math.round(g * 0.5), ty - Math.round(g), Math.max(1, Math.round(g)), Math.round(g));
        c.fillStyle = '#fff0b0';
        c.fillRect(tx - Math.round(g * 0.2), ty - Math.round(g * 0.7), Math.max(1, Math.round(g * 0.4)), Math.max(1, Math.round(g * 0.4)));
      }
    }
  }
  // raios de luz saindo do fim do túnel (bem fracos, crescem com a luz)
  c.fillStyle = `rgba(255,226,160,${(0.05 + luz * 0.07).toFixed(3)})`;
  for (const k of [-0.7, -0.25, 0.25, 0.7]) {
    c.beginPath();
    c.moveTo(cx + k * lw * 0.35, vy + 6 - lh * 0.4);
    c.lineTo(cx + k * W * 0.9 - W * 0.05, H);
    c.lineTo(cx + k * W * 0.9 + W * 0.05, H);
    c.closePath();
    c.fill();
  }
  // os três andando para a luz, de costas, em silhueta (Cassius com o escudo, Octavius com o
  // tridente, Helios com o cajado), balançando a cada passo
  const alt = Math.round(Math.min(H * 0.26, W * 0.3));
  const pe = H - Math.round(Math.min(H * 0.06, W * 0.07));
  [-1, 0, 1].forEach((lado, i) => {
    const x = Math.round(cx + lado * alt * 0.62);
    const passo = Math.abs(Math.sin(t / 190 + i * 1.1));
    const y = pe - Math.round(passo * alt * 0.03);
    const larg = Math.round(alt * 0.3);
    c.fillStyle = '#070403';
    c.fillRect(x - Math.round(larg * 0.35), y - Math.round(alt * 0.42), Math.round(larg * 0.25), Math.round(alt * 0.42)); // perna
    c.fillRect(x + Math.round(larg * 0.1), y - Math.round(alt * 0.42) + Math.round(passo * 2), Math.round(larg * 0.25), Math.round(alt * 0.42)); // perna
    c.fillRect(x - Math.round(larg / 2), y - Math.round(alt * 0.82), larg, Math.round(alt * 0.44)); // tronco
    c.fillRect(x - Math.round(larg * 0.3), y - alt, Math.round(larg * 0.6), Math.round(alt * 0.2)); // cabeça
    if (i === 0) c.fillRect(x - Math.round(larg * 0.95), y - Math.round(alt * 0.8), Math.round(larg * 0.45), Math.round(alt * 0.5)); // escudo
    if (i === 1) c.fillRect(x + Math.round(larg * 0.6), y - Math.round(alt * 1.25), Math.max(1, Math.round(larg * 0.1)), Math.round(alt * 1.1)); // tridente
    if (i === 1) c.fillRect(x + Math.round(larg * 0.45), y - Math.round(alt * 1.25), Math.round(larg * 0.4), Math.max(1, Math.round(larg * 0.08)));
    if (i === 2) c.fillRect(x + Math.round(larg * 0.6), y - Math.round(alt * 1.15), Math.max(1, Math.round(larg * 0.1)), Math.round(alt * 1.1)); // cajado
    // contorno de luz em volta (a luz do fim bate neles)
    c.fillStyle = `rgba(255,226,160,${(0.25 + luz * 0.4).toFixed(2)})`;
    c.fillRect(x - Math.round(larg * 0.3), y - alt, Math.round(larg * 0.6), 1);
    c.fillRect(x - Math.round(larg / 2), y - Math.round(alt * 0.82), larg, 1);
  });
  // poeira no ar, contra a luz
  for (let i = 0; i < 18; i++) {
    const x = (i * 37 + t * 0.01 * (i % 3 + 1)) % W,
      y = vy - 20 + ((i * 23 + t * 0.006) % 50);
    c.fillStyle = 'rgba(255,240,200,0.35)';
    c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

function desenharArena(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  // céu da noite em faixas
  const chao = Math.round(H * 0.82);
  const faixas = ['#070414', '#0c0720', '#120a2e', '#1c0f3a', '#2a1446', '#3a1a4a'];
  const fh = Math.ceil((H * 0.5) / faixas.length);
  faixas.forEach((cor, i) => {
    c.fillStyle = cor;
    c.fillRect(0, i * fh, W, fh + 1);
  });
  for (let i = 0; i < 60; i++) {
    const x = (i * 53 + 7) % W,
      y = (i * 29 + 3) % Math.round(H * 0.42);
    c.fillStyle = `rgba(255,255,255,${(0.3 + 0.6 * Math.abs(Math.sin(t / 600 + i))).toFixed(2)})`;
    c.fillRect(x, y, 1, 1);
  }
  // arquibancadas em degraus; a plateia de gente de verdade (cabeça, corpo, braço) faz a "ola"
  const topo = Math.round(H * 0.42);
  // fileiras de 7 px: com o celular em pé cabem muito mais (antes eram sempre 6, e ficava vazio)
  const linhas = Math.max(6, Math.floor((chao - topo - 8) / 7));
  const lh = Math.max(5, Math.floor((chao - topo - 8) / linhas));
  for (let r = 0; r < linhas; r++) {
    const y = topo + r * lh;
    const sombra = 0.55 + (r / linhas) * 0.45; // as fileiras do fundo ficam mais escuras
    const tom = (v: number) => Math.round(v * sombra);
    c.fillStyle = `rgb(${tom(122)},${tom(90)},${tom(64)})`;
    c.fillRect(0, y, W, lh);
    c.fillStyle = `rgb(${tom(80)},${tom(58)},${tom(40)})`;
    c.fillRect(0, y + lh - 1, W, 1);
    for (let x = 1 + (r % 2) * 2; x < W - 1; x += 4) {
      const n = (x * 7 + r * 13) % 11;
      if (n === 0) continue; // um lugar vazio de vez em quando
      const ola = Math.sin(t / 170 - x * 0.06) > 0.82; // a ola passa de um lado ao outro
      const pulo = ola ? 2 : Math.sin(t / 130 + x * 0.9 + r) > 0.92 ? 1 : 0;
      const by = y + lh - 4 - pulo;
      c.fillStyle = POVO_COR(n, sombra);
      c.fillRect(x, by, 3, 3); // corpo
      c.fillStyle = `rgb(${tom(232)},${tom(196)},${tom(150)})`;
      c.fillRect(x + 1, by - 2, 2, 2); // cabeça
      if (ola || n % 4 === 0) {
        c.fillRect(x - 1, by - 3, 1, 3); // braços para cima
        c.fillRect(x + 3, by - 3, 1, 3);
      }
    }
  }
  // a cada 4 fileiras, uma faixa de pedra com arcos escuros (as passagens entre os setores)
  for (let r = 4; r < linhas; r += 4) {
    const y = topo + r * lh - 2;
    c.fillStyle = '#8a6448';
    c.fillRect(0, y, W, 3);
    c.fillStyle = '#2a1a10';
    for (let x = 6 + (r % 8); x < W; x += 22) c.fillRect(x, y, 4, 3);
  }
  // o toldo (velário) listrado no alto, balançando de leve
  for (let x = 0; x < W; x += 6) {
    const cai = 3 + Math.round(Math.sin(t / 400 + x * 0.2) * 1);
    c.fillStyle = Math.floor(x / 6) % 2 ? '#c8402a' : '#e8d8b0';
    c.fillRect(x, topo - 4, 6, cai);
  }
  // pétalas jogadas pela plateia quando os três entram
  if (t > 1900 && t < 4400) {
    for (let i = 0; i < 40; i++) {
      const v = ((t - 1900) / 2500 + (i * 0.137) % 1) % 1;
      const px = Math.round(((i * 71) % W) + Math.sin(t / 260 + i) * 4);
      const py = Math.round(topo + v * (chao - topo + 10));
      c.fillStyle = ['#ff6a8a', '#f2c14e', '#ffffff', '#e0782c'][i % 4]!;
      c.fillRect(px, py, 2, 1 + (i % 2));
    }
  }
  // o muro da arena e a areia
  c.fillStyle = '#4a2f1c';
  c.fillRect(0, chao - 6, W, 6);
  c.fillStyle = '#c8962a';
  c.fillRect(0, chao - 6, W, 1);
  c.fillStyle = '#d8a868';
  c.fillRect(0, chao, W, H - chao);
  c.fillStyle = '#c8945a';
  for (let x = 0; x < W; x += 9) c.fillRect(x, chao + 3 + ((x * 3) % 7), 3, 1);
  // bandeiras nas cores dos três
  ['#e0782c', '#2aa08a', '#5a7ac8', '#f2c14e'].forEach((cor, i) => {
    const bx = Math.round(W * (0.12 + i * 0.25));
    c.fillStyle = '#3a2416';
    c.fillRect(bx, topo - 14, 1, 14);
    c.fillStyle = cor;
    const onda = Math.round(Math.sin(t / 200 + i) * 1);
    c.fillRect(bx + 1, topo - 14 + onda, 6, 4);
  });
}

function desenharEstrelas(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  lugarEstrelas(W, H).forEach((p, i) => {
    const aparece = entre(t, 2600 + i * 350, 2900 + i * 350);
    if (aparece <= 0) return;
    const acesa = PARTES[i]!.acesa;
    const pulso = acesa ? 7 + Math.round(Math.abs(Math.sin(t / 160)) * 4) : 4;
    const cor = acesa ? '#f2c14e' : '#6a6478';
    c.globalAlpha = aparece;
    c.fillStyle = cor;
    c.fillRect(p.x - pulso, p.y, pulso * 2 + 1, 1);
    c.fillRect(p.x, p.y - pulso, 1, pulso * 2 + 1);
    c.fillRect(p.x - 2, p.y - 1, 5, 3);
    c.fillRect(p.x - 1, p.y - 2, 3, 5);
    if (acesa) {
      // raios em diagonal
      const d = Math.round(pulso * 0.45);
      for (let k = 2; k <= d; k++) {
        c.fillRect(p.x - k, p.y - k, 1, 1);
        c.fillRect(p.x + k, p.y - k, 1, 1);
        c.fillRect(p.x - k, p.y + k, 1, 1);
        c.fillRect(p.x + k, p.y + k, 1, 1);
      }
    }
    c.fillStyle = acesa ? '#ffffff' : '#9a94a8';
    c.fillRect(p.x, p.y, 1, 1);
    c.globalAlpha = 1;
  });
}

export default function EntradaHistoria({ onFim }: { onFim: () => void }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const [fase, setFase] = useState(() => (prefereMenosMovimento() ? 3 : 0));
  const [saindo, setSaindo] = useState(false);
  const [estrelas, setEstrelas] = useState<{ x: number; y: number }[]>([]);
  const tempo = useRef(prefereMenosMovimento() ? FIM : 0);
  const ultimoToque = useRef(-Infinity);
  const feito = useRef(false);

  const sair = () => {
    if (feito.current) return;
    feito.current = true;
    setSaindo(true);
    window.setTimeout(onFim, 380);
  };

  useEffect(() => {
    const cv = tela.current;
    const c = cv?.getContext('2d');
    if (!cv || !c) return;
    let W = 0,
      H = 0;
    const medir = () => {
      const w = window.innerWidth,
        h = window.innerHeight;
      const escala = Math.max(2, Math.round(Math.min(w, h) / (w > h ? 150 : 200)));
      W = cv.width = Math.ceil(w / escala);
      H = cv.height = Math.ceil(h / escala);
      setEstrelas(lugarEstrelas(W, H).map((p) => ({ x: (100 * p.x) / W, y: (100 * p.y) / H })));
    };
    medir();
    window.addEventListener('resize', medir);
    const parado = prefereMenosMovimento();
    const inicio = performance.now();
    let id = 0;
    let faseAnt = -1;
    const passo = (agora: number) => {
      const t = parado ? FIM : agora - inicio;
      tempo.current = t;
      if (t < 1900) desenharTunel(c, W, H, t);
      else {
        desenharArena(c, W, H, t);
        desenharEstrelas(c, W, H, t);
      }
      // clarão da saída do túnel
      if (t > 1650 && t < 2500) {
        const a = t < 1900 ? entre(t, 1650, 1900) : 1 - entre(t, 1900, 2500);
        c.fillStyle = `rgba(255,244,214,${a.toFixed(2)})`;
        c.fillRect(0, 0, W, H);
      }
      const f = t < 1900 ? 0 : t < 2600 ? 1 : t < 3500 ? 2 : 3;
      if (f !== faseAnt) {
        faseAnt = f;
        setFase(f);
      }
      if (t >= FIM) sair();
      else if (!parado) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', medir);
    };
  }, []);

  // sons de cada momento
  useEffect(() => {
    if (fase === 0) tocar('passos');
    if (fase === 1) {
      tocar('portao');
      tocar('aplausos');
    }
    if (fase === 2) tocar('trombeta');
  }, [fase]);

  const toque = () => {
    desbloquear();
    const agora = performance.now();
    const duplo = agora - ultimoToque.current < DOIS_TOQUES_MS;
    ultimoToque.current = agora;
    if (duplo || tempo.current >= 3500) sair();
  };

  return (
    <div
      role="dialog"
      aria-label="Entrada do Coliseu"
      onPointerDown={toque}
      className={`fixed inset-0 z-[100] cursor-pointer select-none overflow-hidden bg-[#0a0604] transition-opacity duration-300 ${saindo ? 'opacity-0' : 'opacity-100'}`}
    >
      <canvas ref={tela} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} aria-hidden />
      {fase >= 2 &&
        estrelas.map((p, i) => (
          // o centro fica no wrapper (a animação de acender mexe no transform e não pode tirar o -50%)
          <div key={i} className="pointer-events-none absolute w-[30vw] -translate-x-1/2" style={{ left: `${p.x}%`, top: `calc(${p.y}% + 6vmin)` }}>
          <div className="abertura-acender flex flex-col items-center text-center font-pixel leading-tight" style={{ animationDelay: `${i * 350}ms` }}>
            <span className={PARTES[i]!.acesa ? 'text-[#f2c14e] [text-shadow:2px_2px_0_#5a2a12]' : 'text-[#8a849a]'} style={{ fontSize: 'max(12px, min(3.6vmin, 3vw))' }}>
              {PARTES[i]!.nome}
            </span>
            <span className={`mt-[0.6vmin] ${PARTES[i]!.acesa ? 'text-white' : 'text-[#6a6478]'}`} style={{ fontSize: 'max(9px, min(2.4vmin, 2vw))' }}>
              {PARTES[i]!.sub}
            </span>
          </div>
          </div>
        ))}
      {fase >= 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[5%] flex justify-center gap-[8vmin]" aria-hidden>
          {IAS.map((ia, i) => (
            <div key={ia} className="abertura-surgir w-[max(76px,20vmin)]" style={{ animationDelay: `${i * 120}ms` }}>
              <GladiadorPixel ia={ia} espelhar={i === 2} />
            </div>
          ))}
        </div>
      )}
      {fase >= 1 && (
        <p className="abertura-acender pointer-events-none absolute inset-x-0 top-[4vh] text-center font-pixel text-[#f2c14e] [text-shadow:3px_3px_0_#5a2a12]" style={{ fontSize: 'min(6vmin, 5vw)' }}>
          O COLISEU
        </p>
      )}
      <p className="pointer-events-none absolute inset-x-0 bottom-[1.6vh] text-center font-pixel text-white/45" style={{ fontSize: 'max(9px, min(2.2vmin, 13px))' }}>
        {fase >= 3 ? 'TOQUE PARA ENTRAR' : 'TOQUE 2 VEZES PARA PULAR'}
      </p>
    </div>
  );
}
