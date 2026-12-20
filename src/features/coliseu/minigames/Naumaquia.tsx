import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { INIMIGOS } from '@/game/historia/inimigos';
import { novaLuta } from '@/game/historia/luta';
import { SpriteInimigo } from '../Luta';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  anguloDoBarco,
  anguloDoHeroi,
  anguloPrancha,
  PRANCHA,
  podeEntrar,
  precisaBandeira,
  VIDAS,
  barcoDoHeroi,
  estadoDoBarco,
  giroDoAnel,
  marcaAcesa,
  norm,
  novoJogo,
  passo,
  PULO_DURA,
  raioDoHeroi,
  RAIO_BEIRA,
  RAIO_CENTRO,
  N_ANEIS,
  type Entrada,
  type Jogo,
} from '@/game/historia/minigames/naumaquia';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BotaoSegurar, JoystickLado } from './Controles';
import { DerrotaTreino } from './PixelTreino';

/**
 * OS ANÉIS DA NAUMAQUIA (refeito em 03/12/2026; Round 2 no mesmo dia): a arena inundada vista de
 * cima, desenhada pixel a pixel num canvas pequeno (ampliado sem suavizar). A câmera gira junto com
 * você (você fica sempre embaixo; pular é sempre "para cima", para o centro).
 * A marca de onde você cai acende quando tem barco PERTO, não quando o pulo dá certo: leia o barco.
 * Lógica em game/historia/minigames/naumaquia.ts.
 */

/** metade da vista (unidades do jogo): a plateia toda cabe */
const V_TODA = 11.3;
/** na tela baixa (celular deitado), só um fio da plateia: a arena fica maior */
const V_BAIXA = 10.9;

