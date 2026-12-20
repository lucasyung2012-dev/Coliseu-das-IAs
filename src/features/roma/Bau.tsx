import { useEffect, useMemo, useState, type ReactNode } from 'react';
import VerMais from '@/ui/pixel/VerMais';
import type { SaveHistoria } from '@/game/historia/saves';
import {
  capacidade, colecao, doBau, emblemaNoBau, EXTRA_DO_OBJETO, guardarNoBau, NOME_DO_TIPO_DE_LEMBRANCA, pecasDoBau, tirarDoBau, vestirNoBau, type Lembranca,
} from '@/game/roma/bau';
import { bolsinhoDe, deUmPedido, DONOS, nomeCurto, OBJETOS, type EstadoObjetos } from '@/game/roma/objetosDaHistoria';
import { NOME_DO_HEROI, type Heroi } from '@/game/roma/romaNova';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';
import { visualDaRara } from '../coliseu/PecaVestida';
import { COR_DO_HEROI, DesenhoDaRara, EquipadoDoHeroi, Plaquinha, SlotDaRara } from './EquipamentoRaro';

/**
 * O BAÚ DO GLADIADOR (16/12/2026, o Lucas: "um baú para cada um, no quarto dele"; e "muito visual e bonito").
 * Por dentro, madeira escura com cintas de ferro; três partes, como gavetas com plaquinha de bronze:
 * - GUARDAR: a mochila (12 espaços) de um lado, o baú do outro, e no meio o painel da coisa tocada com o botão
 *   de levar para o outro lado;
 * - COLEÇÃO: as prateleiras com as lembranças do que já acabou (só olhar), cada uma com o texto e o EXTRA;
 * - EQUIPAMENTO: o gladiador com a peça que veste e os 2 emblemas, e as peças raras brilhando na cor do chefão.
 *   Trocar aqui é igual à forja (vestir e equiparEmblema).
 * A lógica toda fica em src/game/roma/bau.ts. Os textos são rascunho.
 */
type Aba = 'guardar' | 'colecao' | 'equipamento';
const ABAS: { id: Aba; nome: string; icone: string }[] = [
  { id: 'guardar', nome: 'GUARDAR', icone: 'mochila' },
  { id: 'colecao', nome: 'COLEÇÃO', icone: 'trofeu' },
  { id: 'equipamento', nome: 'EQUIPAMENTO', icone: 'escudo' },
];

/** O nome no quadradinho: curto e sem o artigo da frente ("O cano do FÁ" vira "CANO DO FÁ"). */
const rotulo = (nome: string) => nomeCurto(nome).replace(/^(o|a|os|as|um|uma) /i, '').toUpperCase();

/** As coisas iguais juntas (as pedrinhas viram uma pilha). */
function empilhar(ids: readonly string[]): string[][] {
  const m = new Map<string, string[]>();
  for (const id of ids) if (OBJETOS[id]) m.set(bolsinhoDe(id), [...(m.get(bolsinhoDe(id)) ?? []), id]);
  return [...m.values()];
}

/** A madeira de dentro do baú (as tábuas e a sombra das bordas). */
const MADEIRA = {
  backgroundColor: '#4a2a12',
  backgroundImage: 'repeating-linear-gradient(90deg, #00000000 0 62px, #2a160a 62px 64px), linear-gradient(#5a3418, #3a200c)',
  boxShadow: 'inset 0 6px 12px #000a, inset 0 -4px 8px #0008',
};

/** Uma cinta de ferro com rebites (na tampa e nas bordas). */
function Cinta({ className = '' }: { className?: string }) {
  return (
    <span className={`pointer-events-none absolute block w-[12px] border-x-2 border-[#1a1410] ${className}`} style={{ background: 'linear-gradient(90deg, #4a4a52, #8a8a96, #4a4a52)' }} aria-hidden>
      <span className="absolute left-1/2 top-[25%] block h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-[#d8d8e0]" />
      <span className="absolute left-1/2 top-[70%] block h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-[#d8d8e0]" />
    </span>
  );
}

