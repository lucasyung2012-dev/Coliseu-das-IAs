import { useEffect, useMemo, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ALCAPAO,
  COLUNAS,
  LARGURA,
  PRATELEIRAS,
  QUEIMA_BRASA,
  RAIO_BRASA,
  VAGAS,
  brasaAvisando,
  fase,
  fogoNa,
  novoJogo,
  ourosSalvos,
  passo,
  queimaEm,
  tremendo,
  type Jogo,
  type TipoLivro,
} from '@/game/historia/minigames/livros';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { DerrotaTreino, VitoriaTreino } from './PixelTreino';

/**
 * A CORRENTE DE LIVROS (refeito em 03/12/2026; era "esconder os livros").
 * O teto pegou fogo e as chamas descem pela estante, cada coluna num ritmo. Toque num livro: o
 * Cassius corre a escada, pega e leva ao alçapão aberto no chão (à direita), onde a Lívia, nos
 * degraus de pedra que descem para as catacumbas, recebe. A brasa cai do teto no livro que você vai
 * buscar (o ponto pisca e a brasa vem caindo). Lógica em game/historia/minigames/livros.ts.
 */
const CORES = ['#a83a2a', '#3a6a9a', '#4a8a3a', '#7a3a8a', '#c8b890', '#2a6a6a'];
// posição na tela (em %): x de 0 a LARGURA; y da lógica cresce para baixo (0 = alto da estante,
// PRATELEIRAS = o chão). Abaixo do chão (CHAO), o alçapão e a escada de pedra.
const ESQ = 7;
const DIR = 93;
const CHAO = 21;
const ALTO = 85;
const px = (x: number) => ESQ + (x / LARGURA) * (DIR - ESQ);
/** a altura na tela (bottom, em %) de um y da lógica */
const py = (y: number) => CHAO + ((PRATELEIRAS - y) / PRATELEIRAS) * (ALTO - CHAO);
const ALTURA_PRAT = (ALTO - CHAO) / PRATELEIRAS;
const ALCAPAO_X = px(ALCAPAO.x);

/** A capa de um livro em pixels (de frente). `jeito` muda o desenho da capa (faixas, fecho, etiqueta). */
function CapaLivro({ tipo, cor, queimado, jeito = 0 }: { tipo: TipoLivro; cor: string; queimado?: boolean; jeito?: number }) {
  const w = tipo === 'tomo' ? 10 : 7;
  const h = tipo === 'tomo' ? 11 : 10;
  if (queimado)
    return (
      <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
        {/* o livro queimado: a capa tostada, o topo comido pelo fogo, brasas nas bordas */}
        <rect x={0} y={2} width={w} height={h - 2} fill="#140c08" />
        <rect x={1} y={3} width={w - 2} height={h - 4} fill="#3a2a22" />
        <rect x={1} y={2} width={2} height={1} fill="#140c08" />
        <rect x={w - 3} y={1} width={2} height={2} fill="#140c08" />
        <rect x={2} y={4} width={2} height={2} fill="#1e1612" />
        <rect x={w - 4} y={6} width={2} height={2} fill="#1e1612" />
        <rect x={1} y={h - 4} width={w - 2} height={1} fill="#4a3a30" />
        <rect x={0} y={3} width={1} height={1} fill="#ff6a2a" />
        <rect x={w - 1} y={5} width={1} height={1} fill="#ff9a3a" />
        <rect x={3} y={2} width={1} height={1} fill="#ff6a2a" />
        <rect x={w - 2} y={h - 3} width={1} height={1} fill="#c8401a" />
        <rect x={2} y={h - 2} width={w - 4} height={1} fill="#140c08" />
      </svg>
    );
  const ouro = tipo === 'ouro';
  const base = ouro ? '#ffd04a' : cor;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
      <rect x={0} y={0} width={w} height={h} fill="#140c08" />
      <rect x={1} y={1} width={w - 2} height={h - 2} fill={base} />
      <rect x={1} y={1} width={1} height={h - 2} fill="#00000040" />
      <rect x={2} y={2} width={w - 4} height={1} fill="#ffffff50" />
      <rect x={2} y={h - 3} width={w - 4} height={1} fill="#00000040" />
      {ouro ? (
        <>
          <rect x={Math.floor(w / 2) - 1} y={4} width={2} height={2} fill="#c0283c" />
          <rect x={Math.floor(w / 2) - 1} y={3} width={2} height={1} fill="#fff6c0" />
        </>
      ) : jeito % 4 === 0 ? (
        <rect x={2} y={4} width={w - 4} height={2} fill="#00000033" />
      ) : jeito % 4 === 1 ? (
        <>
          {/* duas faixas douradas */}
          <rect x={1} y={2} width={w - 2} height={1} fill="#d8b04a" />
          <rect x={1} y={h - 3} width={w - 2} height={1} fill="#d8b04a" />
          <rect x={Math.floor(w / 2) - 1} y={4} width={2} height={2} fill="#f0e0b0" />
        </>
      ) : jeito % 4 === 2 ? (
        <>
          {/* etiqueta clara com "letras" */}
          <rect x={2} y={3} width={w - 4} height={3} fill="#e8dcb8" />
          <rect x={3} y={4} width={w - 6} height={1} fill="#5a4030" />
        </>
      ) : (
        <>
          {/* fecho de metal na borda */}
          <rect x={w - 2} y={4} width={2} height={2} fill="#b8b8c0" />
          <rect x={2} y={h - 4} width={w - 5} height={1} fill="#ffffff30" />
        </>
      )}
      {tipo === 'tomo' && <rect x={w - 2} y={1} width={1} height={h - 2} fill="#d8c8a0" />}
    </svg>
  );
}

