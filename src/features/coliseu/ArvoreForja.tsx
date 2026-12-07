import { useState, type CSSProperties } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { ARVORES, comprarNo, EMBLEMAS, equiparEmblema, MAX_EMBLEMAS, nivelDe, noDe, nomeDaRara, nosDo, podeComprar, PRECO, rarasLivres, TREINO_DO_NIVEL, vestir, type NoArvore } from '@/game/historia/arvore';
import { GladiadorVestido, visualDaRara } from './PecaVestida';
import type { SaveHistoria } from '@/game/historia/saves';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { AULA_FORJA } from '@/game/historia/tutoriais';
import { AulaUmaVez } from './Professor';

/**
 * A FORJA DO BRUTUS (06/12/2026, plano docs/PLANO-LUDUS-FORJA.md): a ÁRVORE DE BRONZE pregada na parede da forja.
 * O tronco tem o rosto do gladiador; saem 4 ramos (as 3 habilidades e o golpe final), cada um com 3 engrenagens
 * (os níveis), de baixo para cima. Cada engrenagem mostra o seu jeito:
 * - apagada com corrente: ainda falta o de baixo (ou a história ainda não chegou lá);
 * - acesa e pulsando: dá para evoluir;
 * - dourada: já tem.
 * Tocando numa engrenagem aparece o cartão: o que muda, o preço com os desenhos, o treino e o botão EVOLUIR.
 */
const NOMES: Record<Quem, string> = { cassius: 'CASSIUS', octavius: 'OCTAVIUS', helios: 'HELIOS' };
const COR: Record<Quem, string> = { cassius: '#e0782c', octavius: '#4ad46a', helios: '#7ad0ff' };
const BRONZE = '#b8743a';
const OURO = '#f2c14e';

