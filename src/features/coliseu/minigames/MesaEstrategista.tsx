import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  conferirOrdem,
  conferirUso,
  HORA_INICIO,
  LUGARES,
  MEIA_NOITE,
  RODADAS,
  type Ferramenta,
  type Rodada1ou3,
  type Rodada2,
} from '@/game/historia/minigames/planos';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A MESA DO ESTRATEGISTA (refeito em 03/12/2026): o mapa do porto aberto em cima de uma mesa.
 * Cada problema da noite tem um círculo vazio no mapa; você põe a ferramenta certa em cada um
 * e aperta EXECUTAR. O Octavius anda pelo mapa testando o plano: o que dá errado explode ali
 * mesmo, e a noite anda uma hora. Lógica em game/historia/minigames/planos.ts.
 */

const ICONE: Record<Ferramenta, NomeIcone> = {
  chave: 'chave',
  gota: 'gota',
  ave: 'ave',
  saco: 'saco',
  barril: 'barril',
  corda: 'corda',
  tambor: 'tambor',
  sino: 'sino',
  fogo: 'fogo',
};
const NOME: Record<Ferramenta, string> = {
  chave: 'CHAVE',
  gota: 'BALDE D’ÁGUA',
  ave: 'A BÚSSOLA',
  saco: 'SACO DE CARVÃO',
  barril: 'BARRIL',
  corda: 'CORDA',
  tambor: 'TAMBOR',
  sino: 'SINO',
  fogo: 'TOCHA',
};

interface Etapa {
  /** o que fica resolvido no mapa quando dá certo */
  id: string;
  x: number;
  y: number;
  ok: boolean;
  texto: string;
  f: Ferramenta;
}

/** Na rodada da ordem, o que cada ferramenta resolve no mapa. */
const FEITO_DA_ORDEM: Partial<Record<Ferramenta, string>> = { chave: 'deposito', gota: 'lanternas', saco: 'carvao', ave: 'marco' };
const SUAVE = { transition: 'all 0.8s ease-in-out' } as const;

/** As animações da mesa (o plano andando no mapa). */
const ESTILO = `
@keyframes mesa-voo { 0% { left: var(--x0); top: var(--y0); opacity: 0; transform: translate(-50%,-50%) scale(.5); } 15% { opacity: 1; } 55% { transform: translate(-50%,-120%) scale(1.1); } 100% { left: var(--x1); top: var(--y1); opacity: 1; transform: translate(-50%,-50%) scale(1); } }
@keyframes mesa-rolar { 0% { left: var(--x0); top: var(--y0); opacity: 0; transform: translate(-50%,-50%) rotate(0); } 10% { opacity: 1; } 100% { left: var(--x1); top: var(--y1); opacity: 1; transform: translate(-50%,-50%) rotate(720deg); } }
@keyframes mesa-balanco { 0%,100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes mesa-gotas { 0% { transform: translateY(-40%); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(40%); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .mesa-anim { animation-duration: 1ms !important; } }
`;

