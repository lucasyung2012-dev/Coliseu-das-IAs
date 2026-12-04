import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ALTURA, AVISO_RONDA, LUZ_RONDA, VIDAS, apoio, balanco, caixoteEm, comOctavius, novoJogo, passo, pende, pendencias, pousa, ronda, SUBIR, subidos, subindo, type Caixote, type Jogo } from '@/game/historia/minigames/torre';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import Sprite from '@/ui/pixel/Sprite';
import { gradeGladiador } from '@/ui/pixel/sprites';
import { CenarioHistoria, Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { DerrotaTreino, VitoriaTreino, apagar, paletaDe } from './PixelTreino';

/**
 * A TORRE DE CAIXOTES (refeito em 03/12/2026, rodada 2). O Octavius empilha caixotes de mingau até a
 * janela da cela, balançando lá em cima; pilha com peso de verdade, caixotes quebrados (só a metade
 * inteira aguenta o próximo) e a ronda do guarda (a sombra e a lanterna aparecem por baixo da porta).
 * Lógica em game/historia/minigames/torre.ts.
 *
 * Tudo em cqh (% da altura do palco), também na horizontal: o Octavius e os caixotes mantêm a
 * proporção no celular e no iPad. A câmera sobe junto com a torre.
 */
const UNI = 13; // cqh por unidade da física (o caixote normal tem a largura do Octavius)
const CHAO = 8;
const H = 8.5; // altura de um caixote
const ALT_OCT = 22; // altura do Octavius
const LARG_OCT = (ALT_OCT * 32) / 52;
const QUEDA = 0.3; // segundos da queda do caixote solto (e do pulinho do Octavius)
const sx = (x: number) => `calc(50cqw + ${x * UNI}cqh)`;
const PX = UNI / 14; // um pixel da arte do caixote, em cqh

// O Octavius sem o tridente e com os braços para cima, segurando o caixote (32 x 52).
const pintar = (g: string[], cor: string, x0: number, y0: number, w: number, h: number) =>
  g.map((l, y) => (y < y0 || y >= y0 + h ? l : [...l].map((c, x) => (x >= x0 && x < x0 + w ? cor : c)).join('')));
const OCT_ERGUE = (() => {
  let g = apagar(apagar(apagar(gradeGladiador('chatgpt'), 30, 0, 45, 18), 35, 19, 45, 31), 34, 32, 45, 51);
  g = apagar(apagar(g, 4, 23, 14, 38), 29, 22, 34, 31); // os braços que pendiam
  g = g.map((l) => l.slice(4, 36));
  g = pintar(pintar(g, 'K', 1, 1, 6, 22), 'K', 24, 1, 6, 22);
  g = pintar(pintar(g, 'S', 2, 2, 4, 20), 'S', 25, 2, 4, 20);
  g = pintar(pintar(g, 's', 5, 2, 1, 20), 's', 28, 2, 1, 20);
  return pintar(pintar(g, 'M', 2, 15, 4, 3), 'M', 25, 15, 4, 3);
})();
const PALETA_OCT = paletaDe('chatgpt');
// O Cassius na outra cela, atrás da grade.
const GRADE_CELA = Array.from({ length: 30 }, (_, y) => (y === 3 || y === 26 ? 'KKKKKKKKKKKKKKKKKKKKKKKKK' : 'K..K..K..K..K..K..K..K..K'));

/** Um caixote em pixel (rects num svg): tábuas, a travessa em escada e, no quebrado, a tampa arrebentada. */
function CaixotePx({ c }: { c: Pick<Caixote, 'tipo' | 'w' | 'quebra'> }) {
  const n = Math.max(6, Math.round(c.w * 14)); // colunas de pixel
  const R = 9; // linhas
  if (c.tipo === 'base')
    return (
      <svg viewBox={`0 0 ${n} ${R}`} preserveAspectRatio="none" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
        <rect width={n} height={R} fill="#2a2a30" />
        <rect x={1} y={1} width={n - 2} height={R - 2} fill="#5a5a64" />
        <rect x={1} y={1} width={n - 2} height={1} fill="#7a7a84" />
        {Array.from({ length: Math.floor(n / 6) }, (_, k) => (
          <rect key={k} x={3 + k * 6} y={k % 2 ? 2 : 5} width={1} height={3} fill="#3a3a42" />
        ))}
      </svg>
    );
  if (c.tipo === 'barril')
    return (
      <svg viewBox={`0 0 ${n} ${R}`} preserveAspectRatio="none" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
        <rect x={1} y={0} width={n - 2} height={R} fill="#3a2210" />
        <rect x={0} y={1} width={n} height={R - 2} fill="#3a2210" />
        <rect x={1} y={1} width={n - 2} height={R - 2} fill="#8a5a2a" />
        <rect x={2} y={1} width={1} height={R - 2} fill="#a8743a" />
        <rect x={Math.floor(n / 2)} y={1} width={1} height={R - 2} fill="#6a4220" />
        <rect x={0} y={2} width={n} height={1} fill="#5a5a64" />
        <rect x={0} y={R - 3} width={n} height={1} fill="#5a5a64" />
      </svg>
    );
  const meio = Math.floor(n / 2);
  const ladoQ = c.quebra > 0 ? [meio, n - 1] : c.quebra < 0 ? [1, meio] : null;
  return (
    <svg viewBox={`0 0 ${n} ${R}`} preserveAspectRatio="none" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect width={n} height={R} fill="#3a2210" />
      <rect x={1} y={1} width={n - 2} height={R - 2} fill="#a8743a" />
      <rect x={1} y={1} width={n - 2} height={1} fill="#d8a868" />
      <rect x={1} y={3} width={n - 2} height={1} fill="#7a4a22" />
      <rect x={1} y={5} width={n - 2} height={1} fill="#7a4a22" />
      {/* a travessa na diagonal, em escada */}
      {Array.from({ length: R - 2 }, (_, k) => (
        <rect key={k} x={1 + Math.round(((n - 4) * k) / (R - 3))} y={R - 2 - k} width={2} height={1} fill="#6a4220" />
      ))}
      {/* os pregos dos cantos */}
      <rect x={2} y={2} width={1} height={1} fill="#2a2a30" />
      <rect x={n - 3} y={2} width={1} height={1} fill="#2a2a30" />
      {/* a tampa arrebentada: um buraco escuro com farpas */}
      {ladoQ && (
        <g>
          <rect x={ladoQ[0]} y={0} width={ladoQ[1]! - ladoQ[0]! + 1} height={4} fill="#140a04" />
          {Array.from({ length: ladoQ[1]! - ladoQ[0]! + 1 }, (_, k) => (
            <rect key={k} x={ladoQ[0]! + k} y={k % 3 === 0 ? 3 : k % 3 === 1 ? 4 : 2} width={1} height={1} fill="#140a04" />
          ))}
          <rect x={c.quebra > 0 ? meio : meio - 1} y={0} width={1} height={2} fill="#d8a868" />
          <rect x={c.quebra > 0 ? n - 2 : 1} y={1} width={1} height={2} fill="#d8a868" />
          <rect x={ladoQ[0]! + 2} y={2} width={2} height={1} fill="#e8e0c8" />
        </g>
      )}
    </svg>
  );
}
function Peca({ c, className, style }: { c: Pick<Caixote, 'tipo' | 'w' | 'quebra'>; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style}>
      <CaixotePx c={c} />
    </div>
  );
}

