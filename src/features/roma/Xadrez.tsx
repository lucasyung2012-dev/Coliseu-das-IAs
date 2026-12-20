import { useEffect, useState } from 'react';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';
import { casa, jogar, lanceDoComputador, lanceValido, lancesDe, novaPartida, type Lance, type Peca, type TipoPeca } from '@/game/roma/xadrez';

/**
 * O XADREZ DA MESA (20/12/2026): a tela do jogo (a conta fica em game/roma/xadrez.ts). O tabuleiro de pedra,
 * as peças desenhadas em pixel (nada de letra nem de emoji), você com as brancas e o dono da casa com as
 * pretas. Toque numa peça sua: as casas para onde ela pode ir acendem; toque numa delas para jogar.
 * As falas são RASCUNHO para o Lucas reescrever.
 */

// cada peça num quadradinho de 10 x 10: '#' o corpo, '+' o brilho, '.' o vazio
const DESENHO: Record<TipoPeca, string[]> = {
  peao: ['..........', '..........', '....##....', '...####...', '...####...', '....##....', '...####...', '..######..', '..######..', '.########.'],
  torre: ['..........', '..#.##.#..', '..######..', '...####...', '...####...', '...####...', '...####...', '..######..', '.########.', '.########.'],
  cavalo: ['..........', '....##....', '...####...', '..######..', '..##.###..', '.....###..', '....####..', '...#####..', '..######..', '.########.'],
  bispo: ['....#.....', '...###....', '...#.##...', '..###.##..', '..######..', '...####...', '....##....', '...####...', '..######..', '.########.'],
  rainha: ['.#..#..#..', '.#.###.#..', '.#######..', '..######..', '..######..', '...####...', '....##....', '...####...', '..######..', '.########.'],
  rei: ['....#.....', '...###....', '....#.....', '..#####...', '..######..', '...####...', '....##....', '...####...', '..######..', '.########.'],
};

function PecaPixel({ p }: { p: Peca }) {
  const corpo = p.cor === 'branco' ? '#f2ead4' : '#2a1e16';
  const borda = p.cor === 'branco' ? '#8a7a5a' : '#d8a838';
  const linhas = DESENHO[p.tipo];
  const cel: JSX.Element[] = [];
  linhas.forEach((l, y) =>
    [...l].forEach((ch, x) => {
      if (ch !== '#') return;
      // a borda: o quadradinho do corpo que encosta no vazio
      const vazio = (dx: number, dy: number) => (linhas[y + dy]?.[x + dx] ?? '.') !== '#';
      const naBorda = vazio(1, 0) || vazio(-1, 0) || vazio(0, 1) || vazio(0, -1);
      cel.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={naBorda ? borda : corpo} />);
    }),
  );
  return (
    <svg viewBox="0 0 10 10" shapeRendering="crispEdges" className="h-full w-full" aria-hidden>
      {cel}
    </svg>
  );
}

const NOME: Record<TipoPeca, string> = { peao: 'peão', torre: 'torre', cavalo: 'cavalo', bispo: 'bispo', rainha: 'rainha', rei: 'rei' };

