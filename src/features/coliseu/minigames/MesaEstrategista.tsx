import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ALVO,
  apagadasEm,
  BALDE_DURA,
  executar,
  feitosAoComecar,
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
import { BrilhoPx } from './PixelTreino';
import { PortoNoite } from './Manivela';

/**
 * A MESA DO ESTRATEGISTA (refeito em 03/12/2026, rodada 2): o mapa do porto aberto na mesa e,
 * embaixo, a LINHA DO TEMPO da noite. Cada ferramenta age num lugar certo; você escolhe EM QUE VAGA
 * ela vai. Embaixo de cada vaga, onde o guarda vai estar: agir onde ele está é ser pego. O mapa
 * mostra o resto (porta trancada, lanternas acesas, o navio de guerra solto). EXECUTAR roda a noite
 * vaga por vaga; cada plano que falha custa uma hora, e à meia-noite a noite recomeça (com outra
 * ronda). Tudo em pixel, sem texto no mapa. Lógica em game/historia/minigames/planos.ts.
 */

const ICONE: Record<Ferramenta, NomeIcone> = { chave: 'chave', gota: 'gota', saco: 'saco', ave: 'ave', barril: 'barril', corrente: 'corrente', corda: 'corda' };
const NOME: Record<Ferramenta, string> = { chave: 'Chave', gota: 'Balde de água', saco: 'Saco de carvão', ave: 'A Bússola (a gaivota)', barril: 'Barril', corrente: 'Baixar a corrente', corda: 'Corda no leme' };
const ICONE_LUGAR: Record<Ponto, NomeIcone> = { deposito: 'caixote', lanternas: 'lanterna', esperanca: 'barco', guincho: 'engrenagem', navio: 'navio' };
const PASSO_MS = 950;

/** O balde de água (apaga as lanternas): madeira, aro de ferro, alça e a água em cima. */
function BaldePx({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x={3} y={0} width={8} height={1} fill="#3a3a44" />
      <rect x={2} y={1} width={1} height={3} fill="#3a3a44" />
      <rect x={11} y={1} width={1} height={3} fill="#3a3a44" />
      <rect x={1} y={4} width={12} height={2} fill="#5ab4e8" />
      <rect x={3} y={4} width={3} height={1} fill="#bfe6ff" />
      <rect x={1} y={5} width={12} height={8} fill="#8a5a2a" />
      <rect x={2} y={13} width={10} height={1} fill="#5a3418" />
      <rect x={1} y={6} width={12} height={1} fill="#4a4a54" />
      <rect x={1} y={11} width={12} height={1} fill="#4a4a54" />
      <rect x={4} y={7} width={1} height={4} fill="#6a4020" />
      <rect x={8} y={7} width={1} height={4} fill="#6a4020" />
      <rect x={0} y={5} width={1} height={7} fill="#5a3418" />
      <rect x={13} y={5} width={1} height={7} fill="#5a3418" />
    </svg>
  );
}

/** O desenho de cada ficha: o balde é um balde, a Bússola é a gaivota do Octavius. */
function Ficha({ f, className = '' }: { f: Ferramenta; className?: string }) {
  if (f === 'gota') return <BaldePx className={`block ${className}`} />;
  if (f === 'ave')
    return (
      <span className={`block ${className}`}>
        <Retrato quem="gaivota" />
      </span>
    );
  return <Icone nome={ICONE[f]} className={className} />;
}

/** A lanterna apagada (pequena): as vagas em que o carvão passa no escuro. */
function LanternaApagada({ className = 'block h-full max-h-[0.8rem] w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 5 7" className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={0} width={3} height={1} fill="#8a8a94" />
      <rect x={0} y={1} width={5} height={5} fill="#5a5a64" />
      <rect x={1} y={2} width={3} height={3} fill="#1a1a24" />
      <rect x={1} y={6} width={3} height={1} fill="#5a5a64" />
    </svg>
  );
}

/** "Precisa antes": uma setinha de pixel apontando para trás (para as fichas que vêm antes). */
function SetaAntes() {
  return (
    <svg viewBox="0 0 7 5" className="block w-[0.7rem] sm:w-[0.9rem]" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={2} width={1} height={1} fill="#f2c14e" />
      <rect x={1} y={1} width={1} height={3} fill="#f2c14e" />
      <rect x={2} y={0} width={1} height={5} fill="#f2c14e" />
      <rect x={3} y={2} width={4} height={1} fill="#f2c14e" />
    </svg>
  );
}

