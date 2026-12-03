import { useEffect, useMemo, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ALCAPAO,
  COLUNAS,
  LARGURA,
  PRATELEIRAS,
  RAIO_BRASA,
  brasaAvisando,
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
 * Toque num livro: o Cassius corre a escada, pega e leva ao alçapão (no alto, à direita), onde a
 * Lívia recebe. O fogo sobe de baixo, cada coluna da estante num ritmo; a brasa mira o livro que
 * você vai buscar (o ponto pisca antes). Lógica em game/historia/minigames/livros.ts.
 */
const CORES = ['#a83a2a', '#3a6a9a', '#4a8a3a', '#7a3a8a', '#c8b890', '#2a6a6a'];
// posição na tela (em %): x de 0 a LARGURA, y de 0 (chão) a ALCAPAO.y
const ESQ = 7;
const DIR = 93;
const BAIXO = 11;
const ALTO = 84;
const px = (x: number) => ESQ + (x / LARGURA) * (DIR - ESQ);
const py = (y: number) => BAIXO + (y / ALCAPAO.y) * (ALTO - BAIXO);
const ALTURA_PRAT = (1 / ALCAPAO.y) * (ALTO - BAIXO);

/** A capa de um livro em pixels (de frente). */
function CapaLivro({ tipo, cor, queimado }: { tipo: TipoLivro; cor: string; queimado?: boolean }) {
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
      ) : (
        <rect x={2} y={4} width={w - 4} height={2} fill="#00000033" />
      )}
      {tipo === 'tomo' && <rect x={w - 2} y={1} width={1} height={h - 2} fill="#d8c8a0" />}
    </svg>
  );
}

/** A textura do fogo (um ladrilho de pixels que sobe). */
const BRASAS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'><rect width='8' height='8' fill='#d8380c'/><rect x='1' y='0' width='1' height='2' fill='#ff7a1a'/><rect x='5' y='1' width='2' height='1' fill='#ff9a2a'/><rect x='3' y='3' width='1' height='2' fill='#ff7a1a'/><rect x='0' y='5' width='2' height='1' fill='#ff9a2a'/><rect x='6' y='4' width='1' height='2' fill='#ffb03a'/><rect x='4' y='6' width='2' height='1' fill='#ff7a1a'/><rect x='2' y='7' width='1' height='1' fill='#b8280a'/><rect x='7' y='7' width='1' height='1' fill='#b8280a'/></svg>`,
)}")`;

/** O fogo de uma coluna: o corpo de brasas subindo, as línguas de fogo em camadas (vermelho, laranja,
 * amarelo e a ponta branca) e as fagulhas que escapam. */
function FogoColuna({ col, alto, t, cheio = false }: { col: number; alto: number; t: number; cheio?: boolean }) {
  const dentes = 12;
  const esq = cheio || col === 0 ? 0 : px((col * LARGURA) / COLUNAS);
  const dir = cheio || col === COLUNAS - 1 ? 100 : px(((col + 1) * LARGURA) / COLUNAS);
  const q = Math.floor(t * 12);
  const ruido = (k: number, s: number) => {
    const v = Math.sin(k * 12.9898 + s * 78.233 + col * 3.1) * 43758.5453;
    return v - Math.floor(v);
  };
  return (
    <div className="pointer-events-none absolute bottom-0" style={{ left: `${esq}%`, width: `${dir - esq}%`, height: `${alto}%` }}>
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
    <div className="absolute bottom-0" style={{ left, width, height }}>
      <FogoColuna col={0} alto={100} t={0.4} cheio />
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
        {livro('16%', '57%', 'normal', '#3a6a9a')}
        {livro('62%', '57%', 'ouro', '')}
        {livro('16%', '13%', 'normal', '#a83a2a', true)}
        {livro('62%', '13%', 'ouro', '', true)}
        {fogo('50%', '50%', '40%')}
        {fogo('0%', '50%', '22%')}
        <div className="marchar absolute right-[6%] top-[22%] w-[16%]">
          <Icone nome="mao" className="w-full" />
        </div>
      </div>
    );
  return (
    <div className={quadro} aria-label="Pegue primeiro os livros da coluna onde o fogo sobe mais rápido">
      {prat('8%')}
      {prat('40%')}
      {prat('72%')}
      {livro('10%', '45%', 'normal', '#3a6a9a')}
      {livro('42%', '45%', 'normal', '#4a8a3a')}
      {livro('74%', '77%', 'normal', '#a83a2a')}
      {livro('74%', '13%', 'normal', '#7a3a8a', true)}
      {livro('74%', '45%', 'normal', '#c8b890', true)}
      {fogo('0%', '34%', '16%')}
      {fogo('34%', '32%', '12%')}
      {fogo('66%', '34%', '62%')}
      <div className="marchar absolute right-[4%] top-[4%] w-[15%]">
        <Icone nome="mao" className="w-full" />
      </div>
    </div>
  );
}

