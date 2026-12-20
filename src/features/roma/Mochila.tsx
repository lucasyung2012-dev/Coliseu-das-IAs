import { useState, type ReactNode } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { EMBLEMAS, equiparEmblema, MAX_EMBLEMAS, nomeDaRara, rarasLivres } from '@/game/historia/arvore';
import { FERREIRO, type SaveHistoria } from '@/game/historia/saves';
import { AULA_MOCHILA } from '@/game/historia/tutoriais';
import { NOME_DO_HEROI, type Heroi } from '@/game/roma/romaNova';
import { capacidade, EXTRA_DO_OBJETO, extraDaRara } from '@/game/roma/bau';
import { BarraDeEspacos } from './Bau';
import { DesenhoDaRara, EquipadoDoHeroi } from './EquipamentoRaro';
import { DONOS, NADA, NOME_DO_TIPO, OBJETOS, lembreteDoBau, nomeCurto, pedidosAtivos, type EstadoObjetos, type Objeto, type Pedido, type TipoObjeto } from '@/game/roma/objetosDaHistoria';
import type { Falante } from '@/game/historia/roteiro';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../coliseu/Cenarios';
import { visualDaRara } from '../coliseu/PecaVestida';
import { AulaUmaVez } from '../coliseu/Professor';
import { PaginasDoCaderno } from './Caderno';
import VerMais from '@/ui/pixel/VerMais';
import { abasDaMochila } from '@/game/historia/aosPoucos';

/**
 * A MOCHILA (07/12/2026, o Lucas: "um botão tipo mochila, que dá pra ver lá dentro o caderno, a peça, os
 * emblemas e o equipamento"). Quatro abas. O baú fica para outra coisa, especial do Ludus (a detalhar).
 * Sem save (o protótipo), mostra o último save só para ver, e não deixa trocar emblema.
 */
type Aba = 'caderno' | 'objetos' | 'pedidos' | 'pecas' | 'emblemas' | 'equipamento';
const ABAS: { id: Aba; nome: string; icone: string }[] = [
  { id: 'caderno', nome: 'CADERNO', icone: 'livro' },
  // 10/12/2026: os objetos da história (chaves, a engrenagem, cartas, lembranças, o que é para entregar)
  { id: 'objetos', nome: 'OBJETOS', icone: 'chave' },
  // 10/12/2026: o que me pediram (pedidosAtivos), cada pedido com o rosto de quem pediu
  { id: 'pedidos', nome: 'PEDIDOS', icone: 'balao' },
  { id: 'pecas', nome: 'PEÇAS', icone: 'engrenagem' },
  { id: 'emblemas', nome: 'EMBLEMAS', icone: 'estrela' },
  { id: 'equipamento', nome: 'EQUIPAMENTO', icone: 'escudo' },
];
const TRES: Quem[] = ['cassius', 'octavius', 'helios'];

/** O equipamento que pode estar na mochila: o do ferreiro e o presente do Brutus. */
const TODO_EQUIPAMENTO = [...FERREIRO, { id: 'elmo-brutus' as const, nome: 'Elmo do Brutus', icone: 'coroa', custo: 0, efeito: '+20 Vida e +1 Defesa (presente, não se compra)' }];

/** Bolso vazio: a frase curta e o desenho; o texto de antes fica no VER MAIS (20/12/2026). */
function Vazio({ texto, curto, icone = 'interrogacao' }: { texto: string; curto?: string; icone?: string }) {
  if (!curto) return <p className="border-2 border-dashed border-[#c8a870] p-2 text-center text-[#6a4a2a]">{texto}</p>;
  return (
    <div className="border-2 border-dashed border-[#c8a870] p-2 text-[#6a4a2a]">
      <VerMais tema="papel" icone={icone} curto={curto}>
        {texto}
      </VerMais>
    </div>
  );
}

// ------------------------------------------------------------------------------- os bolsinhos (os slots)
/**
 * OS BOLSINHOS DA MOCHILA (10/12/2026, o Lucas: "a mochila é uma mochila, não é um inventário... tem muito
 * texto. Não quero que você retire o texto, mas quero deixar mais visual"). Cada coisa guardada fica num
 * bolsinho de lona: o desenho grande e só o nome curto. As marquinhas no canto contam o resto sem palavras:
 * a etiqueta vermelha é EMPRESTADO, a seta é DEVOLVER, o desenho pequeno é o tipo (chave, carta...). Tocando
 * no bolsinho abre a ficha com o desenho grande e todo o texto de antes (onde achou, para quê...).
 */

/** Uma marquinha no canto do bolsinho (um ícone pequeno numa rodela). */
export interface Marquinha {
  icone: string;
  /** O que ela quer dizer (para quem usa leitor de tela, e para a ficha). */
  diz: string;
  cor?: string;
}