const cor = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0xff << 24) | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff);
};
const C = {
  povo: ['#c0283c', '#f2c14e', '#4aa0e0', '#e8dcc0', '#8a5ad8', '#4ad46a', '#e07a3a'].map(cor),
  degrau: cor('#5a4a3a'),
  degrauEsc: cor('#4a3c2e'),
  muro: cor('#8a7a64'),
  muroEsc: cor('#5a4c3c'),
  pedra: cor('#a89878'),
  junta: cor('#7a6a52'),
  agua: cor('#1a5a8a'),
  aguaClara: cor('#2a74a8'),
  aguaFunda: cor('#164e7a'),
  casco: cor('#7a4a24'),
  cascoClaro: cor('#a0603a'),
  borda: cor('#3a220e'),
  tabua: cor('#a87a48'),
  remo: cor('#c8a070'),
  ouro: cor('#f2c14e'),
  vermelho: cor('#c0283c'),
  bolha: cor('#e8f6ff'),
  espuma: cor('#7ac8ff'),
  trilho: cor('#2066a0'),
  boiaV: cor('#b84a3a'),
  boiaB: cor('#c8c0b0'),
  mastro: cor('#2a1608'),
  pano: cor('#e8303a'),
  panoClaro: cor('#ff8a6a'),
  tomado: cor('#4ad46a'),
};
/** meia largura do barco e até onde vão os remos (unidades do jogo) */
const MEIO_BARCO = 0.5;
const REMO = 0.7;
/** A plateia em volta da arena (um ladrilho de pixels: degraus de pedra e cabeças coloridas). */
const PLATEIA = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' shape-rendering='crispEdges'><rect width='16' height='16' fill='#4a3c2e'/><rect y='7' width='16' height='1' fill='#2a2018'/><rect y='15' width='16' height='1' fill='#2a2018'/><rect x='1' y='3' width='2' height='2' fill='#c0283c'/><rect x='5' y='4' width='2' height='2' fill='#e8dcc0'/><rect x='9' y='3' width='2' height='2' fill='#4aa0e0'/><rect x='13' y='4' width='2' height='2' fill='#f2c14e'/><rect x='3' y='11' width='2' height='2' fill='#8a5ad8'/><rect x='7' y='12' width='2' height='2' fill='#4ad46a'/><rect x='11' y='11' width='2' height='2' fill='#e07a3a'/><rect x='15' y='12' width='1' height='2' fill='#e8dcc0'/><rect x='1' y='5' width='2' height='2' fill='#e0a878'/><rect x='5' y='6' width='2' height='1' fill='#e0a878'/><rect x='9' y='5' width='2' height='2' fill='#c88a5a'/><rect x='13' y='6' width='2' height='1' fill='#e0a878'/><rect x='3' y='13' width='2' height='2' fill='#c88a5a'/><rect x='7' y='14' width='2' height='1' fill='#e0a878'/><rect x='11' y='13' width='2' height='2' fill='#e0a878'/></svg>`,
)}")`;
const hash = (a: number, b: number, c = 0) => (((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) >>> 0) % 997;

/**
 * Desenha a arena inteira (pixel a pixel) no buffer do canvas N x N.
 * Com `so`, desenha só os barcos do anel `so` num retângulo em volta do ponto onde você cai
 * (o resto fica transparente): é a camada por cima do herói, para o barco que chega nunca ficar
 * escondido atrás dele.
 */
function pintar(px: Uint32Array, N: number, j: Jogo, V: number, so?: { anel: number; meia: number }) {
  const u = (2 * V) / N;
  const heroi = anguloDoHeroi(j);
  const t = j.t;
  const aneis = j.aneis.map((anel) => ({
    anel,
    giro: giroDoAnel(anel, t),
    barcos: anel.barcos.map((b) => ({ b, a: anguloDoBarco(anel, b, t), e: estadoDoBarco(b, t) })),
  }));
  const tAgua = Math.floor(t * 1.5);
  const prancha = anguloPrancha(t);
  // o anel onde a bandeira ainda está para ser tomada
  const daVez = j.melhor + 1;
  const pisca = Math.floor(t * 6) % 2 === 0;
  const raioSo = so ? j.aneis[so.anel]?.raio ?? 0 : 0;
  if (so) px.fill(0);
  // só a caixa onde a camada de cima pode ter barco (o ponto de queda fica sempre embaixo, no meio)
  const py0 = so ? Math.max(0, Math.floor((raioSo - REMO - 0.2) / u + N / 2)) : 0;
  const py1 = so ? Math.min(N, Math.ceil((raioSo + REMO + 0.2) / u + N / 2)) : N;
  const qx0 = so ? Math.max(0, Math.floor(N / 2 - so.meia / u)) : 0;
  const qx1 = so ? Math.min(N, Math.ceil(N / 2 + so.meia / u)) : N;
  for (let py = py0; py < py1; py++) {
    const y = (py + 0.5 - N / 2) * u;
    for (let qx = qx0; qx < qx1; qx++) {
      const x = (qx + 0.5 - N / 2) * u;
      const r = Math.hypot(x, y);
      const k = py * N + qx;
      if (so) {
        if (Math.abs(r - raioSo) > REMO + 0.05) continue;
        const tela = (Math.atan2(y, x) * 180) / Math.PI;
        const a = norm(tela - 90 + heroi);
        const ia = so.anel;
        const { anel, giro, barcos } = aneis[ia]!;
        const dr = r - anel.raio;
        const grau = (u / r) * (180 / Math.PI);
        let c = 0;
        for (const { b, a: a0, e } of barcos) {
          if (e === 'afundado') continue;
          const d = norm(a - a0);
          if (Math.abs(dr) <= MEIO_BARCO && d < b.tam) {
            const proa = anel.vel > 0 ? d > b.tam - 3 : d < 3;
            const beira = Math.abs(dr) > MEIO_BARCO - u * 1.1 || d < grau * 1.1 || d > b.tam - grau * 1.1;
            const dm = d - b.tam / 2;
            if (b.bandeira && ia >= daVez && Math.abs(dm) < grau * 0.8 && Math.abs(dr) < MEIO_BARCO - u) c = C.mastro;
            else if (b.bandeira && ia >= daVez && dm > 0 && dm < grau * 5 && dr > -u * 0.5 && dr < MEIO_BARCO * 0.9) c = ia === daVez && pisca ? C.panoClaro : C.pano;
            else if (beira) c = b.bandeira && ia < daVez ? C.tomado : C.borda;
            else if (proa) c = C.ouro;
            else if (Math.abs(dr - 0.18) < u * 0.5) c = C.tabua;
            else c = e === 'avisa' && pisca ? C.cascoClaro : C.casco;
            break;
          }
          if (Math.abs(dr) > MEIO_BARCO && Math.abs(dr) < REMO && d > 2 && d < b.tam - 2) {
            const fase = Math.round(Math.sin((giro / 6) * (Math.PI / 180) * 20) * 1.5);
            if ((d + fase * (Math.abs(dr) - MEIO_BARCO) * 2) % 11 < grau * 1.2) c = C.remo;
          }
        }
        px[k] = c;
        continue;
      }
      if (r > V) {
        px[k] = 0;
        continue;
      }
      if (r > V - u * 1.2) {
        px[k] = C.degrauEsc;
        continue;
      }
      const tela = (Math.atan2(y, x) * 180) / Math.PI;
      const a = norm(tela - 90 + heroi); // o ângulo no mundo
      // a plateia, o muro e a beira de pedra
      if (r > 10.5) {
        const fila = Math.floor((r - 10.5) / 0.4);
        const passoA = (0.55 / r) * (180 / Math.PI);
        const cel = Math.floor(a / passoA);
        const h = hash(fila, cel);
        px[k] = h % 5 === 0 ? C.degrauEsc : h % 3 === 0 ? C.degrau : C.povo[h % C.povo.length]!;
        continue;
      }
      if (r > 9.9) {
        px[k] = r < 10.0 + u ? C.muroEsc : C.muro;
        continue;
      }
      if (r > RAIO_BEIRA - 0.6) {
        const junta = (a % 7.5) * (Math.PI / 180) * r < u;
        px[k] = r < RAIO_BEIRA - 0.6 + u ? C.muroEsc : junta ? C.junta : C.pedra;
        continue;
      }
      // o barco do campeão, com a prancha (o único lado por onde dá para subir; ela gira)
      const dPr = Math.abs(((a - prancha + 540) % 360) - 180);
      if (dPr <= PRANCHA && r < RAIO_CENTRO + 0.55) {
        const lado = dPr > PRANCHA - (u / r) * 57.3 * 1.2;
        px[k] = lado ? C.borda : Math.floor((r * 6) % 2) ? C.ouro : C.tabua;
        continue;
      }
      if (r < RAIO_CENTRO) {
        px[k] = r > RAIO_CENTRO - u * 1.2 ? C.borda : r > RAIO_CENTRO - 0.5 && r < RAIO_CENTRO - 0.5 + u ? C.tabua : C.casco;
        continue;
      }
      // a água (umas ondinhas que mexem)
      let c = C.agua;
      const ha = hash(Math.floor(r / 0.45), Math.floor(a / 4), tAgua);
      if (ha % 41 === 0) c = C.aguaClara;
      else if (ha % 53 === 0) c = C.aguaFunda;
      // as raias: cada anel tem a sua faixa de água mais escura, e entre elas uma corda de boias
      for (let ia = 0; ia < aneis.length; ia++) {
        const ra = aneis[ia]!.anel.raio;
        if (Math.abs(r - ra) < MEIO_BARCO + 0.1) c = c === C.agua ? C.trilho : c;
        const meio = ia === 0 ? (ra + RAIO_BEIRA - 0.6) / 2 : (ra + aneis[ia - 1]!.anel.raio) / 2;
        if (Math.abs(r - meio) < u * 0.6) {
          const passoB = (1.6 / r) * 57.3;
          const nb = Math.floor(a / passoB);
          if (a % passoB < (u / r) * 57.3 * 1.5) c = nb % 2 ? C.boiaV : C.boiaB;
        }
      }
      // os barcos
      for (const [ia, { anel, giro, barcos }] of aneis.entries()) {
        const dr = r - anel.raio;
        if (Math.abs(dr) > REMO + 0.05) continue;
        const grau = (u / r) * (180 / Math.PI); // um pixel, em graus
        for (const { b, a: a0, e } of barcos) {
          const d = norm(a - a0);
          if (e === 'afundado') {
            // só a espuma onde ele afundou
            if (Math.abs(dr) < 0.35 && d < b.tam && hash(Math.floor(d / 3), Math.floor(r * 3), Math.floor(t * 4)) % 4 === 0) c = C.espuma;
            continue;
          }
          if (Math.abs(dr) <= MEIO_BARCO && d < b.tam) {
            const proa = anel.vel > 0 ? d > b.tam - 3 : d < 3;
            const beira = Math.abs(dr) > MEIO_BARCO - u * 1.1 || d < grau * 1.1 || d > b.tam - grau * 1.1;
            // a bandeira no meio do barco: mastro e pano (some quando o anel já foi tomado)
            const dm = d - b.tam / 2;
            if (b.bandeira && ia >= daVez && Math.abs(dm) < grau * 0.8 && Math.abs(dr) < MEIO_BARCO - u) {
              c = C.mastro;
              break;
            }
            if (b.bandeira && ia >= daVez && dm > 0 && dm < grau * 5 && dr > -u * 0.5 && dr < MEIO_BARCO * 0.9) {
              c = ia === daVez && pisca ? C.panoClaro : C.pano;
              break;
            }
            if (beira) c = b.bandeira && ia < daVez ? C.tomado : C.borda;
            else if (proa) c = C.ouro;
            else if (Math.abs(dr - 0.18) < u * 0.5) c = C.tabua;
            else c = e === 'avisa' && pisca ? C.cascoClaro : C.casco;
            break;
          }
          // os remos: mexem mais rápido quando o anel acelera
          if (Math.abs(dr) > MEIO_BARCO && Math.abs(dr) < REMO && d > 2 && d < b.tam - 2) {
            const fase = Math.round(Math.sin((giro / 6) * (Math.PI / 180) * 20) * 1.5);
            const no = (d + fase * (Math.abs(dr) - MEIO_BARCO) * 2) % 11;
            if (no < grau * 1.2) c = C.remo;
          }
          // borbulhando: bolhas em volta
          if (e === 'avisa' && Math.abs(dr) < REMO && d < b.tam && hash(Math.floor(d / 2.5), Math.floor(r * 4), Math.floor(t * 5)) % 9 === 0) c = C.bolha;
        }
      }
      px[k] = c;
    }
  }
}

/** O canvas da arena (N x N pixels, ampliado P vezes). */
function ArenaPixel({ j, N, P, V, so, className = '' }: { j: Jogo; N: number; P: number; V: number; so?: { anel: number; meia: number }; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const buf = useMemo(() => (typeof ImageData === 'undefined' ? null : new ImageData(N, N)), [N]);
  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g || !buf) return;
    pintar(new Uint32Array(buf.data.buffer), N, j, V, so);
    g.putImageData(buf, 0, 0);
  });
  return <canvas ref={ref} width={N} height={N} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} style={{ imageRendering: 'pixelated', width: N * P, height: N * P }} aria-hidden />;
}

