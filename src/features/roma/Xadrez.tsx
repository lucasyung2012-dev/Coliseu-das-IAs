import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';
import { casa, jogar, lanceDoComputador, lancesDe, NIVEIS, novaPartida, reiEmXeque, type Lance, type Nivel, type Partida, type Peca, type TipoPeca } from '@/game/roma/xadrez';

/**
 * O XADREZ DA MESA (20/12/2026): a tela do jogo (a conta fica em game/roma/xadrez.ts). O tabuleiro de pedra,
 * as peças desenhadas em pixel (nada de letra nem de emoji), você com as brancas e o dono da casa com as
 * pretas. Antes da partida você escolhe o nível (APRENDIZ, GLADIADOR ou MESTRE). Toque numa peça sua: as
 * casas para onde ela pode ir acendem; toque numa delas para jogar. Xeque, xeque-mate, roque, en passant e
 * promoção (você escolhe a peça) valem como no xadrez de verdade. O computador pensa num Web Worker
 * (game/roma/xadrez.worker.ts), para a tela não travar.
 * As falas são RASCUNHO para o Lucas reescrever.
 */

// cada peça num quadradinho de 10 x 10: '#' o corpo, '.' o vazio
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
const SEU: Record<TipoPeca, string> = { peao: 'Seu', torre: 'Sua', cavalo: 'Seu', bispo: 'Seu', rainha: 'Sua', rei: 'Seu' };
const PROMOS: TipoPeca[] = ['rainha', 'torre', 'bispo', 'cavalo'];

// o nível escolhido da última vez (só uma comodidade: sem localStorage, nada muda)
const CHAVE_NIVEL = 'coliseu.xadrez.nivel';
function lerNivel(): Nivel | null {
  try {
    const v = localStorage.getItem(CHAVE_NIVEL);
    return v === 'aprendiz' || v === 'gladiador' || v === 'mestre' ? v : null;
  } catch {
    return null;
  }
}
function guardarNivel(n: Nivel) {
  try {
    localStorage.setItem(CHAVE_NIVEL, n);
  } catch {
    /* sem localStorage: tudo bem */
  }
}

interface Passo {
  pt: Partida;
  ultimo: Lance | null;
}
const inicio = (): Passo[] => [{ pt: novaPartida(), ultimo: null }];
const mesmaCasa = (a: [number, number] | null | undefined, x: number, y: number) => !!a && a[0] === x && a[1] === y;

