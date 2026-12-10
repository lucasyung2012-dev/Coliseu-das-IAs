import { foiLido, type Livro } from '@/game/roma/livrosDaEstante';
import Icone from '@/ui/pixel/Icones';
import { desenhoDaCapa, jeitoDaLombada, numeroDoTexto, tom } from './capaDoLivro';

/**
 * AS LOMBADAS NA ESTANTE (10/12/2026, o Lucas: "os livros na estante deixar muito mais bonito, com cara de
 * livro"). Embaixo da estante 3D, a prateleira de perto desenhada em pixel: a tábua de madeira, o fundo de
 * tábuas escuras e os livros em pé, cada um com a sua cor, altura e grossura, as faixas douradas, o desenho
 * da capa no alto e o título na etiqueta da lombada. Uns encostados no vizinho. O rolo tem as varetas e a
 * etiqueta pendurada; as tabuinhas ficam amarradas com cordinha. O carimbo vermelho atravessa a lombada; o
 * livro lido ganha a fitinha vermelha. Tocar num livro abre o livro.
 */

const MADEIRA = { fundo: '#3a2414', fundoEsc: '#2a180c', tabua: '#8a5a2e', tabuaClara: '#b07a40', tabuaEsc: '#4a2c12' } as const;

/** Um pixel de desenho, em px de tela (a lombada é desenhada em "pixels grandes"). */
const PX = 'var(--px-lombada)';

function Lombada({ l, posicao, alto, onAbrir }: { l: Livro; posicao: number; alto: number; onAbrir: (l: Livro) => void }) {
  const forma = l.forma ?? 'livro';
  const j = jeitoDaLombada(l, posicao);
  const lido = foiLido(l.id);
  const h = Math.round(alto * j.altura);
  const larg = `calc(${PX} * ${j.grossura})`;
  const base = 'relative block shrink-0 origin-bottom transition-transform active:-translate-y-[6px] hover:-translate-y-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f2c14e]';
  const rotulo = `Ler: ${l.titulo}${l.carimbo ? ` (${l.carimbo})` : ''}${lido ? ' (já lido)' : ''}`;
  const fita = lido && <span className="absolute left-[30%] top-0 z-[2] block h-[46%] w-[22%] bg-[#d0383c]" style={{ clipPath: 'polygon(0 0,100% 0,100% 100%,50% 85%,0 100%)' }} aria-hidden />;

  if (forma === 'rolo') {
    // o rolo de pé: as pontas de madeira em cima e embaixo, o pergaminho enrolado e a etiqueta da cor do livro
    return (
      <button type="button" onClick={() => onAbrir(l)} aria-label={rotulo} title={l.titulo} className={base} style={{ height: h, width: larg }}>
        <span className="absolute inset-x-[18%] bottom-0 top-0 block bg-[#6a4424]" aria-hidden />
        <span className="absolute inset-x-0 bottom-[6%] top-[6%] block" style={{ background: 'linear-gradient(90deg,#c8b480,#f0e2b8 35%,#e4d2a0 70%,#b8a070)', boxShadow: 'inset 0 0 0 1px #7a6038' }} aria-hidden />
        {[0.3, 0.55, 0.8].map((y) => (
          <span key={y} className="absolute inset-x-0 block h-px bg-[#a08a58]" style={{ top: `${y * 100}%` }} aria-hidden />
        ))}
        <span className="absolute -right-[2px] top-[14%] block h-[26%] w-[80%] border border-black/40" style={{ background: l.cor }} aria-hidden />
        {/* o título escrito de pé no pergaminho */}
        <span className="absolute bottom-[10%] left-1/2 top-[46%] block -translate-x-1/2 overflow-hidden whitespace-nowrap font-pixel text-[6px] leading-none text-[#5a3a1e] lg:text-[8px]" style={{ writingMode: 'vertical-rl' }} aria-hidden>
          {l.titulo.toUpperCase()}
        </span>
        {fita}
      </button>
    );
  }
  if (forma === 'tabuinha') {
    // as tabuinhas de cera: três de madeira empilhadas de pé, amarradas com a cordinha da cor do livro
    return (
      <button type="button" onClick={() => onAbrir(l)} aria-label={rotulo} title={l.titulo} className={base} style={{ height: h, width: larg }}>
        {[0, 1, 2].map((k) => (
          <span key={k} className="absolute bottom-0 top-0 block w-[33%] border border-[#2a1808]" style={{ left: `${k * 33.4}%`, background: k % 2 ? '#7a5a34' : '#8a6a44', boxShadow: 'inset 0 0 0 2px #4a3a22' }} aria-hidden />
        ))}
        <span className="absolute inset-x-[-2px] top-[38%] block h-[9%]" style={{ background: l.cor, boxShadow: '0 1px 0 #0006' }} aria-hidden />
        {fita}
      </button>
    );
  }
  // o livro de capa
  const escuro = tom(l.cor, 0.62);
  const claro = tom(l.cor, 1.28);
  return (
    <button
      type="button"
      onClick={() => onAbrir(l)}
      aria-label={rotulo}
      title={l.titulo}
      className={base}
      style={{ height: h, width: larg, transform: j.inclina ? `rotate(${j.inclina}deg)` : undefined, zIndex: j.inclina ? 1 : undefined }}
    >
      <span
        className="absolute inset-0 flex flex-col items-center overflow-hidden"
        style={{
          background: `linear-gradient(90deg, ${escuro} 0 12%, ${claro} 12% 24%, ${l.cor} 24% 80%, ${escuro} 80% 100%)`,
          boxShadow: `inset 0 0 0 1px ${tom(l.cor, 0.35)}`,
          borderRadius: '2px 2px 1px 1px',
        }}
        aria-hidden
      >
        {/* as faixas douradas de cima e de baixo */}
        <span className="mt-[7%] block h-[3px] w-full bg-[#d8b860] shadow-[0_1px_0_#7a5a20]" />
        <span className="mt-[2px] block h-[2px] w-full bg-[#d8b860]/70" />
        {/* o desenho da capa, pequenininho, no alto da lombada */}
        <span className="mt-[8%] block w-[64%]">
          <Icone nome={desenhoDaCapa(l)} className="w-full" />
        </span>
        {/* a etiqueta do título, de pé (como o título de verdade numa lombada) */}
        <span
          className="mt-[8%] block max-h-[52%] min-h-0 overflow-hidden whitespace-nowrap px-[1px] py-[3px] font-pixel text-[7px] leading-none lg:text-[9px]"
          style={{ writingMode: 'vertical-rl', background: '#efe2c0', color: '#3a2410', boxShadow: `0 0 0 1px ${escuro}` }}
        >
          {l.titulo.toUpperCase()}
        </span>
        <span className="flex-1" />
        <span className="mb-[2px] block h-[2px] w-full bg-[#d8b860]/70" />
        <span className="mb-[7%] block h-[3px] w-full bg-[#d8b860] shadow-[0_-1px_0_#7a5a20]" />
      </span>
      {l.carimbo && (
        // o carimbo vermelho atravessado
        <span className="absolute inset-x-[-6px] top-[58%] z-[1] block overflow-hidden whitespace-nowrap border-y-2 border-[#7a1418] bg-[#b0242a] py-[1px] text-center font-pixel text-[4px] leading-none text-[#f4d8c0] lg:text-[7px]" style={{ transform: 'rotate(-12deg)' }} aria-hidden>
          {l.carimbo}
        </span>
      )}
      {fita}
    </button>
  );
}