/** A vela em cima da mesa, no canto do mapa: a chama tremula em dois quadros. */
function Vela() {
  const [q, setQ] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setQ((v) => 1 - v), 260);
    return () => clearInterval(id);
  }, []);
  return (
    <svg viewBox="0 0 10 18" shapeRendering="crispEdges" className="pointer-events-none absolute -bottom-[2%] -left-[1%] block w-[5%]" aria-hidden>
      <rect x={0} y={6} width={10} height={10} fill="#f2c14e" opacity={0.12} />
      <rect x={4} y={q ? 1 : 2} width={2} height={q ? 4 : 3} fill="#ffb03a" />
      <rect x={4} y={q ? 3 : 3} width={2} height={2} fill="#fff2b0" />
      <rect x={3} y={6} width={4} height={9} fill="#f4ecd8" />
      <rect x={3} y={6} width={1} height={9} fill="#d8ccb0" />
      <rect x={1} y={15} width={8} height={2} fill="#8a6a3a" />
      <rect x={0} y={17} width={10} height={1} fill="#5a3418" />
    </svg>
  );
}

/** A lua crescente do mapa (# claro, o sombra), em pixels. */
const LUA = ['...####....', '.##o###....', '.#####.....', '####o......', '####.......', '#o##.......', '####.......', '.###o......', '.#####.....', '..##o##....', '....###....'];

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
  pecas.push(r(0, 60, 160, 40, '#6a8aa0'), r(118, 56, 42, 4, '#6a8aa0'));
  for (let y = 66; y < 98; y += 6) for (let x = (y % 12) * 2; x < 156; x += 22) pecas.push(r(x, y, 5, 1, '#4a6a84', `o${x},${y}`));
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
  // é noite: a lua crescente desenhada a tinta no canto do mapa, o reflexo dela na água do porto
  const lua = (claro: string, sombra: string, k: string) => {
    LUA.forEach((linha, y) =>
      [...linha].forEach((c, x) => {
        if (c === '#') pecas.push(r(146 + x, 20 + y, 1, 1, claro, `${k}${x},${y}`));
        else if (c === 'o') pecas.push(r(146 + x, 20 + y, 1, 1, sombra, `${k}${x},${y}`));
      }),
    );
  };
  LUA.forEach((linha, y) => [...linha].forEach((c, x) => c !== '.' && pecas.push(r(145 + x, 19 + y, 3, 3, tinta, `lt${x},${y}`))));
  lua('#fff6d8', '#e0d4a8', 'lu');
  for (let k = 0; k < 5; k++) pecas.push(r(96 + (k % 2) * 3, 64 + k * 6, 8 - (k % 3) * 2, 1, '#e8f0e8', `rf${k}`, 0.7));
  // a luz da vela em cima da mesa: o pergaminho escurece em anéis para as bordas (é noite)
  [0.42, 0.3, 0.18, 0.08].forEach((op, k) => {
    const a = k * 4;
    const w = 160 - 2 * a;
    const h = 100 - 2 * a;
    pecas.push(r(a, a, w, 4, '#1a0e06', `vt${k}`, op), r(a, 100 - a - 4, w, 4, '#1a0e06', `vb${k}`, op), r(a, a + 4, 4, h - 8, '#1a0e06', `vl${k}`, op), r(160 - a - 4, a + 4, 4, h - 8, '#1a0e06', `vr${k}`, op));
  });
  // o azul da noite por cima de tudo, e o círculo quente da vela (no canto de baixo, à esquerda)
  pecas.push(r(0, 0, 160, 100, '#0c1430', 'noite', 0.42));
  [[34, 0.07], [24, 0.07], [14, 0.08]].forEach(([raio, op], k) => pecas.push(r(0, 100 - raio! * 1.6, raio! * 2.6, raio! * 1.6, '#ffc060', `luz${k}`, op)));
  // as lanternas acesas brilham por cima do azul
  if (!apagadas) for (const x of [90, 99, 108]) pecas.push(r(x - 1, 42, 3, 3, '#ffd870', `la${x}`), r(x - 3, 40, 7, 7, '#ffd870', `lb${x}`, 0.25));
  pecas.push(r(145.5, 52, 4, 2, '#ffe080', 'farolLuz'));
  // a lua brilha por cima do azul
  lua('#fff6d8', '#e0d4a8', 'lb');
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

