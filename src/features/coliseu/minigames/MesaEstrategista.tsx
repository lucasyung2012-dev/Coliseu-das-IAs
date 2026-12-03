import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ALVO,
  executar,
  guardaEm,
  HORA_INICIO,
  LUGARES,
  MEIA_NOITE,
  montarRodada,
  PARTES,
  type Falha,
  type Ferramenta,
  type Passo,
  type Plano,
  type Ponto,
  type Rodada,
} from '@/game/historia/minigames/planos';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A MESA DO ESTRATEGISTA (refeito em 03/12/2026, rodada 2): o mapa do porto aberto na mesa e,
 * embaixo, a LINHA DO TEMPO da noite. Cada ferramenta age num lugar certo; você escolhe EM QUE VAGA
 * ela vai. Embaixo de cada vaga, onde o guarda vai estar: agir onde ele está é ser pego. O mapa
 * mostra o resto (porta trancada, lanternas acesas, o navio de guerra solto). EXECUTAR roda a noite
 * vaga por vaga; cada plano que falha custa uma hora, e à meia-noite a noite recomeça (com outra
 * ronda). Tudo em pixel, sem texto no mapa. Lógica em game/historia/minigames/planos.ts.
 */

const ICONE: Record<Ferramenta, NomeIcone> = { chave: 'chave', gota: 'gota', saco: 'saco', ave: 'ave', barril: 'barril', corrente: 'corrente', corda: 'corda' };
const NOME: Record<Ferramenta, string> = { chave: 'Chave', gota: 'Balde', saco: 'Saco de carvão', ave: 'A Bússola', barril: 'Barril', corrente: 'Baixar a corrente', corda: 'Corda no leme' };
const ICONE_LUGAR: Record<Ponto, NomeIcone> = { deposito: 'caixote', lanternas: 'lanterna', esperanca: 'barco', guincho: 'engrenagem', navio: 'navio' };
const PASSO_MS = 950;

/** O que já está feito no mapa (fica desenhado). */
type Feito = Ferramenta;