export function TorreCaixotes({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const soltar = useRef(false);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat || ![' ', 'arrowdown', 's', 'j'].includes(ev.key.toLowerCase())) return;
      ev.preventDefault();
      desbloquear();
      soltar.current = true;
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
      const novo = passo(velho, soltar.current, dt);
      soltar.current = false;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'soltou') tocar('pesada');
        if (av.tipo === 'desabou' || av.tipo === 'caiu-fora') tocar('quebra');
        if (av.tipo === 'barulho') tocar('dano');
        if (av.tipo === 'passos') tocar('passos');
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
  const r = ronda(j);
  const passosP = r === 'passos' ? (j.t - j.rondaEm) / AVISO_RONDA : r === 'luz' ? 1 : 0;
  const inclina = pende(j.pilha);
  // o aviso de que vai desabar: o nível que já está aguentando peso quase na beirada range e racha
  // (o caixote em que o Octavius pisa fica de fora: ele mesmo sempre pisa no lugar seguro)
  const perigo = pendencias(comOctavius(j.pilha)).slice(0, -1);
  const PERIGO = 0.62;
  const x = balanco(j);
  const mao = caixoteEm(j, x);
  const barulho = etapa === 'jogo' && j.avisos.some((a) => a.tipo === 'barulho' && j.t - a.t < 1.2);
  const caiu = j.avisos.some((a) => (a.tipo === 'desabou' || a.tipo === 'caiu-fora') && j.t - a.t < 0.5);
  const errou = !!j.caindo;
  const idadeErro = j.caindo ? Math.min(1, j.t - j.caindo.t) : 1;
  // a queda do caixote solto e o pulinho do Octavius para cima dele
  const q = etapa === 'venceu' ? 1 : Math.min(1, (j.t - j.soltouEm) / QUEDA);
  const caindoAgora = q < 1 && j.avisos.some((a) => a.tipo === 'soltou' && a.t === j.soltouEm);
  const n = j.pilha.length;
  const topoY = CHAO + n * H; // onde o Octavius pisa
  const octY = caindoAgora ? topoY - H + H * q + Math.sin(Math.PI * q) * H * 0.9 : topoY;
  // a câmera: o caixote na mão do Octavius fica sempre bem abaixo do letreiro de cima
  const janelaY = CHAO + (ALTURA + 1) * H + 8;
  // assim que a janela aparece, a câmera a mostra inteira, abaixo do letreiro de cima (no celular ele fica por cima do palco)
  const segue = Math.max(0, topoY + ALT_OCT + H - 66);
  const cam = janelaY - segue < 104 ? Math.max(segue, janelaY + 17 - 86) : segue;
  const fimJogo = etapa === 'venceu';
  // a torre torta: cada nível desliza alguns pixels inteiros para o lado em que ela pende (sem girar a arte)
  const desloc = (k: number) => Math.round(Math.max(-1.1, Math.min(1.1, inclina)) * k * 0.4) * PX;
  // a sombra do caixote na mão: onde ele vai parar (já com o escorregão da torre torta)
  const sombraX = pousa(j.pilha, x);
  const [apA, apB] = apoio(j.pilha[n - 1]!);
  const sombraOk = sombraX >= apA && sombraX <= apB;
  // depois de um caixote bom, o Octavius sobe e se abaixa para pegar o próximo (sem caixote na mão)
  const subiu = etapa === 'jogo' && subindo(j);
  const verSombra = etapa === 'jogo' && !caindoAgora && !errou && !subiu;
  // a subida em passos de pixel: primeiro ele se agacha e pega o caixote do pé, depois ergue em 4 degraus
  const fase = subiu && !caindoAgora ? Math.max(0, Math.min(0.999, (j.t - j.soltouEm - QUEDA) / (SUBIR - QUEDA))) : -1;
  const agacha = fase >= 0 && fase < 0.55 ? (fase < 0.15 ? 0.94 : 0.86) : fase >= 0.55 && fase < 0.7 ? 0.92 : 1;
  const ergueBottom = fase < 0.3 ? null : fase < 0.55 ? 0 : fase < 0.7 ? 25 : fase < 0.85 ? 55 : 80;
  // a porta grande saiu da tela: a fresta vira uma faixa de luz embaixo da tela e a portinha no canto
  const portaFora = cam > CHAO + 44;
  const frestaFora = cam > CHAO - 2;
  const janelaFora = janelaY - cam > 96;

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-sm">
            ATÉ A JANELA - {subidos(j)}/{ALTURA}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
            {Array.from({ length: VIDAS }, (_, k) => (
              <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
                <Icone nome="coracao" className="inline-block w-3.5 align-middle lg:w-5" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={caiu || barulho ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || fimJogo) && (
          <div
            className="absolute inset-0 z-[5] overflow-hidden bg-black"
            style={{ containerType: 'size' }}
            onPointerDown={(ev) => {
              if (etapa !== 'jogo') return;
              ev.preventDefault();
              desbloquear();
              soltar.current = true;
            }}
          >
            {/* o mundo: sobe com a câmera */}
            <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: `translateY(${cam}cqh)` }}>
              {/* a cela (o mesmo desenho do Ludus) sobe junto; em cima dela, a parede de pedra até a janela */}
              <CenarioHistoria lugar={lugar} />
              <div className="absolute inset-0 bg-[#0a0810]/60" />
              <div className="absolute inset-x-0" style={{ bottom: '74cqh', height: '220cqh', backgroundColor: '#2e2830', backgroundImage: 'linear-gradient(#1a141c 3px, transparent 3px), linear-gradient(90deg, #1a141c 3px, transparent 3px)', backgroundSize: '12cqw 7cqh', backgroundPosition: '0 0, 6cqw 0', borderBottom: '4px solid #4a4250' }} />
              {/* a janela (com o luar), lá em cima */}
              <Janela style={{ left: '50cqw', bottom: `${janelaY}cqh`, width: '24cqh', height: '17cqh' }} />
              {/* o chão de pedra da cela */}
              <div className="absolute inset-x-0" style={{ bottom: '-60cqh', height: `${CHAO + 60}cqh`, background: '#3a3438', borderTop: '3px solid #5a5258', backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 7cqw, #2a2428 7cqw calc(7cqw + 2px))' }} />
              {/* as marquinhas de altura na parede (a da janela em dourado) */}
              {Array.from({ length: ALTURA }, (_, k) => (
                <span key={k} className="absolute h-[2px]" style={{ left: `calc(50cqw - ${1.3 * UNI + 4}cqh)`, width: k === ALTURA - 1 ? '4cqh' : '2.5cqh', background: k === ALTURA - 1 ? '#f2c14e' : k < subidos(j) ? '#9fe8a0' : 'rgba(255,255,255,0.3)', bottom: `${CHAO + (k + 2) * H}cqh` }} />
              ))}
              {/* a outra cela: o Cassius atrás da grade */}
              <div className="pointer-events-none absolute" style={{ left: '1cqw', bottom: `${CHAO}cqh`, width: '30cqh', height: '30cqh' }}>
                <div className="absolute inset-0 bg-black/50" />
                <div className="absolute bottom-0 left-[12%] w-[76%] opacity-90">
                  <Retrato quem="cassius" expressao={barulho || caiu ? 'surpreso' : 'pensando'} />
                </div>
                <div className="absolute inset-0">
                  <Sprite grade={GRADE_CELA} paleta={{ K: '#4a4a54' }} className="h-full w-full" style={{ height: '100%' }} />
                </div>
              </div>
              {/* a porta: por baixo dela, a lanterna e a sombra dos pés do guarda chegando */}
              <div className="absolute border-4 border-[#4a3020] bg-[#1a120c]" style={{ right: '2cqw', bottom: `${CHAO}cqh`, width: '20cqh', height: '42cqh' }}>
                <span className="absolute inset-x-[30%] top-[12%] h-[14%]" style={{ background: r === 'luz' ? '#ffd04a' : '#000' }} />
                {[25, 50, 75].map((p) => (
                  <span key={p} className="absolute top-[12%] h-[14%] w-[6%] bg-[#3a2a1a]" style={{ left: `${p * 0.4 + 28}%` }} />
                ))}
              </div>
              {passosP > 0 && (
                <div className="pointer-events-none absolute" style={{ right: '2cqw', bottom: `${CHAO}cqh`, width: '20cqh', height: '1.6cqh' }}>
                  <span className="absolute inset-0 bg-[#ffd04a]" style={{ opacity: 0.25 + passosP * 0.75 }} />
                  {/* a luz no chão, saindo por baixo da porta */}
                  <span className="absolute bottom-[-100%] right-[10%] h-full bg-[#ffd04a]" style={{ width: `${40 + passosP * 60}%`, opacity: 0.35 * passosP }} />
                  {/* os pés do guarda (passam por trás da fresta) */}
                  {[0, 1].map((k) => (
                    <span key={k} className="absolute top-0 h-full w-[14%] bg-black" style={{ left: `${(1 - passosP) * 70 + k * 22 + (Math.floor(j.t * 4 + k) % 2) * 4}%` }} />
                  ))}
                </div>
              )}
              {/* a pilha (inclina um pouco com o peso) */}
              <div className="absolute inset-0">
                {j.pilha.map((c, k) => {
                  const nova = caindoAgora && k === n - 1;
                  const y = nova ? CHAO + k * H + (ALT_OCT * 0.9) * (1 - q * q) : CHAO + k * H;
                  // o caixote novo cai de onde estavam as mãos e escorrega até onde parou (torre torta)
                  const cx = nova ? j.soltouDe + (c.x - j.soltouDe) * q * q : c.x;
                  const risco = Math.abs(perigo[k] ?? 0);
                  const range = etapa === 'jogo' && !nova && risco > PERIGO;
                  const dx = desloc(k) + (range ? (Math.floor(j.t * 14) % 2 ? 1 : -1) * (risco > 0.85 ? 2 : 1) * PX * 0.5 : 0);
                  return (
                    <div key={k} className="absolute" style={{ left: `calc(${sx(cx)} - ${(c.w * UNI) / 2}cqh + ${dx}cqh)`, width: `${c.w * UNI}cqh`, bottom: `${y}cqh`, height: `${H}cqh` }}>
                      <CaixotePx c={c} />
                      {range && <Racha lado={Math.sign(perigo[k]!)} forte={risco > 0.85} t={j.t} />}
                    </div>
                  );
                })}
                {/* o Octavius em cima, balançando, com o próximo caixote seguro por cima da cabeça */}
                {(etapa === 'jogo' || fimJogo) && (
                  <div
                    className="pointer-events-none absolute origin-bottom"
                    style={{
                      left: `calc(${sx(caindoAgora || errou ? apoioMeio(j.pilha[n - 1]!) : x)} - ${LARG_OCT / 2}cqh + ${desloc(n)}cqh)`,
                      bottom: `${octY}cqh`,
                      height: `${ALT_OCT}cqh`,
                      width: `${LARG_OCT}cqh`,
                      // depois de um erro ele cambaleia (perdeu o caixote) ou se encolhe (a luz do guarda)
                      translate: errou && !barulho ? `${Math.round(Math.sin(idadeErro * 22) * 3 * (1 - idadeErro)) * PX}cqh 0` : undefined,
                      scale: barulho && idadeErro < 1 ? '1.06 0.82' : agacha < 1 ? `1 ${agacha}` : undefined,
                    }}
                  >
                    {ergueBottom !== null && (
                      <Peca c={mao} className="absolute left-1/2 -translate-x-1/2" style={{ bottom: `${ergueBottom}%`, width: `${mao.w * UNI}cqh`, height: `${H}cqh` }} />
                    )}
                    {!caindoAgora && !fimJogo && !errou && !subiu && (
                      <Peca key={j.soltos} c={mao} className="surgir absolute left-1/2 -translate-x-1/2" style={{ bottom: '94%', width: `${mao.w * UNI}cqh`, height: `${H}cqh` }} />
                    )}
                    <div className={fimJogo ? 'pulos-vitoria' : ''}>
                      <Sprite grade={OCT_ERGUE} paleta={PALETA_OCT} />
                    </div>
                    {etapa === 'jogo' && j.soltos === 0 && !errou && (
                      <span className="piscar absolute left-[105%] top-[-30%] block w-[70%]" aria-hidden>
                        <Icone nome="mao" className="w-full" />
                      </span>
                    )}
                  </div>
                )}
                {/* a sombra: o contorno do caixote na mão, onde ele vai parar se soltar agora */}
                {verSombra && (
                  <div className="pointer-events-none absolute" style={{ left: `calc(${sx(sombraX)} - ${(mao.w * UNI) / 2}cqh + ${desloc(n)}cqh)`, width: `${mao.w * UNI}cqh`, bottom: `${topoY}cqh`, height: `${H}cqh` }}>
                    <SombraPx w={mao.w} ok={sombraOk} />
                  </div>
                )}
              </div>
              {/* o que caiu */}
              {j.caindo?.caixotes.map((c, k) => (
                <Peca key={`c${j.caindo!.t}-${k}`} c={c} className="pedaco-cai absolute" style={{ left: `calc(${sx(c.x)} - ${(c.w * UNI) / 2}cqh)`, width: `${c.w * UNI}cqh`, bottom: `${CHAO + (j.caindo!.de + k) * H}cqh`, height: `${H}cqh` }} />
              ))}
            </div>
            {/* a luz do guarda passando pela porta: um facho estreito, em degraus de pixel, que varre a cela */}
            {r === 'luz' && etapa === 'jogo' && <FachoPx p={(j.t - j.rondaEm - AVISO_RONDA) / LUZ_RONDA} />}
            {/* com a câmera lá em cima a porta sai da tela: a portinha no canto mostra a fresta (sombra e luz) */}
            {/* a janela, de leve lá no alto: a meta (até a de verdade aparecer) */}
            {janelaFora && (etapa === 'jogo' || etapa === 'perdeu') && (
              <div className="pointer-events-none absolute opacity-40" style={{ left: '50cqw', top: 'max(11cqh, 2.8rem)', width: '14cqh', height: '10cqh' }}>
                <Janela style={{ left: 0, top: 0, width: '100%', height: '100%' }} fina />
              </div>
            )}
            {/* com a câmera alta, a fresta da porta vira uma faixa de luz em toda a parte de baixo da tela */}
            {frestaFora && passosP > 0 && etapa === 'jogo' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ height: '4cqh', borderTop: '2px solid #000' }}>
                <span className="absolute inset-0 bg-[#ffd04a]" style={{ opacity: r === 'luz' ? (Math.floor(j.t * 6) % 2 ? 0.95 : 0.75) : 0.3 + passosP * 0.55 }} />
                {r !== 'luz' &&
                  [0, 1].map((k) => (
                    <span key={k} className="absolute inset-y-0 w-[5cqh] bg-black" style={{ right: `calc(${(1 - passosP) * 70}% + ${k * 8}cqh + ${(Math.floor(j.t * 4 + k) % 2) * 1}cqh)` }} />
                  ))}
              </div>
            )}
            {portaFora && etapa === 'jogo' && (
              <div className="pointer-events-none absolute border-[3px] border-[#4a3020] bg-[#1a120c]" style={{ right: '1.5cqw', bottom: '4cqh', width: '9cqh', height: '15cqh' }}>
                <span className="absolute inset-x-[25%] top-[14%] h-[18%]" style={{ background: r === 'luz' ? '#ffd04a' : '#000' }} />
                <span className="absolute inset-x-0 bottom-0 h-[10%] bg-[#ffd04a]" style={{ opacity: passosP }} />
                {passosP > 0 && r !== 'luz' && <span className="absolute bottom-0 h-[10%] w-[22%] bg-black" style={{ left: `${(1 - passosP) * 70}%` }} />}
              </div>
            )}
            {barulho && <p className="pointer-events-none absolute inset-x-0 top-[30%] text-center font-pixel text-xs text-[#ff5a4a] [text-shadow:2px_2px_0_#000] sm:text-base">"QUE BARULHO É ESSE?!"</p>}
            {/* o medidor de equilíbrio (em pixel): para onde a torre pende */}
            <div className={`pointer-events-none absolute flex items-center gap-[1cqh] rounded px-[1cqh] py-[0.6cqh] ${perigo.some((v) => Math.abs(v) > PERIGO) && Math.floor(j.t * 4) % 2 === 0 ? 'bg-[#6a1010]/85' : 'bg-black/70'}`} style={{ left: '1.5cqw', top: 'max(15cqh, 3.2rem)', width: '36cqh' }}>
              <Icone nome="balanca" className="w-[5cqh] min-w-4 shrink-0" />
              <div className="relative flex h-[3cqh] min-h-2.5 flex-1">
                {Array.from({ length: 10 }, (_, k) => (
                  <span key={k} className="h-full flex-1" style={{ background: k === 0 || k === 9 ? '#a83030' : k === 1 || k === 8 ? '#a8783a' : '#3a6a3a' }} />
                ))}
                <span className="absolute top-[-40%] block h-[180%] w-[3px] -translate-x-1/2 bg-white" style={{ left: `${50 + Math.max(-1, Math.min(1, inclina)) * 50}%` }} />
              </div>
            </div>
            {fimJogo && <VitoriaTreino titulo="A JANELA!" alto onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo={j.erro === 'barulho' ? 'O GUARDA OUVIU' : j.erro === 'desabou' ? 'A TORRE DESABOU' : 'O CAIXOTE CAIU'}
                linha={DICA[j.erro ?? 'fora']}
                desenho={<DesenhoDica erro={j.erro ?? 'fora'} />}
                onDeNovo={() => {
                  const nj = novoJogo();
                  jogoRef.current = nj;
                  setJogo(nj);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Espaço (ou clique) solta o caixote</p>}
    </div>
  );
}

/** A rachadura (pixel) no caixote que range: no lado para onde o peso empurra; pisca forte perto de ceder. */
function Racha({ lado, forte, t }: { lado: number; forte: boolean; t: number }) {
  const aceso = !forte || Math.floor(t * 6) % 2 === 0;
  return (
    <svg viewBox="0 0 14 9" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden style={{ transform: lado < 0 ? 'scaleX(-1)' : undefined }}>
      <rect x={0} y={0} width={14} height={9} fill="#ff3020" opacity={aceso ? (forte ? 0.38 : 0.2) : 0.08} />
      {[
        [13, 1],
        [12, 2],
        [11, 3],
        [11, 4],
        [10, 5],
        [9, 6],
        [10, 7],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#140a04" />
      ))}
      {forte && (
        <>
          <rect x={12} y={5} width={1} height={1} fill="#140a04" />
          <rect x={13} y={6} width={1} height={1} fill="#140a04" />
          <rect x={8} y={7} width={1} height={1} fill="#140a04" />
        </>
      )}
    </svg>
  );
}