/** O mapa do porto desenhado a tinta no pergaminho (160 × 100). */
function MapaPorto({ feitos }: { feitos: Set<string> }) {
  const apagadas = feitos.has('lanternas');
  const aberto = feitos.has('deposito');
  const distraido = feitos.has('guarda');
  const amarrado = feitos.has('navio');
  const carvao = feitos.has('carvao');
  const avisado = feitos.has('marco') || feitos.has('sinal');
  const tinta = '#5a3418';
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <pattern id="mesa-pontos" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.35" fill="#b89a60" />
          <circle cx="4" cy="4" r="0.25" fill="#c8ac70" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="160" height="100" fill="#e8d3a0" />
      <rect x="0" y="0" width="160" height="100" fill="url(#mesa-pontos)" />
      {/* a água do porto */}
      <path d="M0 60 L60 60 L70 64 L118 64 L122 58 L160 56 L160 100 L0 100 Z" fill="#9cbcc0" stroke={tinta} strokeWidth="0.6" />
      {[70, 78, 86, 94].map((y, k) => (
        <path key={y} d={`M${8 + k * 9} ${y} q3 -1.5 6 0 t6 0  M${60 + k * 7} ${y + 2} q3 -1.5 6 0 t6 0`} fill="none" stroke="#5a8a94" strokeWidth="0.5" />
      ))}
      {/* o cais (tábuas) */}
      <rect x="0" y="54" width="122" height="6" fill="#b8844a" stroke={tinta} strokeWidth="0.6" />
      {Array.from({ length: 20 }, (_, k) => (
        <line key={k} x1={k * 6 + 3} y1="54" x2={k * 6 + 3} y2="60" stroke={tinta} strokeWidth="0.3" />
      ))}
      <rect x="28" y="60" width="5" height="14" fill="#b8844a" stroke={tinta} strokeWidth="0.5" />
      {/* ruas e caixas */}
      <path d="M10 20 L60 20 M60 8 L60 54 M90 40 L130 40" stroke="#c8ac70" strokeWidth="3" fill="none" />
      {[
        [14, 40],
        [20, 44],
        [108, 46],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" fill="#a87840" stroke={tinta} strokeWidth="0.5" />
      ))}
      {/* o depósito de carvão */}
      <g transform="translate(75 24)">
        <rect x="-12" y="-6" width="24" height="12" fill="#a87048" stroke={tinta} strokeWidth="0.7" />
        <path d="M-14 -6 L0 -13 L14 -6 Z" fill="#7a4a2a" stroke={tinta} strokeWidth="0.7" />
        <rect x="-3" y="0" width="6" height="6" fill="#1a1008" stroke={tinta} strokeWidth="0.5" />
        <circle cx="0" cy="4" r="1.6" fill="#2a2a2a" />
        {/* a porta abre (gira para o lado) */}
        <rect x="-3" y="0" width="6" height="6" fill="#6a3a1a" stroke={tinta} strokeWidth="0.5" style={{ ...SUAVE, transformOrigin: '-3px 3px', transform: aberto ? 'scaleX(0.2)' : 'scaleX(1)' }} />
      </g>
      {/* as lanternas do cais */}
      {[90, 99, 108].map((x) => (
        <g key={x}>
          <line x1={x} y1="54" x2={x} y2="46" stroke={tinta} strokeWidth="0.8" />
          <rect x={x - 1.4} y="44" width="2.8" height="3" stroke={tinta} strokeWidth="0.4" style={{ ...SUAVE, fill: apagadas ? '#4a4a4a' : '#f2c14e' }} />
          <circle cx={x} cy="45.5" r="4" fill="#f2c14e" style={{ ...SUAVE, opacity: apagadas ? 0 : 0.28 }} />
        </g>
      ))}
      {/* o guincho da corrente e a corrente que fecha o porto */}
      <g transform="translate(138 30)">
        <circle r="4.2" fill="#8a8a8a" stroke={tinta} strokeWidth="0.7" />
        <circle r="1.2" fill={tinta} />
        {[0, 60, 120].map((a) => (
          <line key={a} x1="0" y1="0" x2={4 * Math.cos((a * Math.PI) / 180)} y2={4 * Math.sin((a * Math.PI) / 180)} stroke={tinta} strokeWidth="0.5" />
        ))}
        {/* o guarda */}
        <g style={{ transition: 'transform 1.4s ease-in', transform: distraido ? 'translate(-30px, -22px)' : 'translate(7px, -2px)' }}>
          <circle cx="0" cy="-3" r="1.3" fill="#d8a878" stroke={tinta} strokeWidth="0.4" />
          <rect x="-1.4" y="-1.8" width="2.8" height="4" fill="#8a1c24" stroke={tinta} strokeWidth="0.4" />
          <line x1="2" y1="-5" x2="2" y2="2" stroke={tinta} strokeWidth="0.5" />
        </g>
      </g>
      <path d="M138 34 Q146 60 150 96" fill="none" stroke="#5a5a5a" strokeWidth="1" strokeDasharray="1.4 0.8" />
      {/* o farol */}
      <g transform="translate(147 62)">
        <path d="M-2.5 6 L-1.6 -6 L1.6 -6 L2.5 6 Z" fill="#f4f0e8" stroke={tinta} strokeWidth="0.6" />
        <line x1="-2" y1="-1" x2="2" y2="-1" stroke="#d0383c" strokeWidth="1.2" />
        <path d="M0 -7 L-24 -16 L-24 -4 Z" fill="#f2c14e" opacity="0.25" />
        <circle cy="-7" r="1.5" fill="#f2c14e" stroke={tinta} strokeWidth="0.4" />
      </g>
      {/* o navio de guerra */}
      <g transform="translate(128 78)">
        <g className="mesa-anim" style={{ transformOrigin: '0px 3px', animation: amarrado ? 'mesa-balanco 1.6s ease-in-out infinite' : undefined }}>
        <path d="M-14 0 L14 0 L10 6 L-10 6 Z" fill="#6a3a1a" stroke={tinta} strokeWidth="0.7" />
        <line x1="0" y1="0" x2="0" y2="-14" stroke={tinta} strokeWidth="0.8" />
        <path d="M0 -13 L9 -8 L0 -3 Z" fill="#d0383c" stroke={tinta} strokeWidth="0.5" />
        <path d="M0 -13 L-8 -8 L0 -3 Z" fill="#a82830" stroke={tinta} strokeWidth="0.5" />
        {[-8, -3, 2, 7].map((x) => (
          <circle key={x} cx={x} cy="2.6" r="0.9" fill="#1a1008" />
        ))}
        {amarrado && <path d="M12 5 q4 3 2 7 q-3 3 -6 0" fill="none" stroke="#c8962a" strokeWidth="0.9" />}
        </g>
      </g>
      {/* o Esperança, pequeno e torto */}
      <g transform="translate(35 68)">
        <path d="M-8 0 L8 0 L6 4 L-6 4 Z" fill="#a87048" stroke={tinta} strokeWidth="0.6" />
        <line x1="0" y1="0" x2="0" y2="-9" stroke={tinta} strokeWidth="0.6" />
        <path d="M0 -9 L6 -4 L0 -2 Z" fill="#f4f0e8" stroke={tinta} strokeWidth="0.4" />
        {/* o carvão a bordo e o bilhete do Marco */}
        {carvao && [-5, -2, 1].map((x) => <rect key={x} x={x} y="-2" width="2.6" height="2" fill="#2a2a2a" stroke={tinta} strokeWidth="0.3" />)}
        {avisado && <path d="M1 -11 L3 -12 L5 -11 L3 -10.4 Z" fill="#7a5a3a" stroke={tinta} strokeWidth="0.3" />}
      </g>
      {/* a rosa dos ventos */}
      <g transform="translate(12 10)" stroke={tinta} strokeWidth="0.5">
        <path d="M0 -6 L1.4 0 L0 6 L-1.4 0 Z M-6 0 L0 1.4 L6 0 L0 -1.4 Z" fill="#c8962a" />
      </g>
      <rect x="0.6" y="0.6" width="158.8" height="98.8" fill="none" stroke={tinta} strokeWidth="1.2" />
    </svg>
  );
}