export default function Xadrez({ dono, onSair }: { dono?: string; onSair: () => void }) {
  const [pt, setPt] = useState(novaPartida);
  const [escolhida, setEscolhida] = useState<[number, number] | null>(null);
  const [ultimo, setUltimo] = useState<Lance | null>(null);
  const quem = dono ?? 'o dono da casa';

  // a vez do computador: pensa um pouquinho e joga
  useEffect(() => {
    if (pt.vez !== 'preto' || pt.vencedor) return;
    const t = window.setTimeout(() => {
      const l = lanceDoComputador(pt);
      if (!l) return;
      tocar(casa(pt.t, l.para[0], l.para[1]) ? 'tampa' : 'pagina');
      setUltimo(l);
      setPt(jogar(pt, l));
    }, 650);
    return () => window.clearTimeout(t);
  }, [pt]);

  const destinos = escolhida ? lancesDe(pt.t, escolhida[0], escolhida[1]) : [];
  const tocarCasa = (x: number, y: number) => {
    if (pt.vez !== 'branco' || pt.vencedor) return;
    const p = casa(pt.t, x, y);
    if (p?.cor === 'branco') {
      setEscolhida([x, y]);
      tocar('selecionar');
      return;
    }
    if (!escolhida) return;
    const l: Lance = { de: escolhida, para: [x, y] };
    if (!lanceValido(pt, l)) {
      setEscolhida(null);
      return;
    }
    tocar(p ? 'tampa' : 'pagina');
    setUltimo(l);
    setEscolhida(null);
    setPt(jogar(pt, l));
  };
  const recomecar = () => {
    setPt(novaPartida());
    setEscolhida(null);
    setUltimo(null);
  };

  const texto = pt.vencedor === 'branco'
    ? 'Você comeu o rei! Ganhou a partida.'
    : pt.vencedor === 'preto'
      ? `Comeram o seu rei. ${quem.charAt(0).toUpperCase() + quem.slice(1)} ganhou. Mais uma?`
      : pt.vez === 'branco'
        ? escolhida
          ? `O seu ${NOME[casa(pt.t, escolhida[0], escolhida[1])!.tipo]}: toque onde ele vai.`
          : 'A sua vez (brancas). Toque numa peça sua.'
        : `${quem.charAt(0).toUpperCase() + quem.slice(1)} está pensando...`;
  const botao = 'flex min-h-[36px] items-center gap-1.5 border-2 border-[#c8962a] bg-black/60 px-2 font-pixel text-[8px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:min-h-[44px] lg:px-3 lg:text-[11px]';
  const comidasDe = (cor: Peca['cor']) => pt.comidas.filter((p) => p.cor === cor);

  return (
    <div className="fixed inset-0 z-[600] flex flex-col items-center gap-1 p-2" style={{ background: 'radial-gradient(ellipse at 50% 45%, #3a2a1c 0%, #140e0a 60%, #080604 100%)' }} role="dialog" aria-label="Xadrez">
      <div className="flex w-full max-w-[640px] items-center justify-between gap-2">
        <p className="font-pixel text-[10px] text-[#f2c14e] lg:text-[13px]">XADREZ</p>
        <div className="flex gap-2">
          <button type="button" onClick={recomecar} className={botao} data-xadrez="recomecar">
            <span className="block w-2.5 lg:w-3.5">
              <Icone nome="voltar" className="w-full" />
            </span>
            DE NOVO
          </button>
          <button type="button" onClick={onSair} className={botao} data-xadrez="sair">
            <span className="block w-2.5 lg:w-3.5">
              <Icone nome="xis" className="w-full" />
            </span>
            SAIR
          </button>
        </div>
      </div>
      <div className="flex min-h-0 w-full max-w-[640px] flex-1 items-center justify-center gap-2">
        <div className="flex w-10 flex-col flex-wrap content-start gap-0.5 self-stretch py-2 lg:w-16">
          {comidasDe('preto').map((p, i) => (
            <span key={i} className="block h-4 w-4 lg:h-6 lg:w-6">
              <PecaPixel p={p} />
            </span>
          ))}
        </div>
        <div className="aspect-square h-full max-h-full max-w-full border-4 border-[#5a3a1e] bg-[#5a3a1e] p-0.5" style={{ boxShadow: '0 0 0 2px #c8962a' }}>
          <div className="grid h-full w-full grid-cols-8 grid-rows-8">
            {Array.from({ length: 64 }, (_, i) => {
              const x = i % 8;
              const y = Math.floor(i / 8);
              const p = casa(pt.t, x, y);
              const escura = (x + y) % 2 === 1;
              const ehEscolhida = escolhida && escolhida[0] === x && escolhida[1] === y;
              const pode = destinos.some((l) => l.para[0] === x && l.para[1] === y);
              const doUltimo = ultimo && ((ultimo.de[0] === x && ultimo.de[1] === y) || (ultimo.para[0] === x && ultimo.para[1] === y));
              return (
                <button
                  key={i}
                  type="button"
                  data-casa={`${x},${y}`}
                  onClick={() => tocarCasa(x, y)}
                  className="relative flex items-center justify-center p-[6%]"
                  style={{ background: ehEscolhida ? '#c8962a' : doUltimo ? (escura ? '#7a6a3a' : '#c8b878') : escura ? '#6a4a30' : '#d8c4a0' }}
                  aria-label={p ? `${NOME[p.tipo]} ${p.cor === 'branco' ? 'branco' : 'preto'}` : `casa ${x + 1}, ${8 - y}`}
                >
                  {p && <PecaPixel p={p} />}
                  {pode && <span className="pointer-events-none absolute inset-[34%]" style={{ background: p ? 'transparent' : '#4a8a3a', boxShadow: p ? 'inset 0 0 0 3px #e84a2a' : 'none' }} />}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex w-10 flex-col flex-wrap content-start gap-0.5 self-stretch py-2 lg:w-16">
          {comidasDe('branco').map((p, i) => (
            <span key={i} className="block h-4 w-4 lg:h-6 lg:w-6">
              <PecaPixel p={p} />
            </span>
          ))}
        </div>
      </div>
      <p className="w-full max-w-[640px] shrink-0 border-2 border-[#c8962a] bg-black/70 p-1.5 text-center font-pixel text-[8px] leading-relaxed text-[#f4e2b4] lg:p-2 lg:text-[10px]" data-xadrez="texto">
        {texto}
      </p>
    </div>
  );
}