/** A janela da cela (com o luar e a grade). */
function Janela({ style, fina }: { style: CSSProperties; fina?: boolean }) {
  return (
    <div className={`absolute -translate-x-1/2 bg-[#14204a] ${fina ? 'border-2' : 'border-4'} border-[#4a3a3a]`} style={{ boxShadow: '0 0 0 3px #1a141c', ...style }}>
      {[20, 50, 80].map((px) => (
        <span key={px} className="absolute inset-y-0 block w-[8%] bg-[#5a5a64]" style={{ left: `${px}%` }} />
      ))}
      <span className="absolute left-[32%] top-[30%] block h-[3px] w-[3px] bg-white" />
      <span className="absolute left-[66%] top-[60%] block h-[3px] w-[3px] bg-white" />
      <span className="absolute left-[10%] top-[70%] block h-[2px] w-[2px] bg-white" />
    </div>
  );
}

/** O contorno tracejado (pixel) do caixote na mão, onde ele vai cair; vermelho se for cair fora. */
function SombraPx({ w, ok }: { w: number; ok: boolean }) {
  const n = Math.max(6, Math.round(w * 14));
  const R = 9;
  const cor = ok ? '#f4f0e0' : '#ff5a4a';
  const px: [number, number][] = [];
  for (let x = 0; x < n; x++) if (x % 2 === 0 || x === n - 1) px.push([x, 0], [x, R - 1]);
  for (let y = 1; y < R - 1; y++) if (y % 2 === 0) px.push([0, y], [n - 1, y]);
  return (
    <svg viewBox={`0 0 ${n} ${R}`} preserveAspectRatio="none" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={1} width={n - 2} height={R - 2} fill={cor} opacity={0.14} />
      {px.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={cor} opacity={0.9} />
      ))}
    </svg>
  );
}

