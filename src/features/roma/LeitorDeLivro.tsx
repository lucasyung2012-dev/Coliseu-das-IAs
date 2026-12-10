import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ehUltimaFolha, folhasDoLivro, ladosDaFolha, marcarLido, nota, texto, virar, type LadoDoLivro, type Livro } from '@/game/roma/livrosDaEstante';
import { tocar } from '@/ui/somHistoria';
import Icone from '@/ui/pixel/Icones';
import Sprite from '@/ui/pixel/Sprite';
import { desenhoDaCapa, enfeiteDaCapa, numeroDoTexto, romano, tom } from './capaDoLivro';

/**
 * O LIVRO ABERTO (10/12/2026, o Lucas: "dá para abrir e ler pelo menos um livro"; e depois: "deixar muito
 * mais bonito, com cara de livro, porque isso só páginas em branco"). Um livro de verdade aberto na mesa:
 * - a capa de couro da cor do livro em volta, com a costura, os cantos de bronze e a fitinha de marcar;
 * - duas páginas de papel velho (amarelado, com pintinhas e manchas), a dobra escura no meio e as beiradas
 *   das folhas dos lados (mais folhas do lado que falta ler);
 * - a folha de rosto: o desenho da capa numa moldura bordada (tudo tirado do título), o título e quem
 *   escreveu; a primeira página com a letra grande enfeitada; o número da página em algarismo romano;
 * - virar a página: a folha levanta e passa para o outro lado.
 * As tabuinhas de cera são escuras, com moldura de madeira e a letra riscada; o rolo tem as varetas dos lados.
 * Vira com as setas (da tela ou do teclado) ou tocando na página; o FECHAR põe o livro de volta na estante.
 * Chegando na última folha, o livro conta como lido.
 */

type Forma = 'livro' | 'rolo' | 'tabuinha';
const TINTA: Record<Forma, string> = { livro: '#3a2410', rolo: '#3a2410', tabuinha: '#f0dca8' };

/** O papel de cada forma (o da página: velho, com pintinhas; a manchinha muda de lugar a cada página). */
function papel(forma: Forma, semente: number): CSSProperties {
  if (forma === 'tabuinha')
    return { background: 'radial-gradient(ellipse at 50% 45%, #5a4628 0%, #4a3a22 60%, #3a2c18 100%)', boxShadow: 'inset 0 0 0 3px #3a2a16, inset 0 0 0 6px #6a5030' };
  const mx = 20 + (semente % 60);
  const my = 15 + ((semente >> 4) % 70);
  return {
    backgroundColor: forma === 'rolo' ? '#ecdcb0' : '#f1e1b6',
    backgroundImage: [
      // as pintinhas do papel velho
      'radial-gradient(circle at 2px 2px, #8a6a3a26 1px, transparent 1.6px)',
      'radial-gradient(circle at 5px 7px, #8a6a3a18 1px, transparent 1.6px)',
      // uma manchinha de tempo
      `radial-gradient(circle at ${mx}% ${my}%, #c8a06a30 0, #c8a06a18 22px, transparent 40px)`,
      // a borda mais escura (o papel amarela mais nas beiradas)
      'radial-gradient(ellipse at 50% 50%, transparent 55%, #b8945a40 88%, #9a764460 100%)',
    ].join(','),
    backgroundSize: '9px 11px, 13px 9px, 100% 100%, 100% 100%',
  };
}

/** A sombra da dobra do meio, do lado de dentro de cada página. */
const DOBRA = { esq: 'linear-gradient(90deg, transparent 78%, #6a4a2018 88%, #3a240c55 100%)', dir: 'linear-gradient(270deg, transparent 78%, #6a4a2018 88%, #3a240c55 100%)' } as const;

