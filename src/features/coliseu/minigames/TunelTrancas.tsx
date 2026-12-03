import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { DONO, FASES, ORDEM, TEMPO_TRANCA, VIDAS, ZONA, novoJogo, passo, tocar as tocarRetrato, type Coisa, type Jogo, type Quem } from '@/game/historia/minigames/tunel';
import { desenhar } from '@/ui/pixel/desenho';
import Icone from '@/ui/pixel/Icones';
import Sprite from '@/ui/pixel/Sprite';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BRUTUS_PARADO as BRUTUS_TUNEL_PARADO, CABECA, D, PALETA_POSE, PERNAS, TRONCO, desce } from './CorridaPatio';
import { DerrotaTreino, VitoriaTreino } from './PixelTreino';

/**
 * O TÚNEL DAS TRÊS TRANCAS (refeito em 03/12/2026; era o "revezamento").
 * Você só escolhe quem vai na frente (os três retratos embaixo); quem está na frente resolve sozinho
 * a coisa dele. Cada fase acaba numa tranca: toque nos desenhos na ordem.
 * Lógica em game/historia/minigames/tunel.ts.
 */
const COR: Record<Quem, string> = { cassius: '#f08c50', octavius: '#4ef0dc', helios: '#ffd04a' };
const NOME: Record<Quem, string> = { cassius: 'Cassius', octavius: 'Octavius', helios: 'Helios' };
const OBJETO: Record<Quem, string> = { cassius: 'escudo', octavius: 'rede', helios: 'sol' };
const TECLA: Record<string, Quem> = { '1': 'cassius', j: 'cassius', '2': 'octavius', k: 'octavius', '3': 'helios', l: 'helios' };
// os botões dos retratos (embaixo, à direita) e o chão logo acima deles
const BOTAO = 'min(24cqh, 7.5rem)';
const CHAO = `calc(${BOTAO} + 3cqh + 1rem)`;

/** O escudo laranja do Cassius (o mesmo do desenho dele), em pixel. */
const ESCUDO = [
  '.KKKKKKKK.',
  'KOOOOOOOOK',
  'KOOOWWOOOK',
  'KOOOWWOOOK',
  'KOWWWWWWOK',
  'KOWWWWWWOK',
  'KOOOWWOOOK',
  'KOOOWWOOOK',
  'KoOOOOOOoK',
  '.KoOOOOoK.',
  '..KooooK..',
  '...KKKK...',
];
const PALETA_ESCUDO = { K: '#3a1a0a', O: '#f08c50', o: '#c05a2a', W: '#ffe8c0' };
/** O que cada um usa: o escudo (desenhado aqui), a rede e o sol. */
function Ferramenta({ q, className = '' }: { q: Quem; className?: string }) {
  if (q === 'cassius')
    return (
      <span className={`block ${className}`}>
        <Sprite grade={ESCUDO} paleta={PALETA_ESCUDO} className="mx-auto w-[84%]" />
      </span>
    );
  return <Icone nome={q === 'octavius' ? 'rede' : 'sol'} className={className} />;
}

/** A tocha na parede: suporte de ferro e a chama que tremula. */
function Tocha() {
  return (
    <svg viewBox="0 0 8 14" className="w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="1" width="4" height="5" fill="#ff8a3a" className="tocha" />
      <rect x="3" y="0" width="2" height="2" fill="#ffd04a" className="tocha" />
      <rect x="3" y="3" width="2" height="3" fill="#ffe8a0" />
      <rect x="2" y="6" width="4" height="2" fill="#3a3a42" />
      <rect x="3" y="8" width="2" height="5" fill="#5a3a20" />
      <rect x="1" y="12" width="6" height="2" fill="#3a3a42" />
    </svg>
  );
}