function apoioMeio(c: Caixote) {
  const [a, b] = apoio(c);
  return (a + b) / 2;
}

const DICA: Record<NonNullable<Jogo['erro']>, string> = {
  'fora-quebrado': 'NO QUEBRADO, SOLTE NA METADE INTEIRA.',
  fora: 'SOLTE COM O MEIO EM CIMA DO DE BAIXO.',
  desabou: 'TORRE TORTA: SOLTE DO LADO ALTO.',
  barulho: 'LUZ NA PORTA: ESPERE ELA PASSAR.',
};

/** O desenho da dica, conforme o que derrubou a torre. */
function DesenhoDica({ erro }: { erro: NonNullable<Jogo['erro']> }) {
  const cx = (c: Pick<Caixote, 'tipo' | 'w' | 'quebra'>, dx: number) => (
    <div style={{ width: `${c.w * 13}cqh`, height: '8.5cqh', marginLeft: `${dx}cqh` }}>
      <CaixotePx c={c} />
    </div>
  );
  if (erro === 'barulho')
    return (
      <div className="flex items-end gap-[3cqh]" style={{ height: '32cqh' }}>
        <div className="relative border-4 border-[#4a3020] bg-[#1a120c]" style={{ width: '14cqh', height: '28cqh' }}>
          <span className="absolute inset-x-[28%] top-[12%] h-[14%] bg-[#ffd04a]" />
          <span className="absolute inset-x-0 bottom-0 h-[6%] bg-[#ffd04a]" />
        </div>
        <Icone nome="relogio" className="mb-[6cqh] w-[8cqh] min-w-6" />
      </div>
    );
  if (erro === 'desabou')
    return (
      <div className="flex items-end gap-[2cqh]" style={{ height: '32cqh' }}>
        {/* torta: cada caixote mais para o mesmo lado (desaba) */}
        <div className="flex h-full flex-col justify-end">
          {cx({ tipo: 'normal', w: 1, quebra: 0 }, -1)}
          {cx({ tipo: 'normal', w: 1, quebra: 0 }, 2.5)}
          {cx({ tipo: 'normal', w: 1, quebra: 0 }, 5)}
        </div>
        <Icone nome="xis" className="mb-[12cqh] w-[6cqh] min-w-5" />
        {/* certa: o de cima volta para o lado alto, a torre fica em pé */}
        <div className="ml-[3cqh] flex h-full flex-col justify-end">
          {cx({ tipo: 'normal', w: 1, quebra: 0 }, 4.5)}
          {cx({ tipo: 'normal', w: 1, quebra: 0 }, 2.5)}
          {cx({ tipo: 'normal', w: 1, quebra: 0 }, 5)}
        </div>
        <Icone nome="check" className="mb-[12cqh] w-[6cqh] min-w-5" />
      </div>
    );
  return (
    <div className="flex items-end gap-1" style={{ height: '30cqh' }}>
      <div className="flex h-full flex-col justify-end">
        {erro === 'fora-quebrado' ? cx({ tipo: 'normal', w: 1, quebra: 0 }, -2) : cx({ tipo: 'normal', w: 1, quebra: 0 }, 0.6)}
        {erro === 'fora-quebrado' ? cx({ tipo: 'quebrado', w: 1.1, quebra: 1 }, 0) : cx({ tipo: 'normal', w: 1, quebra: 0 }, 0)}
      </div>
      <Icone nome="check" className="mb-[4cqh] w-[6cqh] min-w-5" />
    </div>
  );
}

