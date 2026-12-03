import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { META, VIDAS, altura, novoJogo, passo, type Coisa, type Jogo } from '@/game/historia/minigames/corrida';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import Sprite from '@/ui/pixel/Sprite';
import { desenhar, type Passo } from '@/ui/pixel/desenho';
import { PALETA_BRUTUS } from '@/ui/pixel/historia';
import { gradeGladiador } from '@/ui/pixel/sprites';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';
import { apagar, paletaDe } from './PixelTreino';

/**
 * A CORRIDA DO PÁTIO (refeito em 03/12/2026). O Octavius corre até o Brutus; o Brutus faz a pose
 * antes de jogar (agachado = barril, PULE; braços para cima = saco, ABAIXE).
 * Lógica em game/historia/minigames/corrida.ts.
 */
const XOCT = 16; // onde o Octavius fica na tela (% da largura)
const ESC = 0.88; // % da tela por metro
// o chão fica acima dos botões no celular e no iPad (eles ficam por cima do pé da tela)
const CHAO = 'calc(4.6rem + 5cqh)';
const acima = (cqw: number) => `calc(4.6rem + 5cqh + ${cqw}cqw)`;
const LARG_OCT = 9; // cqw
const ALT_OCT = (LARG_OCT * 52) / 32; // o Octavius recortado tem 32 x 52
const LARG: Record<Coisa, number> = { barril: 5.2, saco: 5 };

// ---- o Brutus em três poses (28 x 45): parado, agachado com o barril, braços para cima com o saco ----
const D = 10; // espaço em cima para os braços e o saco
const CABECA: Passo[] = [
  ['P', 8, D, 9, 8],
  ['p', 8, D, 9, 1],
  ['K', 10, D + 3, 1, 1],
  ['K', 14, D + 3, 1, 1],
  ['R', 14, D + 2, 1, 3],
  ['B', 8, D + 5, 9, 5],
  ['b', 10, D + 6, 5, 1],
];
const desce = (ps: Passo[], dy: number): Passo[] => ps.map(([c, x, y, w, h]) => [c, x, y + dy, w, h]);
const PERNAS: Passo[] = [
  ['P', 7, D + 26, 5, 6],
  ['P', 14, D + 26, 5, 6],
  ['T', 6, D + 31, 7, 2],
  ['T', 13, D + 31, 7, 2],
];
const TRONCO: Passo[] = [
  ['P', 4, D + 10, 17, 4],
  ['T', 6, D + 13, 13, 13],
  ['t', 6, D + 17, 13, 1],
  ['t', 6, D + 21, 13, 1],
];
const BRUTUS_PARADO = desenhar(28, 45, [
  ...CABECA,
  ...TRONCO,
  ['P', 1, D + 11, 4, 12],
  ['P', 0, D + 22, 4, 3],
  ['M', 21, D + 11, 4, 12],
  ['m', 21, D + 14, 4, 1],
  ['m', 21, D + 18, 4, 1],
  ['M', 21, D + 23, 4, 3],
  ...PERNAS,
]);
// braços para cima, o saco seguro por cima da cabeça
const BRUTUS_SACO = desenhar(28, 45, [
  ['S', 5, 0, 15, 8],
  ['s', 5, 6, 15, 2],
  ['s', 10, 2, 4, 4],
  ['Y', 11, 3, 2, 2],
  ['P', 2, 3, 4, D + 9],
  ['M', 19, 3, 4, D + 9],
  ['m', 19, 9, 4, 1],
  ['m', 19, 13, 4, 1],
  ...CABECA,
  ...TRONCO,
  ...PERNAS,
]);
// agachado, o barril seguro baixo, na frente
const BRUTUS_BARRIL = desenhar(28, 45, [
  ...desce(CABECA, 7),
  ['P', 4, D + 17, 17, 4],
  ['T', 6, D + 20, 13, 9],
  ['t', 6, D + 24, 13, 1],
  ['P', 3, D + 28, 7, 4],
  ['P', 15, D + 28, 7, 4],
  ['T', 2, D + 31, 9, 2],
  ['T', 14, D + 31, 9, 2],
  ['A', 5, D + 21, 15, 11],
  ['a', 5, D + 23, 15, 1],
  ['a', 5, D + 29, 15, 1],
  ['O', 11, D + 25, 3, 2],
  ['P', 1, D + 18, 4, 8],
  ['P', 2, D + 25, 4, 3],
  ['M', 20, D + 18, 4, 8],
  ['M', 19, D + 25, 4, 3],
]);
const PALETA_POSE = { ...PALETA_BRUTUS, S: '#c8a46a', s: '#8a6a3a', Y: '#5a3a1a', A: '#a0703a', a: '#4a2a14', O: '#6a4426' };