function Bolsinho({ icone, nome, marcas = [], conta, apagado, pequeno, onAbrir }: { icone: string; nome: string; marcas?: Marquinha[]; conta?: number; apagado?: boolean; pequeno?: boolean; onAbrir?: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!onAbrir) return;
        tocar('pagina');
        onAbrir();
      }}
      aria-label={[nome, ...marcas.map((m) => m.diz)].join(', ')}
      className={`relative flex flex-col items-center justify-start rounded-[6px] border-2 ${apagado ? 'border-dashed border-[#b89868]' : 'border-[#6a4220]'} ${pequeno ? 'gap-0.5 p-1' : 'gap-1 p-1.5 pt-2'} text-center active:translate-y-[1px]`}
      style={{
        background: apagado ? '#e8d8b2' : 'radial-gradient(ellipse at 50% 40%, #f6ead0 0%, #ead8b0 70%, #dcc49a 100%)',
        boxShadow: apagado ? 'none' : 'inset 0 -4px 0 #c8a87055, 0 2px 0 #2a180866',
      }}
    >
      {/* a costurinha do bolsinho */}
      {!apagado && <span className="pointer-events-none absolute inset-[3px] block rounded-[3px] border border-dashed border-[#a07a48]/60" aria-hidden />}
      <span className={`relative block ${pequeno ? 'w-6 sm:w-7 lg:w-9' : 'mt-1 w-10 sm:w-12 lg:w-16'} ${apagado ? 'opacity-50 grayscale-[60%]' : ''}`} aria-hidden>
        <Icone nome={icone} className="w-full" />
      </span>
      <span className={`relative line-clamp-2 font-pixel leading-tight ${pequeno ? 'text-[6px] sm:text-[7px] lg:text-[8px]' : 'text-[7px] sm:text-[8px] lg:text-[10px]'} ${apagado ? 'text-[#8a6a3a]' : 'text-[#3a2410]'}`}>{nome}</span>
      {marcas.length > 0 && (
        <>
          <span className="absolute left-[4px] top-[4px] block w-[12px] opacity-80 lg:w-[16px]" aria-hidden>
            <Icone nome={marcas[0]!.icone} className="w-full" />
          </span>
          {marcas.length > 1 && (
            <span className="absolute -right-[6px] -top-[6px] flex gap-[2px]" aria-hidden>
              {marcas.slice(1).map((m) => (
                <span key={m.icone + m.diz} className="block h-[20px] w-[20px] rounded-full border-2 p-[2px] shadow-[0_1px_0_#2a1808] lg:h-[24px] lg:w-[24px]" style={{ borderColor: m.cor ?? '#2a1808', background: '#fbf3dc' }}>
                  <Icone nome={m.icone} className="w-full" />
                </span>
              ))}
            </span>
          )}
        </>
      )}
      {conta !== undefined && conta > 1 && (
        <span className="absolute bottom-[3px] right-[4px] rounded-[2px] bg-[#3a2410] px-[3px] font-pixel text-[7px] leading-[11px] text-[#f2d070] sm:text-[8px]" aria-hidden>
          x{conta}
        </span>
      )}
    </button>
  );
}

/** A grade dos bolsinhos (mais bolsinhos vazios no fim, como numa mochila de verdade com espaço sobrando). */
function Bolsinhos({ children, vazios = 0, pequeno }: { children: ReactNode; vazios?: number; pequeno?: boolean }) {
  return (
    <div className={`grid gap-1.5 lg:gap-2.5 ${pequeno ? 'grid-cols-[repeat(auto-fill,minmax(52px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(62px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(84px,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(66px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(80px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(112px,1fr))]'}`}>
      {children}
      {Array.from({ length: vazios }, (_, k) => (
        <span key={`vazio-${k}`} className={`block rounded-[6px] border-2 border-dashed border-[#c8a870]/70 ${pequeno ? 'min-h-[52px] lg:min-h-[76px]' : 'min-h-[72px] sm:min-h-[86px] lg:min-h-[116px]'}`} style={{ background: '#e6d4aa55' }} aria-hidden />
      ))}
    </div>
  );
}

