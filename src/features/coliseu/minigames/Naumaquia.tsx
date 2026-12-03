import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { INIMIGOS } from '@/game/historia/inimigos';
import { novaLuta } from '@/game/historia/luta';
import { SpriteInimigo } from '../Luta';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  anguloDoBarco,
  anguloDoHeroi,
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
const V_BAIXA = 10.1;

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
};
const hash = (a: number, b: number, c = 0) => (((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) >>> 0) % 997;

/** Desenha a arena inteira (pixel a pixel) no buffer do canvas N x N. */
function pintar(px: Uint32Array, N: number, j: Jogo, V: number) {
  const u = (2 * V) / N;
  const heroi = anguloDoHeroi(j);
  const t = j.t;
  const aneis = j.aneis.map((anel) => ({
    anel,
    giro: giroDoAnel(anel, t),
    barcos: anel.barcos.map((b) => ({ b, a: anguloDoBarco(anel, b, t), e: estadoDoBarco(b, t) })),
  }));
  const tAgua = Math.floor(t * 1.5);
  const pisca = Math.floor(t * 6) % 2 === 0;
  for (let py = 0; py < N; py++) {
    const y = (py + 0.5 - N / 2) * u;
    for (let qx = 0; qx < N; qx++) {
      const x = (qx + 0.5 - N / 2) * u;
      const r = Math.hypot(x, y);
      const k = py * N + qx;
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
      // o barco do campeão
      if (r < RAIO_CENTRO) {
        px[k] = r > RAIO_CENTRO - u * 1.2 ? C.borda : r > RAIO_CENTRO - 0.5 && r < RAIO_CENTRO - 0.5 + u ? C.tabua : C.casco;
        continue;
      }
      // a água (umas ondinhas que mexem)
      let c = C.agua;
      const ha = hash(Math.floor(r / 0.45), Math.floor(a / 4), tAgua);
      if (ha % 41 === 0) c = C.aguaClara;
      else if (ha % 53 === 0) c = C.aguaFunda;
      // os barcos
      for (const { anel, giro, barcos } of aneis) {
        const dr = r - anel.raio;
        if (Math.abs(dr) > 1.15) continue;
        const grau = (u / r) * (180 / Math.PI); // um pixel, em graus
        for (const { b, a: a0, e } of barcos) {
          const d = norm(a - a0);
          if (e === 'afundado') {
            // só a espuma onde ele afundou
            if (Math.abs(dr) < 0.35 && d < b.tam && hash(Math.floor(d / 3), Math.floor(r * 3), Math.floor(t * 4)) % 4 === 0) c = C.espuma;
            continue;
          }
          if (Math.abs(dr) <= 0.62 && d < b.tam) {
            const proa = anel.vel > 0 ? d > b.tam - 3 : d < 3;
            const beira = Math.abs(dr) > 0.62 - u * 1.1 || d < grau * 1.1 || d > b.tam - grau * 1.1;
            if (beira) c = C.borda;
            else if (proa) c = anel.raio > 5 && anel.raio < 6 ? C.vermelho : C.ouro;
            else if (Math.abs(dr - 0.18) < u * 0.5) c = C.tabua;
            else c = e === 'avisa' && pisca ? C.cascoClaro : C.casco;
            break;
          }
          // os remos: mexem mais rápido quando o anel acelera
          if (Math.abs(dr) > 0.62 && Math.abs(dr) < 1.1 && d > 2 && d < b.tam - 2) {
            const fase = Math.round(Math.sin((giro / 6) * (Math.PI / 180) * 20) * 1.5);
            const no = (d + fase * (Math.abs(dr) - 0.62) * 2) % 11;
            if (no < grau * 1.2) c = C.remo;
          }
          // borbulhando: bolhas em volta
          if (e === 'avisa' && Math.abs(dr) < 1.0 && d < b.tam && hash(Math.floor(d / 2.5), Math.floor(r * 4), Math.floor(t * 5)) % 9 === 0) c = C.bolha;
        }
      }
      px[k] = c;
    }
  }
}

/** O canvas da arena (N x N pixels, ampliado P vezes). */
function ArenaPixel({ j, N, P, V }: { j: Jogo; N: number; P: number; V: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const buf = useMemo(() => (typeof ImageData === 'undefined' ? null : new ImageData(N, N)), [N]);
  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g || !buf) return;
    pintar(new Uint32Array(buf.data.buffer), N, j, V);
    g.putImageData(buf, 0, 0);
  });
  return <canvas ref={ref} width={N} height={N} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated', width: N * P, height: N * P }} aria-hidden />;
}