export default function Xadrez({ dono, onSair }: { dono?: string; onSair: () => void }) {
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [lembrado] = useState(lerNivel);
  const [passos, setPassos] = useState<Passo[]>(inicio);
  const [escolhida, setEscolhida] = useState<[number, number] | null>(null);
  const [promocao, setPromocao] = useState<Lance | null>(null);
  const { pt, ultimo } = passos[passos.length - 1]!;
  const quem = dono || 'O dono da casa';
  const infoNivel = NIVEIS.find((n) => n.id === nivel);

  // o tamanho da área (para o tabuleiro ficar o maior possível, deitado ou em pé)
  const caixa = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => setArea({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // o computador pensa num Worker (se o navegador não deixar, pensa aqui mesmo, num setTimeout)
  const worker = useRef<Worker | null>(null);
  const semWorker = useRef(false);
  const pedido = useRef(0);
  const pararDePensar = () => {
    pedido.current++;
    worker.current?.terminate();
    worker.current = null;
  };
  useEffect(() => () => pararDePensar(), []);

  useEffect(() => {
    if (!nivel || pt.vez !== 'preto' || pt.fim) return;
    const id = ++pedido.current;
    const comecou = Date.now();
    let espera = 0;
    const responder = (l: Lance | null) => {
      if (id !== pedido.current || !l) return;
      // pelo menos meio segundo, para dar tempo de ver o seu lance
      espera = window.setTimeout(() => {
        if (id !== pedido.current) return;
        const novo = jogar(pt, l);
        tocar(novo.fim === 'mate' ? 'derrota' : novo.comidas.length > pt.comidas.length ? 'tampa' : 'pagina');
        setPassos((ps) => [...ps, { pt: novo, ultimo: l }]);
      }, Math.max(0, 500 - (Date.now() - comecou)));
    };
    const aqui = () => {
      espera = window.setTimeout(() => responder(lanceDoComputador(pt, nivel, { tempoMs: 700 })), 30);
    };
    if (!semWorker.current && !worker.current) {
      try {
        worker.current = new Worker(new URL('../../game/roma/xadrez.worker.ts', import.meta.url), { type: 'module' });
      } catch {
        semWorker.current = true;
      }
    }
    const w = worker.current;
    if (w && !semWorker.current) {
      w.onmessage = (e: MessageEvent<{ id: number; lance: Lance | null }>) => {
        if (e.data.id === id) responder(e.data.lance);
      };
      w.onerror = () => {
        semWorker.current = true;
        w.terminate();
        if (worker.current === w) worker.current = null;
        if (id === pedido.current) aqui();
      };
      w.postMessage({ id, pt, nivel });
    } else aqui();
    return () => window.clearTimeout(espera);
  }, [pt, nivel]);

  const destinos = escolhida ? lancesDe(pt, escolhida[0], escolhida[1]) : [];
  const reiX = reiEmXeque(pt);

  const meuLance = (l: Lance) => {
    const novo = jogar(pt, l);
    tocar(novo.fim === 'mate' ? 'vitoria' : novo.comidas.length > pt.comidas.length ? 'tampa' : 'pagina');
    setPassos([...passos, { pt: novo, ultimo: l }]);
    setEscolhida(null);
    setPromocao(null);
  };
  const tocarCasa = (x: number, y: number) => {
    if (!nivel || pt.vez !== 'branco' || pt.fim || promocao) return;
    const p = casa(pt.t, x, y);
    if (p?.cor === 'branco') {
      setEscolhida(mesmaCasa(escolhida, x, y) ? null : [x, y]);
      tocar('selecionar');
      return;
    }
    if (!escolhida) return;
    const ls = destinos.filter((l) => l.para[0] === x && l.para[1] === y);
    if (!ls.length) {
      setEscolhida(null);
      return;
    }
    if (ls.some((l) => l.promo)) setPromocao({ de: escolhida, para: [x, y] });
    else meuLance(ls[0]!);
  };

  // DESFAZER: volta o seu último lance (e o do computador, se ele já respondeu)
  const podeDesfazer = passos.length > 1;
  const desfazer = () => {
    if (!podeDesfazer) return;
    let n = passos.length - 2;
    while (n > 0 && passos[n]!.pt.vez !== 'branco') n--;
    pararDePensar();
    setPassos(passos.slice(0, n + 1));
    setEscolhida(null);
    setPromocao(null);
    tocar('clique');
  };
  const deNovo = () => {
    pararDePensar();
    setPassos(inicio());
    setEscolhida(null);
    setPromocao(null);
    setNivel(null);
  };
  const escolherNivel = (n: Nivel) => {
    guardarNivel(n);
    setNivel(n);
    tocar('start');
  };

  const ganhou = pt.fim === 'mate' && pt.vencedor === 'branco';
  const texto = pt.fim
    ? pt.fim === 'mate'
      ? ganhou
        ? 'XEQUE-MATE! Você ganhou!'
        : `XEQUE-MATE! ${quem} ganhou.`
      : `EMPATE: ${pt.fim === 'afogamento' ? 'rei afogado' : pt.fim === 'material' ? 'poucas peças' : pt.fim === 'cinquenta' ? '50 lances' : '3 repetições'}.`
    : pt.vez === 'branco'
      ? pt.xeque
        ? 'XEQUE! Salve o seu rei.'
        : escolhida
          ? `${SEU[casa(pt.t, escolhida[0], escolhida[1])!.tipo]} ${NOME[casa(pt.t, escolhida[0], escolhida[1])!.tipo]}: toque onde ir.`
          : 'Toque numa peça sua.'
      : pt.xeque
        ? 'XEQUE no rei preto!'
        : 'Pensando...';

  // o desenho: deitado (celular de lado, iPad), o painel fica do lado; em pé, embaixo
  const deitado = area.w > area.h * 1.1;
  const lado = Math.max(160, Math.floor(deitado ? Math.min(area.h - 6, area.w - 196, 720) : Math.min(area.w - 6, area.h - 220, 640)));
  const painelW = deitado ? Math.min(300, area.w - lado - 12) : lado;

  const botao =
    'flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border-2 border-[#c8962a] bg-black/60 px-2 font-pixel text-[9px] text-[#f4e2b4] active:bg-[#c8962a]/40 disabled:opacity-40 lg:text-[11px]';
  const comidasDe = (cor: Peca['cor']) => pt.comidas.filter((p) => p.cor === cor);
  const fileiraComidas = (cor: Peca['cor']) => (
    <div className="flex min-h-[20px] flex-wrap items-center gap-0.5" style={{ width: painelW }} aria-label={cor === 'preto' ? 'peças pretas comidas' : 'peças brancas comidas'}>
      {comidasDe(cor).map((p, i) => (
        <span key={i} className="block h-5 w-5">
          <PecaPixel p={p} />
        </span>
      ))}
    </div>
  );

  const vezDe = (
    <div className="flex items-center gap-2 font-pixel text-[9px] text-[#f4e2b4] lg:text-[11px]" data-xadrez="vez">
      <span className="block h-3.5 w-3.5 border-2 border-[#c8962a]" style={{ background: pt.vez === 'branco' ? '#f2ead4' : '#2a1e16' }} />
      {pt.fim ? 'FIM DE JOGO' : pt.vez === 'branco' ? 'VEZ: VOCÊ' : 'VEZ: PRETAS'}
    </div>
  );

  const tabuleiro = (
    <div className="relative shrink-0 border-4 border-[#5a3a1e] bg-[#5a3a1e]" style={{ width: lado, height: lado, boxShadow: '0 0 0 2px #c8962a' }}>
      <div className="grid h-full w-full grid-cols-8 grid-rows-8">
        {Array.from({ length: 64 }, (_, i) => {
          const x = i % 8;
          const y = Math.floor(i / 8);
          const p = casa(pt.t, x, y);
          const escura = (x + y) % 2 === 1;
          const ehEscolhida = mesmaCasa(escolhida, x, y);
          const pode = destinos.some((l) => l.para[0] === x && l.para[1] === y);
          const doUltimo = ultimo && (mesmaCasa(ultimo.de, x, y) || mesmaCasa(ultimo.para, x, y));
          const emXeque = mesmaCasa(reiX, x, y);
          const fundo = emXeque ? '#c83a2a' : ehEscolhida ? '#c8962a' : doUltimo ? (escura ? '#8a7a3a' : '#d8c878') : escura ? '#6a4a30' : '#d8c4a0';
          const corTexto = escura ? '#d8c4a0' : '#6a4a30';
          return (
            <button
              key={i}
              type="button"
              data-casa={`${x},${y}`}
              onClick={() => tocarCasa(x, y)}
              className="relative flex items-center justify-center p-[6%]"
              style={{ background: fundo }}
              aria-label={`${String.fromCharCode(97 + x)}${8 - y}${p ? `: ${NOME[p.tipo]} ${p.cor}` : ''}`}
            >
              {p && <PecaPixel p={p} />}
              {pode && <span className="pointer-events-none absolute inset-[34%]" style={{ background: p ? 'transparent' : '#4a8a3a', boxShadow: p ? 'inset 0 0 0 3px #e84a2a' : 'none' }} />}
              {pode && p && <span className="pointer-events-none absolute inset-[4%]" style={{ boxShadow: 'inset 0 0 0 3px #e84a2a' }} />}
              {x === 0 && (
                <span className="pointer-events-none absolute left-[3%] top-[2%] font-pixel text-[6px] lg:text-[8px]" style={{ color: corTexto }}>
                  {8 - y}
                </span>
              )}
              {y === 7 && (
                <span className="pointer-events-none absolute bottom-[2%] right-[4%] font-pixel text-[6px] lg:text-[8px]" style={{ color: corTexto }}>
                  {String.fromCharCode(97 + x)}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {promocao && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 p-2" data-xadrez="promocao">
          <p className="font-pixel text-[10px] text-[#f2c14e] lg:text-[13px]">O PEÃO VIRA:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {PROMOS.map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => meuLance({ ...promocao, promo: tipo })}
                className="flex min-h-[44px] min-w-[44px] flex-col items-center gap-1 border-2 border-[#c8962a] bg-[#3a2a1c] p-1.5 active:bg-[#c8962a]/40"
                style={{ width: Math.max(56, lado / 6) }}
                data-promo={tipo}
              >
                <span className="block aspect-square w-full">
                  <PecaPixel p={{ tipo, cor: 'branco' }} />
                </span>
                <span className="font-pixel text-[7px] text-[#f4e2b4] lg:text-[9px]">{NOME[tipo].toUpperCase()}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setPromocao(null)} className={botao}>
            VOLTAR
          </button>
        </div>
      )}
    </div>
  );

  const botoes = (
    <div className={deitado ? 'flex flex-col gap-1.5' : 'flex gap-1.5'} style={{ width: painelW }}>
      <button type="button" onClick={desfazer} disabled={!podeDesfazer} className={`${botao} flex-1`} data-xadrez="desfazer">
        <span className="block w-3 lg:w-3.5">
          <Icone nome="esq" className="w-full" />
        </span>
        DESFAZER
      </button>
      <button type="button" onClick={deNovo} className={`${botao} flex-1`} data-xadrez="recomecar">
        <span className="block w-3 lg:w-3.5">
          <Icone nome="voltar" className="w-full" />
        </span>
        DE NOVO
      </button>
      <button type="button" onClick={onSair} className={`${botao} flex-1`} data-xadrez="sair">
        <span className="block w-3 lg:w-3.5">
          <Icone nome="xis" className="w-full" />
        </span>
        SAIR
      </button>
    </div>
  );

  const aviso = (
    <p
      className="flex min-h-[44px] items-center justify-center border-2 bg-black/70 p-1.5 text-center font-pixel text-[9px] leading-relaxed lg:text-[11px]"
      style={{ width: painelW, borderColor: pt.xeque || pt.fim === 'mate' ? '#e84a2a' : '#c8962a', color: pt.xeque || pt.fim === 'mate' ? '#ffb08a' : '#f4e2b4' }}
      data-xadrez="texto"
      aria-live="polite"
    >
      {texto}
    </p>
  );

  const titulo = (
    <p className="font-pixel text-[10px] text-[#f2c14e] lg:text-[13px]">
      XADREZ{infoNivel ? ` - ${infoNivel.nome} (~${infoNivel.elo})` : ''}
    </p>
  );

  return (
    <div
      className="fixed inset-0 z-[600] flex touch-manipulation select-none overscroll-none"
      style={{
        background: 'radial-gradient(ellipse at 50% 45%, #3a2a1c 0%, #140e0a 60%, #080604 100%)',
        padding: 'max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left))',
      }}
      role="dialog"
      aria-label="Xadrez"
    >
      <div ref={caixa} className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden">
        {!nivel ? (
          <div className="flex w-full max-w-[420px] flex-col items-stretch gap-2 overflow-y-auto p-1" data-xadrez="niveis">
            <p className="text-center font-pixel text-[13px] text-[#f2c14e] lg:text-[16px]">XADREZ</p>
            <p className="text-center font-pixel text-[9px] leading-relaxed text-[#f4e2b4] lg:text-[11px]">{quem} joga com as pretas. Escolha o nível:</p>
            {NIVEIS.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => escolherNivel(n.id)}
                className="flex min-h-[52px] flex-col items-center justify-center gap-1 border-2 bg-black/60 px-2 py-1.5 font-pixel active:bg-[#c8962a]/40"
                style={{ borderColor: lembrado === n.id ? '#f2c14e' : '#c8962a', boxShadow: lembrado === n.id ? '0 0 0 2px #f2c14e55' : 'none' }}
                data-nivel={n.id}
              >
                <span className="text-[11px] text-[#f2c14e] lg:text-[13px]">
                  {n.nome} (~{n.elo})
                </span>
                <span className="text-[8px] text-[#f4e2b4] lg:text-[10px]">{n.dica}</span>
              </button>
            ))}
            <button type="button" onClick={onSair} className={botao} data-xadrez="sair">
              <span className="block w-3 lg:w-3.5">
                <Icone nome="xis" className="w-full" />
              </span>
              SAIR
            </button>
          </div>
        ) : deitado ? (
          <div className="flex items-center gap-3">
            {tabuleiro}
            <div className="flex flex-col gap-2" style={{ width: painelW }}>
              {titulo}
              {vezDe}
              {aviso}
              {fileiraComidas('preto')}
              {fileiraComidas('branco')}
              {botoes}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1" style={{ width: lado }}>
              {titulo}
              {vezDe}
            </div>
            {fileiraComidas('preto')}
            {tabuleiro}
            {fileiraComidas('branco')}
            {aviso}
            {botoes}
          </div>
        )}
      </div>
    </div>
  );
}
