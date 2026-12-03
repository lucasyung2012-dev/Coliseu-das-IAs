import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { META, VIDAS, altura, novoJogo, passo, type Coisa, type Jogo } from '@/game/historia/minigames/corrida';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoSegurar } from './Controles';

/**
 * A CORRIDA DO PÁTIO (refeito em 03/12/2026). O Octavius corre até o Brutus; o Brutus faz a pose
 * antes de jogar (agachado = barril, PULE; braços para cima = saco, ABAIXE).
 * Lógica em game/historia/minigames/corrida.ts.
 */
const XOCT = 16; // onde o Octavius fica na tela (%)
const ESC = 0.88; // % da tela por metro
const CHAO = 30; // altura do chão (% de baixo): acima dos botões no celular
const LARG: Record<Coisa, string> = { barril: '6%', saco: '5.5%' };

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

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          ATÉ O BRUTUS · {Math.max(0, Math.round(META - j.x))} m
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
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/10">
            {/* a areia do pátio passando (as marcas andam com o Octavius) */}
            <div className="absolute inset-x-0 bottom-0" style={{ height: `${CHAO}%`, background: '#c8a46a', backgroundImage: 'linear-gradient(90deg, transparent 0 90%, #b08a50 90% 100%)', backgroundSize: '48px 100%', backgroundPosition: `${-j.x * 34}px 0` }} />
            {/* a linha de chegada aos pés do Brutus */}
            <span className="absolute w-[1%] bg-white/80" style={{ left: `${sx(META - 1.2)}%`, bottom: 0, height: `${CHAO}%` }} />
            {/* o Brutus e a pose */}
            <div className="absolute -translate-x-1/2" style={{ left: `${sx(META + 1.5)}%`, bottom: `${CHAO}%`, width: '12%', minWidth: '2.8rem' }}>
              <div className="origin-bottom transition-transform duration-100" style={{ transform: pose === 'barril' ? 'scaleY(0.82)' : undefined }}>
                <Retrato quem="brutus" espelhar />
              </div>
              {pose === 'saco' && (
                <span className="absolute -top-[38%] left-1/2 block w-[70%] -translate-x-1/2">
                  <Icone nome="saco" className="w-full" />
                </span>
              )}
              {pose === 'barril' && (
                <span className="absolute bottom-0 left-[-30%] block w-[62%]">
                  <Icone nome="barril" className="w-full" />
                </span>
              )}
              {comDica && (
                <span className="absolute bottom-full left-1/2 mb-[4%] flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5">
                  <Icone nome={pose === 'barril' ? 'cima' : 'baixo'} className="w-4 sm:w-6" />
                  <span className="font-pixel text-[7px] text-white sm:text-[10px]">{pose === 'barril' ? 'PULE' : 'ABAIXE'}</span>
                </span>
              )}
            </div>
            {/* o que vem voando ou rolando */}
            {j.voando.map((v) => (
              <span key={v.id} className="absolute -translate-x-1/2" style={{ left: `${sx(v.x)}%`, bottom: v.tipo === 'barril' ? `${CHAO}%` : `${CHAO + 15}%`, width: LARG[v.tipo], minWidth: '1.4rem', rotate: v.tipo === 'barril' ? `${v.x * 80}deg` : `${Math.sin(v.x) * 15}deg` }}>
                <Icone nome={v.tipo} className="w-full" />
              </span>
            ))}
            {/* a sombra e o Octavius */}
            <span className="absolute h-[3%] -translate-x-1/2 rounded-[50%] bg-black/40" style={{ left: `${XOCT}%`, bottom: `${CHAO - 1.5}%`, width: `${9 - h * 3}%` }} />
            <div className="absolute -translate-x-1/2" style={{ left: `${XOCT}%`, bottom: `${CHAO + h * 16}%`, width: '11%', minWidth: '2.6rem' }}>
              <div className={`origin-bottom ${tropeca ? 'tropeca' : j.abaixado || h > 0 ? '' : 'andar'}`} style={{ transform: j.abaixado ? 'scaleY(0.55)' : undefined }}>
                <Retrato quem="octavius" />
              </div>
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
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: seta para cima (ou espaço) pula · seta para baixo (segure) abaixa</p>}
    </div>
  );
}
