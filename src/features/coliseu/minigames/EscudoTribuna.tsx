import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  DANO,
  LANCADORES,
  NIVEIS,
  PAUSA,
  PERGUNTAS_N,
  PREPARO,
  TIPOS,
  VOZ,
  XESCUDO,
  XLIVIA,
  alvoY,
  culpado,
  nivelDe,
  novoJogo,
  passo,
  pEscudo,
  posicao,
  type Jogo,
  type Tipo,
} from '@/game/historia/minigames/tribuna';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { BotaoDeNovo, BrilhoPx } from './PixelTreino';

/**
 * O ESCUDO DA TRIBUNA (refeito em 03/12/2026; era o "proteger"). Você é o Cassius, num andaime de
 * madeira de quatro tábuas na frente da tribuna: toque/arraste na altura (ou setas) e ele pula.
 * Cada alvo mostra quanto aquilo tira da voz da Lívia (meios corações): nos dilemas, escolha.
 * Os guardas aparecem nos telhados (e um na rua, com os barris): cada um levanta a coisa antes de
 * jogar e, no fim do preparo, já mira (o alvo aparece tracejado). O quadrado na frente do Cassius
 * mostra o desenho do que vem e enche até a hora de passar. A cada pergunta, a Lívia mostra o
 * pergaminho da pergunta. Lógica em game/historia/minigames/tribuna.ts.
 */

/** O que a Lívia lê em cada onda: as perguntas 4 a 7 do livro (as três primeiras ela leu antes). */
const PRIMEIRA = 4;
const PERGUNTAS_TEXTO = ['POR QUE TEMER QUEM PENSA DIFERENTE?', 'QUEM DECIDE O QUE A GENTE LÊ?', 'POR QUE QUEIMAR UM LIVRO?', 'QUEM GANHA COM O NOSSO MEDO?'];

/** A tribuna em pixel: degraus de mármore, o pano vermelho com franja dourada. */
function TribunaPixel() {
  return (
    <svg viewBox="0 0 40 24" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={20} width={40} height={4} fill="#b8ac94" />
      <rect x={0} y={20} width={40} height={1} fill="#e8dcc4" />
      <rect x={3} y={16} width={34} height={4} fill="#c8bca4" />
      <rect x={3} y={16} width={34} height={1} fill="#f0e6d0" />
      <rect x={6} y={2} width={28} height={14} fill="#d8ccb4" />
      <rect x={6} y={2} width={28} height={2} fill="#f4ecd8" />
      <rect x={8} y={4} width={2} height={12} fill="#b8ac94" />
      <rect x={30} y={4} width={2} height={12} fill="#b8ac94" />
      <rect x={12} y={3} width={16} height={10} fill="#a8242a" />
      <rect x={12} y={3} width={16} height={1} fill="#d8443a" />
      <rect x={16} y={6} width={1} height={4} fill="#f2c14e" />
      <rect x={23} y={6} width={1} height={4} fill="#f2c14e" />
      <rect x={17} y={5} width={1} height={1} fill="#f2c14e" />
      <rect x={22} y={5} width={1} height={1} fill="#f2c14e" />
      <rect x={17} y={10} width={2} height={1} fill="#f2c14e" />
      <rect x={21} y={10} width={2} height={1} fill="#f2c14e" />
      <rect x={19} y={11} width={2} height={1} fill="#f2c14e" />
      {Array.from({ length: 8 }, (_, k) => (
        <rect key={k} x={12 + k * 2} y={13} width={1} height={1.5} fill="#f2c14e" />
      ))}
    </svg>
  );
}

/** A estante de ler (de madeira), com o livro aberto em cima. */
function Estante() {
  return (
    <svg viewBox="0 0 10 16" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={1} width={8} height={2} fill="#f4ecd8" />
      <rect x={4.5} y={1} width={1} height={2} fill="#8a7a5a" />
      <rect x={0} y={3} width={10} height={2} fill="#6a4020" />
      <rect x={4} y={5} width={2} height={9} fill="#7a4a24" />
      <rect x={2} y={14} width={6} height={2} fill="#5a3418" />
    </svg>
  );
}

