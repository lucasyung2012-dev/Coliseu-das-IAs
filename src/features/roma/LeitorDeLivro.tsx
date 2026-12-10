import { useEffect, useRef, useState } from 'react';
import { ehUltimaFolha, folhasDoLivro, ladosDaFolha, marcarLido, nota, texto, virar, type LadoDoLivro, type Livro } from '@/game/roma/livrosDaEstante';
import { tocar } from '@/ui/somHistoria';
import Icone from '@/ui/pixel/Icones';

/**
 * O LIVRO ABERTO (10/12/2026, o Lucas: "dá para abrir e ler pelo menos um livro"). Um livro de pixel aberto
 * em duas páginas de pergaminho: a capa à esquerda (o título, quem escreveu e o carimbo, se tiver) e as
 * páginas curtas, duas por vez. Vira com as setas (da tela ou do teclado) ou tocando na página; o FECHAR
 * põe o livro de volta na estante. As tabuinhas de cera são escuras, com a letra riscada; o rolo tem as
 * varetas dos lados. Chegando na última folha, o livro conta como lido.
 */

const PAPEL = { livro: '#f0e2bc', rolo: '#ecdcb0', tabuinha: '#4a3a22' } as const;
const TINTA = { livro: '#3a2410', rolo: '#3a2410', tabuinha: '#f0dca8' } as const;

function Lado({ lado, livro, forma }: { lado: LadoDoLivro; livro: Livro; forma: keyof typeof PAPEL }) {
  if (lado.tipo === 'capa')
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center lg:gap-4">
        <span className="block w-6 opacity-80 lg:w-9">
          <Icone nome={forma === 'rolo' ? 'pagina' : forma === 'tabuinha' ? 'quadro' : 'livro'} className="w-full" />
        </span>
        <h2 className="font-pixel text-[11px] leading-relaxed lg:text-[17px]" style={{ color: forma === 'tabuinha' ? '#f2c14e' : '#7a2a1a' }}>
          {livro.titulo.toUpperCase()}
        </h2>
        {livro.autor && <p className="font-pixel text-[8px] opacity-75 lg:text-[11px]">{livro.autor}</p>}
        {livro.carimbo && (
          <p
            className="mt-1 border-[3px] border-[#b0242a] px-2 py-1 font-pixel text-[12px] tracking-widest text-[#b0242a] lg:text-[18px]"
            style={{ transform: 'rotate(-9deg)', opacity: 0.88, boxShadow: 'inset 0 0 0 1px #b0242a' }}
            aria-label={`Carimbo: ${livro.carimbo}`}
          >
            {livro.carimbo}
          </p>
        )}
      </div>
    );
  if (lado.tipo === 'fim')
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 opacity-70">
        <span className="block w-5 lg:w-7">
          <Icone nome="estrela" className="w-full" />
        </span>
        <p className="font-pixel text-[11px] lg:text-[15px]">FIM</p>
      </div>
    );
  const n = nota(lado.pagina);
  const t = texto(lado.pagina);
  // a página cortada pelo Censor: só o buraco tracejado e o aviso apagadinho
  const cortada = t.startsWith('(');
  return (
    <div className="flex h-full flex-col">
      <p className={`font-pixel text-[11px] leading-[1.9] lg:text-[15px] lg:leading-[1.9] ${cortada ? 'border-2 border-dashed border-current p-2 opacity-50' : ''}`}>{t}</p>
      {n && (
        <p className="mt-4 border-l-4 border-dashed border-[#3a5aa0] pl-2 font-pixel text-[9px] leading-[1.8] text-[#2a4a9a] lg:text-[12px]" style={forma === 'tabuinha' ? { color: '#9ac0ff', borderColor: '#9ac0ff' } : undefined}>
          {n}
        </p>
      )}
      <div className="flex-1" />
      <p className="mt-1 text-center font-pixel text-[7px] opacity-60 lg:text-[10px]">{lado.numero}</p>
    </div>
  );
}