/** O fiozinho enfeitado (um losango no meio e as duas linhas), de pixel. */
function Enfeite({ cor, className = '' }: { cor: string; className?: string }) {
  return (
    <span className={`flex items-center justify-center gap-[3px] ${className}`} aria-hidden>
      <span className="block h-[2px] w-[22%]" style={{ background: cor, opacity: 0.7 }} />
      <span className="block h-[3px] w-[3px]" style={{ background: cor }} />
      <span className="block h-[6px] w-[6px] rotate-45" style={{ background: cor }} />
      <span className="block h-[3px] w-[3px]" style={{ background: cor }} />
      <span className="block h-[2px] w-[22%]" style={{ background: cor, opacity: 0.7 }} />
    </span>
  );
}

/** A FOLHA DE ROSTO: o desenho da capa numa moldura bordada, o título, quem escreveu e o carimbo. */
function FolhaDeRosto({ livro, forma }: { livro: Livro; forma: Forma }) {
  const cor = forma === 'tabuinha' ? '#8a6a44' : livro.cor;
  const enfeite = enfeiteDaCapa(livro.titulo);
  const paleta = { '1': '#d8b860', '2': tom(cor, 0.45) };
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-center lg:gap-3">
      {/* a capa em miniatura: a moldura de couro com o bordado em cima e embaixo e o desenho no medalhão */}
      <div className="flex max-w-[150px] flex-col items-center gap-1 border-[3px] p-1.5 lg:p-2.5" style={{ width: 'min(46%, 24vh)', background: `linear-gradient(135deg, ${tom(cor, 1.15)}, ${cor} 45%, ${tom(cor, 0.7)})`, borderColor: '#d8b860', boxShadow: `0 0 0 2px ${tom(cor, 0.4)}, 3px 3px 0 #0004` }}>
        <Sprite grade={enfeite} paleta={paleta} className="w-[42%]" />
        <span className="flex aspect-square w-[62%] items-center justify-center rounded-full border-[3px] border-[#d8b860] p-[14%]" style={{ background: '#f1e1b6', boxShadow: `inset 0 0 0 2px ${tom(cor, 0.5)}` }}>
          <Icone nome={desenhoDaCapa(livro)} className="w-full" />
        </span>
        <Sprite grade={enfeite} paleta={paleta} className="w-[42%] rotate-180" />
      </div>
      <h2 className="font-pixel text-[10px] leading-relaxed lg:text-[16px]" style={{ color: forma === 'tabuinha' ? '#f2c14e' : tom(livro.cor, 0.7) }}>
        {livro.titulo.toUpperCase()}
      </h2>
      <Enfeite cor={forma === 'tabuinha' ? '#c8a060' : '#8a5a2a'} className="w-[60%]" />
      {livro.autor && <p className="font-pixel text-[8px] opacity-75 lg:text-[11px]">{livro.autor}</p>}
      {livro.carimbo && (
        <p
          className="mt-0.5 border-[3px] border-[#b0242a] px-2 py-1 font-pixel text-[11px] tracking-widest text-[#b0242a] lg:text-[18px]"
          style={{ transform: 'rotate(-9deg)', opacity: 0.88, boxShadow: 'inset 0 0 0 1px #b0242a' }}
          aria-label={`Carimbo: ${livro.carimbo}`}
        >
          {livro.carimbo}
        </p>
      )}
    </div>
  );
}