/** Um quadradinho de guardar (fundo escuro, como um buraco na madeira). */
function Slot({ icone, nome, conta, escolhido, marcas = [], onEscolher, vazio, cor }: { icone?: string; nome?: string; conta?: number; escolhido?: boolean; marcas?: { icone: string; diz: string; cor: string }[]; onEscolher?: () => void; vazio?: boolean; cor?: string }) {
  if (vazio)
    return <span className="block aspect-square rounded-[5px] border-2 border-[#1a0e06]" style={{ background: 'radial-gradient(circle, #2a1608, #1a0e06)', boxShadow: 'inset 0 3px 6px #000a' }} aria-hidden />;
  return (
    <button
      type="button"
      onClick={() => {
        tocar('pagina');
        onEscolher?.();
      }}
      aria-pressed={escolhido}
      aria-label={[nome, ...marcas.map((m) => m.diz)].join(', ')}
      className={`bau-slot relative flex aspect-square flex-col items-center justify-center gap-[2px] rounded-[5px] border-2 p-[10%] transition-transform active:translate-y-[1px] ${escolhido ? 'z-[1] scale-[1.06]' : ''}`}
      style={{
        borderColor: escolhido ? '#f8e08a' : '#140a04',
        background: `radial-gradient(circle at 50% 40%, ${cor ?? '#f4e2b4'}33, #2a1608 72%)`,
        boxShadow: `${escolhido ? '0 0 0 2px #f2c14e, 0 0 12px #f2c14e88, ' : ''}inset 0 0 0 2px #00000066, inset 0 3px 6px #0009`,
      }}
    >
      <span className="block w-[60%]" aria-hidden>
        <Icone nome={icone ?? 'interrogacao'} className="w-full" />
      </span>
      <span className="line-clamp-2 max-w-full break-words font-pixel text-[5px] leading-[1.25] text-[#f4e2b4] sm:text-[6px] lg:text-[8px]">{nome}</span>
      {conta !== undefined && conta > 1 && <span className="absolute bottom-[2px] right-[3px] rounded-[2px] bg-[#f2c14e] px-[2px] font-pixel text-[6px] leading-[10px] text-[#1a0e04] lg:text-[8px]">x{conta}</span>}
      {marcas.length > 0 && (
        <span className="absolute -right-[5px] -top-[5px] flex gap-[1px]" aria-hidden>
          {marcas.map((m) => (
            <span key={m.diz} className="block h-[16px] w-[16px] rounded-full border-2 bg-[#fbf3dc] p-[1px] lg:h-[20px] lg:w-[20px]" style={{ borderColor: m.cor }}>
              <Icone nome={m.icone} className="w-full" />
            </span>
          ))}
        </span>
      )}
    </button>
  );
}

/** O painel de pergaminho com a coisa tocada (o desenho grande, o texto e o EXTRA). */
function Painel({ desenho, titulo, etiquetas, children, acoes }: { desenho: ReactNode; titulo: string; etiquetas?: ReactNode; children: ReactNode; acoes?: ReactNode }) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[6px] border-[3px] border-[#2a1608] p-1.5 lg:p-3" style={{ background: 'radial-gradient(ellipse at 30% 20%, #fbf3dc, #efdcb0 70%, #dcc28c)', boxShadow: '0 3px 0 #0008' }} aria-live="polite">
      <div className="flex items-start gap-2">
        <span className="block w-12 shrink-0 rounded-[5px] border-2 border-[#8a5a2a] p-1 sm:w-14 lg:w-24" style={{ background: 'radial-gradient(circle, #fff8e4, #e4d0a4)' }}>
          {desenho}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-pixel text-[8px] leading-snug text-[#7a3a1a] sm:text-[9px] lg:text-[13px]">{titulo.toUpperCase()}</h3>
          {etiquetas && <div className="mt-0.5 flex flex-wrap gap-1">{etiquetas}</div>}
        </div>
      </div>
      <div className="mt-1 min-h-0 flex-1 overflow-y-auto pr-0.5 font-pixel text-[6px] leading-[1.6] text-[#3a2410] sm:text-[7px] lg:text-[10px]">{children}</div>
      {acoes && <div className="mt-1 flex flex-wrap justify-center gap-1">{acoes}</div>}
    </div>
  );
}

/** A linha do EXTRA (a curiosidade de cada coisa). */
function Extra({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <p className="mt-1 rounded-[3px] border-l-4 border-[#c8962a] bg-[#f8ecc8] px-1 py-0.5 text-[#6a4a2a]">
      <span className="text-[#b8742a]">EXTRA: </span>
      {texto}
    </p>
  );
}