/** O desenho da falha: quem pegou ou o que faltou (cresce com a tela: `tam` px por figura). */
function DesenhoFalha({ p, falta, tam }: { p: Passo; falta?: Ferramenta; tam: number }) {
  const caixa = (no: ReactNode, k: string, op = 1) => (
    <span key={k} className="block" style={{ width: tam, opacity: op }}>
      {no}
    </span>
  );
  const ic = (nome: NomeIcone, op = 1) => caixa(<Icone nome={nome} className="w-full" />, nome, op);
  const alvo = ALVO[p.f];
  let pecas: ReactNode[];
  if (p.falha === 'guarda') pecas = [caixa(<Retrato quem="guarda" espelhar />, 'g'), ic('olho'), ...(alvo ? [ic(ICONE_LUGAR[alvo])] : [])];
  else if (p.falha === 'trancado') pecas = [ic('cadeado'), caixa(<Ficha f={p.f} className="w-full" />, 'f')];
  else if (p.falha === 'luz') pecas = [ic('lanterna'), caixa(<Ficha f={p.f} className="w-full" />, 'f'), caixa(<BaldePx className="block w-full" />, 'b', 0.35)];
  else if (p.f === 'corrente') pecas = [ic('navio'), caixa(<Ficha f="corda" className="w-full" />, 'c', 0.35)];
  else pecas = [...(falta ? [caixa(<Ficha f={falta} className="w-full" />, 'falta', 0.35)] : []), caixa(<Ficha f={p.f} className="w-full" />, 'f')];
  return (
    <span className="flex items-end" style={{ gap: tam * 0.3 }}>
      {pecas}
    </span>
  );
}
/** Um "é igual a" desenhado (dois tracinhos de pixel), sem caractere. */
function Igual({ u }: { u: string }) {
  return (
    <span className="flex shrink-0 flex-col" style={{ gap: `calc(${u} * 0.8)` }} aria-hidden>
      <span className="block bg-[#f4e2b4]" style={{ width: `calc(${u} * 3)`, height: `calc(${u} * 0.8)` }} />
      <span className="block bg-[#f4e2b4]" style={{ width: `calc(${u} * 3)`, height: `calc(${u} * 0.8)` }} />
    </span>
  );
}

/**
 * O cartão da primeira vez (parte 1, uns 3 s, some ao tocar): três linhas desenhadas, sem frase.
 *  - a faixa vermelha (olho + lugar) da vaga = o guarda está naquele lugar nessa vaga;
 *  - a seta com a chave e o balde no carvão = esses vão ANTES (1, 2, depois o carvão);
 *  - a faixa escura (lanterna apagada) = as vagas depois do balde, quando o carvão passa no escuro.
 * As mesmas peças pulsam embaixo, na linha do tempo e nas fichas, enquanto o cartão está aberto.
 */