/** O que vai escrito num lado do livro aberto. */
function Lado({ lado, livro, forma }: { lado: LadoDoLivro; livro: Livro; forma: Forma }) {
  const ouro = forma === 'tabuinha' ? '#c8a060' : '#8a5a2a';
  if (lado.tipo === 'capa') return <FolhaDeRosto livro={livro} forma={forma} />;
  if (lado.tipo === 'fim')
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 opacity-80">
        <Enfeite cor={ouro} className="w-[50%]" />
        <span className="block w-6 lg:w-8">
          <Icone nome={desenhoDaCapa(livro)} className="w-full" />
        </span>
        <p className="font-pixel text-[12px] tracking-[0.3em] lg:text-[17px]">FIM</p>
        <Enfeite cor={ouro} className="w-[50%]" />
      </div>
    );
  const n = nota(lado.pagina);
  const t = texto(lado.pagina);
  // a página cortada pelo Censor: só o buraco tracejado e o aviso apagadinho
  const cortada = t.startsWith('(');
  // a primeira página começa com a letra grande enfeitada (a capitular), na cor da capa
  const capitular = lado.numero === 1 && !cortada && /^[A-Za-zÀ-ÿ]/.test(t);
  return (
    <div className="flex h-full flex-col">
      <Enfeite cor={ouro} className="mb-2 w-full opacity-70 lg:mb-4" />
      <p className={`font-pixel text-[11px] leading-[1.9] lg:text-[15px] lg:leading-[1.9] ${cortada ? 'border-2 border-dashed border-current p-2 opacity-50' : ''}`}>
        {capitular ? (
          <>
            <span
              className="float-left mr-1.5 mt-0.5 flex h-[2.3em] w-[2.3em] items-center justify-center border-2 font-pixel text-[20px] leading-none lg:text-[30px]"
              style={{ color: '#f4e2b4', background: forma === 'tabuinha' ? '#2a1c0c' : livro.cor, borderColor: '#d8b860', boxShadow: '2px 2px 0 #0003' }}
              aria-hidden
            >
              {t[0]}
            </span>
            <span className="sr-only">{t[0]}</span>
            {t.slice(1)}
          </>
        ) : (
          t
        )}
      </p>
      {n && (
        <p className="mt-4 border-l-4 border-dashed border-[#3a5aa0] pl-2 font-pixel text-[9px] leading-[1.8] text-[#2a4a9a] lg:text-[12px]" style={forma === 'tabuinha' ? { color: '#9ac0ff', borderColor: '#9ac0ff' } : { transform: 'rotate(-1deg)' }}>
          {n}
        </p>
      )}
      <div className="flex-1" />
      {/* a vinheta: o desenho da capa, apagadinho, no espaço que sobra da página curta */}
      {!cortada && t.length + (n?.length ?? 0) < 140 && (
        <span className="mx-auto mb-1 block w-8 opacity-[0.18] lg:w-14" aria-hidden>
          <Icone nome={desenhoDaCapa(livro)} className="w-full" />
        </span>
      )}
      <p className="mt-1 flex items-center justify-center gap-1.5 font-pixel text-[9px] opacity-80 lg:text-[13px]" aria-label={`Página ${lado.numero}`}>
        <span className="block h-[3px] w-[3px]" style={{ background: ouro }} aria-hidden />
        {romano(lado.numero)}
        <span className="block h-[3px] w-[3px]" style={{ background: ouro }} aria-hidden />
      </p>
    </div>
  );
}

/** Uma página inteira: o papel, a sombra da dobra do lado de dentro e o que vai escrito. */
function Pagina({ lado, livro, forma, lugar }: { lado: LadoDoLivro; livro: Livro; forma: Forma; lugar: 'esq' | 'dir' }) {
  const semente = numeroDoTexto(`${livro.id}:${lado.tipo === 'pagina' ? lado.numero : lado.tipo}`);
  return (
    <div className="relative h-full w-full overflow-hidden p-3 text-left lg:p-7" style={{ ...papel(forma, semente), color: TINTA[forma] }}>
      {forma !== 'tabuinha' && <span className="pointer-events-none absolute inset-0 block" style={{ background: DOBRA[lugar] }} aria-hidden />}
      <div className={`relative h-full ${lugar === 'esq' ? 'pr-1 lg:pr-3' : 'pl-1 lg:pl-3'}`}>
        <Lado lado={lado} livro={livro} forma={forma} />
      </div>
    </div>
  );
}

/** As beiradas das folhas embaixo da página (n folhas), para o lado de fora. */
function beiradas(n: number, lado: 'esq' | 'dir'): string {
  const s: string[] = [];
  for (let k = 1; k <= n; k++) s.push(`${lado === 'esq' ? -k * 2 : k * 2}px ${k}px 0 ${k % 2 ? '#e2d0a2' : '#8a6c40'}`);
  return s.join(', ');
}

/** A folha virando: levanta de um lado e deita do outro (a frente é a página de antes; o verso, a nova). */
interface Virada {
  n: number;
  passo: number;
  frente: LadoDoLivro;
  verso: LadoDoLivro;
}