/** A marca de onde você cai: um quadrado tracejado (dourado com barco perto, cinza sem). */
function Marca({ acesa }: { acesa: boolean }) {
  const c = acesa ? '#f2c14e' : '#9fb8c8';
  const q: ReactNode[] = [];
  for (let n = 0; n < 12; n += 2) {
    q.push(<rect key={`a${n}`} x={n} y={0} width={1} height={1} />, <rect key={`b${n}`} x={11 - n} y={9} width={1} height={1} />);
    if (n < 10) q.push(<rect key={`c${n}`} x={0} y={n} width={1} height={1} />, <rect key={`d${n}`} x={11} y={9 - n} width={1} height={1} />);
  }
  return (
    <svg viewBox="-1 -1 14 12" className="w-full" shapeRendering="crispEdges">
      <g fill="#000" opacity={0.6} transform="translate(0.5 0.5)">{q}</g>
      <g fill={c}>{q}</g>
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

/** A dica do "perdeu", desenhada: pule ANTES do barco chegar na marca; barco borbulhando: saia dele. */
function DicaDesenhada() {
  const caixa = (filhos: ReactNode, marca: 'check' | 'xis') => (
    <div className="pixel-box relative flex h-20 w-28 items-center justify-center bg-[#0f1a2a] p-2 sm:h-24 sm:w-32">
      {filhos}
      <span className="absolute right-1 top-1 w-5">
        <Icone nome={marca} className="w-full" />
      </span>
    </div>
  );
  return (
    <div className="flex gap-3" aria-label="Dica: pule quando o barco ainda está chegando na marca; barco borbulhando afunda, saia dele">
      {caixa(
        <Pix
          className="w-full"
          cores={CORES_DICA}
          linhas={[
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aakkkkkkkkkkaaagagagaaaa',
            'sskccccccccykaaaaaaaaoaa',
            'aakttttttttykaagaaagaaaa',
            'sskccccccccykaaaaaaaaaaa',
            'aakkkkkkkkkkaaagagagaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
            'aaaoaaaaaaaaaaaaaaaaaaaa',
            'aaaaaaaaaaaaaaaaaaaaaaaa',
          ]}
        />,
        'check',
      )}
      {caixa(
        <Pix
          className="w-full"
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
          ]}
        />,
        'xis',
      )}
    </div>
  );
}