/** Um botão de bronze (as ações do painel). */
function Botao({ icone, children, onClick, apagado }: { icone: string; children: ReactNode; onClick: () => void; apagado?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1 rounded-full border-2 border-[#2a1808] px-2 py-1 font-pixel text-[7px] text-[#2a1808] active:translate-y-[1px] lg:px-3 lg:text-[10px] ${apagado ? 'opacity-60' : ''}`}
      style={{ background: 'linear-gradient(#f8dc80, #c8962a)', boxShadow: '0 2px 0 #2a1808' }}
    >
      <span className="block w-3 lg:w-4">
        <Icone nome={icone} className="w-full" />
      </span>
      {children}
    </button>
  );
}

/** A barra dos espaços da mochila (um quadradinho por espaço; passou de 12, os de mais ficam vermelhos). */
export function BarraDeEspacos({ usados, total, claro }: { usados: number; total: number; claro?: boolean }) {
  const n = Math.max(usados, total);
  return (
    <span className="flex items-center gap-1" role="img" aria-label={`Mochila: ${usados} de ${total} espaços`}>
      <span className="flex gap-[2px]">
        {Array.from({ length: n }, (_, k) => (
          <span
            key={k}
            className="block h-[8px] w-[6px] rounded-[1px] border lg:h-[11px] lg:w-[8px]"
            style={{ borderColor: '#1a0e04', background: k >= total ? '#d0383c' : k < usados ? (usados >= total ? '#e0782c' : '#f2c14e') : claro ? '#d8c49a' : '#2a1608' }}
          />
        ))}
      </span>
      <span className={`font-pixel text-[7px] lg:text-[10px] ${usados > total ? 'text-[#d0383c]' : claro ? 'text-[#3a2410]' : 'text-[#f4e2b4]'}`}>
        {usados}/{total}
      </span>
    </span>
  );
}

// -------------------------------------------------------------------------------------------- 1. guardar
function Guardar({ quem, heroi, objetos, onObjetos }: { quem: Heroi; heroi: Heroi; objetos: EstadoObjetos; onObjetos: (e: EstadoObjetos) => void }) {
  const [escolha, setEscolha] = useState<{ lado: 'mochila' | 'bau'; ids: string[] } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cap = capacidade(objetos);
  const naMochila = empilhar(objetos.tem);
  const noBau = empilhar(doBau(objetos, quem));
  const vaziosBau = Math.max(12, Math.ceil((noBau.length + 1) / 4) * 4) - noBau.length;
  const ainda = escolha && (escolha.lado === 'mochila' ? escolha.ids.filter((id) => objetos.tem.includes(id)) : escolha.ids.filter((id) => objetos.bau?.[id] === quem));
  const o = ainda?.length ? OBJETOS[ainda[0]!] : undefined;
  const marcasDe = (ids: string[]) => {
    const m: { icone: string; diz: string; cor: string }[] = [];
    if (ids.some((id) => objetos.emprestados.includes(id))) m.push({ icone: 'etiqueta', diz: 'EMPRESTADO', cor: '#b02a2a' });
    if (ids.some((id) => deUmPedido(objetos, id))) m.push({ icone: 'balao', diz: 'DE UM PEDIDO', cor: '#2a7a6a' });
    return m;
  };
  const mexer = (lado: 'mochila' | 'bau') => {
    if (!ainda?.length) return;
    const r = lado === 'mochila' ? guardarNoBau(objetos, ainda, quem) : tirarDoBau(objetos, ainda, quem);
    tocar(r.ok ? 'pegar' : 'falha');
    const doPedido = r.ok && lado === 'mochila' && ainda.some((id) => deUmPedido(objetos, id));
    setAviso(doPedido ? `${r.aviso} Lembre: é de um pedido. Para entregar, tem que voltar para a mochila.` : r.aviso);
    if (r.ok) {
      onObjetos(r.e);
      setEscolha({ lado: lado === 'mochila' ? 'bau' : 'mochila', ids: ainda });
    }
  };
  const lado = (titulo: string, icone: string, extra: ReactNode, conteudo: ReactNode) => (
    <div className="flex min-h-0 min-w-0 flex-col gap-1">
      <div className="flex items-center gap-1 font-pixel text-[7px] text-[#f2c14e] lg:text-[11px]">
        <span className="block w-3.5 lg:w-5"><Icone nome={icone} className="w-full" /></span>
        {titulo}
        <span className="ml-auto">{extra}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-[6px]">{conteudo}</div>
    </div>
  );
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_minmax(0,0.95fr)_1fr] gap-2 p-1.5 lg:gap-4 lg:p-3">
      {lado(
        'MOCHILA',
        'mochila',
        <BarraDeEspacos usados={cap.usados} total={cap.total} />,
        <>
          <div className="grid grid-cols-4 gap-1.5 lg:gap-2.5">
            {naMochila.map((ids) => {
              const x = OBJETOS[ids[0]!]!;
              return <Slot key={ids[0]} icone={x.icone} nome={rotulo(x.nome)} conta={ids.length} marcas={marcasDe(ids)} escolhido={escolha?.lado === 'mochila' && escolha.ids.includes(ids[0]!)} onEscolher={() => { setEscolha({ lado: 'mochila', ids }); setAviso(null); }} />;
            })}
            {Array.from({ length: Math.max(0, cap.total - naMochila.length) }, (_, k) => <Slot key={`v${k}`} vazio />)}
          </div>
          {cap.passou && <p className="mt-1 font-pixel text-[6px] leading-snug text-[#ff8a7a] lg:text-[9px]">A mochila passou de {cap.total}: nada some, mas nada novo cabe até guardar algumas coisas aqui.</p>}
        </>,
      )}
      <div className="flex min-h-0 flex-col gap-1">
        {o && ainda ? (
          <Painel
            desenho={<Icone nome={o.icone} className="w-full" />}
            titulo={ainda.length > 1 ? `${nomeCurto(o.nome)} (${ainda.length})` : o.nome}
            etiquetas={
              <>
                <Plaquinha cor={escolha!.lado === 'mochila' ? '#f2c14e' : '#c8a070'}>{escolha!.lado === 'mochila' ? 'NA MOCHILA' : `NO BAÚ DO ${NOME_DO_HEROI[quem].toUpperCase()}`}</Plaquinha>
                {marcasDe(ainda).map((m) => <Plaquinha key={m.diz} cor={m.cor === '#b02a2a' ? '#f08a8a' : '#8ad8c8'}>{m.diz}</Plaquinha>)}
              </>
            }
            acoes={
              escolha!.lado === 'mochila' ? (
                <Botao icone="dir" onClick={() => mexer('mochila')} apagado={ainda.some((id) => objetos.emprestados.includes(id))}>GUARDAR NO BAÚ</Botao>
              ) : (
                <Botao icone="esq" onClick={() => mexer('bau')} apagado={cap.cheia}>PÔR NA MOCHILA</Botao>
              )
            }
          >
            <p>{o.texto}</p>
            {o.dono && <p className="mt-0.5 text-[#6a4a2a]">DE QUEM É: {DONOS[o.dono].nome}</p>}
            <Extra texto={EXTRA_DO_OBJETO[o.id] ?? ''} />
          </Painel>
        ) : (
          <Painel desenho={<Icone nome="bau" className="w-full" />} titulo={`O baú do ${NOME_DO_HEROI[quem]}`}>
            <VerMais tema="papel" icone="mao" curto="Toque numa coisa para guardar ou levar.">
              <p>Toque numa coisa da mochila para guardar aqui, ou numa coisa do baú para levar de volta.</p>
              <p className="mt-1">A mochila tem {cap.total} espaços. As coisas iguais ficam juntas num espaço só. O que é emprestado não se guarda: tem que voltar para o dono.</p>
            </VerMais>
            {heroi !== quem && <p className="mt-1 text-[#7a3a1a]">Este é o baú do {NOME_DO_HEROI[quem]}. O que for guardado aqui, fica aqui.</p>}
          </Painel>
        )}
        {aviso && <p className="rounded-[3px] bg-black/50 px-1 py-0.5 text-center font-pixel text-[6px] leading-snug text-[#f8e08a] lg:text-[9px]" role="status">{aviso}</p>}
      </div>
      {lado(
        `BAÚ DO ${NOME_DO_HEROI[quem].toUpperCase()}`,
        'bau',
        <span className="font-pixel text-[7px] text-[#f4e2b4] lg:text-[10px]">{noBau.length ? `${noBau.length}` : 'VAZIO'}</span>,
        <div className="grid grid-cols-4 gap-1.5 lg:gap-2.5">
          {noBau.map((ids) => {
            const x = OBJETOS[ids[0]!]!;
            return <Slot key={ids[0]} icone={x.icone} nome={rotulo(x.nome)} conta={ids.length} marcas={marcasDe(ids)} escolhido={escolha?.lado === 'bau' && escolha.ids.includes(ids[0]!)} onEscolher={() => { setEscolha({ lado: 'bau', ids }); setAviso(null); }} />;
          })}
          {Array.from({ length: vaziosBau }, (_, k) => <Slot key={`v${k}`} vazio />)}
        </div>,
      )}
    </div>
  );
}