/** A textura do fogo (um ladrilho de pixels que sobe). */
const BRASAS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'><rect width='8' height='8' fill='#d8380c'/><rect x='1' y='0' width='1' height='2' fill='#ff7a1a'/><rect x='5' y='1' width='2' height='1' fill='#ff9a2a'/><rect x='3' y='3' width='1' height='2' fill='#ff7a1a'/><rect x='0' y='5' width='2' height='1' fill='#ff9a2a'/><rect x='6' y='4' width='1' height='2' fill='#ffb03a'/><rect x='4' y='6' width='2' height='1' fill='#ff7a1a'/><rect x='2' y='7' width='1' height='1' fill='#b8280a'/><rect x='7' y='7' width='1' height='1' fill='#b8280a'/></svg>`,
)}")`;

/** O fogo de uma coluna: o corpo de brasas, as línguas de fogo em camadas (vermelho, laranja,
 * amarelo e a ponta branca) e as fagulhas que escapam. `deCima`: o fogo que desce do teto (as
 * línguas lambem para baixo e as fagulhas caem). */
function FogoColuna({ col, alto, t, cheio = false, deCima = false }: { col: number; alto: number; t: number; cheio?: boolean; deCima?: boolean }) {
  const dentes = 12;
  const esq = cheio || col === 0 ? 0 : px((col * LARGURA) / COLUNAS);
  const dir = cheio || col === COLUNAS - 1 ? 100 : px(((col + 1) * LARGURA) / COLUNAS);
  const q = Math.floor(t * 12);
  const ruido = (k: number, s: number) => {
    const v = Math.sin(k * 12.9898 + s * 78.233 + col * 3.1) * 43758.5453;
    return v - Math.floor(v);
  };
  return (
    <div className={`pointer-events-none absolute ${deCima ? 'top-0' : 'bottom-0'}`} style={{ left: `${esq}%`, width: `${dir - esq}%`, height: `${alto}%`, transform: deCima ? 'scaleY(-1)' : undefined }}>
      <div className="absolute inset-0" style={{ backgroundImage: BRASAS, backgroundSize: '24px 24px', backgroundPositionY: `${-(q % 8) * 3}px`, backgroundPositionX: `${col * 7}px`, imageRendering: 'pixelated' }} />
      {/* embaixo, o braseiro mais quente */}
      <div className="absolute inset-x-0 bottom-0 h-[18%] bg-[#ffb03a]" />
      <div className="absolute inset-x-0 bottom-[18%] h-[8%] bg-[#ff7a1a]" />
      <svg viewBox={`0 0 ${dentes * 4} 16`} preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-x-0 bottom-[calc(100%-2px)] block h-[clamp(18px,8vh,52px)] w-full" aria-hidden>
        {Array.from({ length: dentes }, (_, k) => {
          const h = 5 + Math.floor(ruido(k, q) * 8 + Math.sin(t * 7 + k) * 2);
          const x = k * 4;
          return (
            <g key={k}>
              <rect x={x} y={16 - h} width={4} height={h} fill="#e8400e" />
              <rect x={x + 1} y={16 - h + 2} width={2} height={Math.max(0, h - 2)} fill="#ff8a1a" />
              <rect x={x + 1} y={16 - Math.max(1, h - 5)} width={2} height={Math.max(1, h - 5)} fill="#ffd04a" />
              {h > 10 && <rect x={x + 1} y={16 - h + 2} width={1} height={1} fill="#fff6c0" />}
              {/* um pedacinho de chama solto em cima */}
              {ruido(k, q + 5) > 0.7 && <rect x={x + 1} y={Math.max(0, 16 - h - 3)} width={2} height={2} fill="#ff8a1a" />}
            </g>
          );
        })}
      </svg>
      {/* as fagulhas */}
      {[0, 1, 2, 3].map((k) => {
        const fase = (t * 0.7 + k * 0.27 + col * 0.13) % 1;
        return <span key={k} className="absolute block h-[4px] w-[4px] bg-[#ffd04a]" style={{ left: `${10 + ((k * 23 + col * 17) % 80)}%`, bottom: `calc(100% + ${Math.round(fase * 70)}px)`, opacity: fase < 0.8 ? 1 : 0 }} />;
      })}
    </div>
  );
}

