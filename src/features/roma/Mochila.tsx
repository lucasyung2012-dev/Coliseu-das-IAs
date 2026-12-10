import { useState } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { EMBLEMAS, equiparEmblema, MAX_EMBLEMAS, nomeDaRara, rarasLivres } from '@/game/historia/arvore';
import { FERREIRO, type SaveHistoria } from '@/game/historia/saves';
import { AULA_MOCHILA } from '@/game/historia/tutoriais';
import { NOME_DO_HEROI } from '@/game/roma/romaNova';
import { DONOS, NADA, NOME_DO_TIPO, OBJETOS, type EstadoObjetos } from '@/game/roma/objetosDaHistoria';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';
import { AulaUmaVez } from '../coliseu/Professor';
import { PaginasDoCaderno } from './Caderno';

/**
 * A MOCHILA (07/12/2026, o Lucas: "um botão tipo mochila, que dá pra ver lá dentro o caderno, a peça, os
 * emblemas e o equipamento"). Quatro abas. O baú fica para outra coisa, especial do Ludus (a detalhar).
 * Sem save (o protótipo), mostra o último save só para ver, e não deixa trocar emblema.
 */
type Aba = 'caderno' | 'objetos' | 'pecas' | 'emblemas' | 'equipamento';
const ABAS: { id: Aba; nome: string; icone: string }[] = [
  { id: 'caderno', nome: 'CADERNO', icone: 'livro' },
  // 10/12/2026: os objetos da história (chaves, a engrenagem, cartas, lembranças, o que é para entregar)
  { id: 'objetos', nome: 'OBJETOS', icone: 'chave' },
  { id: 'pecas', nome: 'PEÇAS', icone: 'engrenagem' },
  { id: 'emblemas', nome: 'EMBLEMAS', icone: 'estrela' },
  { id: 'equipamento', nome: 'EQUIPAMENTO', icone: 'escudo' },
];
const TRES: Quem[] = ['cassius', 'octavius', 'helios'];

/** O equipamento que pode estar na mochila: o do ferreiro e o presente do Brutus. */
const TODO_EQUIPAMENTO = [...FERREIRO, { id: 'elmo-brutus' as const, nome: 'Elmo do Brutus', icone: 'coroa', custo: 0, efeito: '+20 Vida e +1 Defesa (presente, não se compra)' }];

function Vazio({ texto }: { texto: string }) {
  return <p className="border-2 border-dashed border-[#c8a870] p-2 text-center text-[#6a4a2a]">{texto}</p>;
}