function EnsinoMesa({ onFechar }: { onFechar: () => void }) {
  const u = 'min(1cqw, 1.6cqh)';
  const tam = (k: number) => ({ width: `calc(${u} * ${k})` });
  const ic = (no: ReactNode, k = 6.5) => (
    <span className="block shrink-0" style={tam(k)}>
      {no}
    </span>
  );
  const vagaEscura = (dentro?: ReactNode) => (
    <span className="flex shrink-0 flex-col items-center justify-center border-2 border-[#8a5a2a] bg-[#1a2a4a]" style={{ ...tam(7.5), height: `calc(${u} * 7.5)` }}>
      {dentro ?? ic(<LanternaApagada className="block w-full" />, 3.5)}
    </span>
  );
  const linha = (esq: ReactNode, dir: ReactNode, k: number) => (
    <div className="surgir flex items-center" style={{ gap: `calc(${u} * 2.2)`, animationDelay: `${k * 250}ms` }}>
      <span className="flex w-[34%] justify-end">{esq}</span>
      <Igual u={u} />
      <span className="flex w-[52%] items-end" style={{ gap: `calc(${u} * 1.2)` }}>
        {dir}
      </span>
    </div>
  );
  return (
    <button type="button" onClick={onFechar} aria-label="Como ler o plano (toque para fechar)" className="absolute inset-[5%] z-[8] flex flex-col justify-around border-4 border-[#c8962a] bg-[#1e140c] px-[3%] py-[2%] shadow-[0_4px_0_#000]">
      <style>{'.ensino-pulso { animation: ensinoPulso 0.7s steps(1) infinite; } @keyframes ensinoPulso { 50% { outline: 2px solid #f2c14e; outline-offset: 1px; } }'}</style>
      {linha(
        <span className="flex items-center bg-[#8a1c24] px-[4px] py-[3px]" style={{ gap: `calc(${u} * 0.8)` }}>
          {ic(<Icone nome="olho" className="w-full" />, 5)}
          {ic(<Icone nome="caixote" className="w-full" />, 6)}
        </span>,
        <>
          {ic(<Retrato quem="guarda" espelhar />, 7)}
          {ic(<Icone nome="caixote" className="w-full" />)}
          {ic(<Icone nome="explosao" className="w-full" />, 5)}
          {ic(<Retrato quem="octavius" />, 7)}
        </>,
        0,
      )}
      {linha(
        <span className="flex items-center border-2 border-[#c8962a] bg-[#2a1a10] px-[4px] py-[3px]" style={{ gap: `calc(${u} * 0.8)` }}>
          {ic(<Ficha f="saco" className="w-full" />)}
          <span className="flex items-center bg-black/50 p-[2px]" style={{ gap: `calc(${u} * 0.5)` }}>
            <SetaAntes />
            {ic(<Ficha f="chave" className="w-full" />, 4)}
            {ic(<Ficha f="gota" className="w-full" />, 4)}
          </span>
        </span>,
        <>
          {(['chave', 'gota', 'saco'] as Ferramenta[]).map((f, k) => (
            <span key={f} className="flex shrink-0 flex-col items-center gap-[2px]">
              {ic(<Ficha f={f} className="w-full" />)}
              <Pips n={k + 1} cor="#f4e2b4" />
            </span>
          ))}
        </>,
        1,
      )}
      {linha(
        <span className="flex items-center bg-[#1a2a4a] px-[5px] py-[3px]" style={{ gap: `calc(${u} * 0.8)` }}>
          {ic(<LanternaApagada className="block w-full" />, 3.5)}
          <Pips n={BALDE_DURA} cor="#bfe6ff" />
        </span>,
        <>
          <span className="flex shrink-0 items-center justify-center border-2 border-[#8a5a2a] bg-[#2a1a10]" style={{ ...tam(7.5), height: `calc(${u} * 7.5)` }}>
            {ic(<Ficha f="gota" className="w-full" />, 5)}
          </span>
          {vagaEscura(ic(<Ficha f="saco" className="w-full" />, 5))}
          {vagaEscura()}
          <span className="flex shrink-0 items-center justify-center border-2 border-[#8a5a2a] bg-[#2a1a10]" style={{ ...tam(7.5), height: `calc(${u} * 7.5)` }}>
            {ic(<Icone nome="lanterna" className="w-full" />, 5)}
          </span>
        </>,
        2,
      )}
    </button>
  );
}

const TITULO_FALHA: Record<Falha, string> = { guarda: 'O GUARDA VIU!', trancado: 'TRANCADO!', luz: 'AS LANTERNAS ESTAVAM ACESAS!', cedo: 'CEDO DEMAIS!' };

/** TENTAR DE NOVO: com o foco, mas ignora o clique dos primeiros 400 ms e o soltar da tecla que já
 *  estava presa (o espaço segurado, ao soltar, "clicaria" o botão com foco). */