/** Uma tábua do andaime (madeira com a borda clara e os pregos). */
function Tabua() {
  return (
    <svg viewBox="0 0 24 4" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={24} height={4} fill="#7a4a24" />
      <rect x={0} y={0} width={24} height={1} fill="#c08a4a" />
      <rect x={0} y={3} width={24} height={1} fill="#4a2a14" />
      <rect x={2} y={1} width={1} height={1} fill="#2a1a10" />
      <rect x={21} y={1} width={1} height={1} fill="#2a1a10" />
    </svg>
  );
}

/**
 * A dica da derrota: as QUATRO tábuas do andaime, o Cassius na tábua do alvo que enche primeiro, e no
 * alvo o desenho do que mais passou (a causa de verdade). O barril rola na rua: alvo na tábua de baixo.
 */
function DicaDegrau({ tipo }: { tipo: Tipo }) {
  const tabuas = [26, 19, 12, 5];
  const n = tipo === 'barril' ? 0 : 2;
  const ty = tabuas[n]!;
  return (
    <div className="relative w-44 sm:w-56 lg:w-96" aria-hidden>
      <svg viewBox="0 0 48 30" className="block w-full" shapeRendering="crispEdges">
        <rect x={0} y={0} width={48} height={30} fill="#1e1610" />
        {/* andaime: dois postes e as quatro tábuas */}
        <rect x={6} y={3} width={2} height={27} fill="#5a3418" />
        <rect x={22} y={3} width={2} height={27} fill="#5a3418" />
        {tabuas.map((y) => (
          <g key={y}>
            <rect x={4} y={y} width={22} height={2} fill="#c08a4a" />
            <rect x={4} y={y + 1} width={22} height={1} fill="#8a5a2a" />
          </g>
        ))}
        {/* o Cassius com o escudo na tábua certa */}
        <rect x={12} y={ty - 10} width={3} height={1} fill="#ff8a4a" />
        <rect x={11} y={ty - 9} width={5} height={2} fill="#c8ccd8" />
        <rect x={11} y={ty - 7} width={5} height={2} fill="#e0b088" />
        <rect x={12} y={ty - 7} width={1} height={1} fill="#140c22" />
        <rect x={14} y={ty - 7} width={1} height={1} fill="#140c22" />
        <rect x={11} y={ty - 5} width={5} height={3} fill="#c83a2a" />
        <rect x={11} y={ty - 3} width={5} height={1} fill="#6a4a2a" />
        <rect x={11} y={ty - 2} width={2} height={2} fill="#8a8a98" />
        <rect x={14} y={ty - 2} width={2} height={2} fill="#8a8a98" />
        <rect x={16} y={ty - 7} width={3} height={6} fill="#e87a3a" />
        <rect x={17} y={ty - 5} width={1} height={2} fill="#ffd07a" />
        {/* o alvo que enche primeiro (quase cheio) */}
        <rect x={29} y={ty - 8} width={10} height={10} fill="#e0282c" />
        <rect x={30} y={ty - 7} width={8} height={8} fill="#1e1610" />
        <rect x={30} y={ty - 2} width={8} height={3} fill="#e0282c" opacity={0.5} />
        {/* o certo de pixel: é aqui que o escudo pega */}
        <rect x={41} y={ty - 2} width={1} height={1} fill="#6ad86a" />
        <rect x={42} y={ty - 1} width={1} height={1} fill="#6ad86a" />
        <rect x={43} y={ty - 2} width={1} height={1} fill="#6ad86a" />
        <rect x={44} y={ty - 3} width={1} height={1} fill="#6ad86a" />
        <rect x={45} y={ty - 4} width={1} height={1} fill="#6ad86a" />
        <rect x={46} y={ty - 5} width={1} height={1} fill="#6ad86a" />
      </svg>
      <span className="absolute block" style={{ left: `${(30.5 / 48) * 100}%`, top: `${((ty - 6.5) / 30) * 100}%`, width: `${(7 / 48) * 100}%` }}>
        <Icone nome={ICONE[tipo]} className="block w-full" />
      </span>
    </div>
  );
}