/** A aba dos OBJETOS DA HISTÓRIA: o que está na mochila (com onde achou e para que serve) e o que já foi devolvido. */
function Objetos({ e }: { e: EstadoObjetos }) {
  const tem = e.tem.map((id) => OBJETOS[id]).filter((o) => !!o);
  const foram = e.foram.map((id) => OBJETOS[id]).filter((o) => !!o);
  return (
    <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
      {tem.length ? (
        <ul className="flex flex-col gap-1">
          {tem.map((o) => {
            const emprestado = e.emprestados.includes(o.id);
            const dono = o.dono ? DONOS[o.dono] : null;
            return (
              <li key={o.id} className="flex items-start gap-2 border-2 border-[#8a5a2a] bg-[#f8f0d8] p-1.5">
                <span className="block w-7 shrink-0 sm:w-9">
                  <Icone nome={o.icone} className="w-full" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-1">
                    <span className="text-[8px] text-[#7a3a1a] sm:text-[10px]">{o.nome.toUpperCase()}</span>
                    <span className="border border-[#c8a870] px-0.5 text-[#8a6a3a]">{NOME_DO_TIPO[o.tipo]}</span>
                    {emprestado && dono && <span className="border border-[#d0383c] px-0.5 text-[#b02a2a]">EMPRESTADO: DEVOLVER PARA {dono.nome.toUpperCase()}</span>}
                  </span>
                  <span>{o.texto}</span>
                  <span className="text-[#6a4a2a]">ONDE ACHOU: {o.onde}</span>
                  <span className="text-[#6a4a2a]">PARA QUÊ: {o.paraQue}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <Vazio texto="Nada ainda. Nas casas tem chaves, cartas e lembranças: com o dono em casa, peça; sem ele, só dá para pegar o que está perdido ou foi deixado para você." />
      )}
      {foram.length > 0 && (
        <>
          <h3 className="mb-1 mt-3 text-[9px] text-[#7a3a1a] sm:text-[11px]">JÁ DEVOLVIDOS E ENTREGUES</h3>
          <ul className="grid grid-cols-2 gap-1">
            {foram.map((o) => (
              <li key={o.id} className="flex items-center gap-1 border-2 border-dashed border-[#c8a870] p-1 text-[#8a6a3a]">
                <span className="block w-3 opacity-60">
                  <Icone nome={o.icone} className="w-full" />
                </span>
                {o.nome}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default function Mochila({ achados, objetos = NADA, save, onGravar, onFechar }: { achados: string[]; objetos?: EstadoObjetos; save: SaveHistoria | null; onGravar?: (s: SaveHistoria) => void; onFechar: () => void }) {
  const [aba, setAba] = useState<Aba>('caderno');
  const [aviso, setAviso] = useState<string | null>(null);
  const raras = [...new Set((save?.raras ?? []).map((r) => r.replace(/\+$/, '')))];
  const emblemas = raras.filter((r) => EMBLEMAS[r]);
  const donoDo = (r: string) => TRES.find((q) => save?.emblemas?.[q]?.includes(r));
  return (
    <div className="absolute inset-0 z-[497] flex items-center justify-center bg-black/60 p-2" role="dialog" aria-label="A mochila" onPointerDown={(ev) => ev.stopPropagation()}>
      <AulaUmaVez id="mochila" falas={AULA_MOCHILA} />
      {/* a MOCHILA DE COURO: a alça de cima, as alças dos lados, a aba com as fivelas e os bolsos */}
      <div className="relative flex h-full max-h-full w-full max-w-[36rem] flex-col pt-[14px]">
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
            {ABAS.map((a) => {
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
          <div className="relative z-[1] mx-3 mb-3 mt-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[6px] border-2 border-[#2a1808] bg-[#efe0bc] shadow-[inset_0_3px_6px_#0006]">
        {aba === 'caderno' && <PaginasDoCaderno achados={achados} />}
        {aba === 'objetos' && <Objetos e={objetos} />}

        {aba === 'pecas' && (
          <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
            <div className="flex items-center gap-2 border-2 border-[#8a5a2a] bg-[#f8f0d8] p-2">
              <span className="block w-8 sm:w-10">
                <Icone nome="engrenagem" className="w-full" />
              </span>
              <span className="flex flex-col">
                <span className="text-[12px] sm:text-base">{save?.pecas ?? 0} ENGRENAGENS</span>
                <span className="text-[#6a4a2a]">Caem nas lutas, nos segredos e nos foragidos. O ferreiro do Ludus troca por golpe novo.</span>
              </span>
            </div>
            <h3 className="mb-1 mt-3 flex items-center gap-1.5 text-[9px] text-[#7a3a1a] sm:text-[11px]">
              PEÇAS RARAS DOS CHEFÕES
              <span className="ml-auto text-[#8a6a3a]">{save ? `${rarasLivres(save)} sem usar` : ''}</span>
            </h3>
            {raras.length ? (
              <ul className="grid grid-cols-2 gap-1">
                {raras.map((r) => (
                  <li key={r} className="flex items-center gap-1 border-2 border-[#c8a870] bg-[#f8f0d8] p-1">
                    <span className="block w-3">
                      <Icone nome="peca" className="w-full" />
                    </span>
                    {nomeDaRara(r)}
                  </li>
                ))}
              </ul>
            ) : (
              <Vazio texto="Nenhuma ainda. Cada chefão vencido deixa uma peça rara. Elas abrem os degraus de cima da forja e viram emblemas." />
            )}
          </div>
        )}

        {aba === 'emblemas' && (
          <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
            <p className="mb-1 text-[#6a4a2a]">Cada peça rara também é um emblema com um poder. Cada gladiador usa até {MAX_EMBLEMAS}.{onGravar ? ' Toque num emblema e escolha quem usa.' : ''}</p>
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
              <Vazio texto="Nenhum emblema ainda. Vença um chefão: a peça rara dele vira emblema." />
            )}
            {aviso && <p className="mt-1 text-center text-[#7a3a1a]">{aviso}</p>}
          </div>
        )}

        {aba === 'equipamento' && (
          <div className="overflow-y-auto px-3 py-2 font-pixel text-[7px] leading-snug text-[#3a2410] sm:text-[9px]">
            <p className="mb-1 text-[#6a4a2a]">O equipamento vale para os três, sempre. O que falta, o ferreiro faz com engrenagens.</p>
            <ul className="flex flex-col gap-1">
              {TODO_EQUIPAMENTO.map((e) => {
                const tem = (save?.equipamento ?? []).includes(e.id);
                if (!tem && e.id === 'elmo-brutus') return null; // o presente é surpresa: só aparece quando ganha
                return (
                  <li key={e.id} className={`flex items-center gap-1.5 border-2 p-1 ${tem ? 'border-[#8a5a2a] bg-[#f8f0d8]' : 'border-dashed border-[#c8a870] text-[#8a6a3a]'}`}>
                    <span className={`block w-5 sm:w-6 ${tem ? '' : 'opacity-40 grayscale'}`}>
                      <Icone nome={e.icone} className="w-full" />
                    </span>
                    <span className="min-w-0 flex-1">
                      {e.nome.toUpperCase()}
                      <span className="block text-[#6a4a2a]">{e.efeito}</span>
                    </span>
                    <span>{tem ? 'NA MOCHILA' : `${e.custo} ENGRENAGENS NO FERREIRO`}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}