/**
 * A marca de onde você cai: quatro cantos grossos com contorno escuro. Apagada (cinza-azulado,
 * vazada) sem barco perto; acesa (dourada e cheia, com brilho) com barco perto.
 */
function Marca({ acesa }: { acesa: boolean }) {
  // os cantos (x, y, largura, altura) numa grade 14 x 12
  const cantos: [number, number, number, number][] = [
    [0, 0, 4, 2], [0, 0, 2, 4],
    [10, 0, 4, 2], [12, 0, 2, 4],
    [0, 10, 4, 2], [0, 8, 2, 4],
    [10, 10, 4, 2], [12, 8, 2, 4],
  ];
  const cor = acesa ? '#ffd84a' : '#7e93a3';
  return (
    <svg viewBox="-1 -1 16 14" className="w-full" shapeRendering="crispEdges" aria-hidden>
      <g fill="#0a0c14">{cantos.map(([x, y, w, h], n) => <rect key={n} x={x - 1} y={y - 1} width={w + 2} height={h + 2} />)}</g>
      <g fill={cor}>{cantos.map(([x, y, w, h], n) => <rect key={n} x={x} y={y} width={w} height={h} />)}</g>
      {acesa ? (
        <g fill="#fff6c8">
          <rect x={0} y={0} width={2} height={1} />
          <rect x={12} y={0} width={2} height={1} />
          <rect x={0} y={10} width={2} height={1} />
          <rect x={12} y={10} width={2} height={1} />
        </g>
      ) : (
        <g fill="#0a0c14">
          <rect x={1} y={1} width={2} height={1} />
          <rect x={11} y={1} width={2} height={1} />
          <rect x={1} y={10} width={2} height={1} />
          <rect x={11} y={10} width={2} height={1} />
        </g>
      )}
    </svg>
  );
}