/** A madeira do fundo da estante: tábuas em pé, com veios e nós. */
const TABUAS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' shape-rendering='crispEdges'><rect width='16' height='16' fill='#3a2416'/><rect x='0' y='0' width='1' height='16' fill='#24160c'/><rect x='8' y='0' width='1' height='16' fill='#2a1a0e'/><rect x='1' y='0' width='1' height='16' fill='#44291a'/><rect x='9' y='0' width='1' height='16' fill='#44291a'/><rect x='3' y='2' width='1' height='5' fill='#33200f'/><rect x='5' y='9' width='1' height='6' fill='#33200f'/><rect x='12' y='1' width='1' height='4' fill='#33200f'/><rect x='13' y='8' width='1' height='7' fill='#33200f'/><rect x='11' y='11' width='2' height='2' fill='#2a1a0e'/><rect x='4' y='12' width='1' height='1' fill='#4a2e1c'/></svg>`,
)}")`;

/** A pedra da fundação, debaixo do chão de tábuas: blocos em fiadas desencontradas. */
const PEDRAS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 8' shape-rendering='crispEdges'><rect width='16' height='8' fill='#3a3432'/><rect x='0' y='0' width='16' height='1' fill='#221e1c'/><rect x='0' y='4' width='16' height='1' fill='#221e1c'/><rect x='7' y='1' width='1' height='3' fill='#221e1c'/><rect x='3' y='5' width='1' height='3' fill='#221e1c'/><rect x='12' y='5' width='1' height='3' fill='#221e1c'/><rect x='1' y='1' width='5' height='1' fill='#4a4442'/><rect x='9' y='1' width='5' height='1' fill='#4a4442'/><rect x='5' y='5' width='6' height='1' fill='#4a4442'/><rect x='10' y='2' width='1' height='1' fill='#2e2826'/></svg>`,
)}")`;

/** A vitória: luz de tocha subindo pelo alçapão aberto e a Lívia descendo os degraus com os livros
 * (o próximo quadro da história é "Desce comigo"). */
function CenaDescendo({ t }: { t: number }) {
  const q = Math.floor(t * 6) % 2;
  return (
    <div className="pointer-events-none absolute z-[4] -translate-x-1/2" style={{ left: `${ALCAPAO_X}%`, bottom: 0, height: `${CHAO + 1}%`, width: '13%' }} aria-hidden>
      {/* a luz da tocha lá embaixo, piscando */}
      <span className="absolute inset-x-[15%] bottom-0 block h-[40%]" style={{ background: q ? '#ff9a2a55' : '#ffb03a44' }} />
      {/* os livros passando de mão em mão, um degrau abaixo do outro */}
      {[0, 1, 2].map((k) => (
        <span key={k} className="absolute block w-[18%] bg-[#ffd04a]" style={{ left: `${20 + k * 22}%`, bottom: `${55 - k * 18}%`, aspectRatio: '7 / 10', boxShadow: '0 0 0 2px #6a4a10' }} />
      ))}
    </div>
  );
}

/** Coisas que não são livros, nos vãos das prateleiras: rolos de pergaminho e uma ânfora. */
function Enfeite({ tipo }: { tipo: number }) {
  if (tipo % 3 === 0)
    return (
      <svg viewBox="0 0 12 6" shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
        {/* dois rolos deitados, um em cima do outro */}
        <rect x={1} y={3} width={10} height={3} fill="#140c08" />
        <rect x={2} y={3} width={8} height={2} fill="#e0cc9a" />
        <rect x={2} y={3} width={8} height={1} fill="#f4e6c0" />
        <rect x={1} y={3} width={1} height={2} fill="#a88a5a" />
        <rect x={10} y={3} width={1} height={2} fill="#a88a5a" />
        <rect x={5} y={3} width={1} height={2} fill="#a83a2a" />
        <rect x={3} y={0} width={7} height={3} fill="#140c08" />
        <rect x={4} y={0} width={5} height={2} fill="#d4bc86" />
        <rect x={4} y={0} width={5} height={1} fill="#ecdab0" />
        <rect x={3} y={0} width={1} height={2} fill="#a88a5a" />
        <rect x={9} y={0} width={1} height={2} fill="#a88a5a" />
      </svg>
    );
  if (tipo % 3 === 1)
    return (
      <svg viewBox="0 0 8 10" shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
        {/* uma ânfora de barro */}
        <rect x={3} y={0} width={2} height={1} fill="#140c08" />
        <rect x={2} y={1} width={4} height={1} fill="#140c08" />
        <rect x={3} y={1} width={2} height={2} fill="#b8582a" />
        <rect x={1} y={3} width={6} height={5} fill="#140c08" />
        <rect x={2} y={3} width={4} height={5} fill="#c8683a" />
        <rect x={2} y={3} width={1} height={4} fill="#e08a50" />
        <rect x={2} y={5} width={4} height={1} fill="#3a1a0e" />
        <rect x={2} y={8} width={4} height={1} fill="#140c08" />
        <rect x={3} y={8} width={2} height={1} fill="#8a4020" />
        <rect x={3} y={9} width={2} height={1} fill="#140c08" />
      </svg>
    );
  return (
    <svg viewBox="0 0 10 6" shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
      {/* um rolo aberto com o selo */}
      <rect x={0} y={2} width={10} height={4} fill="#140c08" />
      <rect x={1} y={3} width={8} height={2} fill="#e8d6a8" />
      <rect x={2} y={3} width={5} height={1} fill="#8a7050" />
      <rect x={0} y={1} width={2} height={5} fill="#140c08" />
      <rect x={0} y={2} width={1} height={3} fill="#c8aa70" />
      <rect x={8} y={1} width={2} height={5} fill="#140c08" />
      <rect x={9} y={2} width={1} height={3} fill="#c8aa70" />
      <rect x={6} y={4} width={2} height={1} fill="#c0283c" />
    </svg>
  );
}