// ---- as coisas do Brutus, em pixel ----
const PEDRA = [
  '...KKKKK....',
  '.KKgggggKK..',
  '.KgGGgggggK.',
  'KgGGgggaggaK',
  'KgGgggaaggaK',
  'KggggggggaaK',
  'KgggaggggaaK',
  'KggaaggggaaK',
  '.KgggggaaaK.',
  '..KKaaaaKK..',
  '....KKKK....',
];
const PALETA_PEDRA = { K: '#2a2a32', g: '#7a7a84', G: '#a8a8b4', a: '#55555f' };
// a pedra rolando: quatro quadros (o desenho virado), em degraus
const PEDRA_QUADROS = [PEDRA, PEDRA.map((l) => [...l].reverse().join('')), [...PEDRA].reverse().map((l) => [...l].reverse().join('')), [...PEDRA].reverse()];
const RATO = (pe: number) => [
  '..........KKK.....',
  '.........KGgGK....',
  '..........KgK.....',
  '...KK..KKKKKKKK...',
  '..KyyKKYYYYYYYYK..',
  '.KyRyyYYYYYYYYYYK.',
  'KyyyyyYYYYYYYYYYKr',
  '.KKyyyYYYYYYYYYKr.',
  '...KKKKKKKKKKKKK.r',
  pe ? '....kk.....kk.....' : '.....kk...kk......',
];
const PALETA_RATO = { K: '#4a2a0a', y: '#e8b84a', Y: '#c8962a', R: '#ff3a3a', G: '#d8d8e0', g: '#8a8a94', r: '#8a6a2a', k: '#4a2a0a' };
const BURACO = [
  '..LLLLLLLLLLLLLLLLLLLL..',
  '.LKKKKKKKKKKKKKKKKKKKKL.',
  'LKK00000000000000000KKKL',
  'LK000000000000000000000L',
  '.LK0000000000000000000L.',
  '..LLLLLLLLLLLLLLLLLLLL..',
];
const PALETA_BURACO = { L: '#b8a888', K: '#2a1a10', '0': '#000000' };
const PALETA_BURACO_CLARO = { L: '#ffe08a', K: '#5a3a1a', '0': '#2a1a0a' };

function Pedra({ x }: { x: number }) {
  return <Sprite grade={PEDRA_QUADROS[Math.floor(x / 3) % 4]!} paleta={PALETA_PEDRA} />;
}
function Rato({ x }: { x: number }) {
  return <Sprite grade={RATO(Math.floor(x / 2) % 2)} paleta={PALETA_RATO} />;
}
function Buraco({ claro }: { claro?: boolean; x?: number }) {
  return <Sprite grade={BURACO} paleta={claro ? PALETA_BURACO_CLARO : PALETA_BURACO} />;
}

// ---- o Brutus na boca do túnel: joga a pedra, solta o rato de corda, cava o buraco ----
const PALETA_BRUTUS_TUNEL = { ...PALETA_POSE, G: '#a8a8b4', g: '#55555f', W: '#7a5030', E: '#9a9aa4', Y: '#c8962a' };
const BRUTUS_PEDRA = desenhar(28, 45, [
  ['G', 18, 0, 8, 6],
  ['g', 20, 3, 5, 2],
  ['M', 21, 4, 4, D + 8],
  ['m', 21, 9, 4, 1],
  ...CABECA,
  ...TRONCO,
  ['P', 1, D + 11, 4, 12],
  ['P', 0, D + 22, 4, 3],
  ...PERNAS,
]);
const BRUTUS_RATO = desenhar(28, 45, [
  ...desce(CABECA, 7),
  ['P', 4, D + 17, 17, 4],
  ['T', 6, D + 20, 13, 9],
  ['t', 6, D + 24, 13, 1],
  ['P', 3, D + 28, 7, 4],
  ['P', 15, D + 28, 7, 4],
  ['T', 2, D + 31, 9, 2],
  ['T', 14, D + 31, 9, 2],
  ['P', 1, D + 18, 4, 10],
  ['M', 20, D + 18, 4, 9],
  ['M', 21, D + 27, 4, 3],
  ['Y', 22, D + 30, 6, 3],
  ['E', 24, D + 28, 2, 2],
]);
const BRUTUS_PA = desenhar(28, 45, [
  ...CABECA,
  ...TRONCO,
  ['P', 1, D + 11, 4, 12],
  ['P', 0, D + 22, 4, 3],
  ['W', 24, D + 2, 2, 28],
  ['M', 21, D + 11, 4, 8],
  ['M', 22, D + 18, 4, 3],
  ['E', 22, D + 29, 6, 5],
  ['g', 22, D + 33, 6, 1],
  ...PERNAS,
]);
const BRUTUS_POSE: Record<Coisa, string[]> = { pedra: BRUTUS_PEDRA, rato: BRUTUS_RATO, buraco: BRUTUS_PA };
const BRUTUS_PARADO = BRUTUS_TUNEL_PARADO;
const DESENHO: Record<Coisa, (p: { x: number; claro?: boolean }) => JSX.Element> = { pedra: Pedra, rato: Rato, buraco: Buraco };
const LARG: Record<Coisa, string> = { pedra: '12cqh', rato: '16cqh', buraco: '26cqh' };
const BAIXO_BURACO = (26 * 6) / 24 - 1.2; // o buraco fica afundado no chão (só a borda de cima no nível do chão)