/** As cores dos livros de enfeite (os que só enchem a prateleira: não abrem). */
const CORES_ENFEITE = ['#6a2a22', '#2a4a6a', '#3a5a32', '#8a6a2a', '#4a2a5a', '#5a3a1e', '#2a4a44', '#7a3a2a'];

/**
 * Os livros de enfeite depois dos de ler (a estante de verdade é cheia): mais escuros, sem etiqueta, e não
 * abrem. De vez em quando uma pilha deitada. Sempre os mesmos para a mesma prateleira.
 */
function Enfeites({ semente, alto }: { semente: number; alto: number }) {
  let h = semente || 7;
  const prox = () => {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    return (h >>> 8) / 16777216;
  };
  const coisas: JSX.Element[] = [];
  for (let k = 0; k < 18; k++) {
    const cor = CORES_ENFEITE[Math.floor(prox() * CORES_ENFEITE.length)]!;
    if (k % 7 === 3) {
      // uma pilha de livros deitados
      coisas.push(
        <span key={k} className="flex shrink-0 flex-col justify-end gap-[1px] self-end" aria-hidden>
          {[0, 1, 2].map((j) => (
            <span key={j} className="block" style={{ height: Math.round(alto * 0.11), width: `calc(${PX} * ${11 + ((k + j) % 3) * 2})`, background: `linear-gradient(${tom(CORES_ENFEITE[(k + j * 3) % CORES_ENFEITE.length]!, 0.75)} 0 70%, #d8c8a0 70%)`, boxShadow: 'inset 0 0 0 1px #0006' }} />
          ))}
        </span>,
      );
      continue;
    }
    const alt = 0.55 + prox() * 0.3;
    const gross = 4 + Math.floor(prox() * 5);
    coisas.push(
      <span
        key={k}
        className="block shrink-0 origin-bottom"
        style={{
          height: Math.round(alto * alt),
          width: `calc(${PX} * ${gross})`,
          background: `linear-gradient(90deg, ${tom(cor, 0.55)} 0 15%, ${tom(cor, 0.85)} 15% 80%, ${tom(cor, 0.5)} 80%)`,
          boxShadow: `inset 0 0 0 1px #0007, inset 0 ${Math.round(alto * 0.08)}px 0 -${Math.round(alto * 0.08) - 2}px #b8984a99`,
          transform: k % 5 === 4 ? 'rotate(-5deg)' : undefined,
        }}
        aria-hidden
      />,
    );
  }
  return <>{coisas}</>;
}

/**
 * A prateleira de perto: os livros em pé na tábua (tocar abre o livro), depois os de enfeite e o aparador.
 * `alto` é a altura do vão em px.
 */