/** A brasa que caiu e fica queimando na prateleira um instante (chamas de pixel). */
function BrasaQueimando({ t, resta }: { t: number; resta: number }) {
  const q = Math.floor(t * 14);
  return (
    <svg viewBox="0 0 12 8" shapeRendering="crispEdges" className="block h-full w-full" style={{ opacity: resta < 0.25 ? 0.5 : 1 }} aria-hidden>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const h = 3 + ((q + k * 5) % 4) + (k === 2 || k === 3 ? 1 : 0);
        return (
          <g key={k}>
            <rect x={k * 2} y={8 - h} width={2} height={h} fill="#e8400e" />
            <rect x={k * 2} y={8 - Math.max(1, h - 2)} width={2} height={Math.max(1, h - 2)} fill="#ff8a1a" />
            <rect x={k * 2 + (k % 2)} y={8 - Math.max(1, h - 4)} width={1} height={Math.max(1, h - 4)} fill="#ffd04a" />
          </g>
        );
      })}
      <rect x={0} y={7} width={12} height={1} fill="#ffb03a" />
    </svg>
  );
}

type Causa = 'brasa' | 'ouro' | 'demais';

/** As dicas do "perdeu", desenhadas (uma para cada jeito de perder). */
function DicaDesenhada({ causa }: { causa: Causa }) {
  const prat = (bottom: string) => <div className="absolute inset-x-0 h-[5%] bg-[#7a4a26]" style={{ bottom }} />;
  const livro = (left: string, bottom: string, tipo: TipoLivro, cor: string, queimado = false) => (
    <div className="absolute h-[22%] w-[11%]" style={{ left, bottom }}>
      <CapaLivro tipo={tipo} cor={cor} queimado={queimado} />
    </div>
  );
  const fogo = (left: string, width: string, height: string) => (
    <div className="absolute top-0" style={{ left, width, height }}>
      <FogoColuna col={0} alto={100} t={0.4} cheio deCima />
    </div>
  );
  const quadro = 'relative h-[min(40cqh,30cqw)] w-[min(56cqh,42cqw)] overflow-hidden bg-[#3a2416]';
  if (causa === 'brasa')
    return (
      <div className={quadro} aria-label="Saia do ponto que pisca: a brasa cai ali">
        {prat('8%')}
        {prat('52%')}
        <div className="piscar absolute bottom-[13%] left-[30%] h-[38%] w-[40%] border-[3px] border-[#ff6a3a] bg-[#ff5a28]/30" />
        <div className="absolute bottom-[13%] left-[64%] w-[16%]">
          <Retrato quem="cassius" />
        </div>
        <div className="absolute left-[42%] top-[6%] w-[16%]">
          <Icone nome="brasa" className="w-full" />
        </div>
        <svg viewBox="0 0 7 5" shapeRendering="crispEdges" className="absolute bottom-[30%] left-[50%] w-[12%]" aria-hidden>
          <rect x={4} y={0} width={1} height={5} fill="#4ad46a" />
          <rect x={5} y={1} width={1} height={3} fill="#4ad46a" />
          <rect x={6} y={2} width={1} height={1} fill="#4ad46a" />
          <rect x={0} y={2} width={4} height={1} fill="#4ad46a" />
        </svg>
      </div>
    );
  if (causa === 'ouro')
    return (
      <div className={quadro} aria-label="Salve os livros dourados antes de o fogo chegar neles">
        {prat('8%')}
        {prat('52%')}
        {livro('16%', '57%', 'normal', '#a83a2a', true)}
        {livro('62%', '57%', 'ouro', '', true)}
        {livro('16%', '13%', 'normal', '#3a6a9a')}
        {livro('62%', '13%', 'ouro', '')}
        {fogo('50%', '50%', '50%')}
        {fogo('0%', '50%', '40%')}
        <div className="marchar absolute bottom-[30%] right-[6%] w-[16%]">
          <Icone nome="mao" className="w-full" />
        </div>
      </div>
    );
  return (
    <div className={quadro} aria-label="Pegue primeiro os livros da coluna onde o fogo desce mais rápido">
      {prat('8%')}
      {prat('40%')}
      {prat('72%')}
      {livro('10%', '45%', 'normal', '#3a6a9a')}
      {livro('42%', '45%', 'normal', '#4a8a3a')}
      {livro('74%', '13%', 'normal', '#a83a2a')}
      {livro('74%', '77%', 'normal', '#7a3a8a', true)}
      {livro('74%', '45%', 'normal', '#c8b890', true)}
      {fogo('0%', '34%', '14%')}
      {fogo('34%', '32%', '10%')}
      {fogo('66%', '34%', '62%')}
      <div className="marchar absolute bottom-[34%] right-[4%] w-[15%]">
        <Icone nome="mao" className="w-full" />
      </div>
    </div>
  );
}