// -------------------------------------------------------------------------------------------- 2. coleção
const ICONE_DO_TIPO: Record<Lembranca['tipo'], string> = { devolvido: 'check', presente: 'presente', foragido: 'pessoas', trofeu: 'trofeu', ondas: 'gongo', tarefa: 'balao', caderno: 'caderno' };

function Colecao({ lista }: { lista: Lembranca[] }) {
  const [id, setId] = useState<string | null>(lista[0]?.id ?? null);
  const l = lista.find((x) => x.id === id);
  const POR_PRATELEIRA = 5;
  const prateleiras = Array.from({ length: Math.max(2, Math.ceil(lista.length / POR_PRATELEIRA)) }, (_, k) => lista.slice(k * POR_PRATELEIRA, (k + 1) * POR_PRATELEIRA));
  const corDe = (x: Lembranca) => (x.chefao ? visualDaRara(x.chefao).cor : x.tipo === 'ondas' ? '#f2c14e' : x.tipo === 'foragido' ? '#8ad8c8' : '#f4e2b4');
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-2 p-1.5 lg:gap-4 lg:p-3">
      <div className="min-h-0 overflow-y-auto pr-1">
        {!lista.length && <p className="mb-2 font-pixel text-[7px] leading-snug text-[#f4e2b4] lg:text-[10px]">As prateleiras ainda estão vazias. Devolva o que achou, ajude os foragidos e vença os chefões: as lembranças aparecem aqui.</p>}
        {prateleiras.map((fila, k) => (
          <div key={k} className="relative mb-3 lg:mb-5">
            <div className="grid grid-cols-5 gap-2 px-1 pb-[12px] lg:gap-3 lg:pb-[14px]">
              {fila.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => { tocar('pagina'); setId(x.id); }}
                  aria-pressed={x.id === id}
                  aria-label={x.nome}
                  className={`relative flex flex-col items-center justify-end transition-transform active:translate-y-[1px] ${x.id === id ? '-translate-y-[3px]' : ''}`}
                >
                  <span className="block w-[78%] rounded-full p-[8%]" style={{ background: x.id === id ? `radial-gradient(circle, ${corDe(x)}aa, transparent 70%)` : `radial-gradient(circle, ${corDe(x)}44, transparent 70%)` }} aria-hidden>
                    <Icone nome={x.icone} className="w-full drop-shadow-[0_2px_0_#000a]" />
                  </span>
                  {x.conta && x.conta > 1 && <span className="absolute right-[6%] top-0 rounded-[2px] bg-[#f2c14e] px-[2px] font-pixel text-[6px] leading-[10px] text-[#1a0e04] lg:text-[8px]">x{x.conta}</span>}
                  {x.chefao && (
                    <span className="absolute bottom-[34%] right-[10%] block w-[30%] rounded-full border-2 border-[#1a0e04] p-[3%]" style={{ background: visualDaRara(x.chefao).cor }} aria-hidden>
                      <Icone nome={visualDaRara(x.chefao).icone} className="w-full" />
                    </span>
                  )}
                  <span className="mt-0.5 line-clamp-2 max-w-full font-pixel text-[5px] leading-[1.25] text-[#f4e2b4] sm:text-[6px] lg:text-[8px]">{rotulo(x.nome.replace(/^Troféu: /, '').replace(/^Lembrança d[oa] /, ''))}</span>
                </button>
              ))}
              {Array.from({ length: POR_PRATELEIRA - fila.length }, (_, j) => (
                <span key={`v${j}`} className="flex aspect-square items-end justify-center" aria-hidden>
                  <span className="mb-1 block h-[30%] w-[50%] rounded-t-full bg-black/25" />
                </span>
              ))}
            </div>
            {/* a prateleira de madeira, com as mãos-francesas */}
            <span className="absolute inset-x-0 bottom-0 block h-[8px] rounded-[2px] border-2 border-[#1a0e04]" style={{ background: 'linear-gradient(#a8703c, #6a3e1c)' }} aria-hidden />
            <span className="absolute bottom-[-10px] left-[8%] block h-[10px] w-[6px] bg-[#3a2010]" aria-hidden />
            <span className="absolute bottom-[-10px] right-[8%] block h-[10px] w-[6px] bg-[#3a2010]" aria-hidden />
          </div>
        ))}
      </div>
      {l ? (
        <Painel
          desenho={<Icone nome={l.icone} className="w-full" />}
          titulo={l.nome}
          etiquetas={
            <Plaquinha cor="#e8c870">
              <span className="inline-flex items-center gap-[2px]">
                <span className="inline-block w-2 lg:w-3"><Icone nome={ICONE_DO_TIPO[l.tipo]} className="w-full" /></span>
                {NOME_DO_TIPO_DE_LEMBRANCA[l.tipo]}
              </span>
            </Plaquinha>
          }
        >
          <p>{l.texto}</p>
          <Extra texto={l.extra} />
          <p className="mt-1 text-[#8a6a3a]">Só para olhar: fica guardado no baú para sempre.</p>
        </Painel>
      ) : (
        <Painel desenho={<Icone nome="trofeu" className="w-full" />} titulo="A coleção">
          <VerMais tema="papel" icone="trofeu" curto="As lembranças do que já acabou.">
            Aqui ficam as lembranças do que já acabou: o que você devolveu, os presentes, os foragidos ajudados, os troféus dos chefões e os recordes.
          </VerMais>
        </Painel>
      )}
    </div>
  );
}