const TITULO: Record<Causa, string> = { brasa: 'A BRASA PEGOU!', ouro: 'UM DOURADO QUEIMOU!', demais: 'QUEIMOU LIVRO DEMAIS!' };
const LINHA: Record<Causa, string> = {
  brasa: 'Saia do ponto que pisca.',
  ouro: 'Salve os dourados antes do fogo.',
  demais: 'Primeiro, a coluna onde o fogo sobe mais rápido.',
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
  const aviso = brasaAvisando(j);
  const recente = (tipo: string, s: number) => j.avisos.find((a) => a.tipo === tipo && j.t - a.t < s);
  const brasaAgora = recente('brasa', 0.5);
  const ai = recente('ai', 0.6);
  const ouroPerdido = j.perdidos.some((id) => livros[id]!.tipo === 'ouro');
  const carregando = j.carregando !== null ? livros[j.carregando]! : null;
  const andando = j.alvo !== null || j.carregando !== null;
  const causa: Causa = j.vidas <= 0 ? 'brasa' : ouroPerdido ? 'ouro' : 'demais';
  const naTela = etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou';

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="font-pixel text-[9px] text-[#ffb84a] sm:text-[10px]">
          SALVOS {j.salvos.length}/{e.meta}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Livros dourados salvos: ${ourosSalvos(j)} de 3`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={`inline-block h-4 w-3 ${k < ourosSalvos(j) ? '' : 'opacity-30 grayscale'}`}>
              <CapaLivro tipo="ouro" cor="" />
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de 3`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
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
            <div className="absolute" style={{ left: `${ESQ - 2}%`, right: `${100 - DIR - 2}%`, bottom: `${BAIXO}%`, top: `${100 - py(PRATELEIRAS)}%`, background: '#3a2416', boxShadow: 'inset 0 0 0 3px #22140c' }} />
            {[1, 2].map((k) => (
              <div key={k} className="absolute w-[1.2%] bg-[#5a3418]" style={{ left: `${px((k * LARGURA) / COLUNAS) - 0.6}%`, bottom: `${BAIXO}%`, top: `${100 - py(PRATELEIRAS)}%`, boxShadow: '2px 0 0 #22140c' }} />
            ))}
            {Array.from({ length: PRATELEIRAS }, (_, r) => (
              <div key={r} className="absolute" style={{ left: `${ESQ - 2}%`, right: `${100 - DIR - 2}%`, bottom: `${py(r) - 1}%`, height: '2%', background: '#7a4a26', boxShadow: '0 2px 0 #22140c' }} />
            ))}
            {/* a brasa que vai cair: o ponto pisca antes */}
            {aviso && (
              <div
                className="piscar absolute -translate-x-1/2"
                style={{ left: `${px(aviso.c)}%`, bottom: `${py(aviso.r)}%`, width: `${((RAIO_BRASA * 2) / LARGURA) * (DIR - ESQ)}%`, height: `${ALTURA_PRAT}%`, background: 'rgba(255,90,40,0.35)', boxShadow: 'inset 0 0 0 3px #ff6a3a' }}
              >
                <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-full">
                  <Icone nome="brasa" className="w-6 sm:w-8" />
                </span>
              </div>
            )}
            {brasaAgora && brasaAgora.r !== undefined && (
              <div className="pointer-events-none absolute flex -translate-x-1/2 justify-center gap-1" style={{ left: `${px(brasaAgora.c ?? 0)}%`, bottom: `${py(brasaAgora.r) + 1}%` }}>
                {[0, 1, 2].map((k) => (
                  <Icone key={k} nome="brasa" className="w-6 sm:w-8" />
                ))}
              </div>
            )}
            {/* a escada de correr (anda com o Cassius) */}
            <div className="absolute" style={{ left: `${px(j.x)}%`, bottom: `${BAIXO}%`, top: `${100 - ALTO}%`, width: '4.5%', transform: 'translateX(-50%)', borderLeft: '4px solid #a8743a', borderRight: '4px solid #a8743a', backgroundImage: 'repeating-linear-gradient(to top, transparent 0 9%, #a8743a 9% 12%)' }} />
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
                  style={{ left: `${px(l.c)}%`, bottom: `${py(l.r) + 0.5}%`, width: '15%', height: `${ALTURA_PRAT * 0.98}%`, touchAction: 'none' }}
                >
                  <span
                    className={`relative block ${treme ? 'lutando' : ''}`}
                    style={{ height: l.tipo === 'tomo' ? '86%' : '78%', aspectRatio: l.tipo === 'tomo' ? '10 / 11' : '7 / 10', outline: alvo ? '3px solid #ffffff' : undefined, outlineOffset: 1 }}
                  >
                    <CapaLivro tipo={l.tipo} cor={cor} queimado={perdido} />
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
            {/* o fogo subindo, cada coluna no seu ritmo */}
            {Array.from({ length: COLUNAS }, (_, col) => (
              <FogoColuna key={col} col={col} t={j.t} alto={Math.max(BAIXO * 0.45, py(Math.max(0, fogoNa(e, col, j.t))) - ALTURA_PRAT * 0.5)} />
            ))}
            {/* o sótão em cima (escuro, com caibros), o piso dele com o alçapão aberto, e a Lívia em pé ali */}
            <div className="absolute inset-x-0 top-0 bg-[#100a08]" style={{ height: `${100 - ALTO}%` }} aria-hidden>
              {[8, 30, 52, 74].map((x) => (
                <span key={x} className="absolute top-0 h-full w-[1.6%] bg-[#24160e]" style={{ left: `${x}%` }} />
              ))}
            </div>
            <div className="absolute inset-x-0" style={{ bottom: `${ALTO - 2.5}%`, height: '2.5%', background: '#7a4a26', boxShadow: 'inset 0 -3px 0 #4a2a14, inset 0 2px 0 #a8743a' }} aria-hidden />
            <div className="absolute -translate-x-1/2 bg-[#060404]" style={{ left: `${px(ALCAPAO.x)}%`, bottom: `${ALTO - 2.5}%`, height: '2.5%', width: '9%' }} aria-hidden />
            {/* a tampa do alçapão, aberta em pé */}
            <div className="absolute" style={{ left: `${px(ALCAPAO.x) + 4.5}%`, bottom: `${ALTO}%`, width: '1.6%', height: `${Math.min(12, 100 - ALTO - 2)}%`, background: '#8a5a2a', boxShadow: 'inset -3px 0 0 #5a3418, 0 0 0 2px #22140c' }} aria-hidden />
            <div className="absolute -translate-x-full" style={{ left: `${px(ALCAPAO.x) - 4}%`, bottom: `${ALTO}%`, width: 'min(5.5cqw, 10cqh)' }} aria-hidden>
              <div className={etapa === 'ganhou' ? 'pulos-vitoria' : ''}>
                <Retrato quem="livia" espelhar />
              </div>
            </div>
            {/* o Cassius na escada */}
            <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${px(j.x)}%`, bottom: `${py(j.y) - ALTURA_PRAT * 0.5}%`, width: '6%', minWidth: '2.1rem' }} aria-hidden>
              <div className={andando ? 'marchar' : ''}>
                <Retrato quem="cassius" />
              </div>
              {carregando && (
                <span className="absolute left-1/2 top-[-22%] block -translate-x-1/2" style={{ width: carregando.tipo === 'tomo' ? '62%' : '46%', aspectRatio: carregando.tipo === 'tomo' ? '10 / 11' : '7 / 10' }}>
                  <CapaLivro tipo={carregando.tipo} cor={CORES[carregando.id % CORES.length]!} />
                </span>
              )}
            </div>
            {/* a dica do começo, sem texto: a mão toca no livro que o fogo alcança primeiro */}
            {etapa === 'jogo' && j.salvos.length === 0 && j.carregando === null && j.alvo === null && (
              <div className="pointer-events-none absolute z-[6] -translate-x-1/2" style={{ left: `${px(dica.c) + 3}%`, bottom: `${py(dica.r) - ALTURA_PRAT * 0.3}%`, width: '5%', minWidth: '1.8rem' }} aria-hidden>
                <div className="marchar">
                  <Icone nome="mao" className="w-full" />
                </div>
              </div>
            )}
            {etapa === 'ganhou' && (
              <VitoriaTreino titulo="SALVOS!" cor="#ffd04a" ms={1600} onFim={() => (depois?.length ? setEtapa('fim') : onFim())}>
                <span className="flex gap-[1.5%]">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="pulos-vitoria surgir block w-[min(6cqw,9cqh)]" style={{ animationDelay: `${k * 0.12}s`, aspectRatio: '7 / 10' }}>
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