export default function LeitorDeLivro({ livro, onFechar }: { livro: Livro; onFechar: () => void }) {
  const [folha, setFolha] = useState(0);
  const total = folhasDoLivro(livro);
  const [esq, dir] = ladosDaFolha(livro, folha);
  const forma = livro.forma ?? 'livro';
  const paginas = useRef<HTMLDivElement>(null);

  const ir = (passo: number) => {
    const nova = virar(livro, folha, passo);
    if (nova === folha) return;
    tocar('pagina');
    setFolha(nova);
    // a página vira (de lado, como papel); sem animação para quem pediu menos movimento
    const el = paginas.current;
    const calmo = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (el && !calmo && typeof el.animate === 'function')
      el.animate([{ transform: `perspective(900px) rotateY(${passo > 0 ? -14 : 14}deg) scaleX(0.94)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
  };
  const irRef = useRef(ir);
  irRef.current = ir;
  const fecharRef = useRef(onFechar);
  fecharRef.current = onFechar;

  useEffect(() => {
    if (ehUltimaFolha(livro, folha)) marcarLido(livro.id);
  }, [livro, folha]);

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowRight' || ev.key === 'd') irRef.current(1);
      else if (ev.key === 'ArrowLeft' || ev.key === 'a') irRef.current(-1);
      else if (ev.key === 'Escape') fecharRef.current();
      else return;
      ev.preventDefault();
      ev.stopPropagation();
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, []);

  const borda = forma === 'tabuinha' ? '#8a6a44' : livro.cor;
  const seta = (passo: number, nome: 'esq' | 'dir', rotulo: string, pode: boolean) => (
    <button
      type="button"
      aria-label={rotulo}
      disabled={!pode}
      onClick={() => ir(passo)}
      className="flex h-14 w-11 shrink-0 items-center justify-center border-2 border-[#c8962a] bg-black/70 p-2 active:bg-[#c8962a]/40 disabled:opacity-25 lg:h-20 lg:w-16"
    >
      <Icone nome={nome} className="w-full" />
    </button>
  );

  return (
    <div className="fixed inset-0 z-[700] flex flex-col items-center justify-center gap-1 px-2 pb-11 pt-2 lg:pb-14" style={{ background: 'radial-gradient(ellipse at 50% 50%, #3a2a1c 0%, #120c08 70%, #080504 100%)' }} role="dialog" aria-label={livro.titulo} onPointerDown={(ev) => ev.stopPropagation()}>
      <div className="flex w-full max-w-[880px] items-center gap-2 lg:max-w-[1040px]">
        <p className="min-w-0 flex-1 truncate font-pixel text-[9px] text-[#f2c14e] lg:text-[13px]">{livro.titulo.toUpperCase()}</p>
        <p className="font-pixel text-[8px] text-[#f4e2b4]/70 lg:text-[11px]">
          {folha + 1}/{total}
        </p>
        <button type="button" autoFocus onClick={onFechar} className="flex min-h-[36px] items-center gap-1.5 border-2 border-[#c8962a] bg-black/70 px-3 font-pixel text-[9px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:min-h-[44px] lg:text-[12px]">
          <span className="block w-3 lg:w-4">
            <Icone nome="xis" className="w-full" />
          </span>
          FECHAR
        </button>
      </div>
      <div className="flex min-h-0 w-full max-w-[880px] flex-1 items-center gap-2 lg:max-h-[640px] lg:max-w-[1040px]">
        {seta(-1, 'esq', 'Página anterior', folha > 0)}
        {/* o livro: a capa de couro (ou a moldura de madeira das tabuinhas) e as duas páginas */}
        <div className="relative flex h-full min-w-0 flex-1 p-[6px] lg:p-[10px]" style={{ background: borda, boxShadow: `inset 0 0 0 2px ${forma === 'tabuinha' ? '#5a4024' : '#00000055'}, 0 6px 0 #00000088`, borderRadius: forma === 'livro' ? 6 : 2 }}>
          {forma === 'rolo' && (
            <>
              <div className="absolute -left-1 bottom-0 top-0 w-3 rounded-full bg-[#6a4424] lg:w-4" style={{ boxShadow: 'inset -2px 0 0 #3a2410' }} />
              <div className="absolute -right-1 bottom-0 top-0 w-3 rounded-full bg-[#6a4424] lg:w-4" style={{ boxShadow: 'inset 2px 0 0 #3a2410' }} />
            </>
          )}
          <div ref={paginas} className="flex h-full min-w-0 flex-1" style={{ color: TINTA[forma] }}>
            {[esq, dir].map((lado, i) => (
              <button
                key={i}
                type="button"
                aria-label={i === 0 ? 'Voltar a página' : 'Virar a página'}
                tabIndex={-1}
                onClick={() => ir(i === 0 ? -1 : 1)}
                className="relative h-full min-w-0 flex-1 overflow-hidden p-3 text-left lg:p-6"
                style={{
                  background: PAPEL[forma],
                  boxShadow:
                    forma === 'tabuinha'
                      ? 'inset 0 0 0 3px #3a2a16'
                      : i === 0
                        ? 'inset -14px 0 12px -8px #00000044, inset 0 0 0 1px #c8a870'
                        : 'inset 14px 0 12px -8px #00000044, inset 0 0 0 1px #c8a870',
                  marginLeft: i === 1 && forma === 'tabuinha' ? 6 : 0,
                }}
              >
                <Lado lado={lado} livro={livro} forma={forma} />
              </button>
            ))}
          </div>
        </div>
        {seta(1, 'dir', 'Próxima página', folha < total - 1)}
      </div>
    </div>
  );
}