export function MesaEstrategista({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [n, setN] = useState(0);
  const [hora, setHora] = useState(HORA_INICIO);
  const [mao, setMao] = useState<Ferramenta | null>(null);
  /** rodadas de usar: problema → ferramenta; rodada de ordem: as fichas nos espaços */
  const [escolha, setEscolha] = useState<Record<string, Ferramenta | undefined>>({});
  const [ordem, setOrdem] = useState<(Ferramenta | undefined)[]>([]);
  const [certos, setCertos] = useState<Set<string>>(new Set());
  /** o que já ficou resolvido no mapa (fica desenhado nas rodadas seguintes) */
  const [feitos, setFeitos] = useState<Set<string>>(new Set());
  const [exec, setExec] = useState<{ etapas: Etapa[]; i: number } | null>(null);
  const [resultado, setResultado] = useState<'certo' | 'errado' | 'meia-noite' | null>(null);
  const [toque, setToque] = useState(false);
  const pausado = usePausado();
  // tela grande (iPad): a bandeja cresce junto
  const [grande, setGrande] = useState(false);
  useEffect(() => {
    const medir = () => setGrande(window.innerHeight >= 600 && window.innerWidth >= 900);
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);

  const rodada = RODADAS[n]!;
  const usar = rodada.tipo === 'usar' ? (rodada as Rodada1ou3) : null;
  const seq = rodada.tipo === 'ordem' ? (rodada as Rodada2) : null;
  const bandeja: Ferramenta[] = usar ? usar.bandeja : seq!.passos.map((p) => p.f);
  const completo = usar ? usar.problemas.every((p) => escolha[p.id]) : ordem.length === seq!.passos.length && ordem.every(Boolean);

  const comecarRodada = (k: number) => {
    setN(k);
    setEscolha({});
    setOrdem(RODADAS[k]!.tipo === 'ordem' ? [undefined, undefined, undefined, undefined] : []);
    setCertos(new Set());
    setMao(null);
    setExec(null);
    setResultado(null);
  };
  useEffect(() => comecarRodada(0), []);

  // na rodada de "cada coisa uma vez", a ficha já posta não pode ir em outro lugar
  const usadas = useMemo(() => new Set(Object.values(escolha).filter(Boolean) as Ferramenta[]), [escolha]);
  const naLinha = new Set(ordem.filter(Boolean) as Ferramenta[]);

  const pegar = (f: Ferramenta) => {
    if (exec || resultado) return;
    desbloquear();
    if (seq) {
      // na linha do tempo, tocar na ficha já põe no próximo espaço vazio
      if (naLinha.has(f)) return;
      const i = ordem.findIndex((x) => !x);
      if (i < 0) return;
      const nova = [...ordem];
      nova[i] = f;
      setOrdem(nova);
      tocar('selecionar');
      return;
    }
    if (usar?.unica && usadas.has(f)) return;
    setMao(mao === f ? null : f);
    tocar('selecionar');
  };
  const porNoProblema = (id: string) => {
    if (exec || resultado || certos.has(id)) return;
    desbloquear();
    if (!mao) {
      if (escolha[id]) setEscolha({ ...escolha, [id]: undefined });
      return;
    }
    setEscolha({ ...escolha, [id]: mao });
    setMao(null);
    tocar('selecionar');
  };
  const tirarDoEspaco = (i: number) => {
    if (exec || resultado || !ordem[i]) return;
    const nova = [...ordem];
    nova[i] = undefined;
    setOrdem(nova);
  };

  const executar = () => {
    if (!completo || exec || resultado) return;
    desbloquear();
    tocar('tambor');
    if (usar) {
      const res = conferirUso(usar, escolha);
      setExec({
        etapas: usar.problemas.map((p, k) => ({ id: p.id, x: p.x, y: p.y, ok: res[k]!.ok, texto: res[k]!.texto, f: escolha[p.id]! })),
        i: 0,
      });
    } else {
      const fs = ordem as Ferramenta[];
      const erro = conferirOrdem(fs);
      const etapas: Etapa[] = [];
      for (let k = 0; k < fs.length; k++) {
        const p = seq!.passos.find((x) => x.f === fs[k])!;
        const lugarP = LUGARES[p.onde]!;
        const falhou = erro?.passo === k;
        etapas.push({ ...lugarP, id: FEITO_DA_ORDEM[fs[k]!] ?? p.onde, ok: !falhou, texto: falhou ? erro!.texto : p.rotulo, f: fs[k]! });
        if (falhou) break;
      }
      setExec({ etapas, i: 0 });
    }
  };

  // o Octavius andando pelo mapa, uma etapa de cada vez
  useEffect(() => {
    if (!exec || pausado) return;
    const atual = exec.etapas[exec.i];
    const id = window.setTimeout(() => {
      if (atual) {
        tocar(atual.ok ? 'pagina' : 'falha');
        setExec({ ...exec, i: exec.i + 1 });
      } else terminar(exec.etapas);
    }, atual ? 1200 : 1300);
    return () => window.clearTimeout(id);
  }, [exec, pausado]);

  const terminar = (etapas: Etapa[]) => {
    const tudoCerto = etapas.every((e) => e.ok) && (!seq || etapas.length === seq.passos.length);
    setExec(null);
    if (tudoCerto) {
      tocar('fanfarra');
      setResultado('certo');
      if (usar) setFeitos(new Set([...feitos, ...usar.problemas.map((p) => p.id)]));
      if (seq) setFeitos(new Set([...feitos, 'deposito', 'lanternas', 'carvao', 'marco']));
      return;
    }
    const nova = hora + 1;
    setHora(nova);
    if (nova >= MEIA_NOITE) {
      tocar('derrota');
      setResultado('meia-noite');
      return;
    }
    tocar('dano');
    setResultado('errado');
    // guarda o que deu certo; o resto volta para a mão
    if (usar) {
      const novosCertos = new Set(certos);
      const nova: Record<string, Ferramenta | undefined> = {};
      usar.problemas.forEach((p, k) => {
        if (etapas[k]?.ok) {
          novosCertos.add(p.id);
          nova[p.id] = escolha[p.id];
        }
      });
      setCertos(novosCertos);
      setEscolha(nova);
    } else {
      const falhou = etapas.length - 1;
      setOrdem(ordem.map((f, k) => (k < falhou ? f : undefined)));
    }
  };

  const seguir = () => {
    if (resultado === 'certo') {
      if (n + 1 < RODADAS.length) comecarRodada(n + 1);
      else setEtapa('fim');
      return;
    }
    if (resultado === 'meia-noite') {
      setHora(HORA_INICIO);
      comecarRodada(n);
      return;
    }
    setResultado(null);
  };

  // teclado: 1..6 pegam a ficha (o Enter fica com os botões)
  useEffect(() => {
    if (etapa !== 'jogo') return;
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = Number(ev.key);
      if (k >= 1 && k <= bandeja.length) {
        pegar(bandeja[k - 1]!);
        ev.preventDefault();
      }
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  });

  const andando = exec ? exec.etapas[Math.min(exec.i, exec.etapas.length - 1)]! : null;
  const visto = exec ? exec.etapas.slice(0, exec.i) : [];
  const ultimo = visto[visto.length - 1];
  // o Octavius para AO LADO do problema (não em cima do círculo); parado, fica no cais
  const REPOUSO = { x: 35, y: 57 };
  const aoLado = (e: { x: number; y: number }) => ({ x: Math.min(95, e.x + 9), y: e.y + 9 });
  const octavius = andando ? aoLado(andando) : REPOUSO;
  const deOnde = exec && exec.i > 0 ? aoLado(exec.etapas[exec.i - 1]!) : REPOUSO;
  // o mapa muda a cada passo que dá certo (as lanternas apagam, o guarda sai, a porta abre)
  const feitosVivos = new Set([...feitos, ...visto.filter((e) => e.ok).map((e) => e.id)]);
  const relogio = `${String(hora).padStart(2, '0')}:00`;

  const fichaBotao = (f: Ferramenta, k: number) => {
    const gasta = (usar?.unica && usadas.has(f)) || (seq && naLinha.has(f));
    const rotulo = seq ? seq.passos.find((p) => p.f === f)!.rotulo : NOME[f];
    return (
      <button
        key={f}
        type="button"
        onClick={() => pegar(f)}
        disabled={!!gasta || !!exec || !!resultado}
        aria-label={rotulo}
        aria-pressed={mao === f}
        className={`relative flex w-[calc(25%-0.25rem)] flex-col sm:w-auto ${grande ? 'min-h-[5.6rem] min-w-[6.5rem] gap-1.5 px-3' : 'min-h-[3.2rem] sm:min-w-[3.2rem]'} items-center justify-center gap-0.5 rounded-lg border-2 px-1.5 py-1 transition ${
          mao === f ? '-translate-y-1 border-[#f2c14e] bg-[#f2c14e]/25' : 'border-[#8a5a2a] bg-[#2a1a10]/80'
        } ${gasta ? 'opacity-30' : ''}`}
      >
        <Icone nome={ICONE[f]} className={grande ? 'w-11' : 'w-6 sm:w-7'} />
        <span className={`text-center font-pixel leading-tight text-[#f4e2b4] ${grande ? 'max-w-[8rem] text-[10px]' : 'max-w-[5.5rem] text-[6px] sm:text-[7px]'}`}>{rotulo}</span>
        {!toque && <span className="absolute left-0.5 top-0.5 font-pixel text-[6px] text-[#c8962a]">{k + 1}</span>}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          O PLANO DA NOITE - {n + 1}/{RODADAS.length} - {rodada.titulo}
        </p>
        <span className={`inline-flex shrink-0 items-center gap-1 font-pixel text-[10px] ${hora >= MEIA_NOITE - 1 ? 'text-[#ff7a6a]' : 'text-[#f4e2b4]'}`} aria-label={`São ${relogio}; à meia-noite o Esperança perde a maré`}>
          <Icone nome="lua" className="inline-block w-3.5 align-middle" />
          {relogio}
        </span>
      </div>
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa === 'jogo' && <style>{ESTILO}</style>}
        {etapa === 'jogo' && (
          <div className={`absolute inset-0 z-[5] flex flex-col gap-1.5 bg-[#2a1a10] p-1.5 sm:p-2 ${toque ? 'pt-10 sm:pt-10' : ''}`} style={{ backgroundImage: 'repeating-linear-gradient(90deg, #2a1a10 0 22px, #301e12 22px 44px)' }}>
            {/* o mapa */}
            <div className="relative min-h-0 flex-1" style={{ containerType: 'size' }}>
              <div className="absolute left-1/2 top-1/2 aspect-[16/10] -translate-x-1/2 -translate-y-1/2" style={{ width: 'min(100cqw, 160cqh)' }}>
                <div className="absolute inset-0 overflow-hidden rounded shadow-[0_4px_0_#140c08]">
                  <MapaPorto feitos={feitosVivos} />
                </div>
                {/* os problemas da rodada */}
                {usar &&
                  usar.problemas.map((p) => {
                    const f = escolha[p.id];
                    const ok = certos.has(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => porNoProblema(p.id)}
                        aria-label={`${p.rotulo}${f ? `: ${NOME[f]}` : ''}`}
                        className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                      >
                        <span
                          className={`flex aspect-square ${grande ? 'w-[5.2rem]' : 'w-[min(11vw,3.4rem)]'} items-center justify-center rounded-full border-2 ${
                            ok ? 'border-[#2a8a3a] bg-[#4ad46a]/30' : f ? 'border-[#5a3418] bg-[#f4e2b4]' : `border-dashed border-[#8a1c24] bg-[#f4e2b4]/60 ${mao ? 'animate-pulse' : ''}`
                          }`}
                        >
                          {f ? <Icone nome={ICONE[f]} className="w-[65%]" /> : <span className="font-pixel text-sm text-[#8a1c24]">?</span>}
                        </span>
                        <span className={`mt-0.5 whitespace-nowrap rounded bg-[#5a3418] px-1 font-pixel text-[#f4e2b4] ${grande ? 'text-[10px]' : 'text-[6px] sm:text-[7px]'}`}>{p.rotulo}</span>
                      </button>
                    );
                  })}
                {/* na rodada da ordem: os números de cada passo no mapa */}
                {seq &&
                  ordem.map((f, k) => {
                    if (!f) return null;
                    const p = seq.passos.find((x) => x.f === f)!;
                    const l = LUGARES[p.onde]!;
                    const mesmos = ordem.slice(0, k).filter((g) => g && seq.passos.find((x) => x.f === g)!.onde === p.onde).length;
                    return (
                      <span
                        key={k}
                        className="pointer-events-none absolute flex aspect-square w-[min(7vw,2rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#5a3418] bg-[#f2c14e] font-pixel text-[10px] text-[#2a1a10]"
                        style={{ left: `${l.x + mesmos * 6}%`, top: `${l.y - 4}%` }}
                      >
                        {k + 1}
                      </span>
                    );
                  })}
                {/* o que já aconteceu nesta execução */}
                {visto.map((e, k) => (
                  <span key={k} className="pointer-events-none absolute w-[min(9vw,2.6rem)] -translate-x-1/2 -translate-y-1/2" style={{ left: `${e.x}%`, top: `${e.y}%` }}>
                    <Icone nome={e.ok ? 'check' : e.f === 'gota' ? 'respingo' : 'explosao'} className={`w-full ${e.ok ? '' : 'tremer-forte'}`} />
                  </span>
                ))}
                {/* a ferramenta indo do Octavius até o problema (o barril rola) */}
                {exec && andando && exec.i < exec.etapas.length && (
                  <span
                    key={`voo-${exec.i}`}
                    className="mesa-anim pointer-events-none absolute z-[4] w-[min(6vw,3rem)]"
                    style={
                      {
                        '--x0': `${deOnde.x}%`,
                        '--y0': `${deOnde.y - 6}%`,
                        '--x1': `${andando.x}%`,
                        '--y1': `${andando.y}%`,
                        animation: `${andando.f === 'barril' ? 'mesa-rolar' : 'mesa-voo'} 1.05s ease-in-out forwards`,
                      } as CSSProperties
                    }
                  >
                    <Icone nome={ICONE[andando.f]} className="w-full" />
                  </span>
                )}
                {/* o que já aconteceu: a água caindo nas lanternas, o barril parado */}
                {visto.map((e, k) =>
                  e.ok && e.f === 'gota' ? (
                    <span key={`agua-${k}`} className="mesa-anim pointer-events-none absolute z-[2] flex w-[14%] -translate-x-1/2 justify-between" style={{ left: `${e.x}%`, top: `${e.y - 14}%`, animation: 'mesa-gotas 0.9s ease-in 3' }}>
                      {[0, 1, 2].map((g) => (
                        <Icone key={g} nome="gota" className="w-[26%]" />
                      ))}
                    </span>
                  ) : null,
                )}
                {/* o Octavius andando pelo mapa */}
                <div
                  className="pointer-events-none absolute z-[3] w-[7%] -translate-x-1/2 -translate-y-[85%] transition-all duration-1000 ease-in-out"
                  style={{ left: `${octavius.x}%`, top: `${octavius.y}%` }}
                >
                  <div className={exec ? 'andar' : 'respirar'}>
                    <Retrato quem="octavius" />
                  </div>
                </div>
                {/* o que aconteceu no último passo */}
                {ultimo && (
                  <p
                    className={`absolute bottom-1 left-1/2 z-[4] max-w-[94%] -translate-x-1/2 rounded px-2 py-1 text-center font-pixel ${grande ? 'text-[12px]' : 'text-[8px] sm:text-[9px]'} ${ultimo.ok ? 'bg-[#1a3a20]/90 text-[#bff0c8]' : 'bg-[#3a1010]/90 text-[#ffc0b0]'}`}
                  >
                    {ultimo.texto}
                  </p>
                )}
                {resultado && (
                  <div className="absolute inset-0 z-[6] flex flex-col items-center justify-center gap-2 rounded bg-black/70 p-3 text-center">
                    <p className={`font-pixel ${grande ? 'text-xl' : 'text-sm'} ${resultado === 'certo' ? 'text-[#4ad46a]' : 'text-[#ff7a6a]'}`}>
                      {resultado === 'certo' ? 'O PLANO FUNCIONA!' : resultado === 'meia-noite' ? 'MEIA-NOITE!' : `UMA HORA PERDIDA. ${relogio}`}
                    </p>
                    <p className={`max-w-[28rem] font-pixel leading-relaxed text-[#f4e2b4] ${grande ? 'max-w-[36rem] text-[12px]' : 'text-[8px] sm:text-[9px]'}`}>
                      {resultado === 'certo'
                        ? n + 1 < RODADAS.length
                          ? 'Próxima parte do plano.'
                          : 'O plano da noite está pronto.'
                        : resultado === 'meia-noite'
                          ? 'A maré virou com o Esperança ainda preso. Vamos planejar de novo, desde as nove.'
                          : 'O que deu certo fica no mapa. Arrume o resto.'}
                    </p>
                    <button type="button" autoFocus onClick={seguir} className={`pixel-box pixel-hover px-4 py-2 font-pixel text-accent ${grande ? 'px-6 py-3 text-[13px]' : 'text-[10px]'}`}>
                      {resultado === 'certo' ? 'CONTINUAR' : 'ARRUMAR O PLANO'}
                    </button>
                  </div>
                )}
              </div>
            </div>
            {/* a linha do tempo (só na rodada da ordem) */}
            {seq && (
              <div className="flex items-center justify-center gap-1">
                {ordem.map((f, k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => tirarDoEspaco(k)}
                    aria-label={f ? `Passo ${k + 1}: ${seq.passos.find((p) => p.f === f)!.rotulo} (tocar tira)` : `Passo ${k + 1} vazio`}
                    className={`flex items-center justify-center gap-0.5 rounded border-2 ${grande ? 'h-16 w-24' : 'h-10 w-12 sm:h-11 sm:w-16'} ${f ? 'border-[#c8962a] bg-[#f4e2b4]' : 'border-dashed border-[#8a5a2a] bg-black/30'}`}
                  >
                    <span className={`font-pixel ${grande ? 'text-[12px]' : 'text-[8px]'} ${f ? 'text-[#5a3418]' : 'text-[#8a5a2a]'}`}>{k + 1}</span>
                    {f && <Icone nome={ICONE[f]} className={grande ? 'w-10' : 'w-6'} />}
                  </button>
                ))}
              </div>
            )}
            {/* a bandeja das ferramentas e o EXECUTAR */}
            <div className="flex flex-wrap items-stretch justify-center gap-1 sm:flex-nowrap sm:gap-1.5">
              {bandeja.map(fichaBotao)}
              <button
                type="button"
                onClick={executar}
                disabled={!completo || !!exec || !!resultado}
                className={`w-[calc(50%-0.25rem)] rounded-lg border-2 px-2 font-pixel sm:ml-1 sm:w-auto ${grande ? 'min-h-[5.6rem] min-w-[8rem] text-[13px]' : 'min-h-[3.2rem] text-[9px] sm:min-w-[4.5rem]'} ${completo && !exec && !resultado ? 'animate-pulse border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : 'border-[#5a3418] text-[#8a5a2a]'}`}
              >
                EXECUTAR
              </button>
            </div>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && (
        <p className="text-center text-[10px] text-muted">
          {seq ? 'Toque nas fichas na ordem da noite (tocar num passo tira). ' : 'Pegue uma ficha e toque num círculo do mapa. '}Teclado: 1 a {bandeja.length} pegam a ficha
        </p>
      )}
    </div>
  );
}