function BotaoDeNovo({ onClick, rotulo }: { onClick: () => void; rotulo: string }) {
  const t0 = useRef(performance.now());
  const presa = useRef(false);
  return (
    <button
      type="button"
      autoFocus
      onKeyDown={(ev) => (presa.current = ev.repeat)}
      onClick={(ev) => {
        if (performance.now() - t0.current < 400) return;
        if (ev.detail === 0 && presa.current) return;
        onClick();
      }}
      className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:text-[13px]"
    >
      {rotulo}
    </button>
  );
}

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
  /** a primeira vez na parte 1: um cartão desenhado ensina a vaga (guarda), a seta (antes) e a faixa escura */
  const [ensinar, setEnsinar] = useState(false);
  const ensinou = useRef(false);
  useEffect(() => {
    if (etapa !== 'jogo' || n !== 0 || ensinou.current) return;
    ensinou.current = true;
    setEnsinar(true);
  }, [etapa, n]);
  useEffect(() => {
    if (!ensinar || pausado) return;
    const id = window.setTimeout(() => setEnsinar(false), 3600);
    return () => window.clearTimeout(id);
  }, [ensinar, pausado]);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  // celular deitado (bem mais largo que alto): o mapa à esquerda e o painel do plano à direita
  const raizRef = useRef<HTMLDivElement>(null);
  const [lado, setLado] = useState(false);
  const [altoRaiz, setAltoRaiz] = useState(400);
  useEffect(() => {
    const el = raizRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => {
      if (el.clientWidth <= 0) return;
      setLado(el.clientWidth / Math.max(1, el.clientHeight) > 1.85);
      setAltoRaiz(el.clientHeight);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);

  // (rodada 6) cada parte tem a sua noite: o relógio volta às 21h e só esta parte recomeça à
  // meia-noite. O mapa começa sem as ferramentas desta parte feitas (a parte 2 refaz porta e lanternas).
  const comecarParte = (k: number) => {
    const r = montarRodada(k);
    setN(k);
    setRodada(r);
    setHora(HORA_INICIO);
    setPlano(Array.from({ length: r.vagas }, () => null));
    setCursor(0);
    setFeitos(feitosAoComecar(k));
    setExec(null);
    setResultado(null);
  };

  const naLinha = new Set(plano.filter(Boolean) as Ferramenta[]);
  const completo = rodada.ferramentas.every((f) => naLinha.has(f));
  const travado = !!exec || !!resultado;

  const pegar = (f: Ferramenta) => {
    if (travado) return;
    desbloquear();
    setEnsinar(false);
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
    setEnsinar(false);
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
    setEnsinar(false);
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
      if (n + 1 < PARTES) comecarParte(n + 1);
      else {
        setFeitos(new Set([...feitos, ...rodada.ferramentas]));
        setEtapa('venceu');
      }
    }, n + 1 < PARTES ? 1400 : 1000);
    return () => window.clearTimeout(id);
  }, [resultado, pausado]);
  useEffect(() => {
    if (etapa !== 'venceu' || pausado) return;
    // a festa final inteira (com a parte 3 dando certo) fica em ~2,2 s
    const id = window.setTimeout(() => setEtapa('fim'), 1200);
    return () => window.clearTimeout(id);
  }, [etapa, pausado]);

  const arrumar = () => {
    setExec(null);
    setResultado(null);
    const falhou = exec?.passos[exec.passos.length - 1];
    if (falhou) setCursor(falhou.vaga);
  };
  /** meia-noite: só esta parte recomeça (outra ronda); as partes já prontas ficam prontas */
  const recomecarNoite = () => comecarParte(n);

  // teclado: 1..4 pegam a ficha, setas escolhem a vaga, Delete tira (o Enter fica com os botões)
  useEffect(() => {
    if (etapa !== 'jogo') return;
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = Number(ev.key);
      // a tecla segurada não fica trocando a ficha de vaga
      if (ev.repeat && k >= 1) return;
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
  const posOctavius = exec && alvoAgora ? { x: LUGARES[alvoAgora].x - 7, y: LUGARES[alvoAgora].y + 2 } : exec && passoAgora?.f === 'barril' && guarda === null ? { x: 14, y: 50 } : { x: 6, y: 54 };
  const falhou = exec && !exec.ok ? exec.passos[exec.passos.length - 1] : undefined;
  const relogio = `${String(hora).padStart(2, '0')}:00`;
  const lugaresDaParte = [...new Set([...rodada.guarda.filter(Boolean), ...rodada.ferramentas.map((f) => ALVO[f]).filter(Boolean)] as Ponto[])];

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-sm">
          O PLANO DA NOITE - {n + 1}/{PARTES}
        </p>
        <span className={`inline-flex shrink-0 items-center gap-1 font-pixel text-[10px] lg:text-sm ${hora >= MEIA_NOITE - 1 ? 'text-[#ff7a6a]' : 'text-[#f4e2b4]'}`} aria-label={`São ${relogio}; à meia-noite o Esperança perde a maré`}>
          <Icone nome="lua" className="inline-block w-3.5 align-middle lg:w-5" />
          {relogio}
        </span>
      </div>
      )}
      <Palco lugar={lugar}>
        {/* o porto é à noite (21h): o mesmo cais noturno do guincho, com a corrente ainda fechando o porto */}
        {lugar.startsWith('porto') && (etapa === 'antes' || etapa === 'fim') && <PortoNoite prog={0} afunda={0} t={0} />}
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'venceu') && (
          <div ref={raizRef} className={`absolute inset-0 z-[5] flex gap-1.5 bg-[#2a1a10] p-1.5 pt-10 sm:gap-2 sm:p-2 sm:pt-11 ${lado ? 'flex-row' : 'flex-col'}`} style={{ backgroundImage: 'repeating-linear-gradient(90deg, #2a1a10 0 22px, #301e12 22px 44px)' }}>
            {/* o mapa */}
            <div className="relative min-h-0 flex-1" style={{ containerType: 'size' }}>
              <div className="absolute left-1/2 top-1/2 aspect-[16/10] -translate-x-1/2 -translate-y-1/2" style={{ width: 'min(100cqw, 160cqh)' }}>
                <div className="absolute inset-0 overflow-hidden shadow-[0_4px_0_#140c08]">
                  <MapaPixel feitos={feitosVivos} />
                </div>
                {/* a vela da mesa (é noite), no canto do mapa */}
                <Vela />
                {/* a marca de cada lugar desta parte (o mesmo desenho que aparece embaixo das vagas) */}
                {lugaresDaParte.map((l) => (
                  <span key={l} className="pointer-events-none absolute flex aspect-square w-[6%] -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-[#5a3418] bg-[#f4e2b4]/90" style={{ left: `${LUGARES[l].x}%`, top: `${LUGARES[l].y - 12}%` }} aria-hidden>
                    <Icone nome={ICONE_LUGAR[l]} className="w-[78%]" />
                  </span>
                ))}
                {/* as fichas do plano no mapa: em que vaga cada uma vai (pontinhos); à esquerda do lugar,
                    porque o guarda fica à direita dele (antes, no iPad, ele cobria a chave no depósito) */}
                {!exec &&
                  plano.map((f, v) => {
                    const alvo = f ? ALVO[f] : null;
                    if (!f || !alvo) return null;
                    const mesmos = plano.slice(0, v).filter((g) => g && ALVO[g] === alvo).length;
                    return (
                      <span key={f} className={`pointer-events-none absolute flex -translate-x-1/2 flex-col items-center gap-[2px] border-2 bg-[#f4e2b4] p-[2px] ${v === cursor ? 'border-[#c8962a]' : 'border-[#5a3418]'}`} style={{ left: `${LUGARES[alvo].x - 8 - mesmos * 7}%`, top: `${LUGARES[alvo].y - 17}%`, width: '5.5%' }} aria-hidden>
                        <Ficha f={f} className="w-full" />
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
                {/* a Bússola voando até o Esperança com o recado */}
                {exec && passoAgora?.f === 'ave' && (
                  <span className="pointer-events-none absolute z-[5] w-[7%] -translate-x-1/2 -translate-y-1/2 animate-bounce" style={{ left: `${LUGARES.esperanca.x + 4}%`, top: `${LUGARES.esperanca.y - 22}%` }} aria-hidden>
                    <Retrato quem="gaivota" />
                  </span>
                )}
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

                {ensinar && <EnsinoMesa onFechar={() => setEnsinar(false)} />}
                {resultado === 'parte' && n + 1 < PARTES && (
                  <div className="pointer-events-none absolute inset-0 z-[6] flex flex-col items-center justify-center gap-2 bg-black/35" aria-live="polite">
                    {[
                      [20, 24, 0],
                      [78, 20, 1],
                      [30, 72, 2],
                      [70, 70, 3],
                    ].map(([x, y, k]) => (
                      <span key={k} className="surgir absolute block w-[4%]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${k! * 100}ms` }}>
                        <BrilhoPx cor={k! % 2 ? '#ffffff' : '#7aff8a'} className="pulos-vitoria w-full" />
                      </span>
                    ))}
                    <p className="surgir rounded bg-black/75 px-3 py-1.5 font-pixel text-sm text-[#7aff8a] sm:text-xl" style={{ textShadow: '2px 2px 0 #000' }}>
                      FUNCIONOU!
                    </p>
                  </div>
                )}
                {(etapa === 'venceu' || (resultado === 'parte' && n + 1 >= PARTES)) && (
                  <>
                    {/* a Bússola cruza o mapa levando o plano ao Marco */}
                    <style>{'@keyframes voarMesa { from { left: -10%; top: 30%; } 50% { top: 12%; } to { left: 100%; top: 26%; } }'}</style>
                    <span className="pointer-events-none absolute z-[7] block w-[9%]" style={{ top: '18%', left: '-10%', animation: 'voarMesa 2.2s steps(22) forwards' }} aria-hidden>
                      <Retrato quem="gaivota" />
                    </span>
                    <div className="pointer-events-none absolute inset-0 z-[6] flex flex-col items-center justify-center gap-2 bg-black/30" aria-live="polite">
                      {[
                        [14, 14, 0],
                        [84, 12, 1],
                        [22, 78, 2],
                        [78, 76, 3],
                        [50, 8, 4],
                        [8, 50, 5],
                        [92, 48, 6],
                      ].map(([x, y, k]) => (
                        <span key={k} className="surgir absolute block w-[4.5%]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${k! * 90}ms` }}>
                          <BrilhoPx cor={k! % 2 ? '#ffffff' : '#f2c14e'} className="pulos-vitoria w-full" />
                        </span>
                      ))}
                      <p className="surgir whitespace-nowrap rounded bg-black/80 px-4 py-2 font-pixel text-[#f2c14e]" style={{ textShadow: '3px 3px 0 #000', fontSize: 'clamp(12px, 3.6cqw, 30px)' }}>
                        O PLANO ESTÁ PRONTO!
                      </p>
                      <span className="surgir flex items-center gap-1 rounded bg-black/70 px-2 py-1" style={{ animationDelay: '300ms' }}>
                        {(['chave', 'gota', 'saco', 'ave', 'barril', 'corda', 'corrente'] as Ferramenta[]).map((f) => (
                          <span key={f} className="block w-6 sm:w-10">
                            <Ficha f={f} className="w-full" />
                          </span>
                        ))}
                      </span>
                    </div>
                  </>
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
                      onClick={(ev) => {
                        // clique de dedo/mouse: solta o foco, para as teclas 1-4 e as setas voltarem a valer
                        if (ev.detail > 0) ev.currentTarget.blur();
                        tocarVaga(v);
                      }}
                      disabled={travado}
                      aria-label={`Vaga ${v + 1}${f ? `: ${NOME[f]}` : ' vazia'}${g ? `; o guarda vai estar em ${g}` : '; o guarda longe'}${apagadasEm(plano, v) ? '; lanternas apagadas' : ''}`}
                      aria-pressed={v === cursor}
                      className={`flex flex-col items-center justify-between border-2 p-[3px] ${lado ? (rodada.vagas > 5 ? 'w-[3rem]' : 'w-[3.4rem]') : 'w-[3.1rem] sm:w-[4.6rem] lg:w-[5.4rem]'} ${ruim ? 'border-[#ff5a4a] bg-[#3a1010]' : rodando ? 'border-[#7aff8a] bg-[#1a3a20]' : v === cursor && !exec ? 'border-[#f2c14e] bg-[#f4e2b4]/25' : 'border-[#8a5a2a] bg-[#2a1a10]'}`}
                    >
                      {/* as vagas com as lanternas apagadas (depois do balde): o carvão vai numa delas */}
                      <span className={`mb-[2px] flex h-[0.7rem] w-full items-center justify-center gap-[2px] sm:h-[0.95rem] ${apagadasEm(plano, v) ? 'bg-[#1a2a4a]' : ''}`} aria-hidden>
                        {apagadasEm(plano, v) && <LanternaApagada />}
                      </span>
                      <span className={`flex aspect-square w-[78%] items-center justify-center ${f ? 'bg-[#f4e2b4]' : 'border-2 border-dashed border-[#8a5a2a]'}`}>{f && <Ficha f={f} className="w-[80%]" />}</span>
                      {/* onde o guarda vai estar nesta vaga */}
                      <span className={`mt-[3px] flex w-full items-center justify-center gap-[2px] bg-[#8a1c24]/70 py-[2px] ${ensinar ? 'ensino-pulso' : ''}`}>
                        <Icone nome="olho" className="w-[22%]" />
                        {g ? <Icone nome={ICONE_LUGAR[g]} className="w-[62%]" /> : <span className="block h-[3px] w-[30%] bg-[#f4e2b4]/40" />}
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
                    onClick={(ev) => {
                      if (ev.detail > 0) ev.currentTarget.blur();
                      pegar(f);
                    }}
                    disabled={travado}
                    aria-label={`${NOME[f]}${(rodada.antes[f] ?? []).length ? `; precisa antes: ${(rodada.antes[f] ?? []).map((x) => NOME[x]).join(', ')}` : ''}${f === 'gota' ? `; apaga as lanternas por ${BALDE_DURA} vagas` : ''}`}
                    className={`relative flex flex-col items-center justify-center gap-[2px] border-2 py-[3px] ${lado ? 'min-h-[3.1rem] w-[3.4rem]' : 'w-[3.1rem] sm:w-[4.6rem] lg:w-[5.4rem]'} ${naLinha.has(f) ? 'border-[#5a3418] bg-black/30 opacity-40' : 'border-[#c8962a] bg-[#2a1a10]'}`}
                  >
                    <Ficha f={f} className="w-[56%]" />
                    {/* o que ela precisa antes (desenhado: nada se aprende só errando) */}
                    {(rodada.antes[f] ?? []).length > 0 && (
                      <span className={`flex items-center gap-[2px] bg-black/50 px-[2px] py-[2px] ${ensinar ? 'ensino-pulso' : ''}`} aria-hidden>
                        <SetaAntes />
                        {/* no celular deitado a ficha é estreita: três desenhos vão em 2 x 2 (grandes o bastante para ler) */}
                        <span className={`grid gap-[2px] ${lado && (rodada.antes[f] ?? []).length > 2 ? 'grid-cols-2' : 'grid-flow-col'}`}>
                          {(rodada.antes[f] ?? []).map((x) => (
                            <span key={x} className={`block w-[1.05rem] ${(rodada.antes[f] ?? []).length > 2 ? '' : 'lg:w-[1.45rem]'}`}>
                              <Ficha f={x} className="w-full" />
                            </span>
                          ))}
                        </span>
                      </span>
                    )}
                    {f === 'gota' && (
                      <span className={`flex items-center gap-[2px] bg-[#1a2a4a] px-[3px] py-[2px] ${ensinar ? 'ensino-pulso' : ''}`} aria-hidden>
                        <LanternaApagada />
                        <Pips n={BALDE_DURA} cor="#bfe6ff" />
                      </span>
                    )}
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
            {(resultado === 'falhou' || resultado === 'meia-noite') && falhou && (
              <div className="absolute inset-0 z-[20] flex flex-col items-center justify-center gap-[3cqh] bg-[#140c08] p-3 text-center" style={{ containerType: 'size' }}>
                <p className="font-pixel text-sm text-[#ff7a6a] sm:text-xl">{resultado === 'meia-noite' ? 'MEIA-NOITE!' : falhou.falha === 'cedo' && falhou.f === 'corrente' ? 'O NAVIO SAIU ATRÁS!' : TITULO_FALHA[falhou.falha!]}</p>
                {resultado === 'meia-noite' ? (
                  <span className="flex items-end" style={{ gap: altoRaiz * 0.05 }}>
                    <span className="block" style={{ width: altoRaiz * 0.16 }}>
                      <Icone nome="lua" className="w-full" />
                    </span>
                    <span className="block opacity-50" style={{ width: altoRaiz * 0.2 }}>
                      <Icone nome="barco" className="w-full" />
                    </span>
                  </span>
                ) : null}
                {resultado === 'meia-noite' && <p className="font-pixel text-[9px] text-[#c8b890] sm:text-xs">O NAVIO PARTIU ANTES DO PLANO FICAR PRONTO</p>}
                {resultado === 'meia-noite' ? null : (
                  <DesenhoFalha p={falhou} falta={(rodada.antes[falhou.f] ?? []).find((x) => { const i = plano.indexOf(x); return i < 0 || i > falhou.vaga; })} tam={Math.max(36, altoRaiz * 0.16)} />
                )}
                <p className="flex items-center gap-1 font-pixel text-[10px] text-[#f4e2b4] sm:text-sm">
                  <Icone nome="lua" className="w-4 sm:w-6" />
                  {relogio}
                </p>
                <BotaoDeNovo onClick={resultado === 'meia-noite' ? recomecarNoite : arrumar} rotulo={resultado === 'meia-noite' ? 'TENTAR DE NOVO' : 'ARRUMAR O PLANO'} />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: 1 a {rodada.ferramentas.length} põem a ficha na vaga marcada - setas mudam a vaga - Delete tira</p>}
    </div>
  );
}