/** O mapa do porto em pixel (160 x 100, só retângulos). */
function MapaPixel({ feitos }: { feitos: Set<Feito> }) {
  const aberto = feitos.has('chave');
  const apagadas = feitos.has('gota');
  const carvao = feitos.has('saco');
  const baixada = feitos.has('corrente');
  const amarrado = feitos.has('corda');
  const tinta = '#5a3418';
  const r = (x: number, y: number, w: number, h: number, fill: string, k?: string, op?: number) => <rect key={k ?? `${x},${y},${w},${h},${fill}`} x={x} y={y} width={w} height={h} fill={fill} opacity={op} />;
  const pecas: ReactNode[] = [];
  // o pergaminho, com pintinhas
  pecas.push(r(0, 0, 160, 100, '#e8d3a0'));
  for (let k = 0; k < 60; k++) pecas.push(r((k * 37) % 157, (k * 23) % 97, 1, 1, k % 2 ? '#d4bc84' : '#dcc690', `p${k}`));
  // a água do porto (com a enseada do farol)
  pecas.push(r(0, 60, 160, 40, '#9cbcc0'), r(118, 56, 42, 4, '#9cbcc0'));
  for (let y = 66; y < 98; y += 6) for (let x = (y % 12) * 2; x < 156; x += 22) pecas.push(r(x, y, 5, 1, '#6a9aa4', `o${x},${y}`));
  pecas.push(r(0, 60, 118, 1, tinta), r(118, 56, 1, 5, tinta), r(118, 56, 42, 1, tinta));
  // o cais (tábuas) e o píer do Esperança
  pecas.push(r(0, 54, 118, 6, '#b8844a'), r(0, 54, 118, 1, tinta));
  for (let x = 3; x < 118; x += 6) pecas.push(r(x, 55, 1, 5, '#8a5a2a', `t${x}`));
  pecas.push(r(28, 60, 5, 6, '#b8844a'), r(28, 60, 1, 6, tinta), r(32, 60, 1, 6, tinta));
  // as ruas
  pecas.push(r(8, 19, 52, 3, '#d4b87c'), r(59, 8, 3, 46, '#d4b87c'), r(90, 39, 40, 3, '#d4b87c'));
  [
    [14, 40],
    [20, 44],
    [108, 47],
  ].forEach(([x, y]) => pecas.push(r(x!, y!, 5, 5, '#a87840', `c${x}`), r(x!, y!, 5, 1, tinta, `cc${x}`)));
  // o depósito de carvão (a porta: trancada com cadeado, ou aberta e escura)
  pecas.push(r(63, 18, 24, 12, '#a87048'), r(61, 15, 28, 3, '#7a4a2a'), r(65, 12, 20, 3, '#7a4a2a'), r(69, 10, 12, 2, '#7a4a2a'), r(63, 29, 24, 1, tinta));
  pecas.push(r(72, 23, 6, 7, aberto ? '#1a1008' : '#6a3a1a'));
  if (!aberto) pecas.push(r(74, 25, 2, 2, '#2a2a2a'), r(74.5, 24, 1, 1, '#2a2a2a'));
  if (!carvao) pecas.push(r(88, 26, 5, 4, '#2a2a2a'), r(89, 25, 3, 1, '#3a3a3a'));
  // as lanternas do cais, e a luz delas no caminho do carvão
  for (const x of [90, 99, 108]) {
    pecas.push(r(x, 45, 1, 9, tinta, `l${x}`), r(x - 1, 42, 3, 3, apagadas ? '#4a4a4a' : '#f2c14e', `lc${x}`));
    if (!apagadas) pecas.push(r(x - 4, 41, 9, 13, '#f2c14e', `lz${x}`, 0.25));
  }
  // o guincho da corrente, e a corrente fechando a boca do porto (baixada: some no fundo)
  for (const [gx, gy, gw, gh] of [
    [135, 27, 7, 7],
    [137, 25, 3, 11],
    [133, 29, 11, 3],
  ])
    pecas.push(r(gx!, gy!, gw!, gh!, '#8a8a8a', `g${gx}${gy}`));
  pecas.push(r(137.5, 29.5, 2, 2, tinta));
  for (let k = 0; k < 14; k++) pecas.push(r(138 + k * 0.5, 36 + k * 4.4, 1.4, 2.6, baixada ? '#7a9aa0' : '#4a4a4a', `ch${k}`));
  // o farol
  pecas.push(r(145, 56, 5, 12, '#f4f0e8'), r(145, 60, 5, 2, '#d0383c'), r(144, 54, 7, 2, '#3a3a44'), r(145.5, 52, 4, 2, '#f2c14e'), r(122, 50, 22, 6, '#f2c14e', 'feixe', 0.18));
  // o navio de guerra (amarrado: a corda no leme)
  pecas.push(r(114, 78, 28, 3, '#6a3a1a'), r(116, 81, 24, 2, '#6a3a1a'), r(118, 83, 20, 2, '#5a2a10'), r(127, 63, 1, 15, tinta), r(128, 64, 8, 6, '#d0383c'), r(120, 64, 7, 6, '#a82830'));
  for (const x of [118, 123, 128, 133]) pecas.push(r(x, 79, 2, 1, '#1a1008', `gp${x}`));
  if (amarrado) pecas.push(r(142, 79, 3, 1, '#c8962a'), r(144, 80, 1, 4, '#c8962a'), r(141, 84, 4, 1, '#c8962a'));
  // o Esperança, pequeno e torto (o carvão no convés depois)
  pecas.push(r(27, 68, 16, 3, '#a87048'), r(29, 71, 12, 2, '#8a5a30'), r(34.5, 58, 1, 10, tinta), r(35.5, 59, 5, 5, '#f4f0e8'), r(27, 68, 16, 1, tinta));
  if (carvao) pecas.push(r(29, 66, 3, 2, '#2a2a2a'), r(38, 66, 3, 2, '#2a2a2a'));
  // a rosa dos ventos
  pecas.push(r(11, 4, 2, 12, '#c8962a'), r(6, 9, 12, 2, '#c8962a'), r(11, 9, 2, 2, tinta));
  // a moldura
  pecas.push(r(0, 0, 160, 1, tinta), r(0, 99, 160, 1, tinta), r(0, 0, 1, 100, tinta), r(159, 0, 1, 100, tinta));
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {pecas}
    </svg>
  );
}

