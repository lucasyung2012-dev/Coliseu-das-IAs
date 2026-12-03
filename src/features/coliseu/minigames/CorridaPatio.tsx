import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { META, VIDAS, altura, novoJogo, passo, revelado, type Coisa, type Erro, type Jogo } from '@/game/historia/minigames/corrida';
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
import { DerrotaTreino, VitoriaTreino, apagar, paletaDe } from './PixelTreino';

/**
 * A CORRIDA DO PÁTIO (refeito em 03/12/2026). O Octavius corre até o Brutus; o Brutus faz a pose
 * antes de jogar (agachado = barril, PULE; braços para cima = saco, ABAIXE).
 * Lógica em game/historia/minigames/corrida.ts.
 */
const XOCT = 19; // onde o Octavius fica na tela (% da largura)
// A câmera baixa, colada no Octavius: o pátio à frente encolhe para o fundo (perspectiva). Um ponto a d metros
// à frente fica em XOCT + LONGE * (1 - e^(-d/FUNDO)) e com o tamanho 1 - ENCOLHE * (1 - e^(-d/FUNDO)).
// Assim o Brutus começa pequeno lá no fundo e vem crescendo e chegando conforme o Octavius corre.
const LONGE = 70;
const FUNDO = 26;
const ENCOLHE = 0.42;
const perto = (d: number) => (d <= 0 ? 0 : 1 - Math.exp(-d / FUNDO));
const sxd = (d: number) => (d <= 0 ? XOCT + (d * LONGE) / FUNDO : XOCT + LONGE * perto(d));
const tam = (d: number) => 1 - ENCOLHE * perto(d);
// o chão fica acima dos botões no celular e no iPad (eles ficam por cima do pé da tela)
const CHAO = 'calc(4.4rem + 4cqh)';
// Um pixel do desenho do Octavius (tudo usa o mesmo pixel): pela largura no celular, pela altura no iPad
// (a tela do iPad é mais alta: os dois crescem e enchem a cena).
const UM = 'max(0.39cqw, 0.85cqh)';
const u = (n: number) => `calc(${UM} * ${n})`;
const LARG_OCT = 32; // pixels
const LARG_BRUTUS = 42; // pixels, colado nele
const PX_POR_METRO = 24; // na altura do pulo
const SACO_ALT = 41; // o saco voa com o fundo nesta altura (px): passa por cima de quem abaixa

// ---- a nuvem de poeira que o Brutus chuta junto (24 x 58, da altura de um homem; três quadros) ----
const POEIRA_QUADROS = [0, 1, 2].map((q) => {
  let r = 17 + q * 101;
  const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  const borda = Array.from({ length: 58 }, (_, y) => {
    const base = y < 6 ? 4 + y * 1.3 : y > 52 ? 12 : 11 - Math.sin((y + q * 5) / 4.5) * 1.6;
    return base + sorte() * 1.6;
  });
  return Array.from({ length: 58 }, (_, y) =>
    Array.from({ length: 24 }, (_, x) => {
      const dx = Math.abs(x - 11.5);
      const b = borda[y]!;
      if (dx > b) return sorte() < 0.06 && dx < b + 2 ? 'c' : '.';
      if (dx > b - 1.2) return 'c';
      const n = sorte();
      return (x + y + q) % 7 === 0 && n < 0.5 ? 'e' : n < 0.18 ? 'c' : y > 48 ? 'e' : 'C';
    }).join(''),
  );
});
const PALETA_POEIRA = { C: '#e8cf9a', c: '#d2b27a', e: '#b8935a' };

// ---- o barril visto de frente, rolando (16 x 16, quatro quadros) e o saco de pano amarrado ----
const BARRIL_QUADROS = [0, 1, 2, 3].map((q) => {
  const th = (q * Math.PI) / 4;
  const bx = Math.round(7.5 + 3.6 * Math.cos(th + Math.PI / 2));
  const by = Math.round(7.5 + 3.6 * Math.sin(th + Math.PI / 2));
  return Array.from({ length: 16 }, (_, y) =>
    Array.from({ length: 16 }, (_, x) => {
      const dx = x - 7.5;
      const dy = y - 7.5;
      const r = Math.hypot(dx, dy);
      if (r > 8) return '.';
      if (r > 7) return 'K';
      if (r > 5.6) return r > 6.4 ? 'i' : 'I';
      if ((x === bx || x === bx - 1) && (y === by || y === by - 1)) return 'o';
      const proj = dx * Math.cos(th) + dy * Math.sin(th);
      return Math.abs(proj % 3.2) < 0.55 ? 'W' : r < 2 ? 'L' : 'w';
    }).join(''),
  );
});
const PALETA_BARRIL = { K: '#1a1008', i: '#4a4a54', I: '#8a8a98', w: '#7a4a22', L: '#8a5a2a', W: '#3a2210', o: '#1a1008' };
const SACO = [
  '......KK.KK.....',
  '.....KcCKCcK....',
  '......KrrrK.....',
  '.....KrRrRrK....',
  '....KccccccK....',
  '...KcCcccccsK...',
  '..KcCcccccccsK..',
  '.KcCccccccccssK.',
  '.KcccccccccccsK.',
  '.KccccccccccssK.',
  '.KcccccccccsssK.',
  '..KcccccsssssK..',
  '...KKKKKKKKKK...',
];
const PALETA_SACO = { K: '#5a4a30', c: '#efe4c0', C: '#ffffff', s: '#c8b888', r: '#a0642a', R: '#5a3414' };

