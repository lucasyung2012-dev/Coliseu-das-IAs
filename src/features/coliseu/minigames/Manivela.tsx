import { useEffect, useRef, useState } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { AVISO_VIGIA, causa, dentro, novoJogo, passo, progresso, type Causa, type Jogo, type Variante } from '@/game/historia/minigames/manivela';
import Icone from '@/ui/pixel/Icones';
import Sprite from '@/ui/pixel/Sprite';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A MANIVELA (refeito em 03/12/2026; era o "ritmo"): segure GIRAR, mas a engrenagem range. Gire só
 * enquanto a onda bate no cais (porto) ou enquanto o TUM ecoa (hipogeu). A faixa embaixo mostra o
 * que vem; o termômetro mostra quanto a engrenagem aguenta (deixe passar ondas para esfriar). Com o
 * guarda (ou o olho) perto, nem o barulho cobre. Tudo desenhado em pixel. Lógica em
 * game/historia/minigames/manivela.ts.
 */

const JANELA_VISTA = 7; // segundos que a faixa mostra à frente

/* ---------- desenhos em pixel ---------- */

const N_ENG = 41;
const cacheEng = new Map<string, string[]>();
/** A engrenagem (e a manivela por cima) rasterizada numa grade: gira em passos, sem borrar. */
function gradeEngrenagem(angEng: number, angMan: number, brasa: number): string[] {
  const ga = ((Math.round(angEng / 5) * 5) % 60 + 60) % 60;
  const ca = ((Math.round(angMan / 15) * 15) % 360 + 360) % 360;
  const qb = Math.min(3, Math.max(0, Math.round(brasa * 3)));
  const chave = `${ga}|${ca}|${qb}`;
  const pronto = cacheEng.get(chave);
  if (pronto) return pronto;
  const c = (N_ENG - 1) / 2;
  const rad = Math.PI / 180;
  const g: string[][] = [];
  for (let y = 0; y < N_ENG; y++) {
    const linha: string[] = [];
    for (let x = 0; x < N_ENG; x++) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) / rad;
      let ch = '.';
      const rel = (((a - ga) % 30) + 30) % 30;
      if (r < 19.5 && r >= 14.5 && (rel < 8 || rel > 22)) ch = 'T';
      if (r < 15) {
        ch = r >= 12 ? 'R' : 'I';
        for (const s of [0, 60, 120]) {
          const sa = (ga + s) * rad;
          if (Math.abs(dx * Math.sin(sa) - dy * Math.cos(sa)) < 1.3) ch = 'R';
        }
        if (r < 3.6) ch = 'H';
      }
      const cr = ca * rad;
      const ao = dx * Math.cos(cr) + dy * Math.sin(cr);
      const perp = Math.abs(-dx * Math.sin(cr) + dy * Math.cos(cr));
      if (ao > -1.5 && ao < 16 && perp < 1.6) ch = 'A';
      if (ao >= 14 && ao <= 18.5 && perp < 3.1) ch = 'M';
      if (r < 2) ch = 'P';
      linha.push(ch);
    }
    g.push(linha);
  }
  // o contorno escuro: pixel cheio com vizinho vazio
  const out = g.map((l, y) =>
    l
      .map((ch, x) => (ch !== '.' && [g[y - 1]?.[x], g[y + 1]?.[x], l[x - 1], l[x + 1]].some((v) => v === undefined || v === '.') ? 'O' : ch))
      .join(''),
  );
  const fin = out.map((l) => l.replace(/I/g, String(qb)));
  cacheEng.set(chave, fin);
  return fin;
}
const PALETA_ENG = { T: '#6a6a72', R: '#7a7a84', H: '#3a3a42', A: '#8a5a2a', M: '#c8862a', P: '#c8a040', O: '#1a1a20', '0': '#5a5a64', '1': '#6a4a48', '2': '#8a3a2a', '3': '#c8401a' };

function Engrenagem({ ang, quente = 0 }: { ang: number; quente?: number }) {
  const brasa = Math.max(0, (quente - 0.4) / 0.6);
  return <Sprite grade={gradeEngrenagem(ang * 0.35, ang, brasa)} paleta={PALETA_ENG} className="h-full w-full" />;
}