const TITULO: Record<Causa, string> = { brasa: 'A BRASA PEGOU!', ouro: 'UM DOURADO QUEIMOU!', demais: 'QUEIMOU LIVRO DEMAIS!' };
const LINHA: Record<Causa, string> = {
  brasa: 'Saia do ponto que pisca.',
  ouro: 'Salve os dourados antes do fogo.',
  demais: 'Primeiro, a coluna onde o fogo desce mais rápido.',
};

export function CorrenteLivros({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois?: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'ganhou' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const escolha = useRef<number | null>(null);
  const pausado = usePausado();
  const livros = jogo.estante.livros;
  /** O livro que a mão mostra no começo: o que o fogo alcança primeiro. */
  const dica = useMemo(() => [...livros].sort((a, b) => queimaEm(jogo.estante, a) - queimaEm(jogo.estante, b))[0]!, [jogo.estante]);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, escolha.current, dt);
      escolha.current = null;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'pegou') tocar('pagina');
        if (av.tipo === 'salvou') tocar('selecionar');
        if (av.tipo === 'queimou') tocar('falha');
        if (av.tipo === 'ai') tocar('dano');
        if (av.tipo === 'brasa') tocar('catapulta');
        if (av.tipo === 'fase') tocar('fase');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('ganhou');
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
  const e = j.estante;
  const mira = etapa === 'jogo' ? brasaAvisando(j) : null;
  const aviso = mira && !mira.caiu ? mira : null;
  const caida = mira && mira.caiu ? mira : null;
  /** quanto a brasa que avisa já caiu (0 = no teto, 1 = chegando no ponto) */
  const queda = aviso ? Math.min(1, Math.max(0, (j.t - aviso.de) / Math.max(0.1, aviso.cai - aviso.de))) : 0;
  const recente = (tipo: string, s: number) => j.avisos.find((a) => a.tipo === tipo && j.t - a.t < s);
  const ai = recente('ai', 0.6);
  const novaFase = etapa === 'jogo' ? recente('fase', 1.4) : undefined;
  const faseAgora = fase(j.t);
  /** Os vãos das prateleiras (sem livro) ganham enfeites. */
  const enfeites = useMemo(
    () =>
      Array.from({ length: PRATELEIRAS }, (_, r) => VAGAS.filter((v) => !livros.some((l) => l.r === r && Math.abs(l.c - v) < 0.6)).map((c, k) => ({ r, c, tipo: r * 2 + k + livros.length }))).flat(),
    [livros],
  );
  const ouroPerdido = j.perdidos.some((id) => livros[id]!.tipo === 'ouro');
  const carregando = j.carregando !== null ? livros[j.carregando]! : null;
  const andando = j.alvo !== null || j.carregando !== null;
  const causa: Causa = j.vidas <= 0 ? 'brasa' : ouroPerdido ? 'ouro' : 'demais';
  const naTela = etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou';

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="font-pixel text-[10px] text-[#ffb84a] sm:text-[11px] lg:text-[14px]">
          SALVOS {j.salvos.length}/{e.meta}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Livros dourados salvos: ${ourosSalvos(j)} de 3`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={`inline-block h-5 w-[15px] lg:h-6 lg:w-[18px] ${k < ourosSalvos(j) ? '' : 'opacity-30 grayscale'}`}>
              <CapaLivro tipo="ouro" cor="" />
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-0.5" aria-label={`Fogo: fase ${faseAgora} de 3`}>
          {[1, 2, 3].map((k) => (
            <span key={k} className={k <= faseAgora ? '' : 'opacity-25 grayscale'}>
              <Icone nome="fogo" className="inline-block w-4 align-middle lg:w-5" />
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de 3`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle lg:w-5" />
            </span>
          ))}
        </span>
      </div>
      )}
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {naTela && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: '#1c1210', containerType: 'size' }}>
            {/* a estante: fundo de madeira, as três colunas e as prateleiras */}
            <div className="absolute" style={{ left: `${ESQ - 2}%`, right: `${100 - DIR - 2}%`, bottom: `${CHAO}%`, top: `${100 - ALTO}%`, backgroundImage: TABUAS, backgroundSize: '40px 40px', imageRendering: 'pixelated', boxShadow: 'inset 0 0 0 3px #22140c, inset 0 10px 0 #1c100a' }} />
            {/* a cornija entalhada no alto da estante */}
            <div className="absolute" style={{ left: `${ESQ - 3}%`, right: `${100 - DIR - 3}%`, bottom: `${ALTO - 0.5}%`, height: '3%', background: '#8a5a2a', boxShadow: 'inset 0 2px 0 #b07a3e, inset 0 -3px 0 #4a2a14, 0 0 0 2px #22140c', backgroundImage: 'repeating-linear-gradient(to right, transparent 0 10px, #5a3418 10px 14px)', backgroundSize: '100% 40%', backgroundRepeat: 'no-repeat', backgroundPosition: 'bottom' }} aria-hidden />
            {/* as laterais e as divisórias, com luz numa borda */}
            {[0, 1, 2, 3].map((k) => {
              const borda = k === 0 || k === 3;
              const x = k === 0 ? ESQ - 2 : k === 3 ? DIR + 2 : px((k * LARGURA) / COLUNAS);
              const w = borda ? 1.8 : 1.2;
              return <div key={k} className="absolute bg-[#6a3e1c]" style={{ left: `${x - w / 2}%`, width: `${w}%`, bottom: `${CHAO}%`, top: `${100 - ALTO}%`, boxShadow: 'inset 2px 0 0 #9a6a34, inset -2px 0 0 #3a2010, 0 0 0 1px #22140c' }} aria-hidden />;
            })}
            {Array.from({ length: PRATELEIRAS - 1 }, (_, r) => (
              <div key={r} className="absolute" style={{ left: `${ESQ - 2}%`, right: `${100 - DIR - 2}%`, bottom: `${py(r + 1) - 1}%`, height: '2%', background: '#7a4a26', boxShadow: 'inset 0 2px 0 #a8743a, 0 3px 0 #22140c' }} aria-hidden />
            ))}
            {/* o chão do salão (tábuas) e, por baixo, a pedra da fundação */}
            <div className="absolute inset-x-0 bottom-0" style={{ height: `${CHAO - 2.5}%`, backgroundImage: PEDRAS, backgroundSize: '48px 24px', imageRendering: 'pixelated' }} aria-hidden />
            <div className="absolute inset-x-0" style={{ bottom: `${CHAO - 2.5}%`, height: '3.5%', background: '#7a4a26', boxShadow: 'inset 0 3px 0 #a8743a, inset 0 -3px 0 #4a2a14' }} aria-hidden />
            {/* o alçapão aberto no chão: o buraco, os degraus de pedra descendo para as catacumbas e a tampa deitada */}
            <div className="absolute -translate-x-1/2 overflow-hidden bg-[#060404]" style={{ left: `${ALCAPAO_X}%`, bottom: 0, height: `${CHAO + 1}%`, width: '13%', boxShadow: 'inset 3px 0 0 #22140c, inset -3px 0 0 #22140c' }} aria-hidden>
              <svg viewBox="0 0 26 20" preserveAspectRatio="none" shapeRendering="crispEdges" className="absolute inset-0 block h-full w-full">
                {[0, 1, 2, 3, 4].map((k) => (
                  <g key={k}>
                    <rect x={k * 5} y={4 + k * 4} width={26 - k * 5} height={4} fill={k % 2 ? '#4a4040' : '#545050'} />
                    <rect x={k * 5} y={4 + k * 4} width={26 - k * 5} height={1} fill="#7a7068" />
                    <rect x={k * 5} y={4 + k * 4} width={1} height={4} fill="#2a2424" />
                  </g>
                ))}
              </svg>
            </div>
            <div className="absolute" style={{ left: `${ALCAPAO_X - 6.5 - 11}%`, bottom: `${CHAO - 0.5}%`, width: '11%', height: '2.2%', background: '#8a5a2a', boxShadow: 'inset 0 -3px 0 #5a3418, inset 0 2px 0 #b07a3e, 0 0 0 2px #22140c' }} aria-hidden>
              <span className="absolute left-[18%] top-0 block h-full w-[8%] bg-[#3a2416]" />
              <span className="absolute right-[18%] top-0 block h-full w-[8%] bg-[#3a2416]" />
            </div>
            {/* a Lívia nos degraus, com metade do corpo para fora do alçapão, recebendo os livros */}
            <div className="absolute -translate-x-1/2" style={{ left: `${ALCAPAO_X + 4.5}%`, bottom: `${CHAO - 11}%`, width: 'min(5.5cqw, 11cqh)' }} aria-hidden>
              <div className={etapa === 'ganhou' ? 'pulos-vitoria' : ''}>
                <Retrato quem="livia" espelhar />
              </div>
            </div>
            {/* os enfeites nos vãos (não são livros: não dá para pegar) */}
            {enfeites.map((f) => (
              <div key={`${f.r}-${f.c}`} className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${px(f.c)}%`, bottom: `${py(f.r + 1) + 1}%`, height: `${ALTURA_PRAT * (f.tipo % 3 === 1 ? 0.55 : 0.32)}%`, aspectRatio: f.tipo % 3 === 0 ? '12 / 6' : f.tipo % 3 === 1 ? '8 / 10' : '10 / 6', opacity: 0.9 }} aria-hidden>
                <Enfeite tipo={f.tipo} />
              </div>
            ))}
            {/* a brasa que vai cair: o ponto pisca e a brasa vem caindo do teto até ele */}
            {aviso && (
              <>
                <div className="piscar absolute -translate-x-1/2" style={{ left: `${px(aviso.c)}%`, bottom: `${py(aviso.r + 1)}%`, width: `${((RAIO_BRASA * 2) / LARGURA) * (DIR - ESQ)}%`, height: `${ALTURA_PRAT}%`, background: 'rgba(255,90,40,0.35)', boxShadow: 'inset 0 0 0 3px #ff6a3a' }} aria-hidden />
                <div className="pointer-events-none absolute z-[8] -translate-x-1/2 -translate-y-full" style={{ left: `${px(aviso.c)}%`, top: `${queda * (100 - py(aviso.r) + ALTURA_PRAT * 0.4)}%` }} aria-hidden>
                  {/* o rastro de fagulhas atrás dela */}
                  <span className="absolute left-1/2 block h-[6px] w-[6px] -translate-x-1/2 bg-[#ff9a2a]" style={{ bottom: '100%' }} />
                  <span className="absolute left-1/2 block h-[4px] w-[4px] -translate-x-1/2 bg-[#ffd04a]" style={{ bottom: 'calc(100% + 10px)', opacity: 0.8 }} />
                  <Icone nome="brasa" className="block w-7 sm:w-8 lg:w-11" />
                </div>
              </>
            )}
            {/* a brasa caída: fica queimando ali um instante */}
            {caida && (
              <div className="pointer-events-none absolute z-[3] -translate-x-1/2" style={{ left: `${px(caida.c)}%`, bottom: `${py(caida.r + 1) + 0.5}%`, width: `${((RAIO_BRASA * 2) / LARGURA) * (DIR - ESQ)}%`, height: `${ALTURA_PRAT * 0.7}%` }}>
                <BrasaQueimando t={j.t} resta={caida.cai + QUEIMA_BRASA - j.t} />
              </div>
            )}
            {/* o fogo aperta: a sala inteira brilha laranja um instante (sem tapar os livros) */}
            {novaFase && <div className="piscar pointer-events-none absolute inset-0 z-[7]" style={{ boxShadow: 'inset 0 0 0 6px #ff7a1a, inset 0 0 0 12px #c8401a80' }} aria-hidden />}
            {/* a escada de correr (anda com o Cassius) */}
            <div className="absolute" style={{ left: `${px(Math.min(j.x, LARGURA - 0.3))}%`, bottom: `${CHAO}%`, top: `${100 - ALTO}%`, width: '4.5%', transform: 'translateX(-50%)', borderLeft: '4px solid #a8743a', borderRight: '4px solid #a8743a', backgroundImage: 'repeating-linear-gradient(to top, transparent 0 9%, #a8743a 9% 12%)' }} />
            {/* os livros (o botão é largo: o dedo acerta fácil) */}
            {livros.map((l) => {
              const salvo = j.salvos.includes(l.id);
              const perdido = j.perdidos.includes(l.id);
              const levado = j.carregando === l.id;
              if (salvo || levado) return null;
              const treme = !perdido && tremendo(e, l, j.t);
              const alvo = j.alvo === l.id;
              const cor = CORES[l.id % CORES.length]!;
              return (
                <button
                  key={l.id}
                  type="button"
                  disabled={perdido || etapa !== 'jogo'}
                  aria-label={`${l.tipo === 'ouro' ? 'Livro dourado' : l.tipo === 'tomo' ? 'Tomo pesado' : 'Livro'} na prateleira ${l.r + 1}`}
                  onPointerDown={(ev) => {
                    ev.preventDefault();
                    desbloquear();
                    escolha.current = l.id;
                  }}
                  onClick={() => (escolha.current = l.id)}
                  className="absolute flex -translate-x-1/2 items-end justify-center"
                  style={{ left: `${px(l.c)}%`, bottom: `${py(l.r + 1) + 0.5}%`, width: '15%', height: `${ALTURA_PRAT * 0.98}%`, touchAction: 'none' }}
                >
                  <span
                    className={`relative block ${treme ? 'lutando' : ''}`}
                    style={{ height: l.tipo === 'tomo' ? '86%' : l.tipo === 'ouro' ? '80%' : `${70 + (l.id % 3) * 6}%`, aspectRatio: l.tipo === 'tomo' ? '10 / 11' : '7 / 10', outline: alvo ? '3px solid #ffffff' : undefined, outlineOffset: 1 }}
                  >
                    <CapaLivro tipo={l.tipo} cor={cor} queimado={perdido} jeito={l.id * 7 + l.r} />
                    {/* fumaça subindo do livro queimado */}
                    {perdido &&
                      [0, 1].map((k) => {
                        const f = (j.t * 0.6 + k * 0.5 + l.id * 0.17) % 1;
                        return <span key={k} className="absolute block aspect-square w-[22%] bg-[#6a5a54]" style={{ left: `${30 + k * 25 + Math.round(Math.sin(f * 6) * 2) * 6}%`, bottom: `${100 + Math.round(f * 6) * 12}%`, opacity: f < 0.7 ? 0.7 : 0.3 }} />;
                      })}
                    {l.tipo === 'ouro' && !perdido && (
                      <>
                        <span className="brilho-x absolute -left-[22%] top-[8%] block h-[12%] w-[16%] bg-[#fff6c0]" />
                        <span className="brilho-x absolute -right-[22%] top-[50%] block h-[12%] w-[16%] bg-[#fff6c0]" style={{ animationDelay: '0.8s' }} />
                      </>
                    )}
                  </span>
                </button>
              );
            })}
            {/* o fogo descendo do teto, cada coluna no seu ritmo */}
            {Array.from({ length: COLUNAS }, (_, col) => (
              <FogoColuna key={col} col={col} t={j.t} deCima alto={Math.max(100 - ALTO + 2, 100 - py(fogoNa(e, col, j.t) - 0.5))} />
            ))}
            {/* o Cassius na escada (no alçapão, ele desce um degrau para entregar o livro) */}
            <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${px(Math.min(j.x, LARGURA - 0.3))}%`, bottom: `${Math.max(CHAO - ALTURA_PRAT * 0.3, py(j.y) - ALTURA_PRAT * 0.5)}%`, width: '6%', minWidth: '2.1rem' }} aria-hidden>
              <div className={andando ? 'marchar' : ''}>
                <Retrato quem="cassius" />
              </div>
              {carregando && (
                <span className="absolute left-1/2 top-[-22%] block -translate-x-1/2" style={{ width: carregando.tipo === 'tomo' ? '62%' : '46%', aspectRatio: carregando.tipo === 'tomo' ? '10 / 11' : '7 / 10' }}>
                  <CapaLivro tipo={carregando.tipo} cor={CORES[carregando.id % CORES.length]!} jeito={carregando.id * 7 + carregando.r} />
                </span>
              )}
            </div>
            {/* a dica do começo, sem texto: a mão toca no livro que o fogo alcança primeiro */}
            {etapa === 'jogo' && j.salvos.length === 0 && j.carregando === null && j.alvo === null && (
              <div className="pointer-events-none absolute z-[6] -translate-x-1/2" style={{ left: `${px(dica.c) + 3}%`, bottom: `${py(dica.r + 1) - ALTURA_PRAT * 0.3}%`, width: '5%', minWidth: '1.8rem' }} aria-hidden>
                <div className="marchar">
                  <Icone nome="mao" className="w-full" />
                </div>
              </div>
            )}
            {/* ganhou: o alçapão aberto visto em corte, a Lívia descendo a escada de pedra com os livros, o Cassius em cima */}
            {etapa === 'ganhou' && <CenaDescendo t={j.t} />}
            {etapa === 'ganhou' && (
              <VitoriaTreino titulo="SALVOS!" cor="#ffd04a" ms={1800} onFim={() => (depois?.length ? setEtapa('fim') : onFim())}>
                {/* os livros salvos, empilhados, com os três dourados na frente */}
                <span className="surgir flex items-end gap-[0.6cqw] bg-[#1c1210]/90 px-[2cqw] py-[1.5cqh]" style={{ boxShadow: '0 0 0 3px #7a4a26' }}>
                  {j.salvos
                    .filter((id) => livros[id]!.tipo !== 'ouro')
                    .map((id, k) => (
                      <span key={id} className="block w-[min(2.6cqw,4.4cqh)]" style={{ aspectRatio: livros[id]!.tipo === 'tomo' ? '10 / 11' : '7 / 10', marginBottom: k % 2 ? '0.4cqh' : 0 }}>
                        <CapaLivro tipo={livros[id]!.tipo} cor={CORES[id % CORES.length]!} jeito={id * 7 + livros[id]!.r} />
                      </span>
                    ))}
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="pulos-vitoria block w-[min(5cqw,8cqh)]" style={{ animationDelay: `${k * 0.12}s`, aspectRatio: '7 / 10' }}>
                      <CapaLivro tipo="ouro" cor="" />
                    </span>
                  ))}
                </span>
              </VitoriaTreino>
            )}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo={TITULO[causa]}
                linha={LINHA[causa]}
                desenho={<DicaDesenhada causa={causa} />}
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
        {etapa === 'fim' && depois && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}