// ---- o Brutus em três poses (28 x 45): parado, agachado com o barril, braços para cima com o saco ----
export const D = 10; // espaço em cima para os braços e o saco
export const CABECA: Passo[] = [
  ['P', 8, D, 9, 8],
  ['p', 8, D, 9, 1],
  ['K', 10, D + 3, 1, 1],
  ['K', 14, D + 3, 1, 1],
  ['R', 14, D + 2, 1, 3],
  ['B', 8, D + 5, 9, 5],
  ['b', 10, D + 6, 5, 1],
];
export const desce = (ps: Passo[], dy: number): Passo[] => ps.map(([c, x, y, w, h]) => [c, x, y + dy, w, h]);
export const PERNAS: Passo[] = [
  ['P', 7, D + 26, 5, 6],
  ['P', 14, D + 26, 5, 6],
  ['T', 6, D + 31, 7, 2],
  ['T', 13, D + 31, 7, 2],
];
export const TRONCO: Passo[] = [
  ['P', 4, D + 10, 17, 4],
  ['T', 6, D + 13, 13, 13],
  ['t', 6, D + 17, 13, 1],
  ['t', 6, D + 21, 13, 1],
];
export const BRUTUS_PARADO = desenhar(28, 45, [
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
  ['S', 5, 1, 15, 7],
  ['s', 5, 6, 15, 2],
  ['s', 16, 2, 4, 4],
  ['Y', 10, 0, 5, 2],
  ['S', 11, 0, 3, 1],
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
export const PALETA_POSE = { ...PALETA_BRUTUS, S: '#efe4c0', s: '#c8b888', Y: '#a0642a', A: '#7a4a22', a: '#6a6a74', O: '#3a2210' };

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
/** No fundo, junto da cerca (passam mais devagar): bonecos e cavaletes, longe da linha da corrida. */
const FUNDO_PROPS = Array.from({ length: 16 }, (_, k) => ({ x: k * 13 + (k % 2) * 4, g: k % 3 === 2 ? CAVALETE : BONECO, w: k % 3 === 2 ? 4.4 : 3.6 }));
/** Na linha da corrida só as estacas de 20 em 20 metros (contam quanto falta). */
const ESTACAS = Array.from({ length: 5 }, (_, k) => (k + 1) * 20);
/** Pedrinhas e marcas da areia na frente (andam com o chão). */
const PEDRAS = Array.from({ length: 14 }, (_, k) => ({ x: k * 9.3, y: 18 + ((k * 37) % 55), w: 0.8 + (k % 3) * 0.5 }));

/** O que deu errado no último tropeço vira a dica da tela de derrota. */
function dicaDaDerrota(e: Erro | undefined): { linha: string; certa: Coisa } {
  if (!e) return { linha: 'OLHE O BRUTUS ANTES DA POEIRA.', certa: 'barril' };
  if (e.finta) return { linha: 'ELE TROCOU A POSE. VALE A ÚLTIMA.', certa: e.tipo };
  if (e.tipo === 'barril') return { linha: e.fez === 'abaixou' ? 'AGACHADO COM BARRIL: PULE.' : e.fez === 'pulou' ? 'PULE QUANDO A POEIRA CHEGAR.' : 'AGACHADO COM BARRIL: PULE.', certa: 'barril' };
  return { linha: e.fez === 'pulou' ? 'BRAÇOS PARA CIMA: ABAIXE, NÃO PULE.' : 'BRAÇOS PARA CIMA: ABAIXE.', certa: 'saco' };
}

export function CorridaPatio({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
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
        if (av.tipo === 'finta') tocar('finta');
        if (av.tipo === 'jogou') tocar('esquiva');
        if (av.tipo === 'pulou') tocar('clique');
        if (av.tipo === 'passou') tocar('selecionar');
        if (av.tipo === 'ai') tocar('dano');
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
  const h = altura(j);
  const tropeca = j.t < j.tropecoAte;
  const pose = j.poseDe?.tipo ?? null;
  const fintou = j.avisos.some((a) => a.tipo === 'finta' && j.t - a.t < 0.25);
  // dica só nas primeiras poses (nunca numa finta)
  const comDica = pose && j.jogadas <= 3 && j.poseDe?.trocaEm === null;
  const jogouHa = j.t - j.avisos.reduce((m, a) => (a.tipo === 'jogou' && a.t > m ? a.t : m), -99);
  // o chão anda sob o Octavius na escala de perto
  const chao = (j.x * LONGE) / FUNDO;
  const venceu = etapa === 'venceu';
  const dBrutus = META + 5 - j.x;
  const dica = dicaDaDerrota(j.erros[j.erros.length - 1]);

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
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
      )}
      <Palco lugar={lugar} className={tropeca && j.t - j.tropecoAte > -0.75 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || venceu) && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ containerType: 'size' }}>
            {/* longe: a cerca do pátio com bonecos e cavaletes, passando mais devagar (parece longe) */}
            <div className="absolute inset-x-0" style={{ bottom: CHAO, height: '6cqw', backgroundImage: 'linear-gradient(#6a4426 0 0), linear-gradient(90deg, #5a3a20 0 1.2cqw, transparent 1.2cqw)', backgroundSize: '100% 0.8cqw, 9cqw 100%', backgroundRepeat: 'repeat-x', backgroundPosition: `0 35%, ${-chao * 0.3}cqw 0`, opacity: 0.9 }} />
            {FUNDO_PROPS.map((p, k) => {
              const left = p.x * 3.2 - ((chao * 0.3) % (16 * 13 * 3.2)) + 4;
              if (left < -8 || left > 108) return null;
              return (
                <span key={k} className="absolute -translate-x-1/2 opacity-80" style={{ left: `${left}cqw`, bottom: CHAO, width: `${p.w}cqw`, filter: 'brightness(0.8)' }}>
                  <Sprite grade={p.g} paleta={PALETA_PATIO} />
                </span>
              );
            })}
            {/* a areia do pátio (as marcas andam com o Octavius) */}
            <div className="absolute inset-x-0 bottom-0" style={{ height: CHAO, background: '#c8a46a', backgroundImage: 'linear-gradient(90deg, transparent 0 88%, #b8945a 88% 100%), linear-gradient(#b08a50 0 0)', backgroundSize: '7cqw 100%, 100% 0.5cqw', backgroundRepeat: 'repeat, no-repeat', backgroundPosition: `${-chao}cqw 0, 0 18%` }} />
            {PEDRAS.map((p, k) => {
              const left = (((p.x * 1.4 - chao) % 130) + 130) % 130 - 15;
              return <span key={k} className="absolute block bg-[#8a6a3a]" style={{ left: `${left}cqw`, bottom: `calc(${CHAO} * ${(100 - p.y) / 100} - 1cqw)`, width: `${p.w}cqw`, height: `${p.w * 0.6}cqw`, boxShadow: `${p.w * 0.4}cqw ${-p.w * 0.3}cqw 0 #d8b880` }} />;
            })}
            <span className="absolute inset-x-0 h-[0.6cqw] bg-[#8a6a3a]" style={{ bottom: CHAO }} />
            {/* na linha da corrida: só as estacas de 20 em 20 m */}
            {ESTACAS.map((x) => {
              const d = x - j.x;
              if (d < -12) return null;
              return (
                <span key={x} className="absolute -translate-x-1/2" style={{ left: `${sxd(d)}cqw`, bottom: CHAO, width: u(5 * tam(d)) }}>
                  <Sprite grade={ESTACA} paleta={PALETA_PATIO} />
                </span>
              );
            })}
            {/* a linha de chegada aos pés do Brutus */}
            <span className="absolute bg-white/85" style={{ left: `${sxd(META - j.x)}cqw`, bottom: `calc(${CHAO} - ${u(6 * tam(META - j.x))})`, height: u(6 * tam(META - j.x)), width: u(2.4 * tam(META - j.x)) }} />
            {/* o Brutus e a pose (ele segura o que vai jogar): pequeno lá no fundo, crescendo conforme chega perto */}
            <div className="absolute -translate-x-1/2" style={{ left: `${sxd(dBrutus)}cqw`, bottom: CHAO, width: u(LARG_BRUTUS * tam(dBrutus)) }}>
              <div className={jogouHa < 0.25 || fintou ? 'tremer' : ''}>
                <Sprite grade={pose === 'saco' ? BRUTUS_SACO : pose === 'barril' ? BRUTUS_BARRIL : BRUTUS_PARADO} paleta={PALETA_POSE} espelhar />
              </div>
              {/* a areia que ele chuta quando joga */}
              {jogouHa < 0.3 && (
                <span className="absolute bottom-0 right-full block" style={{ width: '60%' }}>
                  <Sprite grade={POEIRA_QUADROS[Math.floor(jogouHa * 10) % 3]!.slice(40)} paleta={PALETA_POEIRA} />
                </span>
              )}
              {comDica && (
                <span className="absolute bottom-full left-1/2 mb-[4%] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5">
                  <Icone nome={pose === 'barril' ? 'cima' : 'baixo'} className="w-4 sm:w-6" />
                  <span className="font-pixel text-[9px] text-white sm:text-[11px]">{pose === 'barril' ? 'PULE' : 'ABAIXE'}</span>
                </span>
              )}
            </div>
            {/* o que vem: uma nuvem de poeira da altura de um homem; a coisa só aparece colada no Octavius */}
            {j.voando.map((v) => {
              const d = v.x - j.x;
              const e = tam(d);
              const rolou = (META + 3 - v.x) * 2.2;
              const viu = revelado(j, v);
              return (
                <div key={v.id} className="absolute" style={{ left: `${sxd(d)}cqw`, bottom: CHAO }}>
                  {viu && (
                    <span className="absolute -translate-x-1/2" style={{ bottom: v.tipo === 'barril' ? 0 : u((SACO_ALT + (Math.floor(rolou) % 2)) * e), width: u(16 * e) }}>
                      {v.tipo === 'barril' ? <Sprite grade={BARRIL_QUADROS[Math.floor(rolou) % 4]!} paleta={PALETA_BARRIL} /> : <Sprite grade={SACO} paleta={PALETA_SACO} />}
                    </span>
                  )}
                  <span className="absolute bottom-[-0.5cqw] -translate-x-1/2" style={{ width: u(26 * e), opacity: viu ? 0.3 : 1 }}>
                    <Sprite grade={POEIRA_QUADROS[Math.floor(j.t * 9 + v.id) % 3]!} paleta={PALETA_POEIRA} />
                  </span>
                </div>
              );
            })}
            {/* a sombra (pixel) e o Octavius */}
            <span className="absolute -translate-x-1/2 bg-black/35" style={{ left: `${XOCT}cqw`, bottom: `calc(${CHAO} - ${u(2)})`, width: u(22 - h * 8), height: u(3) }} />
            <div className="absolute -translate-x-1/2" style={{ left: `${XOCT}cqw`, bottom: `calc(${CHAO} + ${u(h * PX_POR_METRO)})`, width: u(LARG_OCT) }}>
              <div className={`origin-bottom ${tropeca ? 'tropeca' : j.abaixado || h > 0 || venceu ? '' : 'andar'}`} style={{ rotate: j.abaixado ? '10deg' : h > 0 ? '-6deg' : undefined }}>
                <Sprite grade={j.abaixado ? OCT_ABAIXADO : OCT_EM_PE} paleta={PALETA_OCT} />
              </div>
              {j.abaixado && (
                <span className="absolute bottom-0 block" style={{ left: '-30%', width: u(8), height: u(4) }}>
                  <span className="absolute bottom-0 left-0 block bg-[#e8d0a0]/80" style={{ width: u(4), height: u(2) }} />
                  <span className="absolute left-[40%] top-0 block bg-[#e8d0a0]/60" style={{ width: u(2), height: u(2) }} />
                </span>
              )}
            </div>
            {venceu && <VitoriaTreino titulo="CHEGOU!" onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="TROPEÇOU TRÊS VEZES"
                linha={dica.linha}
                desenho={
                  <div className="flex items-end gap-6">
                    {(['barril', 'saco'] as const).map((c) => (
                      <div key={c} className={`flex flex-col items-center gap-1 ${c === dica.certa ? '' : 'opacity-35'}`}>
                        <div className="w-14 sm:w-20">
                          <Sprite grade={c === 'barril' ? BRUTUS_BARRIL : BRUTUS_SACO} paleta={PALETA_POSE} espelhar />
                        </div>
                        <Icone nome={c === 'barril' ? 'cima' : 'baixo'} className="w-6 sm:w-8" />
                      </div>
                    ))}
                  </div>
                }
                onDeNovo={() => {
                  const n = novoJogo();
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