export default function LeitorDeLivro({ livro, onFechar }: { livro: Livro; onFechar: () => void }) {
  const [folha, setFolha] = useState(0);
  const [virada, setVirada] = useState<Virada | null>(null);
  const contaViradas = useRef(0);
  const total = folhasDoLivro(livro);
  const [esq, dir] = ladosDaFolha(livro, folha);
  const forma: Forma = livro.forma ?? 'livro';
  const folhaVirando = useRef<HTMLDivElement>(null);
  const antes = useRef<[LadoDoLivro, LadoDoLivro]>([esq, dir]);

  const ir = (passo: number) => {
    const nova = virar(livro, folha, passo);
    if (nova === folha) return;
    tocar('pagina');
    const velhos = ladosDaFolha(livro, folha);
    const novos = ladosDaFolha(livro, nova);
    antes.current = velhos;
    setFolha(nova);
    // a folha vira (sem animação para quem pediu menos movimento, e nos testes, que não têm animação)
    const calmo = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anima = typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.animate === 'function';
    if (calmo || !anima) return setVirada(null);
    contaViradas.current += 1;
    setVirada(passo > 0 ? { n: contaViradas.current, passo, frente: velhos[1], verso: novos[0] } : { n: contaViradas.current, passo, frente: velhos[0], verso: novos[1] });
  };
  const irRef = useRef(ir);
  irRef.current = ir;
  const fecharRef = useRef(onFechar);
  fecharRef.current = onFechar;

  // a animação da folha: gira na dobra do meio, de um lado para o outro
  useEffect(() => {
    const el = folhaVirando.current;
    if (!virada || !el) return;
    const n = virada.n;
    const fim = virada.passo > 0 ? -180 : 180;
    const a = el.animate(
      [
        { transform: 'perspective(1800px) rotateY(0deg)' },
        { transform: `perspective(1800px) rotateY(${fim / 2}deg) scaleY(1.03)`, offset: 0.5 },
        { transform: `perspective(1800px) rotateY(${fim}deg)` },
      ],
      { duration: 520, easing: 'ease-in-out', fill: 'forwards' },
    );
    a.onfinish = () => setVirada((v) => (v && v.n === n ? null : v));
    return () => a.cancel();
  }, [virada]);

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

  // enquanto a folha vira, embaixo dela continua a página de antes (do lado de onde ela sai)
  const ladoEsq = virada && virada.passo > 0 ? antes.current[0] : esq;
  const ladoDir = virada && virada.passo < 0 ? antes.current[1] : dir;
  // as beiradas: mais folhas do lado que ainda falta ler
  const lidas = total > 1 ? folha / (total - 1) : 0.5;
  const nEsq = 1 + Math.round(lidas * 4);
  const nDir = 1 + Math.round((1 - lidas) * 4);

  const couro = forma === 'tabuinha' ? '#8a6a44' : livro.cor;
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
  const canto = (pos: string) => (
    <span key={pos} className={`absolute ${pos} block h-[14px] w-[14px] lg:h-[22px] lg:w-[22px]`} style={{ background: 'linear-gradient(135deg, #f2d070, #b8862a)', boxShadow: 'inset 0 0 0 2px #6a4a10' }} aria-hidden />
  );

  return (
    <div
      className="fixed inset-0 z-[700] flex flex-col items-center justify-center gap-1 px-2 pb-11 pt-2 lg:pb-14"
      style={{ background: 'radial-gradient(ellipse at 50% 55%, #4a3220 0%, #24160c 62%, #0c0805 100%)' }}
      role="dialog"
      aria-label={livro.titulo}
      onPointerDown={(ev) => ev.stopPropagation()}
    >
      <div className="flex w-full max-w-[900px] items-center gap-2 lg:max-w-[1060px]">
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
      <div className="flex min-h-0 w-full max-w-[900px] flex-1 items-center gap-2 lg:max-h-[660px] lg:max-w-[1060px]">
        {seta(-1, 'esq', 'Página anterior', folha > 0)}
        {/* o livro: a capa de couro (ou a moldura de madeira das tabuinhas, ou o rolo com as varetas) e as duas páginas */}
        <div
          className={`relative flex h-full min-w-0 flex-1 ${forma === 'rolo' ? 'px-[14px] py-[4px] lg:px-[20px]' : 'p-[10px] lg:p-[18px]'}`}
          style={
            forma === 'rolo'
              ? undefined
              : {
                  background: forma === 'tabuinha' ? 'linear-gradient(#9a7a50, #7a5a34)' : `radial-gradient(ellipse at 35% 25%, ${tom(couro, 1.18)} 0%, ${couro} 45%, ${tom(couro, 0.62)} 100%)`,
                  boxShadow: `inset 0 0 0 2px ${tom(couro, 0.4)}, 0 8px 0 #00000088, 0 14px 24px #000a`,
                  borderRadius: forma === 'livro' ? 8 : 3,
                }
          }
        >
          {forma === 'livro' && (
            <>
              {/* a costura em volta da capa e os cantos de bronze */}
              <span className="pointer-events-none absolute inset-[4px] block rounded-[5px] border-2 border-dashed lg:inset-[6px]" style={{ borderColor: `${tom(couro, 1.5)}99` }} aria-hidden />
              {['left-[3px] top-[3px]', 'right-[3px] top-[3px]', 'bottom-[3px] left-[3px]', 'bottom-[3px] right-[3px]'].map(canto)}
              {/* a fitinha de marcar a página, saindo pela dobra até embaixo do livro */}
              <span className="absolute -bottom-[22px] left-1/2 z-[3] block h-[30px] w-[10px] -translate-x-1/2 bg-[#b0242a] lg:w-[14px]" style={{ clipPath: 'polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)' }} aria-hidden />
            </>
          )}
          {forma === 'rolo' && (
            <>
              <div className="absolute bottom-0 left-0 top-0 w-[16px] rounded-full bg-[#6a4424] lg:w-[22px]" style={{ boxShadow: 'inset -3px 0 0 #3a2410, inset 3px 0 0 #8a6040' }} />
              <div className="absolute bottom-0 right-0 top-0 w-[16px] rounded-full bg-[#6a4424] lg:w-[22px]" style={{ boxShadow: 'inset 3px 0 0 #3a2410, inset -3px 0 0 #8a6040' }} />
            </>
          )}
          <div className={`relative flex h-full min-w-0 flex-1 ${forma === 'tabuinha' ? 'gap-[8px]' : ''}`}>
            {[ladoEsq, ladoDir].map((lado, i) => (
              <button
                key={i}
                type="button"
                aria-label={i === 0 ? 'Voltar a página' : 'Virar a página'}
                tabIndex={-1}
                onClick={() => ir(i === 0 ? -1 : 1)}
                className="relative h-full min-w-0 flex-1"
                style={forma === 'livro' ? { boxShadow: beiradas(i === 0 ? nEsq : nDir, i === 0 ? 'esq' : 'dir') } : undefined}
              >
                <Pagina lado={lado} livro={livro} forma={forma} lugar={i === 0 ? 'esq' : 'dir'} />
              </button>
            ))}
            {/* a dobra do meio */}
            {forma !== 'tabuinha' && <span className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-[1] block w-[3px] -translate-x-1/2" style={{ background: '#5a3a1a55' }} aria-hidden />}
            {/* a folha virando */}
            {virada && (
              <div
                ref={folhaVirando}
                className="pointer-events-none absolute bottom-0 top-0 z-[2] w-1/2"
                style={{ left: virada.passo > 0 ? '50%' : 0, transformOrigin: virada.passo > 0 ? 'left center' : 'right center', transformStyle: 'preserve-3d' }}
                aria-hidden
              >
                <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
                  <Pagina lado={virada.frente} livro={livro} forma={forma} lugar={virada.passo > 0 ? 'dir' : 'esq'} />
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                  <Pagina lado={virada.verso} livro={livro} forma={forma} lugar={virada.passo > 0 ? 'esq' : 'dir'} />
                </div>
              </div>
            )}
          </div>
        </div>
        {seta(1, 'dir', 'Próxima página', folha < total - 1)}
      </div>
    </div>
  );
}