/** A FICHA de uma coisa: o desenho grande e todo o texto, por cima do forro da mochila. */
function Ficha({ icone, titulo, marcas = [], onFechar, children }: { icone: string; titulo: string; marcas?: Marquinha[]; onFechar: () => void; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-[2] flex flex-col bg-[#2a1808]/55 p-1.5 sm:p-2" onClick={onFechar} role="dialog" aria-label={titulo}>
      <div
        className="relative flex min-h-0 flex-1 gap-2 overflow-hidden rounded-[6px] border-[3px] border-[#5a3418] p-2 sm:gap-3 sm:p-3"
        style={{ background: 'radial-gradient(ellipse at 30% 20%, #fbf3dc, #f0e0b8 70%, #e2cc9a)', boxShadow: '0 4px 0 #1a0e04' }}
        onClick={(ev) => ev.stopPropagation()}
      >
        {/* o desenho grande, na moldura, com as marquinhas embaixo */}
        <div className="flex w-[26%] max-w-[170px] shrink-0 flex-col items-center gap-1.5 overflow-y-auto">
          <span className="block w-full rounded-[6px] border-2 border-[#8a5a2a] p-[12%]" style={{ background: 'radial-gradient(ellipse, #fff8e4, #e4d0a4)', boxShadow: 'inset 0 0 0 3px #f6ead0' }}>
            <Icone nome={icone} className="w-full" />
          </span>
          {marcas.map((m) => (
            <span key={m.icone + m.diz} className="flex w-full items-center gap-1 rounded-[3px] border-2 bg-[#fbf3dc] px-1 py-0.5 font-pixel text-[6px] leading-tight sm:text-[8px]" style={{ borderColor: m.cor ?? '#8a5a2a', color: m.cor ?? '#6a4a2a' }}>
              <span className="block w-3 shrink-0 sm:w-4">
                <Icone nome={m.icone} className="w-full" />
              </span>
              {m.diz}
            </span>
          ))}
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex items-start gap-2">
            <h3 className="min-w-0 flex-1 font-pixel text-[9px] leading-snug text-[#7a3a1a] sm:text-[12px] lg:text-[14px]">{titulo.toUpperCase()}</h3>
            <button type="button" autoFocus onClick={onFechar} aria-label="Voltar para a mochila" className="flex shrink-0 items-center gap-1 rounded-full border-2 border-[#2a1808] px-2 py-0.5 font-pixel text-[7px] text-[#3a2410] sm:text-[9px]" style={{ background: 'linear-gradient(#f2d070, #b8862a)' }}>
              <span className="block w-2.5 sm:w-3">
                <Icone nome="voltar" className="w-full" />
              </span>
              VOLTAR
            </button>
          </div>
          <div className="mt-1 min-h-0 flex-1 overflow-y-auto pr-1 font-pixel text-[7px] leading-[1.7] text-[#3a2410] sm:text-[9px] lg:text-[11px]">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Uma linha da ficha com o desenhinho do lado (onde achou, para quê...). */
function Linha({ icone, children }: { icone: string; children: ReactNode }) {
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-[#6a4a2a]">
      <span className="mt-[1px] block w-3 shrink-0 sm:w-3.5">
        <Icone nome={icone} className="w-full" />
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </p>
  );
}

// ----------------------------------------------------------------------------------- os objetos da história
/** O desenhinho de cada tipo de objeto (a marquinha do canto). */
const ICONE_DO_TIPO: Record<TipoObjeto, string> = { chave: 'chave', engrenagem: 'engrenagem', carta: 'carta', lembranca: 'coracao', entrega: 'presente', 'da-casa': 'templo' };

/** O nome curto (o que cabe no bolsinho): agora mora em objetosDaHistoria.ts (os 12 espaços contam por ele). */
export { nomeCurto };

/** As marquinhas de um objeto: o tipo, EMPRESTADO (a etiqueta) e DEVOLVER (a seta). */
function marcasDo(o: Objeto, e: EstadoObjetos): Marquinha[] {
  const dono = o.dono ? DONOS[o.dono] : null;
  const m: Marquinha[] = [{ icone: ICONE_DO_TIPO[o.tipo], diz: NOME_DO_TIPO[o.tipo] }];
  if (e.emprestados.includes(o.id)) m.push({ icone: 'etiqueta', diz: 'EMPRESTADO', cor: '#b02a2a' });
  if (dono && e.tem.includes(o.id)) m.push({ icone: 'voltar', diz: `${o.tipo === 'entrega' ? 'ENTREGAR' : 'DEVOLVER'}: ${dono.nome.toUpperCase()}`, cor: '#2a7a6a' });
  return m;
}

/** As coisas iguais ficam juntas no mesmo bolsinho (as três pedrinhas pretas viram uma pilha de três). */
function empilhar(objs: Objeto[]): Objeto[][] {
  const pilhas = new Map<string, Objeto[]>();
  for (const o of objs) {
    const k = `${o.icone}|${nomeCurto(o.nome)}`;
    pilhas.set(k, [...(pilhas.get(k) ?? []), o]);
  }
  return [...pilhas.values()];
}

/** A aba dos OBJETOS DA HISTÓRIA: os bolsinhos com o que está na mochila (tocar abre a ficha) e o que já foi devolvido. */
function Objetos({ e }: { e: EstadoObjetos }) {
  const [ficha, setFicha] = useState<{ pilha: Objeto[]; foi: boolean } | null>(null);
  const tem = empilhar(e.tem.map((id) => OBJETOS[id]).filter((o): o is Objeto => !!o));
  const foram = empilhar(e.foram.map((id) => OBJETOS[id]).filter((o): o is Objeto => !!o));
  // 16/12/2026: a mochila tem 12 espaços (os bolsinhos vazios mostram quanto ainda cabe)
  const cap = capacidade(e);
  const vazios = Math.max(0, cap.total - tem.length);
  const primeiro = ficha?.pilha[0];
  return (
    <>
      <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
        {/* OS ESPAÇOS: um quadradinho por bolsinho; e o lembrete do baú */}
        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[4px] border-2 border-[#8a5a2a] bg-[#f8f0d8] px-1.5 py-1">
          <span className="text-[#7a3a1a]">ESPAÇOS</span>
          <BarraDeEspacos usados={cap.usados} total={cap.total} claro />
          <span className="flex min-w-0 flex-1 items-center gap-1 text-[#6a4a2a]">
            <span className="block w-3 shrink-0 sm:w-4">
              <Icone nome="bau" className="w-full" />
            </span>
            {cap.passou ? 'A mochila passou do limite: nada some, mas nada novo cabe. Guarde algumas coisas no seu baú, no Ludus.' : cap.cheia ? 'MOCHILA CHEIA: guarde algo no seu baú, no quarto, no Ludus.' : 'O que não cabe vai para o seu baú, no quarto, no Ludus.'}
          </span>
        </div>
        {!tem.length && (
          <div className="mb-2">
            <Vazio icone="chave" curto="Nada ainda. Procure nas casas." texto="Nada ainda. Nas casas tem chaves, cartas e lembranças: com o dono em casa, peça; sem ele, só dá para pegar o que está perdido ou foi deixado para você." />
          </div>
        )}
        <Bolsinhos vazios={vazios}>
          {tem.map((pilha) => {
            const o = pilha[0]!;
            const marcas = [...new Map(pilha.flatMap((x) => marcasDo(x, e)).map((m) => [m.icone + m.diz, m] as const)).values()];
            return <Bolsinho key={o.id} icone={o.icone} nome={nomeCurto(o.nome).toUpperCase()} marcas={marcas} conta={pilha.length} onAbrir={() => setFicha({ pilha, foi: false })} />;
          })}
        </Bolsinhos>
        {foram.length > 0 && (
          <>
            <h3 className="mb-1 mt-3 text-[9px] text-[#7a3a1a] sm:text-[11px]">JÁ DEVOLVIDOS E ENTREGUES</h3>
            <Bolsinhos pequeno>
              {foram.map((pilha) => (
                <Bolsinho key={pilha[0]!.id} icone={pilha[0]!.icone} nome={nomeCurto(pilha[0]!.nome)} apagado pequeno conta={pilha.length} marcas={[{ icone: 'check', diz: 'JÁ FOI' }]} onAbrir={() => setFicha({ pilha, foi: true })} />
              ))}
            </Bolsinhos>
          </>
        )}
      </div>
      {ficha && primeiro && (
        <Ficha
          icone={primeiro.icone}
          titulo={ficha.pilha.length > 1 ? `${nomeCurto(primeiro.nome)} (${ficha.pilha.length})` : primeiro.nome}
          marcas={ficha.foi ? [{ icone: 'check', diz: 'JÁ DEVOLVIDO OU ENTREGUE', cor: '#2a7a3a' }] : marcasDo(primeiro, e)}
          onFechar={() => setFicha(null)}
        >
          {ficha.pilha.map((o, k) => {
            const dono = o.dono ? DONOS[o.dono] : null;
            return (
              <div key={o.id} className={k > 0 ? 'mt-3 border-t-2 border-dashed border-[#c8a870] pt-2' : ''}>
                {ficha.pilha.length > 1 && <p className="text-[#7a3a1a]">{o.nome.toUpperCase()}</p>}
                {!ficha.foi && e.emprestados.includes(o.id) && dono && (
                  <p className="mb-1 flex items-center gap-1 border-2 border-[#d0383c] bg-[#fbe8e0] px-1 py-0.5 text-[#b02a2a]">
                    <span className="block w-3 shrink-0 sm:w-3.5">
                      <Icone nome="etiqueta" className="w-full" />
                    </span>
                    EMPRESTADO: DEVOLVER PARA {dono.nome.toUpperCase()}
                  </p>
                )}
                <p>{o.texto}</p>
                <Linha icone="lupa">ONDE ACHOU: {o.onde}</Linha>
                <Linha icone="alvo">PARA QUÊ: {o.paraQue}</Linha>
                {EXTRA_DO_OBJETO[o.id] && <Linha icone="interrogacao">EXTRA: {EXTRA_DO_OBJETO[o.id]}</Linha>}
              </div>
            );
          })}
        </Ficha>
      )}
    </>
  );
}

// ----------------------------------------------------------------------------------------------- os pedidos
/** O desenho da coisa de cada pedido (o que tem que achar, levar ou devolver). */
const COISA_DO_PEDIDO: Record<string, string> = {
  pedrinhas: 'pedrinha', barris: 'barril', 'chave-do-avo': 'chave-velha', engrenagem: 'engrenagem-um', chavinha: 'chave-pequena',
  copia: 'livro-copia', caderno: 'caderno', 'cano-fa': 'cano', 'chaves-do-apio': 'molho-chaves',
  ondas: 'gongo',
};

/** Quem pediu, para o retrato: o dono com esse nome (o "Dédala" do pedido é a "Dédala, a mestra das engrenagens"). */
function rostoDe(quem: string): Falante {
  if (quem === 'Brutus') return 'brutus';
  const d = Object.values(DONOS).find((x) => x.nome === quem || x.nome.startsWith(`${quem},`));
  return d?.quem ?? 'povo';
}

/** O rosto de quem pediu, numa moldura redonda (o retrato inteiro, aparecendo só a cabeça e os ombros). */
function Rosto({ quem }: { quem: string }) {
  return (
    <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full border-[3px] border-[#8a5a2a] lg:h-16 lg:w-16" style={{ background: 'radial-gradient(circle at 50% 35%, #f6e2b0, #c8a060)', boxShadow: '0 2px 0 #2a1808, inset 0 0 0 2px #f6ead0' }} aria-hidden>
      <span className="absolute left-1/2 top-[6%] block w-[150%] -translate-x-1/2">
        <Retrato quem={rostoDe(quem)} />
      </span>
    </span>
  );
}

/** A aba dos PEDIDOS: cada pedido que ainda vale, com o rosto de quem pediu, o texto curto e o desenho da coisa. */
function Pedidos({ e, extras = [], heroi }: { e: EstadoObjetos; extras?: Pedido[]; heroi?: Heroi }) {
  // (16/12) o lembrete do baú do Brutus aparece desde o começo, até a primeira vez que abre (lembreteDoBau)
  const lista: Pedido[] = [...extras, ...pedidosAtivos(e).filter((p) => p.id !== 'bau'), ...lembreteDoBau(e, heroi)];
  return (
    <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px] lg:text-[11px]">
      {lista.length ? (
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:gap-2.5">
          {lista.map((p) => (
            <li key={p.id} className="relative flex items-center gap-2 rounded-[6px] border-2 border-[#6a4220] p-1.5 lg:p-2" style={{ background: 'radial-gradient(ellipse at 50% 40%, #f6ead0 0%, #ead8b0 70%, #dcc49a 100%)', boxShadow: 'inset 0 -4px 0 #c8a87055, 0 2px 0 #2a180866' }}>
              <span className="pointer-events-none absolute inset-[3px] block rounded-[3px] border border-dashed border-[#a07a48]/60" aria-hidden />
              <Rosto quem={p.quem} />
              <span className="relative flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-1 text-[#7a3a1a]">
                  <span className="block w-3 shrink-0 lg:w-4">
                    <Icone nome="balao" className="w-full" />
                  </span>
                  {p.quem.toUpperCase()}
                </span>
                <span>{p.texto}</span>
              </span>
              {p.noBau && (
                <span className="relative block w-6 shrink-0 lg:w-8" title="Está no baú" aria-label="Está no baú">
                  <Icone nome="bau" className="w-full" />
                </span>
              )}
              {(COISA_DO_PEDIDO[p.id] || p.id === 'bau') && (
                <span className="relative block w-8 shrink-0 lg:w-11" aria-hidden>
                  <Icone nome={COISA_DO_PEDIDO[p.id] ?? 'bau'} className="w-full" />
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Vazio icone="balao" curto="Ninguém pediu nada ainda." texto="Ninguém pediu nada ainda. Converse com o povo da cidade: tem gente precisando de ajuda." />
      )}
    </div>
  );
}

/** O símbolo do chefão (o mesmo da ombreira). */
const visualIcone = (r: string) => visualDaRara(r).icone;

/** As peças raras dos chefões, nos bolsinhos (tocar mostra o poder dela, que é o emblema). */
function PecasRaras({ raras }: { raras: string[] }) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <>
      <Bolsinhos pequeno vazios={Math.max(0, 4 - raras.length)}>
        {raras.map((r) => (
          <Bolsinho key={r} icone={visualIcone(r)} nome={nomeDaRara(r)} pequeno onAbrir={() => setAberta(r)} />
        ))}
      </Bolsinhos>
      {aberta && (
        <Ficha icone="peca" titulo={nomeDaRara(aberta)} marcas={[{ icone: 'estrela', diz: 'PEÇA RARA' }]} onFechar={() => setAberta(null)}>
          <p>Uma peça rara de um chefão vencido. Abre os degraus de cima da forja e também é um emblema.</p>
          {EMBLEMAS[aberta] && <Linha icone="estrela">PODER DO EMBLEMA: {EMBLEMAS[aberta]}</Linha>}
          <Linha icone="interrogacao">EXTRA: {extraDaRara(aberta)}</Linha>
        </Ficha>
      )}
    </>
  );
}

/** O equipamento nos bolsinhos: o que tem fica bonito; o que falta fica apagado, com a engrenagem do preço. */
function Equipamentos({ save }: { save: SaveHistoria | null }) {
  const [aberto, setAberto] = useState<(typeof TODO_EQUIPAMENTO)[number] | null>(null);
  const tem = (id: string) => ((save?.equipamento ?? []) as string[]).includes(id);
  // o presente é surpresa: só aparece quando ganha
  const lista = TODO_EQUIPAMENTO.filter((e) => tem(e.id) || e.id !== 'elmo-brutus');
  const marcas = (e: (typeof TODO_EQUIPAMENTO)[number]): Marquinha[] => (tem(e.id) ? [{ icone: 'check', diz: 'NA MOCHILA', cor: '#2a7a3a' }] : [{ icone: 'engrenagem', diz: `${e.custo} ENGRENAGENS NO FERREIRO` }]);
  return (
    <>
      <Bolsinhos>
        {lista.map((e) => (
          <Bolsinho key={e.id} icone={e.icone} nome={e.nome.toUpperCase()} apagado={!tem(e.id)} marcas={marcas(e)} onAbrir={() => setAberto(e)} />
        ))}
      </Bolsinhos>
      {aberto && (
        <Ficha icone={aberto.icone} titulo={aberto.nome} marcas={marcas(aberto)} onFechar={() => setAberto(null)}>
          <p>{aberto.efeito}</p>
          <Linha icone="escudo">O equipamento vale para os três, sempre.</Linha>
          {!tem(aberto.id) && <Linha icone="engrenagem">O ferreiro do Ludus faz com {aberto.custo} engrenagens.</Linha>}
        </Ficha>
      )}
    </>
  );
}

/**
 * O QUE O GLADIADOR USA AGORA (16/12/2026): a peça que ele veste e os 2 emblemas, em destaque, com o poder e o
 * EXTRA de cada um (tocar abre a ficha). Trocar é na forja ou no baú do quarto dele.
 */
function OQueUsa({ save, quem }: { save: SaveHistoria | null; quem: Quem }) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center gap-2 rounded-[6px] border-2 border-[#c8962a] p-1.5" style={{ background: 'radial-gradient(ellipse at 20% 50%, #fff4d0, #f0dca8)', boxShadow: '0 0 0 2px #f2c14e55, inset 0 -3px 0 #c8a87055' }}>
        <EquipadoDoHeroi save={save} quem={quem} deitado onAbrir={(r) => { tocar('pagina'); setAberta(r); }} />
        <span className="min-w-0 flex-1 text-[#6a4a2a]">
          <span className="block text-[#7a3a1a]">O QUE O {NOME_DO_HEROI[quem].toUpperCase()} USA AGORA</span>
          Toque numa peça para ver o poder. Para trocar: a forja do Taurino ou o baú, no quarto dele no Ludus.
        </span>
      </div>
      {aberta && (
        <Ficha icone={visualDaRara(aberta).icone} titulo={nomeDaRara(aberta)} marcas={[{ icone: 'estrela', diz: 'PEÇA RARA' }]} onFechar={() => setAberta(null)}>
          <span className="mb-1 block w-10 sm:w-12"><DesenhoDaRara id={aberta} className="w-full" /></span>
          {save?.vestidas?.[quem] === aberta && <Linha icone="capa">VESTINDO (aparece no ombro)</Linha>}
          {EMBLEMAS[aberta] && <Linha icone="estrela">PODER DO EMBLEMA: {EMBLEMAS[aberta]}</Linha>}
          <Linha icone="interrogacao">EXTRA: {extraDaRara(aberta)}</Linha>
        </Ficha>
      )}
    </>
  );
}

export default function Mochila({ achados, objetos = NADA, save, onGravar, onFechar, pedidos, heroi }: {
  achados: string[];
  /** Quem está andando agora (a mochila mostra o que ele veste e os emblemas dele). */
  heroi?: Heroi;
  /** Pedidos que não vêm dos objetos da história (o do Brutus: as Ondas do Coliseu, dicaDasOndas.ts). */
  pedidos?: Pedido[];
  objetos?: EstadoObjetos;
  save: SaveHistoria | null;
  onGravar?: (s: SaveHistoria) => void;
  onFechar: () => void;
}) {
  // UM BOLSO DE CADA VEZ (20/12/2026): cada aba só aparece depois que você tem algo dela (nada muda no save).
  const visiveis = abasDaMochila({ save, objetos, pedidosExtras: pedidos?.length ?? 0 });
  const abas = ABAS.filter((a) => visiveis.includes(a.id));
  const [abaEscolhida, setAba] = useState<Aba>('caderno');
  const aba: Aba = visiveis.includes(abaEscolhida) ? abaEscolhida : 'caderno';
  const [aviso, setAviso] = useState<string | null>(null);
  const raras = [...new Set((save?.raras ?? []).map((r) => r.replace(/\+$/, '')))];
  const emblemas = raras.filter((r) => EMBLEMAS[r]);
  const donoDo = (r: string) => TRES.find((q) => save?.emblemas?.[q]?.includes(r));
  return (
    <div className="fixed inset-0 z-[497] flex items-center justify-center bg-black/60 p-2" role="dialog" aria-label="A mochila" onPointerDown={(ev) => ev.stopPropagation()}>
      <AulaUmaVez id="mochila" falas={AULA_MOCHILA} />
      {/* a MOCHILA DE COURO: a alça de cima, as alças dos lados, a aba com as fivelas e os bolsos */}
      <div className="relative flex h-full max-h-full w-full max-w-[36rem] flex-col pt-[14px] lg:max-w-[46rem]">
        {/* a alça de carregar */}
        <span className="absolute left-1/2 top-0 block h-[22px] w-[22%] -translate-x-1/2 rounded-t-full border-[5px] border-b-0 border-[#3a2210]" aria-hidden />
        {/* as alças das costas, aparecendo dos lados */}
        <span className="absolute -left-[10px] top-[22%] block h-[60%] w-[12px] rounded-l-md border-2 border-[#2a1808] bg-[#5a3418]" aria-hidden />
        <span className="absolute -right-[10px] top-[22%] block h-[60%] w-[12px] rounded-r-md border-2 border-[#2a1808] bg-[#5a3418]" aria-hidden />
        <div
          className="relative flex min-h-0 flex-1 flex-col rounded-t-[28px] rounded-b-[14px] border-4 border-[#2a1808] shadow-[0_6px_0_#1a0e04]"
          style={{ background: 'radial-gradient(ellipse at 30% 20%, #9a6234, #7a4a24 55%, #5e3818)' }}
        >
          {/* a costura em volta */}
          <span className="pointer-events-none absolute inset-[5px] rounded-t-[22px] rounded-b-[10px] border-2 border-dashed border-[#e0b070]/60" aria-hidden />
          {/* A ABA de cima: o nome numa plaquinha de bronze, as duas tiras com fivela e o botão de fechar */}
          <div className="relative z-[1] mx-[3px] mt-[3px] flex items-center justify-center rounded-t-[24px] rounded-b-[22px] border-b-4 border-[#2a1808] px-3 pb-3 pt-2" style={{ background: 'linear-gradient(#b07440, #8a5428)', boxShadow: 'inset 0 -3px 0 #6a3c1a' }}>
            <span className="pointer-events-none absolute inset-x-[8px] bottom-[6px] top-[6px] rounded-t-[20px] rounded-b-[18px] border-2 border-dashed border-[#f0c890]/60" aria-hidden />
            {/* as tiras com fivela */}
            {['left-[18%]', 'right-[18%]'].map((lado) => (
              <span key={lado} className={`absolute ${lado} top-0 flex h-[calc(100%+12px)] w-[14px] flex-col items-center justify-end border-x-2 border-[#2a1808] bg-[#4a2a10]`} aria-hidden>
                <span className="mb-[2px] block h-[12px] w-[20px] border-[3px] border-[#f2c14e] bg-transparent shadow-[0_0_0_1px_#2a1808]" />
              </span>
            ))}
            <span className="relative flex items-center gap-1.5 rounded-[3px] border-2 border-[#5a3a10] px-2 py-0.5" style={{ background: 'linear-gradient(#f2d070, #c8962a)' }}>
              <span className="block w-4 sm:w-5">
                <Icone nome="mochila" className="w-full" />
              </span>
              <h2 className="font-pixel text-[10px] text-[#3a2410] sm:text-sm">A MOCHILA</h2>
            </span>
            <button type="button" autoFocus onClick={onFechar} aria-label="Fechar a mochila" className="pixel-hover absolute right-[4%] top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full border-2 border-[#2a1808] px-2 py-0.5 font-pixel text-[8px] text-[#3a2410] sm:text-[10px]" style={{ background: 'linear-gradient(#f2d070, #b8862a)' }}>
              <span className="block w-2.5">
                <Icone nome="xis" className="w-full" />
              </span>
              FECHAR
            </button>
          </div>
          {/* OS BOLSOS (as abas): cada um com costura e um botão de pressão; o aberto fica mais claro e levanta */}
          <div className="relative z-[1] flex gap-1.5 px-3 pt-2" role="tablist">
            {abas.map((a) => {
              const aberto = aba === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={aberto}
                  onClick={() => {
                    tocar('pagina');
                    setAba(a.id);
                    setAviso(null);
                  }}
                  className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-b-[10px] rounded-t-[3px] border-2 border-[#2a1808] px-1 pb-1.5 pt-2 font-pixel text-[7px] transition-transform sm:text-[9px] ${aberto ? '-translate-y-[3px] text-[#2a1808]' : 'text-[#f0d8a8]'}`}
                  style={{ background: aberto ? 'linear-gradient(#c8905a, #a8703c)' : 'linear-gradient(#6a3e1c, #5a3418)', boxShadow: aberto ? '0 3px 0 #2a1808' : 'inset 0 2px 0 #3a2210' }}
                >
                  <span className="pointer-events-none absolute inset-[3px] rounded-b-[7px] rounded-t-[1px] border border-dashed border-[#f0c890]/60" aria-hidden />
                  {/* o botão de pressão */}
                  <span className="absolute left-1/2 top-[3px] block h-[5px] w-[5px] -translate-x-1/2 rounded-full border border-[#2a1808] bg-[#f2c14e]" aria-hidden />
                  <span className="mt-[3px] block w-3.5 sm:w-4">
                    <Icone nome={a.icone} className="w-full" />
                  </span>
                  {a.nome}
                </button>
              );
            })}
          </div>
          {/* DENTRO DA MOCHILA: o forro de lona clara, com o que está guardado */}
          <div className="relative z-[1] mx-3 mb-3 mt-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[6px] border-2 border-[#2a1808] bg-[#efe0bc] shadow-[inset_0_3px_6px_#0006]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #c8a87014 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, #c8a87014 0 1px, transparent 1px 4px)' }}>
        {aba === 'caderno' && <PaginasDoCaderno achados={achados} />}
        {aba === 'objetos' && <Objetos e={objetos} />}
        {aba === 'pedidos' && <Pedidos e={objetos} extras={pedidos} heroi={heroi} />}

        {aba === 'pecas' && (
          <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
            <div className="flex items-center gap-2 border-2 border-[#8a5a2a] bg-[#f8f0d8] p-2">
              <span className="block w-8 sm:w-10">
                <Icone nome="engrenagem" className="w-full" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[12px] sm:text-base">{save?.pecas ?? 0} ENGRENAGENS</span>
                <VerMais tema="papel" icone="fogo" curto="Troque no ferreiro do Ludus.">
                  Caem nas lutas, nos segredos e nos foragidos. O ferreiro do Ludus troca por golpe novo.
                </VerMais>
              </span>
            </div>
            {heroi && save && (save.raras ?? []).length > 0 && <div className="mt-2"><OQueUsa save={save} quem={heroi} /></div>}
            <h3 className="mb-1 mt-3 flex items-center gap-1.5 text-[9px] text-[#7a3a1a] sm:text-[11px]">
              PEÇAS RARAS DOS CHEFÕES
              <span className="ml-auto text-[#8a6a3a]">{save ? `${rarasLivres(save)} sem usar` : ''}</span>
            </h3>
            {raras.length ? (
              <PecasRaras raras={raras} />
            ) : (
              <div className="border-2 border-dashed border-[#c8a870] p-2 text-[#6a4a2a]">
                <VerMais tema="papel" icone="coroa" curto="Vença um chefão para ganhar uma.">
                  Nenhuma ainda. Cada chefão vencido deixa uma peça rara. Elas abrem os degraus de cima da forja e viram emblemas.
                </VerMais>
              </div>
            )}
          </div>
        )}

        {aba === 'emblemas' && (
          <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
            <VerMais tema="papel" icone="estrela" className="mb-1 text-[#6a4a2a]" curto={`Até ${MAX_EMBLEMAS} por gladiador.`}>
              Cada peça rara também é um emblema com um poder. Cada gladiador usa até {MAX_EMBLEMAS}.{onGravar ? ' Toque num emblema e escolha quem usa.' : ''}
            </VerMais>
            <div className="mb-2 grid grid-cols-3 gap-1">
              {TRES.map((q) => (
                <div key={q} className="flex flex-col items-center gap-0.5 border-2 border-[#8a5a2a] bg-[#f8f0d8] p-1 text-center">
                  <span>{NOME_DO_HEROI[q].toUpperCase()}</span>
                  {Array.from({ length: MAX_EMBLEMAS }, (_, k) => save?.emblemas?.[q]?.[k]).map((r, k) => (
                    <span key={k} className={`w-full border px-0.5 ${r ? 'border-[#8a5a2a] text-[#3a2410]' : 'border-dashed border-[#c8a870] text-[#a08a60]'}`}>
                      {r ? nomeDaRara(r) : 'vazio'}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            {emblemas.length ? (
              <ul className="flex flex-col gap-1">
                {emblemas.map((r) => {
                  const dono = donoDo(r);
                  return (
                    <li key={r} className="flex flex-wrap items-center gap-1 border-2 border-[#c8a870] bg-[#f8f0d8] p-1">
                      <span className="block w-3">
                        <Icone nome="estrela" className="w-full" />
                      </span>
                      <span className="min-w-0 flex-1">
                        {nomeDaRara(r)}
                        <span className="block text-[#6a4a2a]">{EMBLEMAS[r]}</span>
                      </span>
                      {save && onGravar && (
                        <span className="flex gap-0.5">
                          {TRES.map((q) => (
                            <button
                              key={q}
                              type="button"
                              aria-pressed={dono === q}
                              onClick={() => {
                                tocar('pagina');
                                onGravar(equiparEmblema(save, q, r));
                                setAviso(dono === q ? `${NOME_DO_HEROI[q].toUpperCase()} TIROU: ${nomeDaRara(r)}` : `${NOME_DO_HEROI[q].toUpperCase()} USA AGORA: ${nomeDaRara(r)}`);
                              }}
                              className={`border-2 px-1 py-0.5 ${dono === q ? 'border-[#3a2410] bg-[#c8962a] text-[#1a0e04]' : 'border-[#c8a870] bg-[#efe0bc] text-[#6a4a2a]'}`}
                            >
                              {NOME_DO_HEROI[q].slice(0, 3).toUpperCase()}
                            </button>
                          ))}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Vazio icone="estrela" curto="Vença um chefão." texto="Nenhum emblema ainda. Vença um chefão: a peça rara dele vira emblema." />
            )}
            {aviso && <p className="mt-1 text-center text-[#7a3a1a]">{aviso}</p>}
          </div>
        )}

        {aba === 'equipamento' && (
          <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
            {heroi && save && <OQueUsa save={save} quem={heroi} />}
            <VerMais tema="papel" icone="escudo" className="mb-1 text-[#6a4a2a]" curto="Vale para os três.">
              O equipamento vale para os três, sempre. O que falta, o ferreiro faz com engrenagens.
            </VerMais>
            <Equipamentos save={save} />
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}