/** Meios corações em pixel: `meios` cheios de `total` (o resto fica apagado). */
function Coracoes({ meios, total, className = 'w-3.5' }: { meios: number; total: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: Math.ceil(total / 2) }, (_, k) => {
        const cheio = Math.max(0, Math.min(2, meios - k * 2));
        return (
          <span key={k} className={`relative inline-block ${className}`}>
            <span className="block opacity-25 grayscale">
              <Icone nome="coracao" className="block w-full" />
            </span>
            {cheio > 0 && (
              <span className="absolute inset-y-0 left-0 block overflow-hidden" style={{ width: cheio === 2 ? '100%' : '50%' }}>
                <span className="block" style={{ width: cheio === 2 ? '100%' : '200%' }}>
                  <Icone nome="coracao" className="block w-full" />
                </span>
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/** A dica da derrota por escolha: a tocha no escudo, o tomate pode passar. */
function DicaEscolha() {
  const caixa = (tipo: Tipo, certo: boolean) => (
    <div className="flex items-center gap-2">
      <span className="flex h-14 w-14 items-center justify-center border-[3px] bg-black/60 lg:h-24 lg:w-24" style={{ borderColor: COR[tipo], opacity: certo ? 1 : 0.55 }}>
        <Icone nome={ICONE[tipo]} className="w-[70%]" />
      </span>
      <Coracoes meios={DANO[tipo]} total={DANO[tipo]} className="w-6 lg:w-9" />
      <span className="w-9 lg:w-14">{certo ? <Icone nome="escudo" className="w-full" /> : null}</span>
    </div>
  );
  return (
    <div className="flex flex-col items-start gap-2" aria-label="A tocha dói mais que o tomate: escudo na tocha">
      {caixa('tocha', true)}
      {caixa('tomate', false)}
    </div>
  );
}

/** Onde cada guarda fica: o telhado (o da rua, no chão). */
const TELHADO = [0, 0.1, 0.32, 0.46];
const ICONE: Record<Tipo, NomeIcone> = {
  tomate: 'tomate',
  pedra: 'pedra',
  tocha: 'fogo',
  flecha: 'flecha',
  barril: 'barril',
};
const COR: Record<Tipo, string> = {
  tomate: '#e0282c',
  pedra: '#b8b0a0',
  tocha: '#ffb03a',
  flecha: '#f4e2b4',
  barril: '#a8743a',
};
const BAIXO = 18;
const ALTO = 87;
const sy = (y: number) => BAIXO + y * (ALTO - BAIXO); // altura -> % de baixo
const sx = (x: number) => x * 100;
/** Altura do Cassius (% do palco) e onde ficam os pés em relação ao escudo. */
const ALTURA = 19;
const pes = (y: number) => sy(y) - ALTURA * 0.5;
/** A beirada do andaime (o Cassius fica no meio dela). */
const XANDAIME = sx(XESCUDO) - 2;
/** Onde começa a rua (os pés do Cassius na tábua de baixo). */
const RUA = pes(NIVEIS[0]!);

export function EscudoTribuna({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const quer = useRef(0);
  // a tecla que estava apertada na hora de perder não pode clicar o TENTAR DE NOVO
  const perdeuEm = useRef(0);
  const area = useRef<HTMLDivElement>(null);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      const d = k === 'arrowup' || k === 'w' ? 1 : k === 'arrowdown' || k === 's' ? -1 : 0;
      if (!d) return;
      ev.preventDefault();
      if (ev.repeat) return;
      desbloquear();
      quer.current = Math.max(0, Math.min(NIVEIS.length - 1, quer.current + d));
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, quer.current, dt);
      if (novo.nivel !== velho.nivel) tocar('passos');
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'bloqueou') tocar('escudoMetal');
        if (av.tipo === 'acertou') tocar('dano');
        if (av.tipo === 'pergunta') tocar('pagina');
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
        perdeuEm.current = performance.now();
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // a batida da vitória: a página virada aparece e depois a conversa
  useEffect(() => {
    if (etapa !== 'venceu') return;
    const id = window.setTimeout(() => setEtapa('fim'), 1500);
    return () => window.clearTimeout(id);
  }, [etapa]);

  // o dedo: a altura dele escolhe o degrau
  const dedo = (ev: React.PointerEvent) => {
    const r = area.current?.getBoundingClientRect();
    if (!r) return;
    const deBaixo = ((r.bottom - ev.clientY) / r.height) * 100;
    quer.current = nivelDe((deBaixo - BAIXO) / (ALTO - BAIXO));
  };

  const j = jogo;
  const tp = j.t - j.perguntaT - PAUSA;
  const naPausa = j.saiu === 0 && tp < 0;
  const ai = j.avisos.some((a) => a.tipo === 'acertou' && j.t - a.t < 0.45);
  const bateu = j.bloqueados.some((b) => j.t - b.t < 0.2);
  const noAr = Math.abs(j.y - alvoY(j.nivel)) > 0.01;
  // quem vai jogar logo: o guarda levanta a coisa (PREPARO segundos antes) e mira no fim
  const proximas = j.onda
    .slice(j.saiu)
    .map((l) => ({ ...l, falta: l.t - tp }))
    .filter((p) => p.falta <= PREPARO);
  // o degrau mais baixo debaixo do Cassius (para a sombra quando ele pula)
  const pisoAbaixo = NIVEIS.reduce((m, y, n) => (y <= j.y + 0.001 ? n : m), 0);

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            PERGUNTA {j.pergunta + PRIMEIRA}
            <span className="inline-flex gap-[3px]" aria-label={`Pergunta ${j.pergunta + 1} de ${PERGUNTAS_N}`}>
              {Array.from({ length: PERGUNTAS_N }, (_, k) => (
                <span
                  key={k}
                  className="block h-2 w-2"
                  style={{
                    background: k < j.pergunta ? '#f2c14e' : k === j.pergunta ? '#f4e2b4' : '#ffffff33',
                  }}
                />
              ))}
            </span>
          </p>
          <span className="inline-flex items-center gap-1" aria-label={`Voz da Lívia: ${j.voz / 2} de ${VOZ / 2}`}>
            <span className="font-pixel text-[9px] text-[#f4e2b4]">VOZ</span>
            <Coracoes meios={j.voz} total={VOZ} />
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div
            ref={area}
            className="absolute inset-0 z-[5] overflow-hidden bg-black/25"
            style={{ touchAction: 'none' }}
            onPointerDown={(ev) => {
              if (etapa !== 'jogo') return;
              desbloquear();
              (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
              dedo(ev);
            }}
            onPointerMove={(ev) => ev.buttons && etapa === 'jogo' && dedo(ev)}
          >
            {/* a rua de pedra (o barril rola nela) */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 border-t-[3px] border-[#5a4a3a] bg-[#7a6a58]"
              style={{
                height: `${RUA}%`,
                backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 22px, #5a4a3a 22px 25px)',
              }}
              aria-hidden
            />
            {/* os telhados e os guardas da Guarda: cada um levanta a coisa antes de jogar */}
            {LANCADORES.map((l, q) => {
              const prepara = proximas.find((p) => p.quem === q);
              const jogou = j.voando.some((v) => v.quem === q && j.t - v.t0 < 0.25);
              const giro = prepara ? -14 * Math.min(1, (PREPARO - prepara.falta) / PREPARO) : jogou ? 12 : 0;
              return (
                <div key={`g${q}`} className="pointer-events-none" aria-hidden>
                  {q > 0 && (
                    <div
                      className="absolute bottom-0 border-x-2 border-t-2 border-[#3a2a20] bg-[#7a5a44]"
                      style={{
                        left: `${sx(l.x) - 4.5}%`,
                        width: '9%',
                        height: `${sy(TELHADO[q]!)}%`,
                      }}
                    >
                      <span
                        className="absolute inset-x-[-6%] -top-2 h-2 bg-[#a04a2a]"
                        style={{
                          backgroundImage: 'repeating-linear-gradient(90deg, #a04a2a 0 8px, #7a3420 8px 10px)',
                        }}
                      />
                      <span className="absolute left-[25%] top-[20%] h-[12%] w-[20%] bg-[#2a1a10]" />
                      <span className="absolute right-[20%] top-[20%] h-[12%] w-[20%] bg-[#2a1a10]" />
                    </div>
                  )}
                  <div
                    className="absolute -translate-x-1/2"
                    style={{
                      // na frente das casas (o da rua fica diante do prédio vizinho, não atrás)
                      zIndex: 2,
                      left: `${sx(l.x)}%`,
                      bottom: `${q === 0 ? RUA : sy(TELHADO[q]!)}%`,
                      width: '6.5%',
                      minWidth: '2rem',
                    }}
                  >
                    <div
                      style={{
                        transform: `rotate(${giro}deg)`,
                        transformOrigin: 'bottom center',
                        transition: 'transform 90ms',
                      }}
                    >
                      <Retrato quem="guarda" espelhar />
                    </div>
                    {prepara && (
                      <span className="absolute -top-[30%] left-[40%] w-[55%]" style={{ minWidth: '1rem', rotate: `${giro * 2}deg` }}>
                        <Icone nome={ICONE[prepara.tipo]} className="w-full" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            {/* a tribuna e a Lívia lendo na estante */}
            <div
              className="pointer-events-none absolute"
              style={{
                left: `${sx(XLIVIA) - 10}%`,
                width: '20%',
                bottom: 0,
                height: `${sy(0.22)}%`,
              }}
            >
              <TribunaPixel />
            </div>
            <div
              className="pointer-events-none absolute -translate-x-1/2"
              style={{
                left: `${sx(XLIVIA)}%`,
                bottom: `${sy(0.22) - 1}%`,
                width: '9%',
                minWidth: '2.4rem',
              }}
            >
              <div className={ai ? 'tremer' : 'respirar'}>
                <Retrato quem="livia" />
              </div>
            </div>
            <div
              className="pointer-events-none absolute"
              style={{
                left: `${sx(XLIVIA) + 3}%`,
                bottom: `${sy(0.22) - 1}%`,
                width: '4%',
                height: '13%',
              }}
            >
              <Estante />
            </div>
            {/* o andaime: dois postes e as tábuas dos três degraus de cima */}
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              {[-6, 5].map((dx) => (
                <span
                  key={dx}
                  className="absolute block w-[0.8%] min-w-[5px] border-x border-[#2a1a10] bg-[#6a4020]"
                  style={{
                    left: `${XANDAIME + dx}%`,
                    bottom: `${RUA}%`,
                    height: `${pes(NIVEIS[3]!) - RUA + 3}%`,
                  }}
                />
              ))}
              {NIVEIS.map((y, n) => (
                <span key={n} className="absolute block h-[3%] min-h-[8px] w-[13%]" style={{ left: `${XANDAIME - 7}%`, bottom: `${pes(y) - 3}%` }}>
                  <Tabua />
                </span>
              ))}
            </div>
            {/* a mira: no fim do preparo, o guarda já mostra onde vai jogar (tracejado) */}
            {proximas
              .filter((p) => p.falta <= 0.3)
              .map((p, k) => (
                <span
                  key={`m${j.saiu + k}`}
                  className="pointer-events-none absolute h-10 w-10 -translate-x-1/2 translate-y-1/2 border-[3px] border-dashed sm:h-12 sm:w-12 lg:h-[3.8rem] lg:w-[3.8rem]"
                  style={{
                    left: `${sx(XESCUDO) + 6}%`,
                    bottom: `${sy(alvoY(p.nivel))}%`,
                    borderColor: COR[p.tipo],
                    opacity: 0.5,
                  }}
                />
              ))}
            {/* os alvos: onde cada coisa vai cruzar a linha do escudo (enche até a hora) e quanto dói */}
            {j.voando
              .filter((v) => !v.passou)
              .map((v) => {
                const p = Math.min(1, (j.t - v.t0) / TIPOS[v.tipo].dur / pEscudo(v.quem));
                const fogo = v.tipo === 'tocha' && Math.floor(j.t * 8) % 2 === 0;
                return (
                  <span
                    key={`a${v.id}`}
                    className="pointer-events-none absolute flex -translate-x-[1.25rem] translate-y-1/2 items-center gap-1 sm:-translate-x-[1.5rem] lg:-translate-x-[1.9rem]"
                    style={{
                      left: `${sx(XESCUDO) + 6}%`,
                      bottom: `${sy(alvoY(v.nivel))}%`,
                    }}
                  >
                    <span
                      className="relative flex h-10 w-10 items-center justify-center overflow-hidden border-[3px] bg-black/60 sm:h-12 sm:w-12 lg:h-[3.8rem] lg:w-[3.8rem]"
                      style={{
                        borderColor: fogo ? '#fff0a0' : COR[v.tipo],
                        boxShadow: DANO[v.tipo] >= 3 ? `0 0 0 3px ${fogo ? '#ff5a1a' : '#a02a10'}` : undefined,
                      }}
                    >
                      <span
                        className="absolute inset-x-0 bottom-0 block"
                        style={{
                          height: `${Math.floor(p * 6) * (100 / 6)}%`,
                          background: COR[v.tipo],
                          opacity: 0.45,
                        }}
                      />
                      <Icone nome={ICONE[v.tipo]} className="relative w-[70%]" />
                    </span>
                    <span className="block bg-black/55 px-0.5 py-0.5">
                      <Coracoes meios={DANO[v.tipo]} total={DANO[v.tipo]} className="w-4 lg:w-5" />
                    </span>
                  </span>
                );
              })}
            {/* o Cassius com o escudo (a sombra no degrau de baixo quando ele pula) */}
            {noAr && (
              <span
                className="pointer-events-none absolute h-[2%] w-[5%] -translate-x-1/2 bg-black/45"
                style={{
                  left: `${XANDAIME}%`,
                  bottom: `${pes(NIVEIS[pisoAbaixo]!)}%`,
                }}
              />
            )}
            <div
              className="pointer-events-none absolute -translate-x-1/2"
              style={{
                left: `${XANDAIME}%`,
                bottom: `${pes(j.y)}%`,
                height: `${ALTURA}%`,
                aspectRatio: '23 / 25',
              }}
            >
              <div
                className={bateu ? 'pose-escudo' : ''}
                style={{
                  filter: bateu ? 'brightness(1.45)' : undefined,
                  transform: noAr ? 'scaleY(0.92) rotate(-6deg)' : undefined,
                  transformOrigin: 'bottom center',
                }}
              >
                <Retrato quem="cassius" espelhar />
              </div>
              {/* bloqueou: um brilho de pixel no escudo (sem desfoque) */}
              {bateu && (
                <span className="surgir absolute right-[-18%] top-[18%] block w-[42%]">
                  <BrilhoPx cor="#ffe08a" className="block w-full" />
                </span>
              )}
            </div>
            {/* o que está voando */}
            {j.voando.map((v) => {
              const p = Math.min(1, (j.t - v.t0) / TIPOS[v.tipo].dur);
              const pos = posicao(v.tipo, v.quem, v.nivel, p);
              const gira = v.tipo === 'flecha' ? 180 : v.tipo === 'barril' ? -Math.round(p * 10) * 90 : Math.round(p * 8) * 90;
              return (
                <span
                  key={v.id}
                  className={`pointer-events-none absolute -translate-x-1/2 ${v.tipo === 'barril' ? '' : 'translate-y-1/2'}`}
                  style={{
                    left: `${sx(pos.x)}%`,
                    bottom: v.tipo === 'barril' ? `${RUA}%` : `${sy(pos.y)}%`,
                    width: v.tipo === 'barril' ? '6%' : '4.5%',
                    minWidth: '1.4rem',
                    rotate: `${gira}deg`,
                  }}
                >
                  <Icone nome={ICONE[v.tipo]} className="w-full" />
                </span>
              );
            })}
            {/* o que bateu no escudo estoura */}
            {j.bloqueados.map((b) => (
              <span key={`b${b.id}`} className="pointer-events-none absolute" style={{ left: `${sx(XESCUDO) + 3}%`, bottom: `${sy(b.y)}%` }}>
                {[-60, -20, 20, 60, 100, 140].map((a, k) => (
                  <span
                    key={k}
                    className="faisca-forja absolute block h-[5px] w-[5px]"
                    style={
                      {
                        '--ang': `${a}deg`,
                        background: COR[b.tipo],
                      } as React.CSSProperties
                    }
                  />
                ))}
              </span>
            ))}
            {/* a pergunta que a Lívia lê: o pergaminho */}
            {naPausa && etapa === 'jogo' && (
              <div className="pointer-events-none absolute left-[24%] right-[24%] top-[13%] flex flex-col items-center" aria-live="polite">
                <div className="w-full border-[3px] border-[#6a4020] bg-[#f4e2b4] px-2 py-1.5 text-center shadow-[4px_4px_0_#0008] sm:py-2.5">
                  <p className="font-pixel text-[9px] text-[#8a2a1a] sm:text-[11px]">PERGUNTA {j.pergunta + PRIMEIRA}</p>
                  <p className="mt-1 font-pixel text-[10px] leading-snug text-[#2a1a10] sm:text-sm">{PERGUNTAS_TEXTO[j.pergunta]}</p>
                </div>
                <span className="block h-2 w-[104%] border-x-[3px] border-b-[3px] border-[#6a4020] bg-[#d8c08a]" />
                {/* nas primeiras perguntas: quanto cada coisa tira da voz */}
                {j.pergunta <= 2 && (
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-black/70 px-2 py-1" aria-label="Quanto cada coisa tira da voz da Lívia">
                    {(['tomate', 'pedra', 'tocha'] as const).map((t) => (
                      <span key={t} className="inline-flex items-center gap-1">
                        <Icone nome={ICONE[t]} className="w-5 sm:w-7" />
                        <Coracoes meios={DANO[t]} total={DANO[t]} className="w-3 sm:w-4" />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
            {/* como mexer (só na primeira pergunta): a mão e as setas do lado do andaime */}
            {naPausa && etapa === 'jogo' && j.pergunta === 0 && (
              <div
                className="pointer-events-none absolute flex flex-col items-center gap-1"
                style={{ left: `${XANDAIME + 9}%`, bottom: `${RUA}%` }}
                aria-label={toque ? 'Toque na altura do degrau' : 'Setas para cima e para baixo'}
              >
                <Icone nome="cima" className="w-5 sm:w-7" />
                {toque ? <Icone nome="mao" className="w-6 sm:w-8" /> : <span className="block h-2" />}
                <Icone nome="baixo" className="w-5 sm:w-7" />
              </div>
            )}
            {etapa === 'venceu' && (
              <div className="pointer-events-none absolute inset-0 z-[30] flex flex-col items-center justify-center gap-2">
                <div className="surgir flex flex-col items-center gap-2 border-4 border-[#6a4020] bg-[#f4e2b4] px-6 py-3 shadow-[6px_6px_0_#000a]">
                  <Icone nome="livro" className="w-14 sm:w-20" />
                  <p className="font-pixel text-xs text-[#8a2a1a] sm:text-base">PÁGINA VIRADA!</p>
                </div>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#120c08] p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a] lg:text-xl">A LÍVIA PERDEU A VOZ</p>
                {j.trocas > 0 ? <DicaEscolha /> : <DicaDegrau tipo={culpado(j)} />}
                <p className="font-pixel text-[9px] text-white/85 sm:text-[11px] lg:text-sm">
                  {j.trocas > 0
                    ? 'JUNTOS? ESCUDO NO QUE DÓI MAIS'
                    : culpado(j) === 'barril'
                      ? 'O BARRIL ROLA NA RUA: DESÇA PARA A TÁBUA DE BAIXO'
                      : culpado(j) === 'flecha'
                        ? 'A FLECHA É RÁPIDA: VÁ PARA O ALVO LOGO QUE ELE APARECE'
                        : 'PULE PARA O ALVO QUE ENCHE PRIMEIRO'}
                </p>
                <BotaoDeNovo
                  onClick={() => {
                    if (performance.now() - perdeuEm.current < 400) return;
                    const n = novoJogo(j.pergunta);
                    jogoRef.current = n;
                    quer.current = 0;
                    setJogo(n);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent lg:px-7 lg:py-4 lg:text-sm"
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}