export function PrateleiraDeLombadas({ livros, onAbrir, alto = 96 }: { livros: Livro[]; onAbrir: (l: Livro) => void; alto?: number }) {
  return (
    <div className="relative w-full select-none" style={{ ['--px-lombada' as string]: `${Math.max(4, Math.round(alto / 16))}px` }}>
      {/* o fundo da estante: tábuas escuras de pé */}
      <div
        className="relative flex items-end gap-[3px] overflow-hidden px-3 pt-2"
        style={{
          height: alto + 8,
          background: `repeating-linear-gradient(90deg, ${MADEIRA.fundo} 0 46px, ${MADEIRA.fundoEsc} 46px 48px), ${MADEIRA.fundo}`,
          boxShadow: 'inset 0 10px 12px -6px #000a, inset 0 -6px 8px -4px #0008',
        }}
      >
        {livros.map((l, i) => (
          <Lombada key={l.id} l={l} posicao={i} alto={alto} onAbrir={onAbrir} />
        ))}
        {/* o aparador de pedra entre os de ler e os de enfeite */}
        <span className="mx-1 block h-[40%] w-[16px] shrink-0 border-2 border-[#3a3a3a] bg-[#8a8a80] shadow-[inset_-3px_0_0_#6a6a60]" style={{ clipPath: 'polygon(0 0, 100% 30%, 100% 100%, 0 100%)' }} aria-hidden />
        <Enfeites semente={numeroDoTexto(livros.map((l) => l.id).join('|'))} alto={alto} />
        {/* a sombra do fundo da prateleira, em cima de tudo */}
        <span className="pointer-events-none absolute inset-x-0 top-0 block h-[18%]" style={{ background: 'linear-gradient(#000a, transparent)' }} aria-hidden />
      </div>
      {/* a tábua da prateleira, com a beirada clara e os preguinhos */}
      <div className="relative h-[12px] w-full border-y-2 border-[#2a1808]" style={{ background: `linear-gradient(${MADEIRA.tabuaClara} 0 3px, ${MADEIRA.tabua} 3px 9px, ${MADEIRA.tabuaEsc} 9px)` }} aria-hidden>
        <span className="absolute left-[6px] top-[3px] block h-[3px] w-[3px] bg-[#d8c8a0]" />
        <span className="absolute right-[6px] top-[3px] block h-[3px] w-[3px] bg-[#d8c8a0]" />
      </div>
    </div>
  );
}

/** A miniatura de uma prateleira (para escolher qual ver de perto): as lombadas pequenas na tabuinha e o nome. */
export function MiniPrateleira({ nome, livros, onClick }: { nome: string; livros: Livro[]; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ver de perto: ${nome} (${livros.length} livros)`}
      className="flex min-w-[96px] flex-1 flex-col items-stretch border-2 border-[#c8962a] bg-black/50 p-1 active:bg-[#c8962a]/30 lg:min-w-[130px]"
    >
      <span className="flex h-[30px] items-end gap-[2px] overflow-hidden px-1 lg:h-[40px]" style={{ background: MADEIRA.fundo }} aria-hidden>
        {livros.slice(0, 9).map((l, i) => {
          const j = jeitoDaLombada(l, i);
          const forma = l.forma ?? 'livro';
          return (
            <span
              key={l.id}
              className="block shrink-0 origin-bottom"
              style={{
                height: `${Math.round(j.altura * 100)}%`,
                width: j.grossura * 1.6,
                background:
                  forma === 'livro'
                    ? `linear-gradient(90deg, ${tom(l.cor, 0.6)} 0 20%, ${l.cor} 20% 80%, ${tom(l.cor, 0.6)} 80%)`
                    : `linear-gradient(${forma === 'rolo' ? '#e4d2a0' : '#8a6a44'} 0 30%, ${l.cor} 30% 45%, ${forma === 'rolo' ? '#e4d2a0' : '#8a6a44'} 45%)`,
                boxShadow: forma === 'livro' ? 'inset 0 3px 0 #d8b86099, inset 0 -3px 0 #d8b86099' : 'inset 0 0 0 1px #0005',
                transform: j.inclina ? `rotate(${j.inclina}deg)` : undefined,
              }}
            />
          );
        })}
        {/* e os de enfeite, mais escuros */}
        {Array.from({ length: 10 }, (_, k) => (
          <span key={`e${k}`} className="block shrink-0" style={{ height: `${62 + ((k * 37) % 30)}%`, width: 5 + ((k * 3) % 4), background: tom(CORES_ENFEITE[(k * 5 + livros.length) % CORES_ENFEITE.length]!, 0.7), boxShadow: 'inset 0 0 0 1px #0006' }} />
        ))}
      </span>
      <span className="block h-[4px] bg-[#8a5a2e] shadow-[0_2px_0_#2a1808]" aria-hidden />
      <span className="mt-1 text-center font-pixel text-[7px] leading-tight text-[#f4e2b4] lg:text-[10px]">
        {nome.toUpperCase()} ({livros.length})
      </span>
    </button>
  );
}