export function TunelTrancas({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const andou = useRef(0);
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const pausado = usePausado();

  const escolher = (q: Quem) => {
    if (etapa !== 'jogo') return;
    desbloquear();
    const velho = jogoRef.current;
    const n = tocarRetrato(velho, q);
    for (const av of n.avisos.slice(velho.avisos.length)) {
      if (av.tipo === 'troca') tocar('clique');
      if (av.tipo === 'clique') tocar('selecionar');
      if (av.tipo === 'errou-tranca') tocar('dano');
      if (av.tipo === 'abriu') tocar('trombeta');
      if (av.tipo === 'acabou') tocar(n.fim === 'ganhou' ? 'fanfarra' : 'derrota');
    }
    jogoRef.current = n;
    if (n.fim) setEtapa(n.fim === 'ganhou' ? 'venceu' : 'perdeu');
    setJogo(n);
  };
  const escolherRef = useRef(escolher);
  escolherRef.current = escolher;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const q = TECLA[ev.key.toLowerCase()];
      if (!q || ev.repeat) return;
      ev.preventDefault();
      escolherRef.current(q);
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'certo') tocar('escudoMetal');
        if (av.tipo === 'ai' || av.tipo === 'errou-tranca') tocar('dano');
        if (av.tipo === 'tranca') tocar('portao');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('venceu');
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

  const j = jogo;
  const f = j.plano[j.fase]!;
  const trocando = j.t < j.trocandoAte;
  const ai = j.avisos.some((a) => (a.tipo === 'ai' || a.tipo === 'errou-tranca') && j.t - a.t < 0.45);
  const abriu = j.avisos.some((a) => a.tipo === 'abriu' && j.t - a.t < 1.4);
  const escuro = j.fase === 0 ? 0.15 : j.fase === 1 ? 0.35 : 0.45;
  const atras = ORDEM.filter((q) => q !== j.frente);
  // a dica: só nas coisas que ensinam aparece o desenho de quem resolve
  const comDica = (id: number) => id === 0 || id === 1 || id === 100;
  // o túnel passando (as vigas andam com o grupo; param na tranca e quando alguém espera)
  if (!j.tranca && !j.esperando) andou.current = (j.t - j.faseT) * f.vel;
  const viga = 34; // cqw entre uma viga e outra
  const desloc = andou.current % viga;
  const tr = j.tranca;
  const mostrando = tr ? j.t < tr.mostraAte : false;
  // o Brutus na boca do túnel faz a pose da próxima coisa (e segura um instante depois de jogar)
  const prox = f.coisas[j.saiu];
  const falta = prox ? prox.t - (j.t - j.faseT) : 99;
  const saindo = j.vindo.find((v) => v.x > 90);
  const poseBrutus: Coisa | null = tr ? null : saindo ? saindo.tipo : falta < 0.55 && prox ? prox.tipo : null;
  const venceu = etapa === 'venceu';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          TRANCA {j.fase + 1}/{FASES.length}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || venceu) && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: '#16120f', containerType: 'size' }}>
            {/* o túnel: parede de pedra, o teto baixo, as vigas de madeira com tochas passando */}
            <div className="absolute inset-x-0 top-0" style={{ bottom: CHAO, backgroundColor: '#2a2420', backgroundImage: 'linear-gradient(#1c1612 3px, transparent 3px), linear-gradient(90deg, #1c1612 3px, transparent 3px)', backgroundSize: '9cqh 6cqh', backgroundPosition: `${-desloc * 0.5}cqw 0` }} />
            <div className="absolute inset-x-0 top-0 h-[9cqh] border-b-4 border-[#3a2a1a] bg-[#120e0c]" />
            {[0, 1, 2, 3, 4].map((k) => {
              const x = k * viga - desloc + 6;
              return (
                <div key={k} className="absolute top-0" style={{ left: `${x}cqw`, bottom: CHAO, width: '3cqh' }} aria-hidden>
                  <div className="absolute inset-y-0 left-0 w-full border-x-2 border-[#2a1a0c] bg-[#5a3a20]" />
                  <div className="absolute left-[-140%] top-[7cqh] h-[3.5cqh] w-[380%] border-y-2 border-[#2a1a0c] bg-[#6a4426]" />
                  <div className="absolute left-[120%] top-[22cqh] w-[5cqh]">
                    <Tocha />
                  </div>
                </div>
              );
            })}
            <div className="absolute inset-x-0 top-0" style={{ bottom: CHAO, background: `rgba(0,0,0,${escuro})` }} />
            {/* o Brutus na boca do túnel (no fundo, à direita): ele joga as pedras, solta os ratos de corda e cava os buracos */}
            <div className="absolute" style={{ right: '0.5%', bottom: CHAO, height: '30cqh', aspectRatio: '28 / 45', filter: `brightness(${1 - escuro * 0.6})` }} aria-hidden>
              <div className={saindo ? 'tremer' : ''}>
                <Sprite grade={poseBrutus ? BRUTUS_POSE[poseBrutus] : BRUTUS_PARADO} paleta={PALETA_BRUTUS_TUNEL} espelhar />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0" style={{ height: CHAO, background: '#3a3028', boxShadow: 'inset 0 4px 0 #5a4a3a', backgroundImage: 'linear-gradient(90deg, transparent 0 85%, #30261e 85%)', backgroundSize: '12cqh 100%', backgroundPosition: `${-desloc}cqw 0` }} />
            {/* as coisas vindo */}
            {j.vindo.map((v) => {
              const Des = DESENHO[v.tipo];
              return (
                <div key={v.id} data-coisa={v.tipo} data-x={Math.round(v.x)} className="absolute -translate-x-1/2" style={{ left: `${v.x}%`, bottom: v.tipo === 'buraco' ? `calc(${CHAO} - ${BAIXO_BURACO}cqh)` : CHAO, width: LARG[v.tipo] }}>
                  {comDica(v.id) && (
                    <span className={`absolute bottom-full left-1/2 mb-1 block w-[9cqh] -translate-x-1/2 rounded-sm border-2 bg-black/80 p-[1.4cqh] ${j.esperando ? 'piscar-suave' : ''}`} style={{ borderColor: COR[DONO[v.tipo]] }}>
                      <Ferramenta q={DONO[v.tipo]} className="w-full" />
                    </span>
                  )}
                  <Des x={v.x} />
                </div>
              );
            })}
            {/* o que acabou de acontecer na frente */}
            {j.resolvidos
              .filter((r) => j.t - r.t < 0.7)
              .map((r) => (
                <div key={`r${r.id}`} className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${ZONA + (r.certo ? 2 : -6)}%`, bottom: r.tipo === 'buraco' ? `calc(${CHAO} - ${BAIXO_BURACO}cqh)` : CHAO, width: LARG[r.tipo], opacity: 1 - (j.t - r.t) / 0.7 }}>
                  {r.certo && r.tipo === 'rato' && <Icone nome="rede" className="absolute inset-0 z-[2] w-full" />}
                  {r.certo && r.tipo === 'buraco' && (
                    <span className="absolute -top-[300%] left-1/2 flex h-[300%] w-[60%] -translate-x-1/2 flex-col">
                      <span className="flex-1 bg-[#ffd04a]/10" />
                      <span className="flex-1 bg-[#ffd04a]/25" />
                      <span className="flex-1 bg-[#ffd04a]/45" />
                    </span>
                  )}
                  {r.tipo === 'pedra' ? <Pedra x={ZONA} /> : r.tipo === 'rato' ? <Rato x={ZONA} /> : <Buraco claro={r.certo} />}
                </div>
              ))}
            {/* os três: um na frente, dois atrás */}
            {atras.map((q, k) => (
              <div key={q} className="absolute transition-all duration-200" style={{ left: `calc(1cqw + ${k * 9}cqh)`, bottom: CHAO, height: '24cqh', aspectRatio: '46 / 52', filter: 'brightness(0.55)' }} aria-hidden>
                <Retrato quem={q} />
              </div>
            ))}
            <div className="absolute transition-all duration-200" style={{ left: `calc(${ZONA}% - 27cqh)`, bottom: CHAO, height: '31cqh', aspectRatio: '46 / 52', opacity: trocando ? 0.4 : 1 }} aria-hidden>
              {/* a marca de quem está na frente: uma faixa da cor dele no chão */}
              <span className="absolute bottom-[-2cqh] left-[15%] block h-[1.5cqh] w-[70%]" style={{ background: COR[j.frente] }} />
              <div className={j.resolvidos.some((r) => r.certo && j.t - r.t < 0.25) ? 'pose-golpe' : ''}>
                <Retrato quem={j.frente} />
              </div>
              {/* o que ele usa, na mão da frente */}
              <span className="absolute right-[-6%] top-[38%] block w-[34%]">
                <Ferramenta q={j.frente} className="w-full" />
              </span>
            </div>
            {/* a tranca: o segredo pisca e some; os desenhos embaixo são os botões */}
            {tr && (
              <div className="absolute flex flex-col items-center justify-between gap-[1.5cqh] rounded border-4 border-[#5a4a3a] bg-[#2a2018] p-[1.5cqh]" style={{ left: '36%', right: '3%', top: '11cqh', bottom: '3cqh' }}>
                <div className="flex w-full items-center gap-2">
                  <Icone nome="cadeado" className="w-6 shrink-0 sm:w-9" />
                  <div className="h-2.5 flex-1 overflow-hidden rounded bg-black/60">
                    <div className="h-full bg-[#f2c14e]" style={{ width: `${Math.max(0, Math.min(1, (tr.ate - j.t) / TEMPO_TRANCA)) * 100}%` }} />
                  </div>
                  <span className="shrink-0 font-pixel text-[8px] sm:text-[10px]" style={{ color: mostrando ? '#ffe08a' : '#9fe8a0' }}>
                    {mostrando ? 'GUARDE!' : 'DE MEMÓRIA!'}
                  </span>
                </div>
                <div className="flex min-h-0 w-full flex-1 items-center justify-center gap-[2%]">
                  {f.tranca.map((q, k) => {
                    const feito = k < tr.feitos;
                    return (
                      <span key={k} data-segredo={mostrando ? q : undefined} className="flex h-[17cqh] w-[17cqh] max-w-[17%] shrink-0 items-center justify-center rounded border-2 p-[1cqh]" style={{ borderColor: feito ? '#9fe8a0' : mostrando ? COR[q] : '#6a5a48', background: feito ? '#2a5a2a' : '#000000aa' }}>
                        {(feito || mostrando) && <Ferramenta q={q} className="w-full" />}
                        {!feito && !mostrando && <span className="block h-[18%] w-[18%] bg-[#6a5a48]" />}
                      </span>
                    );
                  })}
                </div>
                <div className="flex w-full shrink-0 justify-center gap-[3%]">
                  {ORDEM.map((q) => (
                    <button
                      key={q}
                      type="button"
                      aria-label={`Desenho do ${OBJETO[q]}`}
                      disabled={etapa !== 'jogo'}
                      onPointerDown={(ev) => {
                        ev.preventDefault();
                        escolher(q);
                      }}
                      onContextMenu={(ev) => ev.preventDefault()}
                      className="flex h-[min(15cqh,5.5rem)] min-h-12 flex-1 select-none items-center justify-center rounded-lg border-2 bg-black/70 p-[1cqh] active:scale-95"
                      style={{ borderColor: COR[q], maxWidth: '7rem', opacity: mostrando ? 0.45 : 1, touchAction: 'none' }}
                    >
                      <Ferramenta q={q} className="h-full w-auto [&>svg]:h-full [&_svg]:h-full" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {abriu && !venceu && <p className="pointer-events-none absolute inset-x-0 top-[24%] text-center font-pixel text-xs text-[#9fe8a0] [text-shadow:2px_2px_0_#000] sm:text-base">TRANCA ABERTA!</p>}
            {/* os três retratos para escolher quem vai na frente */}
            {etapa === 'jogo' && !tr && (
              <div className="absolute bottom-[3cqh] right-[3%] flex gap-2" style={{ height: BOTAO }}>
                {ORDEM.map((q, k) => (
                  <button
                    key={q}
                    type="button"
                    aria-label={`${k + 1}: ${NOME[q]} na frente`}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      escolher(q);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className={`controle-toque relative flex aspect-square h-full min-h-12 select-none items-end justify-center overflow-hidden rounded-lg border-2 bg-black/60 ${j.esperando === q ? 'piscar-suave' : ''}`}
                    style={{ borderColor: q === j.frente || j.esperando === q ? COR[q] : '#ffffff33', boxShadow: q === j.frente ? `0 0 0 3px ${COR[q]}` : j.esperando === q ? `0 0 0 6px ${COR[q]}` : undefined, touchAction: 'none' }}
                  >
                    <span className="block w-[80%]">
                      <Retrato quem={q} />
                    </span>
                    <span className="absolute left-[4%] top-[4%] block w-[36%] rounded bg-black/70 p-[4%]">
                      <Ferramenta q={q} className="w-full" />
                    </span>
                  </button>
                ))}
              </div>
            )}
            {venceu && <VitoriaTreino titulo="TRÊS TRANCAS!" onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="O TÚNEL FECHOU"
                linha="TROQUE ANTES DE A COISA CHEGAR."
                desenho={
                  <div className="flex items-center gap-[4cqh]">
                    {(['pedra', 'rato', 'buraco'] as const).map((c) => {
                      const Des = DESENHO[c];
                      return (
                        <div key={c} className="flex flex-col items-center gap-[1.5cqh]">
                          <div className="flex h-[16cqh] items-end" style={{ width: c === 'buraco' ? '24cqh' : c === 'rato' ? '19cqh' : '15cqh' }}>
                            <div className="w-full">
                              <Des x={0} />
                            </div>
                          </div>
                          <div className="w-[12cqh] rounded-sm border-2 bg-black/60 p-[1.2cqh]" style={{ borderColor: COR[DONO[c]] }}>
                            <Ferramenta q={DONO[c]} className="w-full" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                }
                onDeNovo={() => {
                  const n = novoJogo(j.fase);
                  jogoRef.current = n;
                  setJogo(n);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}