export function ArvoreForja({ save, quemInicial = 'cassius', onGravar, onFechar, onTreinar }: { save: SaveHistoria; quemInicial?: Quem; onGravar: (s: SaveHistoria) => void; onFechar: () => void; /** EVOLUIR leva ao treino (o nível só acende depois de passar). */ onTreinar?: (id: string) => void }) {
  const [quem, setQuem] = useState<Quem>(quemInicial);
  const [escolhido, setEscolhido] = useState<string>(`${quemInicial}.${ARVORES[quemInicial].galhos[0]!.id}.1`);
  const [faisca, setFaisca] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const arv = ARVORES[quem];
  const nos = nosDo(save);
  const tem = (id: string) => nos.includes(id);
  const nivel = nivelDe(save, quem);
  const no = noDe(escolhido) ?? arv.nos[0]!;
  const estado = (n: NoArvore) => (tem(n.id) ? 'tem' : podeComprar(save, n.id).pode ? 'pode' : 'longe');
  const evoluir = () => {
    const p = podeComprar(save, no.id);
    if (!p.pode) {
      tocar('falha');
      setAviso(p.motivo ?? 'Ainda não dá.');
      return;
    }
    desbloquear();
    if (onTreinar) {
      tocar('martelo');
      onTreinar(no.id);
      return;
    }
    tocar('martelo');
    window.setTimeout(() => tocar('fanfarra'), 350);
    onGravar(comprarNo(save, no.id));
    setFaisca((k) => k + 1);
    setAviso(`${no.nome}! ${NOMES[quem]} AGORA É NV ${nivel + 1}.`);
  };
  const cor = COR[quem];
  const raras = save.raras ?? [];

  /** Uma engrenagem (um nível) do ramo. */
  const engrenagem = (n: NoArvore, corRamo: string, icone: string) => {
    const e = estado(n);
    const sel = escolhido === n.id;
    const c = e === 'tem' ? OURO : e === 'pode' ? corRamo : '#5a4a3a';
    return (
      <button
        key={n.id}
        type="button"
        onClick={() => {
          tocar('selecionar');
          setEscolhido(n.id);
          setAviso(null);
        }}
        className={`forja-no relative flex flex-col items-center ${e === 'pode' ? 'forja-pode' : ''}`}
        aria-label={`${n.nome}, nível ${n.nivel}: ${e === 'tem' ? 'já tem' : e === 'pode' ? 'pode evoluir' : 'ainda não'}`}
        aria-pressed={sel}
      >
        <span
          className={`relative flex aspect-square w-[2.9rem] items-center justify-center sm:w-[3.3rem] ${e === 'tem' ? 'engrenagem-ouro' : ''}`}
          style={{ filter: e === 'longe' ? 'grayscale(0.8) brightness(0.55)' : e === 'tem' ? `drop-shadow(0 0 6px ${OURO})` : `drop-shadow(0 0 5px ${corRamo})`, outline: sel ? '2px solid #fff' : undefined, outlineOffset: 2, borderRadius: '50%' }}
        >
          <span className="absolute inset-0" style={{ animation: e === 'pode' ? 'girar 6s linear infinite' : undefined }}>
            <Icone nome="engrenagem" className="w-full" />
          </span>
          <span className="relative block w-[46%] rounded-full p-[2px]" style={{ background: e === 'tem' ? '#5a3a10' : '#1a120c', boxShadow: `0 0 0 2px ${c}` }}>
            <Icone nome={icone} className="w-full" />
          </span>
          {e === 'longe' && (
            <span className="absolute -bottom-1 left-1/2 block w-[70%] -translate-x-1/2 rotate-[-12deg]" aria-hidden>
              <Icone nome="corrente" className="w-full" />
            </span>
          )}
        </span>
        <span className="mt-0.5 font-pixel text-[8px]" style={{ color: e === 'longe' ? '#7a6a58' : c }}>
          {n.nivel}
        </span>
      </button>
    );
  };

  const ramo = (gid: string) => {
    const g = arv.galhos.find((x) => x.id === gid)!;
    const doRamo = arv.nos.filter((x) => x.galho === gid).sort((a, b) => b.nivel - a.nivel);
    const acesos = doRamo.filter((x) => tem(x.id)).length;
    return (
      <div key={gid} className="relative flex flex-col items-center gap-1">
        {/* a haste de bronze do ramo: acende de baixo para cima */}
        <span className="absolute bottom-7 top-5 left-1/2 block w-2 -translate-x-1/2 rounded" style={{ background: '#4a2e16', boxShadow: 'inset 0 0 0 1px #2a1a0c' }} aria-hidden>
          <span className="absolute bottom-0 left-0 block w-full rounded transition-all duration-500" style={{ height: `${(acesos / 3) * 100}%`, background: OURO, boxShadow: `0 0 8px ${OURO}` }} />
        </span>
        {doRamo.map((x) => engrenagem(x, g.cor, g.icone))}
        <span className="relative mt-0.5 rounded bg-[#2a1a0c] px-1.5 py-0.5 text-center font-pixel text-[8px] leading-tight sm:text-[9px]" style={{ color: g.cor, boxShadow: `0 0 0 1px ${BRONZE}` }}>
          {g.nome}
        </span>
      </div>
    );
  };

  const preco = PRECO[no.nivel];
  const pode = podeComprar(save, no.id);
  const treino = TREINO_DO_NIVEL[no.id];
  const galhoDoNo = arv.galhos.find((g) => g.id === no.galho)!;
  const ids = arv.galhos.map((g) => g.id);

  return (
    <div className="forja-tela fixed inset-0 z-[85] overflow-y-auto bg-[#0b0810]/95 p-3" role="dialog" aria-modal="true" aria-label="A forja do Brutus">
      <AulaUmaVez id="forja" falas={AULA_FORJA} />
      <div className="mx-auto flex max-w-4xl flex-col gap-2">
        {/* o topo: a forja, as engrenagens e as raras */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="forja-fogo relative block h-8 w-8" aria-hidden>
              <Icone nome="fogo" className="w-full" />
            </span>
            <p className="font-pixel text-sm text-[#f2c14e] sm:text-base">A FORJA DO BRUTUS</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="pixel-box flex items-center gap-2 px-2.5 py-1 font-pixel text-[11px] text-[#f2c14e]">
              <span className="block w-5"><Icone nome="engrenagem" className="w-full" /></span>
              {save.pecas ?? 0}
            </span>
            <span className="pixel-box flex items-center gap-2 px-2.5 py-1 font-pixel text-[11px] text-[#c8a0ff]" title={raras.map(nomeDaRara).join(' · ')}>
              <span className="block w-5"><Icone nome="lampejo" className="w-full" /></span>
              {rarasLivres(save)} RARAS
            </span>
            <button type="button" onClick={onFechar} className="pixel-box px-3 py-1.5 font-pixel text-[10px] text-[#f4e2b4]" aria-label="Fechar a forja">
              VOLTAR
            </button>
          </div>
        </div>

        {/* os três gladiadores (dá para trocar aqui dentro) */}
        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Gladiadores">
          {(['cassius', 'octavius', 'helios'] as Quem[]).map((q) => (
            <button
              key={q}
              type="button"
              role="tab"
              aria-selected={quem === q}
              onClick={() => {
                tocar('selecionar');
                setQuem(q);
                setEscolhido(`${q}.${ARVORES[q].galhos[0]!.id}.1`);
                setAviso(null);
              }}
              className="pixel-box flex items-center justify-center gap-2 px-2 py-1"
              style={{ boxShadow: quem === q ? `0 0 0 2px ${COR[q]}, 0 0 16px ${COR[q]}66` : undefined, opacity: quem === q ? 1 : 0.7 }}
            >
              <span className="font-pixel text-[10px]" style={{ color: COR[q] }}>{NOMES[q]}</span>
              <span className="font-pixel text-[11px] text-[#f4e2b4]">NV {nivelDe(save, q)}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-2 md:grid-cols-[1.35fr_1fr]">
          {/* A ÁRVORE DE BRONZE, pregada na parede */}
          <div
            className="forja-arvore relative overflow-hidden rounded-md p-2.5"
            style={{ background: `radial-gradient(ellipse at 50% 100%, ${cor}22, transparent 60%), repeating-linear-gradient(90deg, #2a1c14 0 22px, #241810 22px 24px), #241810`, boxShadow: `inset 0 0 0 3px #3a2414, inset 0 0 0 5px ${BRONZE}55` }}
          >
            {/* os pregos nos cantos */}
            {[
              ['6px', '6px'],
              ['calc(100% - 14px)', '6px'],
              ['6px', 'calc(100% - 14px)'],
              ['calc(100% - 14px)', 'calc(100% - 14px)'],
            ].map(([l, t], k) => (
              <span key={k} className="absolute block h-2 w-2 rounded-full" style={{ left: l, top: t, background: BRONZE, boxShadow: '0 0 0 1px #2a1a0c' }} aria-hidden />
            ))}
            {faisca > 0 && (
              <div key={faisca} className="forja-faiscas pointer-events-none absolute inset-0" aria-hidden>
                {Array.from({ length: 14 }, (_, k) => (
                  <span key={k} className="faisca absolute block h-1.5 w-1.5 rounded-full bg-[#ffd04a]" style={{ left: '50%', top: '60%', '--dx': `${Math.cos(k * 0.45) * 140}px`, '--dy': `${-Math.abs(Math.sin(k * 0.45)) * 120 - 20}px` } as CSSProperties} />
                ))}
              </div>
            )}
            <div className="relative grid grid-cols-[1fr_1fr_auto_1fr_1fr] items-end gap-1 sm:gap-2">
              {ramo(ids[0]!)}
              {ramo(ids[1]!)}
              {/* o tronco, com o rosto do gladiador */}
              <div className="relative flex h-full flex-col items-center justify-end">
                <span className="absolute bottom-10 top-0 left-1/2 block w-3 -translate-x-1/2 rounded-t" style={{ background: `linear-gradient(90deg, #6a4020, ${BRONZE}, #6a4020)` }} aria-hidden />
                <span className="relative block w-14 rounded-full border-[3px] bg-[#1a120c] p-1 sm:w-16" style={{ borderColor: BRONZE, boxShadow: `0 0 12px ${cor}66` }}>
                  <GladiadorVestido quem={quem} peca={save.vestidas?.[quem]} />
                </span>
                <span className="relative mt-0.5 font-pixel text-[9px]" style={{ color: cor }}>NV {nivel}</span>
              </div>
              {ramo(ids[2]!)}
              {ramo(ids[3]!)}
            </div>
          </div>

          {/* O CARTÃO do nível tocado */}
          <div className="pixel-box flex flex-col gap-1.5 p-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-pixel text-xs" style={{ color: galhoDoNo.cor }}>{no.nome}</p>
              <p className="font-pixel text-[9px] text-white/60">{galhoDoNo.nome} · NÍVEL {no.nivel}</p>
            </div>
            <p className="text-[13px] leading-snug text-white/85">{no.texto}</p>
            {treino && (
              <p className="rounded bg-[#1a120c] px-2 py-1 text-[12px] leading-snug text-[#f4e2b4]">
                <span className="font-pixel text-[9px] text-[#f2c14e]">TREINO: {treino.nome.toUpperCase()}</span>
                <br />
                {treino.meta} <span className="text-white/50">({treino.onde})</span>
              </p>
            )}
            {tem(no.id) ? (
              <p className="font-pixel text-[10px] text-[#f2c14e]">JÁ TEM ESTE NÍVEL.</p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-3 font-pixel text-[11px]">
                  <span className="flex items-center gap-1 text-[#f2c14e]">
                    <span className="block w-5"><Icone nome="engrenagem" className="w-full" /></span>
                    {preco.pecas}
                  </span>
                  {preco.raras > 0 && (
                    <span className="flex items-center gap-1 text-[#c8a0ff]">
                      <span className="block w-5"><Icone nome="lampejo" className="w-full" /></span>
                      {preco.raras} RARA{preco.raras > 1 ? 'S' : ''}
                    </span>
                  )}
                </span>
                <button type="button" onClick={evoluir} className={`pixel-box px-4 py-2 font-pixel text-[11px] ${pode.pode ? 'forja-pode text-[#f2c14e]' : 'text-white/40'}`}>
                  EVOLUIR
                </button>
              </div>
            )}
            {!tem(no.id) && !pode.pode && <p className="text-xs text-white/55">{pode.motivo}</p>}
            {aviso && <p className="forja-aviso font-pixel text-[10px] text-[#f2c14e]" aria-live="polite">{aviso}</p>}
          </div>
        </div>

        {/* OS EMBLEMAS: cada peça rara também é um emblema com um poder; 2 por gladiador */}
        {raras.some((r) => EMBLEMAS[r]) && (
          <div className="flex flex-col gap-1.5 rounded-md border-2 border-[#3a2a1c] bg-[#120c14] p-2">
            <p className="font-pixel text-[9px] text-[#f2c14e]">
              EMBLEMAS DO {NOMES[quem]}: {(save.emblemas?.[quem] ?? []).length}/{MAX_EMBLEMAS} (TOQUE PARA EQUIPAR OU TIRAR)
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {raras
                .filter((r) => EMBLEMAS[r])
                .map((r) => {
                  const de = (Object.keys(save.emblemas ?? {}) as Quem[]).find((q) => save.emblemas?.[q]?.includes(r));
                  const v = visualDaRara(r);
                  return (
                    <button
                      key={`em-${r}`}
                      type="button"
                      onClick={() => {
                        tocar(de === quem ? 'selecionar' : 'martelo');
                        onGravar(equiparEmblema(save, quem, r));
                        setAviso(de === quem ? `${NOMES[quem]} TIROU O EMBLEMA: ${nomeDaRara(r)}.` : `EMBLEMA EQUIPADO NO ${NOMES[quem]}: ${EMBLEMAS[r]}`);
                      }}
                      className="flex items-center gap-2 rounded border bg-[#1a1028] p-1.5 text-left"
                      style={{ borderColor: de ? COR[de] : '#3a2a4a', boxShadow: de === quem ? `0 0 10px ${COR[quem]}` : undefined, opacity: de && de !== quem ? 0.6 : 1 }}
                    >
                      <span className="block w-6 shrink-0 rounded-full border-2 p-0.5" style={{ borderColor: v.cor, background: `${v.cor}33` }}>
                        <Icone nome={v.icone} className="w-full" />
                      </span>
                      <span className="flex flex-col">
                        <span className="font-pixel text-[8px]" style={{ color: v.cor }}>{nomeDaRara(r)}{de ? ` · ${NOMES[de]}` : ''}</span>
                        <span className="text-[11px] leading-tight text-white/75">{EMBLEMAS[r]}</span>
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        )}
        {/* as peças raras ganhas */}
        {raras.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="font-pixel text-[9px] text-[#c8a0ff]">VESTIR: TOQUE NUMA PEÇA RARA E O {NOMES[quem]} USA NO OMBRO (TOQUE DE NOVO PARA TIRAR)</p>
            <div className="flex flex-wrap gap-1.5" aria-label="Peças raras ganhas">
              {raras.map((r) => {
                const de = (Object.keys(save.vestidas ?? {}) as Quem[]).find((q) => save.vestidas?.[q] === r);
                const v = visualDaRara(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      tocar('selecionar');
                      onGravar(vestir(save, quem, r));
                      setAviso(de === quem ? `${NOMES[quem]} TIROU: ${nomeDaRara(r)}.` : `${NOMES[quem]} VESTIU: ${nomeDaRara(r)}!`);
                    }}
                    className="flex items-center gap-1 rounded border bg-[#1a1028] px-2 py-0.5 font-pixel text-[8px] text-[#c8a0ff]"
                    style={{ borderColor: de ? COR[de] : '#6a4aa0', boxShadow: de === quem ? `0 0 8px ${COR[quem]}` : undefined }}
                  >
                    <span className="block w-3 shrink-0 rounded-sm" style={{ background: v.cor }}>
                      <Icone nome={v.icone} className="w-full" />
                    </span>
                    {nomeDaRara(r)}
                    {de && <span style={{ color: COR[de] }}> · {NOMES[de]}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