// -------------------------------------------------------------------------------------------- 3. equipamento
function Equipamento({ quem, save, onGravar }: { quem: Heroi; save: SaveHistoria | null; onGravar?: (s: SaveHistoria) => void }) {
  const pecas = pecasDoBau(save);
  const [id, setId] = useState<string | null>(save?.vestidas?.[quem] ?? pecas[0]?.id ?? null);
  const [aviso, setAviso] = useState<string | null>(null);
  const p = pecas.find((x) => x.id === id);
  const cor = COR_DO_HEROI[quem];
  const vazios = Math.max(0, Math.max(8, Math.ceil(pecas.length / 4) * 4) - pecas.length);
  const fazer = (r: { save: SaveHistoria; aviso: string }, som: 'selecionar' | 'martelo') => {
    if (!save || !onGravar) return;
    tocar(r.save === save ? 'falha' : som);
    setAviso(r.aviso);
    if (r.save !== save) onGravar(r.save);
  };
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1fr)] gap-2 p-1.5 lg:gap-4 lg:p-3">
      <div className="flex flex-col items-center gap-1 rounded-[6px] border-2 border-[#1a0e04] bg-black/30 px-1.5 py-1 lg:px-3 lg:py-2">
        <span className="font-pixel text-[7px] lg:text-[11px]" style={{ color: cor }}>{NOME_DO_HEROI[quem].toUpperCase()}</span>
        <EquipadoDoHeroi save={save} quem={quem} onAbrir={(r) => { tocar('pagina'); setId(r); }} />
      </div>
      <div className="min-h-0 overflow-y-auto p-[8px]">
        {pecas.length ? (
          <div className="grid grid-cols-4 gap-2.5 lg:gap-4">
            {pecas.map((x) => <SlotDaRara key={x.id} p={x} dono={quem} escolhida={x.id === id} onEscolher={() => { tocar('pagina'); setId(x.id); setAviso(null); }} />)}
            {Array.from({ length: vazios }, (_, k) => <Slot key={`v${k}`} vazio />)}
          </div>
        ) : (
          <p className="font-pixel text-[7px] leading-snug text-[#f4e2b4] lg:text-[10px]">Nenhuma peça rara ainda. Cada chefão vencido deixa uma: ela brilha aqui, e dá para vestir ou usar como emblema.</p>
        )}
      </div>
      <div className="flex min-h-0 flex-col gap-1">
        {p ? (
          <Painel
            desenho={<DesenhoDaRara id={p.id} className="w-full" />}
            titulo={p.nome}
            etiquetas={
              <>
                <Plaquinha cor="#c8a0ff">PEÇA RARA</Plaquinha>
                {p.vestidaPor && <Plaquinha cor={COR_DO_HEROI[p.vestidaPor]}>{p.vestidaPor === quem ? 'VESTINDO' : `O ${NOME_DO_HEROI[p.vestidaPor].toUpperCase()} VESTE`}</Plaquinha>}
                {p.emblemaDe && <Plaquinha cor="#f2c14e">{p.emblemaDe === quem ? 'EMBLEMA' : `EMBLEMA DO ${NOME_DO_HEROI[p.emblemaDe].toUpperCase()}`}</Plaquinha>}
              </>
            }
            acoes={
              save && onGravar ? (
                <>
                  <Botao icone="capa" onClick={() => fazer(vestirNoBau(save, quem, p.id), 'selecionar')}>{p.vestidaPor === quem ? 'TIRAR' : 'VESTIR'}</Botao>
                  {p.emblema && <Botao icone="estrela" onClick={() => fazer(emblemaNoBau(save, quem, p.id), 'martelo')}>{p.emblemaDe === quem ? 'TIRAR EMBLEMA' : 'USAR EMBLEMA'}</Botao>}
                </>
              ) : undefined
            }
          >
            <p className="flex items-start gap-1">
              <span className="mt-[1px] block w-3 shrink-0 lg:w-4"><Icone nome="estrela" className="w-full" /></span>
              <span><span className="text-[#7a3a1a]">PODER: </span>{p.poder}</span>
            </p>
            <Extra texto={p.extra} />
            {!onGravar && <p className="mt-1 text-[#8a6a3a]">(Só para ver: fora da história, nada muda.)</p>}
            {onGravar && (
              <VerMais tema="papel" icone="capa" className="mt-1 text-[#8a6a3a]" curto="Vestir é só enfeite.">
                Vestir é só enfeite (aparece no ombro). Cada gladiador usa até 2 emblemas: com 2, o mais antigo sai. Igual à forja.
              </VerMais>
            )}
          </Painel>
        ) : (
          <Painel desenho={<Icone nome="escudo" className="w-full" />} titulo="Equipamento">
            <p>As peças raras dos chefões ficam aqui. Toque numa para ver o poder dela.</p>
          </Painel>
        )}
        {aviso && <p className="rounded-[3px] bg-black/50 px-1 py-0.5 text-center font-pixel text-[6px] leading-snug text-[#f8e08a] lg:text-[9px]" role="status">{aviso}</p>}
      </div>
    </div>
  );
}