/** Pontinhos (em vez de número): quantas vagas. */
function Pips({ n, cor = '#5a3418' }: { n: number; cor?: string }) {
  return (
    <span className="flex gap-[2px]" aria-hidden>
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className="block h-[4px] w-[4px]" style={{ background: cor }} />
      ))}
    </span>
  );
}

/** O desenho da falha: quem pegou ou o que faltou. */
function DesenhoFalha({ p }: { p: Passo }) {
  const ic = (nome: NomeIcone, extra = '') => (
    <span className={`block w-10 sm:w-14 ${extra}`}>
      <Icone nome={nome} className="w-full" />
    </span>
  );
  const alvo = ALVO[p.f];
  if (p.falha === 'guarda')
    return (
      <span className="flex items-end gap-3">
        <span className="block w-10 sm:w-14">
          <Retrato quem="guarda" espelhar />
        </span>
        {ic('olho')}
        {alvo && ic(ICONE_LUGAR[alvo])}
      </span>
    );
  if (p.falha === 'trancado') return <span className="flex items-end gap-3">{ic('cadeado')}{ic('saco')}</span>;
  if (p.falha === 'luz') return <span className="flex items-end gap-3">{ic('lanterna')}{ic('saco')}</span>;
  if (p.f === 'corrente') return <span className="flex items-end gap-3">{ic('navio')}{ic('corda', 'opacity-40')}</span>;
  return <span className="flex items-end gap-3">{ic('ave')}{ic('saco', 'opacity-40')}</span>;
}
const TITULO_FALHA: Record<Falha, string> = { guarda: 'O GUARDA VIU!', trancado: 'TRANCADO!', luz: 'AS LANTERNAS!', cedo: 'CEDO DEMAIS!' };