// ---- o Octavius sem o tridente, recortado (32 x 52), e abaixado (o corpo dobrado) ----
const recortar = (g: string[], x0: number, x1: number) => g.map((l) => l.slice(x0, x1 + 1));
const OCT_EM_PE = recortar(apagar(apagar(apagar(gradeGladiador('chatgpt'), 30, 0, 45, 18), 35, 19, 45, 31), 34, 32, 45, 51), 4, 35);
// abaixado: some o meio das pernas (joelho dobrado) e a cabeça encolhe entre os ombros
const OCT_ABAIXADO = [...OCT_EM_PE.slice(0, 18), ...OCT_EM_PE.slice(20, 33), ...OCT_EM_PE.slice(44, 51)];
const PALETA_OCT = paletaDe('chatgpt');

// ---- o pátio que passa: bonecos de treino (perto) e a cerca (longe, mais devagar) ----
const BONECO = [
  '....KKKK....',
  '...KyyyyK...',
  '...KyYyyK...',
  '...KyyyyK...',
  '....KbbK....',
  'KKKKKbbKKKKK',
  'KbbbbbbbbbbK',
  'KKKKyyyyKKKK',
  '...KyYyyK...',
  '...KyyyyK...',
  '...KyyYyK...',
  '...KyyyyK...',
  '...KyYyyK...',
  '....KbbK....',
  '....KbbK....',
  '....KbbK....',
  '....KbbK....',
  '....KbbK....',
  '..KKKbbKKK..',
  '..KbbbbbbK..',
  '..KKKKKKKK..',
];
const CAVALETE = [
  'K.K.K.K.K.K',
  'W.W.W.W.W.W',
  'b.b.b.b.b.b',
  'KKKKKKKKKKK',
  'KbbbbbbbbbK',
  'KKKKKKKKKKK',
  'b.b.b.b.b.b',
  'b.b.b.b.b.b',
  'KKKKKKKKKKK',
  'KbbbbbbbbbK',
  'KKKKKKKKKKK',
  'Kb.......bK',
  'Kb.......bK',
];
const ESTACA = ['KKKKKK', 'KrrrrK', 'KrrrK.', 'KrrK..', 'KbK...', 'KbK...', 'KbK...', 'KbK...', 'KbK...', 'KbK...', 'KKK...'];
const PALETA_PATIO = { K: '#2a1a10', y: '#d8b04a', Y: '#a07a28', b: '#7a5030', W: '#d8dce8', r: '#c0283c' };
/** O que fica no pátio, em metros: um boneco a cada 13 m, um cavalete de armas, e a estaca com bandeira a cada 10 m. */
const PROPS: { x: number; g: string[]; w: number }[] = [
  ...Array.from({ length: 8 }, (_, k) => ({ x: 7 + k * 13 + (k % 2) * 3, g: k % 3 === 2 ? CAVALETE : BONECO, w: k % 3 === 2 ? 5.5 : 4.5 })),
  ...Array.from({ length: 9 }, (_, k) => ({ x: (k + 1) * 10, g: ESTACA, w: 1.8 })),
];