/** O facho da lanterna do guarda: sai da porta (embaixo, à direita) e varre a cela; degraus de pixel. */
function FachoPx({ p }: { p: number }) {
  // p de 0 a 1: o facho vai da porta até o outro lado e volta um pouco
  const ang = 0.15 + Math.sin(Math.min(1, p) * Math.PI * 0.9) * 0.75;
  const cols = 48;
  const rows = 30;
  const steps: { x: number; y: number; h: number }[] = [];
  for (let c = 0; c < cols; c++) {
    // da porta (canto de baixo à direita) para a esquerda e para cima: um cone estreito
    const d = cols - c;
    const meio = rows - d * ang;
    const larg = 0.8 + d * 0.07;
    const y0 = Math.max(0, Math.round(meio - larg));
    const y1 = Math.min(rows, Math.round(meio + larg));
    if (y1 > y0) steps.push({ x: c, y: y0, h: y1 - y0 });
  }
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {steps.map((s) => (
        <g key={s.x}>
          <rect x={s.x} y={s.y} width={1.02} height={s.h} fill="#ffd04a" opacity={0.18} />
          <rect x={s.x} y={s.y + Math.floor(s.h / 3)} width={1.02} height={Math.max(1, Math.round(s.h / 3))} fill="#fff0a0" opacity={0.22} />
        </g>
      ))}
    </svg>
  );
}