export function MesaEstrategista({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [n, setN] = useState(0);
  const [rodada, setRodada] = useState<Rodada>(() => montarRodada(0));
  const [hora, setHora] = useState(HORA_INICIO);
  const [plano, setPlano] = useState<Plano>(() => Array.from({ length: rodada.vagas }, () => null));
  const [cursor, setCursor] = useState(0);
  /** o que ficou pronto nas partes anteriores (fica desenhado no mapa) */
  const [feitos, setFeitos] = useState<Set<Feito>>(new Set());
  /** a noite rodando: até que vaga já foi, e o resultado (os passos) */
  const [exec, setExec] = useState<{ v: number; passos: Passo[]; ok: boolean } | null>(null);
  const [resultado, setResultado] = useState<'parte' | 'falhou' | 'meia-noite' | null>(null);
  const [toque, setToque] = useState(false);
  const pausado = usePausado();
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  // celular deitado (bem mais largo que alto): o mapa à esquerda e o painel do plano à direita
  const raizRef = useRef<HTMLDivElement>(null);
  const [lado, setLado] = useState(false);
  useEffect(() => {
    const el = raizRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setLado(el.clientWidth / Math.max(1, el.clientHeight) > 1.85);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);

  const comecarParte = (k: number, feitosAntes: Set<Feito>) => {
    const r = montarRodada(k);
    setN(k);
    setRodada(r);
    setPlano(Array.from({ length: r.vagas }, () => null));
    setCursor(0);
    setFeitos(feitosAntes);
    setExec(null);
    setResultado(null);
  };

  const naLinha = new Set(plano.filter(Boolean) as Ferramenta[]);
  const completo = rodada.ferramentas.every((f) => naLinha.has(f));
  const travado = !!exec || !!resultado;

  const pegar = (f: Ferramenta) => {
    if (travado) return;
    desbloquear();
    const novo = plano.map((x) => (x === f ? null : x));
    novo[cursor] = f;
    setPlano(novo);
    tocar('selecionar');
    // o cursor vai para a próxima vaga vazia
    const prox = novo.findIndex((x, k) => !x && k > cursor);
    const qualquer = novo.findIndex((x) => !x);
    setCursor(prox >= 0 ? prox : qualquer >= 0 ? qualquer : cursor);
  };
  const tocarVaga = (v: number) => {
    if (travado) return;
    desbloquear();
    if (v === cursor && plano[v]) {
      const novo = [...plano];
      novo[v] = null;
      setPlano(novo);
      tocar('clique');
    }
    setCursor(v);
  };

  const rodar = () => {
    if (!completo || travado) return;
    desbloquear();
    tocar('tambor');
    const res = executar(rodada, plano);
    setExec({ v: -1, passos: res.passos, ok: res.ok });
  };

  // a noite andando: uma vaga de cada vez
  useEffect(() => {
    if (!exec || pausado || resultado) return;
    const ultimaVaga = exec.ok ? rodada.vagas - 1 : exec.passos[exec.passos.length - 1]!.vaga;
    const id = window.setTimeout(() => {
      if (exec.v < ultimaVaga) {
        const v = exec.v + 1;
        const p = exec.passos.find((x) => x.vaga === v);
        if (p) tocar(p.ok ? 'pagina' : 'falha');
        else tocar('passos');
        setExec({ ...exec, v });
        return;
      }
      if (exec.ok) {
        tocar('fanfarra');
        setResultado('parte');
        return;
      }
      const nova = hora + 1;
      setHora(nova);
      if (nova >= MEIA_NOITE) {
        tocar('derrota');
        setResultado('meia-noite');
      } else {
        tocar('dano');
        setResultado('falhou');
      }
    }, exec.v < 0 ? 300 : exec.v === ultimaVaga && !exec.ok ? 1600 : PASSO_MS);
    return () => window.clearTimeout(id);
  }, [exec, pausado, resultado]);

  // a parte deu certo: um instante de festa e segue sozinho
  useEffect(() => {
    if (resultado !== 'parte' || pausado) return;
    const id = window.setTimeout(() => {
      const juntos = new Set([...feitos, ...rodada.ferramentas]);
      if (n + 1 < PARTES) comecarParte(n + 1, juntos);
      else {
        setFeitos(juntos);
        setEtapa('venceu');
      }
    }, 1400);
    return () => window.clearTimeout(id);
  }, [resultado, pausado]);
  useEffect(() => {
    if (etapa !== 'venceu' || pausado) return;
    const id = window.setTimeout(() => setEtapa('fim'), 1500);
    return () => window.clearTimeout(id);
  }, [etapa, pausado]);

  const arrumar = () => {
    setExec(null);
    setResultado(null);
    const falhou = exec?.passos[exec.passos.length - 1];
    if (falhou) setCursor(falhou.vaga);
  };
  const recomecarNoite = () => {
    setHora(HORA_INICIO);
    comecarParte(0, new Set());
  };

  // teclado: 1..4 pegam a ficha, setas escolhem a vaga, Delete tira (o Enter fica com os botões)
  useEffect(() => {
    if (etapa !== 'jogo') return;
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = Number(ev.key);
      if (k >= 1 && k <= rodada.ferramentas.length) pegar(rodada.ferramentas[k - 1]!);
      else if (ev.key === 'ArrowLeft') setCursor((c) => Math.max(0, c - 1));
      else if (ev.key === 'ArrowRight') setCursor((c) => Math.min(rodada.vagas - 1, c + 1));
      else if ((ev.key === 'Delete' || ev.key === 'Backspace') && !travado) setPlano(plano.map((x, i) => (i === cursor ? null : x)));
      else return;
      ev.preventDefault();
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  });

  // o mapa agora: na execução, o que já deu certo; o guarda onde ele está na vaga (do cursor, ou da noite rodando)
  const vagaVista = exec ? Math.max(0, exec.v) : cursor;
  const feitosVivos = new Set<Feito>([...feitos, ...(exec ? exec.passos.filter((p) => p.ok && p.vaga <= exec.v).map((p) => p.f) : [])]);
  const guarda = guardaEm(rodada, plano, vagaVista);
  // longe = lá em cima, na rua de trás do mapa
  const posGuarda = guarda ? { x: LUGARES[guarda].x + 7, y: LUGARES[guarda].y + 2 } : { x: 26, y: 22 };
  const passoAgora = exec ? exec.passos.find((p) => p.vaga === exec.v) : undefined;
  const alvoAgora = passoAgora ? ALVO[passoAgora.f] : null;
  const posOctavius = exec && alvoAgora ? { x: LUGARES[alvoAgora].x - 7, y: LUGARES[alvoAgora].y + 2 } : exec && passoAgora?.f === 'barril' && guarda === null ? { x: 14, y: 50 } : { x: 10, y: 54 };
  const falhou = exec && !exec.ok ? exec.passos[exec.passos.length - 1] : undefined;
  const relogio = `${String(hora).padStart(2, '0')}:00`;
  const lugaresDaParte = [...new Set([...rodada.guarda.filter(Boolean), ...rodada.ferramentas.map((f) => ALVO[f]).filter(Boolean)] as Ponto[])];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          O PLANO DA NOITE - {n + 1}/{PARTES}
        </p>
        <span className={`inline-flex shrink-0 items-center gap-1 font-pixel text-[10px] ${hora >= MEIA_NOITE - 1 ? 'text-[#ff7a6a]' : 'text-[#f4e2b4]'}`} aria-label={`São ${relogio}; à meia-noite o Esperança perde a maré`}>
          <Icone nome="lua" className="inline-block w-3.5 align-middle" />
          {relogio}
        </span>
      </div>
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'venceu') && (
          <div ref={raizRef} className={`absolute inset-0 z-[5] flex gap-1.5 bg-[#2a1a10] p-1.5 pt-10 sm:gap-2 sm:p-2 sm:pt-11 ${lado ? 'flex-row' : 'flex-col'}`} style={{ backgroundImage: 'repeating-linear-gradient(90deg, #2a1a10 0 22px, #301e12 22px 44px)' }}>
            {/* o mapa */}
            <div className="relative min-h-0 flex-1" style={{ containerType: 'size' }}>
              <div className="absolute left-1/2 top-1/2 aspect-[16/10] -translate-x-1/2 -translate-y-1/2" style={{ width: 'min(100cqw, 160cqh)' }}>
                <div className="absolute inset-0 overflow-hidden shadow-[0_4px_0_#140c08]">
                  <MapaPixel feitos={feitosVivos} />
                </div>
                {/* a marca de cada lugar desta parte (o mesmo desenho que aparece embaixo das vagas) */}
                {lugaresDaParte.map((l) => (
                  <span key={l} className="pointer-events-none absolute flex aspect-square w-[6%] -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-[#5a3418] bg-[#f4e2b4]/90" style={{ left: `${LUGARES[l].x}%`, top: `${LUGARES[l].y - 12}%` }} aria-hidden>
                    <Icone nome={ICONE_LUGAR[l]} className="w-[78%]" />
                  </span>
                ))}
                {/* as fichas do plano no mapa: em que vaga cada uma vai (pontinhos) */}
                {!exec &&
                  plano.map((f, v) => {
                    const alvo = f ? ALVO[f] : null;
                    if (!f || !alvo) return null;
                    const mesmos = plano.slice(0, v).filter((g) => g && ALVO[g] === alvo).length;
                    return (
                      <span key={f} className={`pointer-events-none absolute flex -translate-x-1/2 flex-col items-center gap-[2px] border-2 bg-[#f4e2b4] p-[2px] ${v === cursor ? 'border-[#c8962a]' : 'border-[#5a3418]'}`} style={{ left: `${LUGARES[alvo].x + 8 + mesmos * 7}%`, top: `${LUGARES[alvo].y - 17}%`, width: '5.5%' }} aria-hidden>
                        <Icone nome={ICONE[f]} className="w-full" />
                        <Pips n={v + 1} />
                      </span>
                    );
                  })}
                {/* o que já aconteceu nesta noite */}
                {exec &&
                  exec.passos
                    .filter((p) => p.vaga <= exec.v && ALVO[p.f])
                    .map((p) => {
                      const l = LUGARES[ALVO[p.f]!];
                      return (
                        <span key={p.vaga} className={`pointer-events-none absolute z-[4] w-[7%] -translate-x-1/2 -translate-y-1/2 ${p.ok ? '' : 'tremer-forte'}`} style={{ left: `${l.x}%`, top: `${l.y}%` }} aria-hidden>
                          <Icone nome={p.ok ? 'check' : 'explosao'} className="w-full" />
                        </span>
                      );
                    })}
                {/* o barril rolando atrás do guarda */}
                {exec && passoAgora?.f === 'barril' && (
                  <span className="pointer-events-none absolute z-[4] w-[5%] -translate-x-1/2 -translate-y-1/2 transition-all duration-700" style={{ left: `${posGuarda.x - 4}%`, top: `${posGuarda.y + 4}%` }} aria-hidden>
                    <Icone nome="barril" className="w-full" />
                  </span>
                )}
                {/* o guarda na ronda */}
                <div className={`pointer-events-none absolute z-[3] w-[6.5%] -translate-x-1/2 -translate-y-[85%] transition-all duration-700 ease-in-out ${guarda ? '' : 'opacity-60'}`} style={{ left: `${posGuarda.x}%`, top: `${posGuarda.y}%` }} aria-hidden>
                  <div className={exec ? 'andar' : 'respirar'}>
                    <Retrato quem="guarda" espelhar />
                  </div>
                </div>
                {/* o Octavius (ao lado do lugar, nunca em cima da marca) */}
                <div className="pointer-events-none absolute z-[3] w-[6.5%] -translate-x-1/2 -translate-y-[85%] transition-all duration-700 ease-in-out" style={{ left: `${posOctavius.x}%`, top: `${posOctavius.y}%` }} aria-hidden>
                  <div className={exec ? 'andar' : 'respirar'}>
                    <Retrato quem="octavius" />
                  </div>
                </div>

                {resultado === 'parte' && (
                  <div className="absolute inset-0 z-[6] flex flex-col items-center justify-center gap-2 bg-black/40" aria-live="polite">
                    <span className="respirar block w-16 sm:w-24">
                      <Icone nome="check" className="w-full" />
                    </span>
                    <p className="font-pixel text-sm text-[#7aff8a] sm:text-lg">{n + 1 < PARTES ? 'FUNCIONOU!' : 'O PLANO ESTÁ PRONTO!'}</p>
                  </div>
                )}
                {etapa === 'venceu' && (
                  <div className="absolute inset-0 z-[6] flex flex-col items-center justify-center gap-2 bg-black/40" aria-live="polite">
                    <span className="respirar block w-16 sm:w-24">
                      <Icone nome="trofeu" className="w-full" />
                    </span>
                    <p className="font-pixel text-sm text-[#7aff8a] sm:text-lg">O PLANO ESTÁ PRONTO!</p>
                  </div>
                )}
                {(resultado === 'falhou' || resultado === 'meia-noite') && falhou && (
                  <div className="absolute inset-0 z-[6] flex flex-col items-center justify-center gap-2 bg-[#140c08] p-3 text-center">
                    <p className="font-pixel text-sm text-[#ff7a6a] sm:text-lg">{resultado === 'meia-noite' ? 'MEIA-NOITE!' : falhou.falha === 'cedo' && falhou.f === 'corrente' ? 'O NAVIO SAIU ATRÁS!' : TITULO_FALHA[falhou.falha!]}</p>
                    {resultado === 'meia-noite' ? (
                      <span className="flex items-end gap-3">
                        <span className="block w-10 sm:w-14">
                          <Icone nome="lua" className="w-full" />
                        </span>
                        <span className="block w-10 opacity-50 sm:w-14">
                          <Icone nome="barco" className="w-full" />
                        </span>
                      </span>
                    ) : (
                      <DesenhoFalha p={falhou} />
                    )}
                    <p className="flex items-center gap-1 font-pixel text-[10px] text-[#f4e2b4] sm:text-xs">
                      <Icone nome="lua" className="w-4" />
                      {relogio}
                    </p>
                    <button type="button" autoFocus onClick={resultado === 'meia-noite' ? recomecarNoite : arrumar} className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent sm:text-xs">
                      {resultado === 'meia-noite' ? 'TENTAR DE NOVO' : 'ARRUMAR O PLANO'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* a linha do tempo, a bandeja e o EXECUTAR, numa fileira só */}
            <div className={`flex justify-center gap-1 sm:gap-2 ${lado ? 'flex-col items-center' : 'items-stretch'}`}>
              <div className="flex gap-1 border-2 border-[#5a3418] bg-black/30 p-1 sm:gap-1.5" role="group" aria-label="A linha do tempo da noite">
                {plano.map((f, v) => {
                  const g = guardaEm(rodada, plano, v);
                  const rodando = exec && exec.v === v;
                  const ruim = exec && falhou?.vaga === v && exec.v >= v;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => tocarVaga(v)}
                      disabled={travado}
                      aria-label={`Vaga ${v + 1}${f ? `: ${NOME[f]}` : ' vazia'}${g ? `; o guarda vai estar em ${g}` : '; o guarda longe'}`}
                      aria-pressed={v === cursor}
                      className={`flex w-[3.1rem] flex-col items-center justify-between border-2 p-[3px] sm:w-[4.6rem] lg:w-[5.4rem] ${ruim ? 'border-[#ff5a4a] bg-[#3a1010]' : rodando ? 'border-[#7aff8a] bg-[#1a3a20]' : v === cursor && !exec ? 'border-[#f2c14e] bg-[#f4e2b4]/25' : 'border-[#8a5a2a] bg-[#2a1a10]'}`}
                    >
                      <span className={`flex aspect-square w-[78%] items-center justify-center ${f ? 'bg-[#f4e2b4]' : 'border-2 border-dashed border-[#8a5a2a]'}`}>{f && <Icone nome={ICONE[f]} className="w-[80%]" />}</span>
                      {/* onde o guarda vai estar nesta vaga */}
                      <span className="mt-[3px] flex w-full items-center justify-center gap-[2px] bg-[#8a1c24]/70 py-[2px]">
                        <Icone nome="olho" className="w-[34%]" />
                        {g ? <Icone nome={ICONE_LUGAR[g]} className="w-[34%]" /> : <span className="block h-[3px] w-[30%] bg-[#f4e2b4]/40" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-1 sm:gap-1.5">
                {rodada.ferramentas.map((f, k) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => pegar(f)}
                    disabled={travado}
                    aria-label={NOME[f]}
                    className={`relative flex w-[3.1rem] items-center justify-center border-2 ${lado ? 'h-[3.1rem]' : ''} sm:w-[4.6rem] lg:w-[5.4rem] ${naLinha.has(f) ? 'border-[#5a3418] bg-black/30 opacity-40' : 'border-[#c8962a] bg-[#2a1a10]'}`}
                  >
                    <Icone nome={ICONE[f]} className="w-[62%]" />
                    {!toque && <span className="absolute left-1 top-0.5 font-pixel text-[9px] text-[#c8962a]">{k + 1}</span>}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={rodar}
                disabled={!completo || travado}
                className={`min-w-[4.5rem] border-2 px-2 font-pixel ${lado ? 'min-h-[2.8rem] self-stretch' : ''} text-[10px] sm:min-w-[7rem] sm:text-xs ${completo && !travado ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : 'border-[#5a3418] text-[#8a5a2a]'}`}
              >
                EXECUTAR
              </button>
            </div>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: 1 a {rodada.ferramentas.length} põem a ficha na vaga marcada - setas mudam a vaga - Delete tira</p>}
    </div>
  );
}