export function CorridaPatio({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const ent = useRef({ pular: false, abaixar: false, abaixarTecla: false, abaixarBotao: false });
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const muda = (ev: KeyboardEvent, ligado: boolean) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'arrowup' || k === 'w' || k === ' ') {
        if (ligado && !ev.repeat) ent.current.pular = true;
      } else if (k === 'arrowdown' || k === 's') ent.current.abaixarTecla = ligado;
      else return;
      ev.preventDefault();
      if (ligado) desbloquear();
    };
    const baixo = (ev: KeyboardEvent) => muda(ev, true);
    const cima = (ev: KeyboardEvent) => muda(ev, false);
    const solta = () => (ent.current.abaixarTecla = false);
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    window.addEventListener('blur', solta);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
      window.removeEventListener('blur', solta);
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
      const e = ent.current;
      const novo = passo(velho, { pular: e.pular, abaixar: e.abaixarTecla || e.abaixarBotao }, dt);
      e.pular = false;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'pose') tocar('passos');
        if (av.tipo === 'jogou') tocar('esquiva');
        if (av.tipo === 'pulou') tocar('clique');
        if (av.tipo === 'passou') tocar('selecionar');
        if (av.tipo === 'ai') tocar('dano');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('fim');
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
  const sx = (x: number) => XOCT + (x - j.x) * ESC;
  const h = altura(j);
  const tropeca = j.t < j.tropecoAte;
  const pose = j.poseDe?.tipo ?? null;
  // dica só nas primeiras poses de cada coisa
  const comDica = pose && j.proxima <= 5;
  const jogouHa = j.t - j.avisos.reduce((m, a) => (a.tipo === 'jogou' && a.t > m ? a.t : m), -99);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          ATÉ O BRUTUS - {Math.max(0, Math.round(META - j.x))} m
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={tropeca && j.t - j.tropecoAte > -0.75 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/10" style={{ containerType: 'size' }}>
            {/* longe: a cerca do pátio, passando mais devagar (parece longe) */}
            <div className="absolute inset-x-0" style={{ bottom: CHAO, height: '7cqw', backgroundImage: 'linear-gradient(#6a4426 0 0), linear-gradient(90deg, #5a3a20 0 1.2cqw, transparent 1.2cqw)', backgroundSize: '100% 0.8cqw, 9cqw 100%', backgroundRepeat: 'repeat-x', backgroundPosition: `0 35%, ${-j.x * ESC * 0.45}cqw 0`, opacity: 0.85 }} />
            {/* a areia do pátio passando (as marcas andam com o Octavius) */}
            <div className="absolute inset-x-0 bottom-0" style={{ height: CHAO, background: '#c8a46a', backgroundImage: 'linear-gradient(90deg, transparent 0 90%, #b08a50 90% 100%), radial-gradient(#9a7440 30%, transparent 32%)', backgroundSize: '6cqw 100%, 4.5cqw 3cqw', backgroundPosition: `${-j.x * ESC}cqw 0, ${-j.x * ESC}cqw 0.6cqw` }} />
            <span className="absolute inset-x-0 h-[0.6cqw] bg-[#8a6a3a]" style={{ bottom: CHAO }} />
            {/* perto: bonecos de treino, cavaletes e as estacas de 10 em 10 metros, passando com a areia */}
            {PROPS.map((p, k) => {
              const left = sx(p.x);
              if (left < -8 || left > 108) return null;
              return (
                <span key={k} className="absolute -translate-x-1/2" style={{ left: `${left}cqw`, bottom: CHAO, width: `${p.w}cqw` }}>
                  <Sprite grade={p.g} paleta={PALETA_PATIO} />
                </span>
              );
            })}
            {/* a linha de chegada aos pés do Brutus */}
            <span className="absolute w-[1cqw] bg-white/80" style={{ left: `${sx(META - 1.2)}cqw`, bottom: 0, height: CHAO }} />
            {/* o Brutus e a pose (ele segura o que vai jogar) */}
            <div className="absolute -translate-x-1/2" style={{ left: `${sx(META + 1.5)}cqw`, bottom: CHAO, width: '11cqw' }}>
              <div className={jogouHa < 0.25 ? 'tremer' : ''}>
                <Sprite grade={pose === 'saco' ? BRUTUS_SACO : pose === 'barril' ? BRUTUS_BARRIL : BRUTUS_PARADO} paleta={PALETA_POSE} espelhar />
              </div>
              {comDica && (
                <span className="absolute bottom-full left-1/2 mb-[4%] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5">
                  <Icone nome={pose === 'barril' ? 'cima' : 'baixo'} className="w-4 sm:w-6" />
                  <span className="font-pixel text-[8px] text-white sm:text-[10px]">{pose === 'barril' ? 'PULE' : 'ABAIXE'}</span>
                </span>
              )}
            </div>
            {/* o que vem voando ou rolando */}
            {j.voando.map((v) => (
              <span key={v.id} className="absolute -translate-x-1/2" style={{ left: `${sx(v.x)}cqw`, bottom: v.tipo === 'barril' ? CHAO : acima(ALT_OCT * 0.8), width: `${LARG[v.tipo]}cqw`, rotate: v.tipo === 'barril' ? `${v.x * 80}deg` : `${Math.sin(v.x) * 15}deg` }}>
                <Icone nome={v.tipo} className="w-full" />
              </span>
            ))}
            {/* a sombra e o Octavius */}
            <span className="absolute h-[1.4cqw] -translate-x-1/2 rounded-[50%] bg-black/40" style={{ left: `${XOCT}cqw`, bottom: `calc(${CHAO} - 0.7cqw)`, width: `${8 - h * 3}cqw` }} />
            <div className="absolute -translate-x-1/2" style={{ left: `${XOCT}cqw`, bottom: acima(h * ALT_OCT * 0.6), width: `${LARG_OCT}cqw` }}>
              <div className={`origin-bottom ${tropeca ? 'tropeca' : j.abaixado || h > 0 ? '' : 'andar'}`} style={{ rotate: j.abaixado ? '14deg' : h > 0 ? '-8deg' : undefined }}>
                <Sprite grade={j.abaixado ? OCT_ABAIXADO : OCT_EM_PE} paleta={PALETA_OCT} />
              </div>
              {j.abaixado && <span className="absolute -left-[30%] bottom-0 h-[1.6cqw] w-[2.4cqw] rounded-sm bg-[#e8d0a0]/70" />}
            </div>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">"MINGAU DOBRADO, TAGARELA!"</p>
                <p className="max-w-sm text-sm text-white/80">Dica: olhe o Brutus ANTES de ele jogar. Agachado com o barril: pule. Braços para cima com o saco: abaixe.</p>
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
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          <BotaoSegurar
            aria="Abaixar"
            onDown={() => (ent.current.abaixarBotao = true)}
            onUp={() => (ent.current.abaixarBotao = false)}
            className="controle-toque flex select-none items-center justify-center gap-2 rounded-lg border-2 border-[#5ab0ff] bg-black/55 px-5 font-pixel text-xs text-[#5ab0ff]"
            style={{ touchAction: 'none', minHeight: '4rem', minWidth: '7rem' }}
          >
            <Icone nome="baixo" className="w-5" /> ABAIXAR
          </BotaoSegurar>
          <BotaoSegurar
            aria="Pular"
            onDown={() => (ent.current.pular = true)}
            className="controle-toque flex select-none items-center justify-center gap-2 rounded-lg border-2 border-[#f2c14e] bg-black/55 px-5 font-pixel text-xs text-[#f2c14e]"
            style={{ touchAction: 'none', minHeight: '4rem', minWidth: '7rem' }}
          >
            <Icone nome="cima" className="w-5" /> PULAR
          </BotaoSegurar>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta para cima (ou espaço) pula - seta para baixo (segure) abaixa</p>}
    </div>
  );
}