/** A escada de anéis (nas laterais largas): onde você está, da beira até o campeão. */
function Escada({ j }: { j: Jogo }) {
  const onde = j.pulo ? j.pulo.de : j.anel;
  return (
    <div className="flex flex-col items-center gap-1.5" aria-hidden>
      {[3, 2, 1, 0, -1].map((k) => (
        <div key={k} className={`flex h-11 w-16 items-center justify-center border-2 ${onde === k ? 'border-[#f2c14e] bg-[#c8962a]/30' : 'border-[#5a4c3c] bg-black/40'} ${k > j.melhor + 1 && k < 3 ? 'opacity-50' : ''}`}>
          {k === 3 ? (
            <Icone nome="trofeu" className="w-7" />
          ) : k === -1 ? (
            <Icone nome="muro" className="w-7" />
          ) : (
            <span className="flex w-9 flex-col items-center gap-0.5">
              <Icone nome="barco" className="w-full" />
              <span className="flex gap-0.5">
                {Array.from({ length: k + 1 }, (_, n) => (
                  <span key={n} className="block h-1 w-1 bg-[#f2c14e]" />
                ))}
              </span>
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
        if (av.tipo === 'caiu') tocar('onda');
        if (av.tipo === 'pulou') tocar('esquiva');
        if (av.tipo === 'anel') tocar('selecionar');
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

  // a vitória: o Octavius pulando no barco do campeão, depois a conversa
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    const id = window.setTimeout(() => setEtapa('fim'), 1600);
    return () => window.clearTimeout(id);
  }, [etapa]);

  // o tamanho da arena: o círculo inteiro abaixo da faixa do topo, em pixels inteiros
  const topo = toque ? 42 : 8;
  const livre = Math.max(160, Math.min(tela.h - topo - 8, tela.w - 16));
  const P = Math.max(2, Math.round(livre / 112));
  const N = Math.floor(livre / P);
  const S = N * P;
  const lateral = (tela.w - S) / 2;
  const V = S < 460 ? V_BAIXA : V_TODA;
  const emJogo = etapa === 'jogo';

  const r = raioDoHeroi(jogo);
  const pulando = jogo.pulo ? Math.sin(Math.min(1, (jogo.t - jogo.pulo.t0) / PULO_DURA) * Math.PI) : 0;
  const caiu = jogo.avisos.find((a) => a.tipo === 'caiu' && jogo.t - a.t < 1.1);
  const anelAviso = jogo.avisos.find((a) => a.tipo === 'anel' && jogo.t - a.t < 1.4);
  const meu = barcoDoHeroi(jogo);
  const afundando = meu && estadoDoBarco(meu, jogo.t) === 'avisa';
  const marca = !jogo.pulo && jogo.anel + 1 < jogo.aneis.length ? { raio: jogo.aneis[jogo.anel + 1]!.raio, acesa: marcaAcesa(jogo) } : null;
  const emY = (raio: number) => `${50 + (raio / (2 * V)) * 100}%`;

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, extra = '') => (
    <BotaoSegurar aria={aria} onDown={onDown} className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 border-[#c8962a] bg-black/55 px-3 font-pixel text-[10px] text-[#f4e2b4] active:bg-[#c8962a]/40 ${extra}`} style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '4.6rem' }}>
      {rotulo}
    </BotaoSegurar>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          ANÉIS
          {/* onde você está agora: um barquinho por anel */}
          <span className="inline-flex items-center gap-0.5" aria-label={`Anel ${Math.max(0, Math.min(3, jogo.anel + 1))} de 3`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={k <= jogo.anel ? '' : 'opacity-25 grayscale'}>
                <Icone nome="barco" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`${jogo.vidas} chances`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < jogo.vidas ? '' : 'opacity-25'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={caiu && emJogo ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa !== 'antes' && etapa !== 'fim' && (
          <div ref={caixaRef} className="absolute inset-0 z-[5] overflow-hidden bg-[#2a2018]">
            {/* nas laterais largas: a escada dos anéis e o campeão esperando */}
            {lateral > 130 && tela.h > 520 && (
              <>
                <div className="absolute left-0 flex justify-center" style={{ top: topo + 8, width: lateral }}>
                  <Escada j={jogo} />
                </div>
                <div className="absolute right-0 flex flex-col items-center gap-1" style={{ top: topo + 8, width: lateral }} aria-hidden>
                  <div className="pixel-box flex w-24 items-end justify-center bg-[#1a5a8a] px-2 pt-2">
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
                className={`pointer-events-none absolute left-1/2 z-[5] ${S < 460 ? 'w-[12%]' : 'w-[8%]'}`}
                style={{
                  top: emY(etapa === 'ganhou' ? RAIO_CENTRO : r),
                  translate: `-50% calc(-62% - ${pulando * 40}%)`,
                  scale: `${1 + pulando * 0.25}`,
                  opacity: jogo.t < jogo.imuneAte && Math.floor(jogo.t * 8) % 2 ? 0.4 : 1,
                }}
              >
                <div className={etapa === 'ganhou' ? 'pulos-vitoria' : afundando ? 'tremer' : ent.current.andar ? 'andar' : 'respirar'}>
                  <Retrato quem="octavius" espelhar={olhar.current < 0} />
                </div>
              </div>
              {/* onde você cai se pular agora. Acende com barco PERTO: não diz se o pulo dá certo. */}
              {emJogo && marca && (
                <span className="pointer-events-none absolute left-1/2 z-[6] block w-[9%] -translate-x-1/2 -translate-y-1/2" style={{ top: emY(marca.raio) }} aria-hidden>
                  <Marca acesa={marca.acesa} />
                </span>
              )}
              {caiu && emJogo && (
                <span className="pointer-events-none absolute left-1/2 block w-[12%] -translate-x-1/2 -translate-y-1/2" style={{ top: emY(RAIO_BEIRA - 1.2) }} aria-hidden>
                  <Icone nome="respingo" className="w-full" />
                </span>
              )}
            </div>
            {caiu && emJogo && (
              <span className="pointer-events-none absolute left-1/2 z-[30] -translate-x-1/2 bg-black/80 px-3 py-1 font-pixel text-sm text-[#7ac8ff]" style={{ top: topo + S * 0.3 }}>
                TCHIBUM!
              </span>
            )}
            {anelAviso && !caiu && emJogo && (
              <span className="pointer-events-none absolute left-1/2 z-[30] -translate-x-1/2 bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e]" style={{ top: topo + S * 0.3 }}>
                ANEL {jogo.melhor + 1}!
              </span>
            )}
            {etapa === 'ganhou' && (
              <div className="pointer-events-none absolute left-1/2 z-[30] flex -translate-x-1/2 flex-col items-center gap-1 bg-black/80 px-5 py-2" style={{ top: topo + S * 0.18 }}>
                <span className="pulos-vitoria block w-10">
                  <Icone nome="trofeu" className="w-full" />
                </span>
                <span className="font-pixel text-sm text-[#4ad46a]">CHEGOU!</span>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#0a1420] p-3 text-center">
                <p className="font-pixel text-sm text-[#7ac8ff]">ENSOPADO!</p>
                <DicaDesenhada />
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo();
                    jogoRef.current = n;
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
                >
                  TENTAR DE NOVO
                </button>
              </div>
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
            {botao(<><Icone nome="cima" className="w-4" />PULAR</>, 'Pular para dentro', () => (ent.current.dentro = true), 'border-[#f2c14e] text-[#f2c14e]')}
            {botao(<><Icone nome="baixo" className="w-4" />VOLTAR</>, 'Pular para fora', () => (ent.current.fora = true), jogo.anel >= 0 ? '' : 'opacity-40')}
          </div>
        </div>
      )}
      {!toque && emJogo && <p className="text-center text-[10px] text-muted">Teclado: setas de lado andam - seta p/ cima ou espaço pula para dentro - seta p/ baixo pula para fora</p>}
    </div>
  );
}