/** A bandeira do placar: cheia (tomada) ou só o contorno (ainda não). */
function BandeiraPlacar({ cheia }: { cheia: boolean }) {
  return (
    <svg viewBox="0 0 8 10" className="inline-block w-3.5 align-middle lg:w-5" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={2} height={10} fill={cheia ? '#3a220e' : '#8a7a64'} />
      {cheia ? (
        <>
          <rect x={2} y={0} width={6} height={6} fill="#3a0a10" />
          <rect x={2} y={1} width={5} height={4} fill="#e8303a" />
          <rect x={2} y={1} width={5} height={1} fill="#ff8a6a" />
        </>
      ) : (
        <>
          <rect x={2} y={0} width={6} height={1} fill="#c8c0b0" />
          <rect x={2} y={5} width={6} height={1} fill="#c8c0b0" />
          <rect x={7} y={1} width={1} height={4} fill="#c8c0b0" />
        </>
      )}
    </svg>
  );
}

/** O Mergulhador, esperando no barco do meio. */
function Campeao() {
  const e = useMemo(() => (INIMIGOS.mergulhador ? novaLuta(INIMIGOS.mergulhador) : null), []);
  return e ? <SpriteInimigo e={e} /> : null;
}

/** Um desenho pequeno de pixels (cada letra uma cor; ponto = vazio). */
function Pix({ linhas, cores, className }: { linhas: string[]; cores: Record<string, string>; className?: string }) {
  const w = Math.max(...linhas.map((l) => l.length));
  return (
    <svg viewBox={`0 0 ${w} ${linhas.length}`} className={className} shapeRendering="crispEdges" aria-hidden>
      {linhas.flatMap((l, y) =>
        [...l].map((ch, x) => (cores[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={cores[ch]} /> : null)),
      )}
    </svg>
  );
}
const CORES_DICA = { a: '#1a5a8a', o: '#2a74a8', k: '#3a220e', c: '#7a4a24', t: '#a87a48', y: '#f2c14e', g: '#9fb8c8', w: '#e8f6ff', s: '#f4e2b4' };

/** A dica do "perdeu", desenhada: pule ANTES do barco chegar na marca (ou: barco borbulhando, saia dele). */
function DicaDesenhada({ afundou }: { afundou: boolean }) {
  return (
    <div className="pixel-box relative w-[min(56cqw,80cqh)] bg-[#0f1a2a] p-[2%]" aria-label={afundou ? 'Barco borbulhando afunda: pule para fora dele' : 'Pule quando o barco ainda está chegando na marca'}>
      {afundou ? (
        <Pix
          className="block w-full"
          cores={CORES_DICA}
          linhas={[
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaaaawaaaaaawaaaaaaaaaa',
            'aaaawaaaaawaaaaaawaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaakkkkkkkkkkkkkkkkaaaaa',
            'aawkccccccccccccccykwaaa',
            'aaaktttttttttttttttkaaaa',
            'aawkccccccccccccccykaaaa',
            'aaakkkkkkkkkkkkkkkkaawaa',
            'aaaaaawaaaaaawaaaaaaaaaa',
            'aaaaaaaaaawaaaaaaawaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'kkkkkkkkkkkkkkkkkkkkkkkk',
            'ssssssssssssssssssssssss',
          ]}
        />
      ) : (
        <Pix
          className="block w-full"
          cores={CORES_DICA}
          linhas={[
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aakkkkkkkkkkaaayyyyyaaaa',
            'aakccccccccykaaaaaaaaoaa',
            'aaktttttttttyaayaaayaaaa',
            'aakccccccccykaaaaaaaaaaa',
            'aakkkkkkkkkkaaayyyyyaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaoaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'kkkkkkkkkkkkkkkkkkkkkkkk',
            'ssssssssssssssssssssssss',
          ]}
        />
      )}
      {/* o Octavius pulando: para dentro (barco chegando) ou para fora (barco afundando) */}
      <div className="absolute w-[16%]" style={afundou ? { left: '36%', bottom: '2%' } : { left: '62%', bottom: '30%' }}>
        <Retrato quem="octavius" />
      </div>
      <svg viewBox="0 0 5 7" shapeRendering="crispEdges" className="absolute w-[6%]" style={afundou ? { left: '54%', bottom: '8%', transform: 'scaleY(-1)' } : { left: '79%', bottom: '60%' }} aria-hidden>
        <rect x={2} y={0} width={1} height={7} fill="#4ad46a" />
        <rect x={1} y={1} width={3} height={1} fill="#4ad46a" />
        <rect x={0} y={2} width={5} height={1} fill="#4ad46a" />
        <rect x={1} y={2} width={3} height={1} fill="#4ad46a" />
      </svg>
    </div>
  );
}

/** A vitória: fanfarra e o título na coluna do lado (o herói pula no barco do campeão, sem nada por cima). */
function Chegou({ lateral, largura, topo, onFim }: { lateral: number; largura: number; topo: number; onFim: () => void }) {
  const fim = useRef(onFim);
  fim.current = onFim;
  useEffect(() => {
    const id = window.setTimeout(() => fim.current(), 1800);
    return () => window.clearTimeout(id);
  }, []);
  const lado = lateral > 90;
  return (
    <div
      className="pointer-events-none absolute z-[40] flex justify-center"
      style={lado ? { left: largura - lateral, width: lateral, top: topo } : { left: 0, right: 0, top: 8 }}
      aria-label="Chegou ao barco do campeão"
    >
      <div className="surgir flex flex-col items-center gap-2">
        <p className="bg-black/80 px-3 py-2 font-pixel text-lg text-[#4ad46a] sm:text-2xl" style={{ textShadow: '3px 3px 0 #000' }}>
          CHEGOU!
        </p>
        <span className="pulos-vitoria block w-12 sm:w-16">
          <Icone nome="trofeu" className="w-full" />
        </span>
      </div>
    </div>
  );
}

/** A dica da prancha: o barco do campeão visto de cima, com a prancha dourada, e o pulo certo em cima dela. */
function DicaPrancha() {
  return (
    <div className="pixel-box relative w-[min(40cqw,60cqh)] bg-[#0f1a2a] p-[2%]" aria-label="Pule para o barco do campeão só quando a prancha dourada estiver na sua frente">
      <Pix
        className="block w-full"
        cores={CORES_DICA}
        linhas={[
          'aaaaaaaaaaaaaaaa',
          'aaaaakkkkkkaaaaa',
          'aaaakccccccka-aa',
          'aaakcctttcccka-a',
          'aaakccccccccka-a',
          'aaakcctttccckaaa',
          'aaaakccccccckaaa',
          'aaaaakkytykkaaaa',
          'aaaaaakytykaaaaa',
          'aaaaaakytykaaaaa',
          'aaaaaaaaaaaaaaaa',
          'aaaaaaaaaaaaaaaa',
          'kkkkkkkkkkkkkkkk',
          'ssssssssssssssss',
        ]}
      />
      <div className="absolute w-[24%]" style={{ left: '38%', bottom: '8%' }}>
        <Retrato quem="octavius" />
      </div>
    </div>
  );
}

/** A escada de anéis (nas laterais largas): onde você está, da beira até o campeão. */
function Escada({ j, compacta }: { j: Jogo; compacta: boolean }) {
  const onde = j.pulo ? j.pulo.de : j.anel;
  return (
    <div className={`flex flex-col items-center ${compacta ? 'gap-[3px]' : 'gap-1.5'}`} aria-hidden>
      {Array.from({ length: N_ANEIS + 2 }, (_, n) => N_ANEIS - n).map((k) => (
        <div key={k} className={`flex items-center justify-center border-2 ${compacta ? 'h-6 w-12' : 'h-11 w-16'} ${onde === k ? 'border-[#f2c14e] bg-[#c8962a]/30' : 'border-[#5a4c3c] bg-black/40'} ${k > j.melhor + 1 && k < N_ANEIS ? 'opacity-50' : ''} ${k <= j.melhor && onde !== k ? 'border-[#4ad46a]' : ''}`}>
          {k === N_ANEIS ? (
            <Icone nome="trofeu" className={compacta ? 'w-5' : 'w-7'} />
          ) : k === -1 ? (
            <Icone nome="muro" className={compacta ? 'w-5' : 'w-7'} />
          ) : (
            <span className={`relative flex flex-col items-center gap-0.5 ${compacta ? 'w-6' : 'w-9'}`}>
              <Icone nome="barco" className="w-full" />
              <span className="flex gap-0.5">
                {Array.from({ length: k + 1 }, (_, n) => (
                  <span key={n} className="block h-1 w-1 bg-[#f2c14e]" />
                ))}
              </span>
              {k <= j.melhor && (
                <span className={`absolute -right-[55%] -top-[30%] ${compacta ? 'w-3' : 'w-4'}`}>
                  <Icone nome="bandeira" className="w-full" />
                </span>
              )}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function Naumaquia({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'ganhou' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const ent = useRef<Entrada>({ andar: 0, dentro: false, fora: false });
  const lados = useRef({ esq: false, dir: false });
  const olhar = useRef(1);
  const afundados = useRef(0);
  const bateuCasco = useRef(0);
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const atualizar = () => {
    ent.current.andar = (lados.current.dir ? 1 : 0) - (lados.current.esq ? 1 : 0);
    if (ent.current.andar) olhar.current = ent.current.andar;
  };
  const caixaRef = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  useEffect(() => {
    const el = caixaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => e && setTela({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa === 'antes' || etapa === 'fim']);

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.esq = true;
      else if (['arrowright', 'd'].includes(k)) lados.current.dir = true;
      else if (['arrowup', 'w', ' '].includes(k)) {
        if (!ev.repeat) ent.current.dentro = true;
      } else if (['arrowdown', 's'].includes(k)) {
        if (!ev.repeat) ent.current.fora = true;
      } else return;
      ev.preventDefault();
      desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['arrowleft', 'a'].includes(k)) lados.current.esq = false;
      if (['arrowright', 'd'].includes(k)) lados.current.dir = false;
      atualizar();
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, ent.current, dt);
      ent.current.dentro = false;
      ent.current.fora = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'caiu') {
          tocar('onda');
          if (velho.pulo && velho.pulo.para >= N_ANEIS) bateuCasco.current++;
        }
        if (av.tipo === 'afundou') afundados.current++;
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'anel') tocar('selecionar');
        if (av.tipo === 'trancado') tocar('falha');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'chegou') {
        tocar('fanfarra');
        setEtapa('ganhou');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // o tamanho da arena: o círculo inteiro abaixo da faixa do topo, em pixels inteiros. Na tela baixa
  // (celular deitado) a arena usa a altura toda: em cima só fica a plateia do outro lado embaixo da faixa
  const baixa = tela.h < 520;
  const topoBase = toque && !baixa ? 42 : baixa ? 2 : 8;
  const livre = Math.max(160, Math.min(tela.h - topoBase - (baixa ? 2 : 8), tela.w - 16));
  const P = Math.max(2, Math.round(livre / 112));
  const N = Math.floor(livre / P);
  const S = N * P;
  const lateral = (tela.w - S) / 2;
  const V = S < 460 ? V_BAIXA : V_TODA;
  const larguraHeroi = S * (S < 460 ? 0.085 : 0.075);
  // os pés do Octavius (na beira, embaixo) nunca saem da tela
  const yPes = S * (0.5 + RAIO_BEIRA / (2 * V)) + larguraHeroi * 0.55;
  const topo = Math.min(topoBase, tela.h - 4 - yPes);
  const emJogo = etapa === 'jogo';

  const r = raioDoHeroi(jogo);
  const pulando = jogo.pulo ? Math.sin(Math.min(1, (jogo.t - jogo.pulo.t0) / PULO_DURA) * Math.PI) : 0;
  const caiu = jogo.avisos.find((a) => a.tipo === 'caiu' && jogo.t - a.t < 1.1);
  const anelAviso = jogo.avisos.find((a) => a.tipo === 'anel' && jogo.t - a.t < 1.4);
  const meu = barcoDoHeroi(jogo);
  const afundando = meu && estadoDoBarco(meu, jogo.t) === 'avisa';
  const marca = !jogo.pulo && jogo.anel + 1 < jogo.aneis.length && podeEntrar(jogo) ? { raio: jogo.aneis[jogo.anel + 1]!.raio, acesa: marcaAcesa(jogo), bandeira: precisaBandeira(jogo, jogo.anel + 1) } : null;
  const trancado = emJogo && jogo.avisos.some((a) => a.tipo === 'trancado' && jogo.t - a.t < 1.2);
  const nadando = jogo.t < jogo.imuneAte;
  const emY = (raio: number) => `${50 + (raio / (2 * V)) * 100}%`;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} className={`controle-toque flex select-none items-center justify-center gap-1 border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '4.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      {emJogo && (
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-[14px]">
          PULE DE BARCO EM BARCO RUMO AO MEIO
          {/* as bandeiras tomadas: uma por anel (cada uma é um ponto de controle) */}
          <span className="inline-flex items-center gap-0.5" aria-label={`${jogo.melhor + 1} de ${N_ANEIS} bandeiras`}>
            {Array.from({ length: N_ANEIS }, (_, k) => k).map((k) => (
              <BandeiraPlacar key={k} cheia={k <= jogo.melhor} />
            ))}
          </span>
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`${jogo.vidas} chances`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < jogo.vidas ? '' : 'opacity-25'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle lg:w-5" />
            </span>
          ))}
        </span>
      </div>
      )}
      <Palco lugar={lugar} className={caiu && emJogo ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && etapa !== 'fim' && (
          <div ref={caixaRef} className="absolute inset-0 z-[5] overflow-hidden bg-[#2a2018]">
            {/* nas laterais largas: a escada dos anéis e o campeão esperando */}
            {/* a plateia nas laterais (fora da arena) */}
            <div className="absolute inset-0" style={{ backgroundImage: PLATEIA, backgroundSize: '48px 48px', imageRendering: 'pixelated' }} aria-hidden />
            <div className="absolute inset-0 bg-[#140e0a]/60" aria-hidden />
            {lateral > 90 && (
              <>
                <div className="absolute left-0 flex justify-center" style={{ top: baixa ? 46 : Math.max(topo, 0) + 8, width: lateral }}>
                  <Escada j={jogo} compacta={baixa} />
                </div>
                <div className="absolute right-0 flex flex-col items-center gap-1" style={{ top: baixa ? 8 : Math.max(topo, 0) + 8, width: lateral }} aria-hidden>
                  <div className={`pixel-box flex items-end justify-center bg-[#1a5a8a] px-2 pt-2 ${baixa ? 'w-16' : 'w-24'}`}>
                    <div className="w-full">
                      <Campeao />
                    </div>
                  </div>
                  <span className="font-pixel text-[9px] text-[#f2c14e]">CAMPEÃO</span>
                </div>
              </>
            )}
            <div className="absolute left-1/2 -translate-x-1/2" style={{ top: topo, width: S, height: S }}>
              <ArenaPixel j={jogo} N={N} P={P} V={V} />
              {/* o campeão esperando no meio */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 w-[9%] -translate-x-1/2 -translate-y-[80%]" aria-hidden>
                <div className="respirar">
                  <Campeao />
                </div>
              </div>
              {/* o Octavius (sempre embaixo; a arena gira em volta dele) */}
              <div
                className="pointer-events-none absolute left-1/2 z-[5]"
                style={{
                  width: larguraHeroi,
                  top: emY(etapa === 'ganhou' ? RAIO_CENTRO : r),
                  // chegou: fica de pé ao lado do campeão no barco do meio (não em cima dele)
                  translate: etapa === 'ganhou' ? '-125% -78%' : `-50% calc(-62% - ${pulando * 40}%)`,
                  scale: `${1 + pulando * 0.25}`,
                  opacity: nadando && Math.floor(jogo.t * 8) % 2 ? 0.4 : 1,
                }}
              >
                <div className={etapa === 'ganhou' ? 'pulos-vitoria' : afundando ? 'tremer' : ent.current.andar ? 'andar' : 'respirar'}>
                  <Retrato quem="octavius" espelhar={olhar.current < 0} />
                </div>
              </div>
              {/* os barcos do próximo anel em volta do ponto de queda, por cima do herói: nunca escondidos */}
              {emJogo && marca && <ArenaPixel j={jogo} N={N} P={P} V={V} so={{ anel: jogo.anel + 1, meia: (larguraHeroi * 0.75 * 2 * V) / S }} className="z-[6]" />}
              {/* onde você cai se pular agora. Acende com barco PERTO: não diz se o pulo dá certo. */}
              {emJogo && marca && (
                <span className={`pointer-events-none absolute left-1/2 z-[7] block -translate-x-1/2 -translate-y-1/2 ${S < 460 ? 'w-[12%]' : 'w-[9%]'}`} style={{ top: emY(marca.raio) }} aria-hidden>
                  <Marca acesa={marca.acesa} />
                  {/* o anel ainda não foi tomado: mire no barco da bandeira */}
                  {marca.bandeira && (
                    <span className="absolute -right-[55%] -top-[45%] block w-[60%]">
                      <Icone nome="bandeira" className="w-full" />
                    </span>
                  )}
                </span>
              )}
              {caiu && emJogo && (
                <span className="pointer-events-none absolute left-1/2 block w-[12%] -translate-x-1/2 -translate-y-1/2" style={{ top: emY(r) }} aria-hidden>
                  <Icone nome="respingo" className="w-full" />
                </span>
              )}
            </div>
            {/* os recados ficam na coluna da direita (fora da arena), embaixo do campeão: não cobrem barco nem herói */}
            {emJogo && (caiu || anelAviso || trancado) && (
              <span
                className={`pointer-events-none absolute z-[30] -translate-x-1/2 whitespace-nowrap bg-black/80 px-2 py-1 font-pixel ${caiu ? 'text-sm text-[#7ac8ff]' : 'text-[10px] ' + (trancado ? 'text-[#ff9a8a]' : 'text-[#f2c14e]')}`}
                style={lateral > 90 ? { left: tela.w - lateral / 2, top: baixa ? 130 : Math.max(topo, 0) + 190 } : { left: '50%', top: Math.max(topo, 0) + 6 }}
              >
                {caiu ? 'TCHIBUM!' : trancado ? 'PEGUE A BANDEIRA' : `BANDEIRA ${jogo.melhor + 1}!`}
              </span>
            )}
            {etapa === 'ganhou' && <Chegou lateral={lateral} largura={tela.w} topo={baixa ? 130 : Math.max(topo, 0) + 190} onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="ENSOPADO!"
                cor="#7ac8ff"
                desenho={bateuCasco.current >= 2 ? <DicaPrancha /> : <DicaDesenhada afundou={afundados.current >= 2} />}
                linha={bateuCasco.current >= 2 ? 'Suba pela prancha dourada do campeão.' : afundados.current >= 2 ? 'Barco borbulhando afunda: pule fora dele.' : 'Pule quando o barco vem chegando na marca.'}
                onDeNovo={() => {
                  const n = novoJogo();
                  jogoRef.current = n;
                  afundados.current = 0;
                  bateuCasco.current = 0;
                  setJogo(n);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {emJogo && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-2">
            <JoystickLado onLado={(l) => ((lados.current.esq = l < 0), (lados.current.dir = l > 0), atualizar())} />
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="relative">
              {botao(<><Icone nome="cima" className="w-4" />PULAR</>, 'Pular para dentro', () => (ent.current.dentro = true), 'border-[#f2c14e] text-[#f2c14e]')}
              {/* o primeiro pulo: com barco chegando na marca, a mãozinha mostra o PULAR */}
              {jogo.anel < 0 && jogo.melhor < 0 && marca?.acesa && (
                <span className="piscar pointer-events-none absolute -left-8 top-1/2 block w-7 -translate-y-1/2 -rotate-90" aria-hidden>
                  <Icone nome="mao" className="w-full" />
                </span>
              )}
            </div>
            {botao(<><Icone nome="baixo" className="w-4" />VOLTAR</>, 'Pular para fora', () => (ent.current.fora = true), jogo.anel >= 0 ? '' : 'opacity-40')}
          </div>
        </div>
      )}
      {!toque && emJogo && <p className="text-center text-[10px] text-muted">Setas de lado: andar - Espaço ou seta p/ cima: pular - Seta p/ baixo: voltar</p>}
    </div>
  );
}