const ONDA = [
  '...........WWWW.....',
  '........WWWLLLLW....',
  '......WWLLLLLLLLW...',
  '.....WLLLLDDDDLLLW..',
  '....WLLLLD....DLLW..',
  '...WLLLLD......DW...',
  '..WLLLLLD...........',
  '.WLLLLLLLD..........',
  'WLLLLLLLLLD.......WW',
  'LLLLLLLLLLLLWWWWWLLL',
];
const PALETA_ONDA = { W: '#e8f4ff', L: '#2a6a9a', D: '#1a4a72' };
function OndaDesenho() {
  return <Sprite grade={ONDA} paleta={PALETA_ONDA} className="h-full w-full" />;
}

const CHAMA = ['..R..', '.RR..', '.RYR.', 'RYYR.', 'RYYYR', '.RYR.'];
/** O termômetro da engrenagem: uma chaminha em cima e 8 blocos, do amarelo ao vermelho. */
function Calor({ calor, altura }: { calor: number; altura: number }) {
  const n = 8;
  const cheios = Math.round(calor * n);
  const larg = Math.max(14, altura * 0.13);
  return (
    <div className="flex flex-col items-center gap-[3px]" aria-label={`Calor da engrenagem ${Math.round(calor * 100)}%`}>
      <span className={`block ${calor > 0.75 ? 'piscar' : ''}`} style={{ width: larg }}>
        <Sprite grade={CHAMA} paleta={{ R: '#ff5a2a', Y: '#ffd060' }} />
      </span>
      <div className="flex flex-col-reverse gap-[2px] border-2 border-[#3a2a1a] bg-black/70 p-[2px]" style={{ height: altura, width: larg }}>
        {Array.from({ length: n }, (_, k) => (
          <span key={k} className="block flex-1" style={{ background: k < cheios ? (k < 4 ? '#f2c14e' : k < 6 ? '#ff8a3a' : '#ff3a2a') : '#2a2420' }} />
        ))}
      </div>
    </div>
  );
}

/** A fumacinha da engrenagem quente. */
function Fumaca() {
  return (
    <span className="pointer-events-none absolute -top-[12%] left-[30%] flex gap-1 opacity-70" aria-hidden>
      {[0, 1, 2].map((k) => (
        <span key={k} className="chama-vela block h-2 w-2 bg-[#9a9aa4]" style={{ animationDelay: `${k * 0.2}s`, marginTop: k % 2 ? 6 : 0 }} />
      ))}
    </span>
  );
}

/** O rangido: três risquinhos vermelhos saindo da engrenagem. */
function Rangido() {
  return (
    <span className="pointer-events-none absolute -top-[6%] right-[2%] block w-[22%]" aria-hidden>
      <svg viewBox="0 0 10 8" shapeRendering="crispEdges" className="w-full">
        <rect x="0" y="5" width="3" height="1" fill="#ff7a5a" />
        <rect x="3" y="4" width="1" height="1" fill="#ff7a5a" />
        <rect x="3" y="2" width="2" height="1" fill="#ff9a7a" />
        <rect x="5" y="1" width="1" height="1" fill="#ff9a7a" />
        <rect x="6" y="4" width="3" height="1" fill="#ff7a5a" />
        <rect x="9" y="3" width="1" height="1" fill="#ff7a5a" />
      </svg>
    </span>
  );
}