// -------------------------------------------------------------------------------------------- o baú
export default function Bau({ quem, heroi, objetos, onObjetos, save, onGravar, missoes = [], tarefas = [], achados = [], onFechar }: {
  /** De quem é o baú (o quarto onde ele está). */
  quem: Heroi;
  /** Quem está andando agora. */
  heroi: Heroi;
  objetos: EstadoObjetos;
  onObjetos: (e: EstadoObjetos) => void;
  save: SaveHistoria | null;
  /** Sem isso (o protótipo sem save), o equipamento é só para ver. */
  onGravar?: (s: SaveHistoria) => void;
  missoes?: readonly string[];
  tarefas?: readonly string[];
  achados?: readonly string[];
  onFechar: () => void;
}) {
  const [aba, setAba] = useState<Aba>('guardar');
  const lista = useMemo(() => colecao({ objetos, missoes, tarefas, achados, save }), [objetos, missoes, tarefas, achados, save]);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onFechar();
      const k = ['1', '2', '3'].indexOf(ev.key);
      if (k >= 0) {
        tocar('pagina');
        setAba(ABAS[k]!.id);
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onFechar]);
  const cor = COR_DO_HEROI[quem];
  return (
    <div
      className="fixed inset-0 z-[497] flex items-center justify-center bg-black/70"
      style={{ padding: 'max(6px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left))' }}
      role="dialog"
      aria-label={`O baú do ${NOME_DO_HEROI[quem]}`}
      onPointerDown={(ev) => ev.stopPropagation()}
    >
      <div className="relative flex h-full max-h-[38rem] w-full max-w-[60rem] flex-col">
        {/* A TAMPA aberta: madeira com as cintas de ferro, a plaquinha com o nome e o FECHAR */}
        <div className="relative z-[1] flex items-center justify-center rounded-t-[18px] border-4 border-b-0 border-[#1a0e04] px-3 py-1.5 lg:py-3" style={{ background: 'linear-gradient(#9a6234, #6a3e1c)', boxShadow: 'inset 0 3px 0 #c88a50, inset 0 -3px 0 #3a200c' }}>
          <Cinta className="left-[12%] top-0 h-full" />
          <Cinta className="right-[12%] top-0 h-full" />
          <span className="relative flex items-center gap-1.5 rounded-[3px] border-2 border-[#5a3a10] px-2 py-0.5" style={{ background: 'linear-gradient(#f2d070, #c8962a)', boxShadow: '0 2px 0 #1a0e04' }}>
            <span className="block w-4 lg:w-6"><Icone nome="bau" className="w-full" /></span>
            <h2 className="font-pixel text-[9px] text-[#3a2410] lg:text-sm">BAÚ DO {NOME_DO_HEROI[quem].toUpperCase()}</h2>
            <span className="block h-2 w-2 rounded-full border border-[#1a0e04]" style={{ background: cor }} aria-hidden />
          </span>
          <button type="button" autoFocus onClick={onFechar} aria-label="Fechar o baú" className="absolute right-[3%] top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full border-2 border-[#1a0e04] px-2 py-0.5 font-pixel text-[7px] text-[#3a2410] lg:text-[10px]" style={{ background: 'linear-gradient(#f2d070, #b8862a)' }}>
            <span className="block w-2.5"><Icone nome="xis" className="w-full" /></span>
            FECHAR
          </button>
        </div>
        {/* AS TRÊS PARTES (as plaquinhas de bronze) e o fundo de madeira */}
        <div className="relative flex min-h-0 flex-1 flex-col rounded-b-[10px] border-4 border-[#1a0e04]" style={MADEIRA}>
          <span className="pointer-events-none absolute inset-x-0 top-0 block h-[6px] border-b-2 border-[#1a1410]" style={{ background: 'linear-gradient(#8a8a96, #4a4a52)' }} aria-hidden />
          <div className="relative z-[1] mt-[8px] flex justify-center gap-1.5 px-2" role="tablist">
            {ABAS.map((a, k) => {
              const aberta = aba === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={aberta}
                  onClick={() => { tocar('pagina'); setAba(a.id); }}
                  className={`relative flex items-center gap-1 rounded-[4px] border-2 border-[#1a0e04] px-2 py-0.5 font-pixel text-[7px] transition-transform lg:px-4 lg:py-1.5 lg:text-[11px] ${aberta ? '-translate-y-[1px] text-[#2a1808]' : 'text-[#c8b890]'}`}
                  style={{ background: aberta ? 'linear-gradient(#f8dc80, #c8962a)' : 'linear-gradient(#5a5048, #3a3028)', boxShadow: aberta ? '0 2px 0 #1a0e04, 0 0 10px #f2c14e66' : 'inset 0 2px 0 #00000066' }}
                  title={`Tecla ${k + 1}`}
                >
                  <span className="block w-3 lg:w-4"><Icone nome={a.icone} className="w-full" /></span>
                  {a.nome}
                  {a.id === 'colecao' && lista.length > 0 && <span className="rounded-[2px] bg-[#1a0e04] px-[2px] text-[6px] text-[#f2c14e] lg:text-[8px]">{lista.length}</span>}
                </button>
              );
            })}
          </div>
          {aba === 'guardar' && <Guardar quem={quem} heroi={heroi} objetos={objetos} onObjetos={onObjetos} />}
          {aba === 'colecao' && <Colecao lista={lista} />}
          {aba === 'equipamento' && <Equipamento quem={quem} save={save} onGravar={onGravar} />}
        </div>
      </div>
    </div>
  );
}
