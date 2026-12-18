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
const COR_POVO = ['#c86a3a', '#e0c08a', '#7a4a8a', '#3a8a7a', '#d0a040', '#a03a3a', '#e8e0d0', '#5a7ac8'];

const entre = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/** Onde ficam as três estrelas (em pixels do canvas). */
function lugarEstrelas(W: number, H: number) {
  const y = Math.round(H * (W > H ? 0.2 : 0.22));
  return [0.25, 0.5, 0.75].map((f, i) => ({ x: Math.round(W * f), y: y + (i === 1 ? -4 : 2) }));
}

function desenharTunel(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  c.fillStyle = '#0a0604';
  c.fillRect(0, 0, W, H);
  const cx = W / 2,
    cy = H * 0.55;
  // a luz no fim do túnel (cresce)
  const luz = ease(entre(t, 300, 1900));
  const lw = 6 + luz * W * 0.5,
    lh = 8 + luz * H * 0.6;
  c.fillStyle = '#ffe9b0';
  c.fillRect(Math.round(cx - lw / 2), Math.round(cy - lh * 0.65), Math.round(lw), Math.round(lh));
  c.fillStyle = 'rgba(255,220,150,0.25)';
  c.fillRect(Math.round(cx - lw), Math.round(cy - lh), Math.round(lw * 2), Math.round(lh * 1.6));
  // arcos de pedra vindo na direção da câmera (do longe para o perto)
  const vel = t / 520;
  const arcos: number[] = [];
  for (let k = 0; k < 7; k++) arcos.push(((k - vel) % 7 + 7) % 7);
  arcos.sort((a, b) => b - a);
  for (const d of arcos) {
    const z = 0.35 + d * 0.9; // distância
    const s = 1 / z;
    const aw = W * 0.55 * s,
      ah = H * 0.75 * s;
    const x0 = Math.round(cx - aw / 2),
      y0 = Math.round(cy - ah * 0.7);
    const g = Math.round(Math.max(1, 9 * s));
    const tom = Math.max(0, Math.min(1, 1.2 - d * 0.18));
    const pedra = `rgb(${Math.round(90 * tom)},${Math.round(66 * tom)},${Math.round(48 * tom)})`;
    c.fillStyle = pedra;
    // laterais e o alto (arco feito em degraus)
    c.fillRect(x0 - g, y0, g, Math.round(ah));
    c.fillRect(x0 + Math.round(aw), y0, g, Math.round(ah));
    for (let i = 0; i < 4; i++) {
      const recuo = Math.round((aw / 2) * (1 - Math.cos(((i + 1) / 5) * (Math.PI / 2))));
      c.fillRect(x0 + recuo - g, y0 - g - Math.round(i * g * 0.6), Math.round(aw) - recuo * 2 + g * 2, g);
    }
    // tocha em cada arco
    if (s > 0.5) {
      const fogo = (Math.floor(t / 90) + d) % 2 ? '#ffb030' : '#ff7a1a';
      const tx = x0 - g * 2,
        ty = Math.round(cy - ah * 0.25);
      c.fillStyle = '#3a2416';
      c.fillRect(tx, ty, Math.max(1, Math.round(g * 0.5)), Math.round(g * 1.6));
      c.fillStyle = fogo;
      c.fillRect(tx - Math.round(g * 0.3), ty - g, Math.round(g * 1.1), g);
      c.fillStyle = `rgba(255,140,40,${(0.12 * s).toFixed(2)})`;
      c.fillRect(tx - g * 3, ty - g * 3, g * 7, g * 7);
    }
  }
  // chão
  c.fillStyle = '#1a100a';
  c.fillRect(0, Math.round(cy + H * 0.2), W, H);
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
  // arquibancadas em degraus com a plateia acenando
  const topo = Math.round(H * 0.42);
  const linhas = 7;
  const lh = Math.max(3, Math.floor((chao - topo - 8) / linhas));
  for (let r = 0; r < linhas; r++) {
    const y = topo + r * lh;
    c.fillStyle = r % 2 ? '#6a4a34' : '#7a5a40';
    c.fillRect(0, y, W, lh);
    for (let x = (r % 2) * 3; x < W; x += 6) {
      const pulo = Math.sin(t / 140 + x * 0.3 + r) > 0.55 ? 1 : 0;
      c.fillStyle = COR_POVO[(x * 7 + r * 3) % COR_POVO.length]!;
      c.fillRect(x, y + 1 - pulo, 2, 2);
      c.fillStyle = '#e8c8a0';
      c.fillRect(x, y - 1 - pulo, 2, 1);
      // braço para cima
      if (pulo && (x + r) % 3 === 0) c.fillRect(x + 2, y - 2, 1, 2);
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
          <div
            key={i}
            className="abertura-acender pointer-events-none absolute flex -translate-x-1/2 flex-col items-center text-center font-pixel"
            style={{ left: `${p.x}%`, top: `calc(${p.y}% + 6vmin)`, animationDelay: `${i * 350}ms` }}
          >
            <span className={PARTES[i]!.acesa ? 'text-[#f2c14e] [text-shadow:2px_2px_0_#5a2a12]' : 'text-[#8a849a]'} style={{ fontSize: 'max(12px, min(3.6vmin, 3vw))' }}>
              {PARTES[i]!.nome}
            </span>
            <span className={`mt-[0.6vmin] ${PARTES[i]!.acesa ? 'text-white' : 'text-[#6a6478]'}`} style={{ fontSize: 'max(9px, min(2.4vmin, 2vw))' }}>
              {PARTES[i]!.sub}
            </span>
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