/** O TUM: anéis quadrados de pixel saindo do fundo do túnel. */
function AneisTum({ fase }: { fase: number }) {
  return (
    <>
      {[0, 0.33, 0.66].map((d) => {
        const f = (fase + d) % 1;
        return (
          <span
            key={d}
            className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 border-4 border-[#ff7a4a]"
            style={{ width: `${20 + f * 70}%`, height: `${16 + f * 56}%`, opacity: 1 - f }}
            aria-hidden
          />
        );
      })}
    </>
  );
}

/** A luz da lanterna chegando: faixas retas, cada vez mais fracas. */
function LuzLanterna({ forca, de }: { forca: number; de: number }) {
  return (
    <>
      {[0, 1, 2].map((k) => (
        <div key={k} className="pointer-events-none absolute" style={{ left: `${de - 6 - k * 7}%`, right: 0, bottom: `${36 - k * 2}%`, height: `${22 + k * 8}%`, background: `rgba(255,214,110,${(0.09 + forca * 0.1) * (1 - k * 0.25)})` }} aria-hidden />
      ))}
    </>
  );
}

/** As dicas da tela de derrota: um desenhinho do que deu errado. */
function DicaPerdeu({ c, variante }: { c: Causa; variante: Variante }) {
  if (c === 'estalo')
    return (
      <div className="flex items-end gap-3">
        <Calor calor={1} altura={64} />
        <span className="block w-12 sm:w-16">
          <Icone nome="engrenagem" className="w-full" />
        </span>
      </div>
    );
  if (c === 'vigia')
    return (
      <div className="flex items-center gap-3">
        <span className="block w-12 sm:w-16">
          <Icone nome={variante === 'tum' ? 'olho' : 'lanterna'} className="w-full" />
        </span>
        <span className="block w-10 sm:w-14">
          <Icone nome="proibido" className="w-full" />
        </span>
        <span className="block w-10 sm:w-14">
          <Icone nome="engrenagem" className="w-full" />
        </span>
      </div>
    );
  // rangeu fora do barulho: a faixa com o bloco e o ponto certo de soltar (antes do fim)
  return (
    <div className="relative h-10 w-48 border-2 sm:h-12 sm:w-64 border-[#3a2a1a] bg-black/60" aria-hidden>
      <div className={`absolute inset-y-[18%] left-[20%] w-[55%] ${variante === 'tum' ? 'bg-[#c85a2a]' : 'bg-[#2a7aba]'}`} />
      <div className="absolute inset-y-0 left-[62%] w-1 bg-[#7aff8a]" />
      <div className="absolute inset-y-0 left-[78%] w-1 bg-[#ff5a4a]" />
    </div>
  );
}

const TITULO_PERDEU: Record<Causa, { onda: string; tum: string; dica: string }> = {
  estalo: { onda: 'A ENGRENAGEM ESTALOU!', tum: 'A ENGRENAGEM ESTALOU!', dica: 'Quente demais: deixe passar uma onda para esfriar.' },
  vigia: { onda: 'O GUARDA OUVIU!', tum: 'O OLHO VIU!', dica: 'Bloco vermelho na faixa: pare de girar.' },
  rangido: { onda: 'RANGEU FORA DA ONDA!', tum: 'RANGEU FORA DO TUM!', dica: 'Solte antes do fim do bloco: ela ainda gira um pouco.' },
};

export function Manivela({
  lugar,
  heroi,
  antes,
  depois,
  objetivo,
  quantos,
  onFim,
}: {
  lugar: Lugar;
  heroi: Falante;
  antes?: Fala[];
  depois: Fala[];
  objetivo: string;
  quantos: number;
  onFim: () => void;
}) {
  const variante: Variante = lugar === 'hipogeu' ? 'tum' : 'onda';
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(variante, quantos));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const girar = useRef(false);
  const [segurando, setSegurando] = useState(false);
  const pausado = usePausado();
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const segurar = (v: boolean) => {
    girar.current = v;
    setSegurando(v);
  };

  useEffect(() => {
    const teclas = [' ', 'arrowup', 'arrowright', 'w', 'd', 'g'];
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (!teclas.includes(ev.key.toLowerCase())) return;
      ev.preventDefault();
      if (ev.repeat) return;
      desbloquear();
      if (!girar.current) segurar(true);
    };
    const cima = (ev: KeyboardEvent) => {
      if (teclas.includes(ev.key.toLowerCase())) segurar(false);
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
      const novo = passo(velho, girar.current, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'cobre') tocar(variante === 'tum' ? 'tambor' : 'onda');
        if (av.tipo === 'rangeu') tocar('falha');
        if (av.tipo === 'vigia') tocar('pergunta');
        if (av.tipo === 'clique') tocar('martelo');
        if (av.tipo === 'vigiaVem') tocar('passos');
        if (av.tipo === 'estalo') tocar('quebra');
        if (av.tipo === 'falsa') tocar('remo');
      }
      setJogo(novo);
      if (novo.fim === 'feito') {
        tocar('fanfarra');
        segurar(false);
        setEtapa('venceu');
        return;
      }
      if (novo.fim === 'pego') {
        tocar('derrota');
        segurar(false);
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // o momento da vitória: um instante de festa antes das falas
  useEffect(() => {
    if (etapa !== 'venceu' || pausado) return;
    const id = window.setTimeout(() => setEtapa('fim'), 1500);
    return () => window.clearTimeout(id);
  }, [etapa, pausado]);

  const p = jogo.padrao;
  const coberto = dentro(p.cobre, jogo.t);
  const vigia = dentro(p.vigia, jogo.t);
  // o vigia dá sinal antes: AVISO_VIGIA segundos de passos e luz chegando (0 = longe, 1 = chegou)
  const proxVigia = p.vigia.find((j) => j.fim > jogo.t);
  const vem = vigia ? 1 : proxVigia && proxVigia.ini - jogo.t <= AVISO_VIGIA ? 1 - (proxVigia.ini - jogo.t) / AVISO_VIGIA : 0;
  const ultimoVigia = [...p.vigia].reverse().find((j) => j.fim <= jogo.t);
  const indo = !vigia && ultimoVigia && jogo.t - ultimoVigia.fim < 1.6 ? (jogo.t - ultimoVigia.fim) / 1.6 : null;
  const rangeu = jogo.avisos.find((a) => a.tipo === 'rangeu' && jogo.t - a.t < 0.4);
  const estalo = jogo.avisos.find((a) => a.tipo === 'estalo' && jogo.t - a.t < 0.9);
  const prog = progresso(jogo);
  const proxCobre = p.cobre.find((j) => j.fim > jogo.t);
  // a onda chegando ao cais: 0 = longe, 1 = batendo
  const chegando = proxCobre ? (jogo.t >= proxCobre.ini ? 1 : Math.max(0, 1 - (proxCobre.ini - jogo.t) / 2.2)) : 0;
  // a onda falsa: cresce igual, mas quebra antes do cais
  const falsa = p.falsas.find((f) => jogo.t > f - 1.6 && jogo.t < f + 0.5);
  const fFalsa = falsa !== undefined ? Math.min(1, (jogo.t - (falsa - 1.6)) / 1.6) : 0;
  const visiveis = (js: { ini: number; fim: number }[]) => js.filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA);
  const naFaixa = (j: { ini: number; fim: number }) => {
    const l = 10 + ((j.ini - jogo.t) / JANELA_VISTA) * 90;
    const r = 10 + ((j.fim - jogo.t) / JANELA_VISTA) * 90;
    return { left: `${l}%`, width: `${r - l}%` };
  };
  // o ícone de cada bloco fica sempre à vista (não some na beirada da esquerda)
  const rotuloNaFaixa = (j: { ini: number; fim: number }) => {
    const l = 10 + ((j.ini - jogo.t) / JANELA_VISTA) * 90;
    const r = 10 + ((j.fim - jogo.t) / JANELA_VISTA) * 90;
    return { left: `${Math.min(Math.max(l, 0.5), r - 3)}%` };
  };
  const tremerVigia = vem > 0.6 && !vigia;
  const cobreAtual = p.cobre.find((j) => jogo.t >= j.ini && jogo.t < j.fim);
  const faseTum = cobreAtual ? ((jogo.t - cobreAtual.ini) * 1.6) % 1 : 0;

  // o tamanho da cena (a engrenagem e o herói lado a lado, sem se cobrir)
  const palcoRef = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  useEffect(() => {
    const el = palcoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setTela({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);
  const chao = variante === 'onda' ? 0.41 : 0.22; // onde ficam os pés (fração da altura, de baixo)
  const engPx = Math.min(tela.h * (variante === 'onda' ? 0.4 : 0.48), tela.w * 0.28);
  const heroiPx = engPx * 0.55;
  const calorW = Math.max(14, engPx * 0.8 * 0.13);
  const fimGrupo = tela.w * 0.03 + calorW + engPx + heroiPx + engPx * 0.12; // px
  const guincho = Math.min(62, ((fimGrupo + 10) / tela.w) * 100); // % do guincho (o braço e a corrente)
  const paradaGuarda = guincho + 9;
  const c = causa(jogo);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          {variante === 'tum' ? 'A COMPORTA' : 'O GUINCHO'} - {Math.round(prog * 100)}%
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Barulho ${Math.round(jogo.barulho * 100)}%`}>
          <Icone nome="som" className="inline-block w-3.5 align-middle" />
          <span className="flex h-2.5 w-20 gap-[2px] border border-[#3a2a1a] bg-black/60 p-[1px] sm:w-28">
            {Array.from({ length: 10 }, (_, k) => (
              <span key={k} className="block flex-1" style={{ background: k < Math.round(jogo.barulho * 10) ? (k >= 7 ? '#ff5a4a' : '#f2c14e') : 'transparent' }} />
            ))}
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={(rangeu && jogo.barulho > 0.7) || estalo ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div ref={palcoRef} aria-label={objetivo} className={`absolute inset-0 z-[5] overflow-hidden ${variante === 'tum' ? 'bg-[#0a0806]/75' : 'bg-[#06101e]/35'}`}>
            {variante === 'onda' ? (
              <>
                {/* a água e o cais (todos de pé no cais) */}
                <div className="absolute inset-x-0 bottom-0 h-[36%] bg-[#0e2a44]" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 40px, #1e4a6e 40px 64px)', backgroundSize: '100% 6px', backgroundRepeat: 'repeat-x', backgroundPosition: `${-(jogo.t * 18) % 64}px 30%` }} />
                <div className="absolute inset-x-0 bottom-[36%] h-[5%] border-b-4 border-[#3a2410] bg-[#6a4a2a]" style={{ backgroundImage: 'linear-gradient(90deg, #4a2a10 3px, transparent 3px)', backgroundSize: '28px 100%' }} />
                {[8, 24, 40, 70, 88].map((x) => (
                  <div key={x} className="absolute bottom-[17%] h-[19%] w-[1.6%] bg-[#3a2410]" style={{ left: `${x}%` }} />
                ))}
                {/* o guincho: poste, braço e a corrente descendo na água */}
                <div className="absolute bottom-[41%] top-[24%] w-[1.6%] bg-[#4a2a10]" style={{ left: `${guincho - 3}%` }} />
                <div className="absolute top-[24%] h-[3%] w-[7%] bg-[#4a2a10]" style={{ left: `${guincho - 3}%` }} />
                <div
                  className="absolute bottom-[17%] top-[27%] w-[1.4%]"
                  style={{ left: `${guincho + 2.6}%`, backgroundImage: 'repeating-linear-gradient(#9a9aa4 0 8px, #3a3a42 8px 10px, transparent 10px 14px)', backgroundPositionY: `${(jogo.ang * 0.4) % 14}px` }}
                />
                {/* a onda vindo bater no cais */}
                <div className="absolute bottom-[17%] h-[18%] w-[24%]" style={{ left: `${100 - chegando * (96 - guincho)}%`, opacity: proxCobre ? 0.4 + chegando * 0.6 : 0 }}>
                  <OndaDesenho />
                </div>
                {/* a onda falsa: cresce, mas desmancha antes do cais */}
                {falsa !== undefined && (
                  <div
                    className="absolute bottom-[17%] h-[12%] w-[16%]"
                    style={{ left: `${100 - fFalsa * 18}%`, opacity: jogo.t < falsa ? 0.35 + fFalsa * 0.5 : Math.max(0, 0.85 - (jogo.t - falsa) * 2), transform: `scaleY(${jogo.t < falsa ? 1 : Math.max(0.2, 1 - (jogo.t - falsa) * 1.6)})`, transformOrigin: 'bottom' }}
                  >
                    <OndaDesenho />
                  </div>
                )}
                {/* o estouro da onda no cais (o barulho que cobre) */}
                {coberto && (
                  <span className="respirar absolute bottom-[34%] block w-[12%]" style={{ left: `${guincho - 2}%` }} aria-hidden>
                    <Icone nome="respingo" className="w-full" />
                  </span>
                )}
                {vem > 0 && <LuzLanterna forca={vem} de={indo !== null ? 100 : paradaGuarda + (1 - vem) * 36} />}
                {/* o guarda: vem andando pelo cais (dá para ver chegando), para, e vai embora */}
                {(vem > 0 || indo !== null) && (
                  <div className="absolute bottom-[41%] w-[10%]" style={{ left: `${indo !== null ? paradaGuarda + indo * 36 : paradaGuarda + (1 - vem) * 36}%` }}>
                    <div className={vigia ? 'respirar' : 'andar'}>
                      <Retrato quem="guarda" espelhar={indo === null} />
                    </div>
                    <span className="absolute left-[-18%] top-[34%] block w-[36%]">
                      <Icone nome="lanterna" className="w-full" />
                    </span>
                    {vigia && (
                      <span className="absolute -top-[30%] left-1/2 block w-[44%] -translate-x-1/2">
                        <Icone nome="olho" className="w-full" />
                      </span>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                {/* o chão de pedra */}
                <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#2a2018]" style={{ backgroundImage: 'linear-gradient(90deg, #1a120c 3px, transparent 3px), linear-gradient(#1a120c 3px, transparent 3px)', backgroundSize: '48px 100%, 100% 24px' }} />
                {/* a comporta subindo */}
                <div className={`absolute bottom-[22%] left-[60%] top-[12%] w-[34%] overflow-hidden border-4 border-[#2a2018] bg-[#04060a] ${tremerVigia ? 'tremer' : ''}`}>
                  {coberto && <AneisTum fase={faseTum} />}
                  <div
                    className="absolute inset-x-0 bottom-0 bg-[#5a4a3a]"
                    style={{ height: `${(1 - prog) * 100}%`, backgroundImage: 'repeating-linear-gradient(90deg, #4a3a2a 0 3px, transparent 3px 22px), repeating-linear-gradient(#3a2a1a 0 3px, transparent 3px 30px)' }}
                  />
                  {/* o olho lá dentro: vai aparecendo antes de abrir */}
                  <div className="absolute left-1/2 top-[14%] z-[2] w-[40%] -translate-x-1/2" style={{ opacity: vigia ? 1 : vem * 0.55 }}>
                    <Icone nome="olho" className="w-full" />
                  </div>
                </div>
                {/* o eco falso: um anelzinho fraco que não cobre nada */}
                {falsa !== undefined && Math.abs(jogo.t - falsa) < 0.45 && (
                  <span className="absolute left-[77%] top-[50%] block h-[12%] w-[10%] -translate-x-1/2 -translate-y-1/2 border-2 border-[#8a6a5a]" style={{ opacity: 1 - Math.abs(jogo.t - falsa) * 2 }} aria-hidden />
                )}
                {coberto && <div className="pointer-events-none absolute inset-0 bg-[#ff7a4a]/10" aria-hidden />}
              </>
            )}
            {/* a engrenagem, o termômetro dela, e o herói AO LADO (sem cobrir) */}
            <div className="absolute flex items-end" style={{ left: '3%', bottom: `${chao * 100}%`, gap: engPx * 0.06 }}>
              <Calor calor={jogo.calor} altura={engPx * 0.8} />
              <div className={`relative ${estalo ? 'tremer-forte' : ''}`} style={{ width: engPx, height: engPx }}>
                <Engrenagem ang={jogo.ang} quente={jogo.calor} />
                {rangeu && !estalo && <Rangido />}
                {estalo && (
                  <span className="absolute left-1/2 top-1/2 block w-[40%] -translate-x-1/2 -translate-y-1/2" aria-hidden>
                    <Icone nome="explosao" className="w-full" />
                  </span>
                )}
                {jogo.calor > 0.7 && <Fumaca />}
              </div>
              <div style={{ width: heroiPx }}>
                <div className={jogo.vel > 5 ? 'andar' : 'respirar'}>
                  <Retrato quem={heroi} espelhar />
                </div>
              </div>
            </div>
            {/* a faixa do que vem (no toque, para antes do botão GIRAR) */}
            <div className="absolute bottom-[3%] left-[3%] h-[13%] overflow-hidden border-2 border-[#3a2a1a] bg-black/75" style={{ right: toque ? 'calc(9.5rem + 1.2rem)' : '3%' }}>
              {visiveis(p.vigia).map((j) => (
                <div key={`v${j.ini}`} className="absolute inset-y-0 bg-[#8a1c24]/80" style={naFaixa(j)} />
              ))}
              {visiveis(p.cobre).map((j) => (
                <div key={`c${j.ini}`} className={`absolute inset-y-[18%] ${variante === 'tum' ? 'bg-[#c85a2a]' : 'bg-[#2a7aba]'}`} style={naFaixa(j)} />
              ))}
              {/* os ícones de cada bloco (sempre inteiros à vista) */}
              {visiveis(p.vigia).map((j) => (
                <span key={`vi${j.ini}`} className="absolute top-0 block h-[34%] max-h-[1.4rem] opacity-90" style={rotuloNaFaixa(j)}>
                  <Icone nome={variante === 'tum' ? 'olho' : 'lanterna'} className="h-full w-auto" />
                </span>
              ))}
              {visiveis(p.cobre).map((j) => (
                <span key={`ci${j.ini}`} className="absolute top-1/2 block h-[48%] max-h-[2rem] -translate-y-1/2" style={rotuloNaFaixa(j)}>
                  <Icone nome={variante === 'tum' ? 'tambor' : 'respingo'} className="h-full w-auto" />
                </span>
              ))}
              {/* o agora */}
              <div className="absolute inset-y-0 left-[10%] w-1 bg-[#ffe08a]" />
              <span className="absolute left-[10%] top-0 block h-1.5 w-3 -translate-x-1/2 bg-[#ffe08a]" aria-hidden />
            </div>
            {etapa === 'venceu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/45" aria-live="polite">
                <span className="respirar block w-20 sm:w-28">
                  <Icone nome="check" className="w-full" />
                </span>
                <p className="font-pixel text-sm text-[#7aff8a] sm:text-lg">{variante === 'tum' ? 'COMPORTA ABERTA!' : 'CORRENTE NO FUNDO!'}</p>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#0a0806] p-3 text-center">
                <p className="font-pixel text-sm text-[#ff7a6a]">{TITULO_PERDEU[c][variante]}</p>
                <DicaPerdeu c={c} variante={variante} />
                <p className="max-w-sm text-xs text-white/80 sm:text-sm">{TITULO_PERDEU[c].dica}</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo(variante, quantos));
                    segurar(false);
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
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Girar a manivela (segure)"
            className={`controle-toque flex min-w-[9.5rem] select-none items-center justify-center gap-2 rounded-lg border-2 px-4 font-pixel text-[11px] ${segurando ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : 'border-[#c8962a] bg-black/55 text-[#f4e2b4]'}`}
            style={{ touchAction: 'none', minHeight: '3.8rem' }}
            onPointerDown={(ev) => {
              ev.preventDefault();
              ev.currentTarget.setPointerCapture?.(ev.pointerId);
              desbloquear();
              segurar(true);
            }}
            onPointerUp={() => segurar(false)}
            onPointerCancel={() => segurar(false)}
            onLostPointerCapture={() => segurar(false)}
            onContextMenu={(ev) => ev.preventDefault()}
          >
            <Icone nome="engrenagem" className="w-5" />
            GIRAR
          </button>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou seta dir.) para girar</p>}
    </div>
  );
}
