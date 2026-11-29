import { useState, type CSSProperties } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { ARVORES, comprarNo, EMBLEMAS, equiparEmblema, MAX_EMBLEMAS, nivelDe, noDe, nomeDaRara, podeComprar, PRECO, rarasLivres, trocarEscolha, vestir, type NoArvore } from '@/game/historia/arvore';
import { GladiadorVestido, visualDaRara } from './PecaVestida';
import type { SaveHistoria } from '@/game/historia/saves';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';

/**
 * A FORJA DO BRUTUS (29/11/2026): a árvore de cada gladiador. Em cima, os três (com o nível de cada um); no meio,
 * a árvore (três galhos de baixo para cima e o golpe final no alto) com os galhos acesos na cor do gladiador;
 * embaixo, o que o degrau escolhido faz, quanto custa e o botão de forjar. Faíscas e martelada a cada compra.
 */
const NOMES: Record<Quem, string> = { cassius: 'CASSIUS', octavius: 'OCTAVIUS', helios: 'HELIOS' };
const COR: Record<Quem, string> = { cassius: '#e0782c', octavius: '#4ad46a', helios: '#7ad0ff' };

export function ArvoreForja({ save, quemInicial = 'cassius', onGravar, onFechar }: { save: SaveHistoria; quemInicial?: Quem; onGravar: (s: SaveHistoria) => void; onFechar: () => void }) {
  const [quem, setQuem] = useState<Quem>(quemInicial);
  const [escolhido, setEscolhido] = useState<string>(`${quemInicial}.${ARVORES[quemInicial].galhos[0]!.id}.1`);
  const [faisca, setFaisca] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const arv = ARVORES[quem];
  const tem = (id: string) => (save.arvore?.nos ?? []).includes(id);
  const nivel = nivelDe(save, quem);
  const no = noDe(escolhido) ?? arv.nos[0]!;
  const estado = (n: NoArvore) => (tem(n.id) ? 'tem' : podeComprar(save, n.id).pode ? 'pode' : 'longe');
  const forjar = (escolha?: 'a' | 'b') => {
    const p = podeComprar(save, no.id);
    if (!p.pode) {
      tocar('falha');
      setAviso(p.motivo ?? 'Ainda não dá.');
      return;
    }
    desbloquear();
    tocar('martelo');
    window.setTimeout(() => tocar('fanfarra'), 350);
    onGravar(comprarNo(save, no.id, escolha));
    setFaisca((k) => k + 1);
    setAviso(`${no.nome}${escolha ? `: ${no.opcoes?.find((o) => o.id === escolha)?.nome}` : ''} FORJADO! ${NOMES[quem]} AGORA É NV ${nivel + 1}.`);
  };
  const trocar = (escolha: 'a' | 'b') => {
    tocar('selecionar');
    onGravar(trocarEscolha(save, no.id, escolha));
    setAviso(`AGORA: ${no.opcoes?.find((o) => o.id === escolha)?.nome}.`);
  };
  const cor = COR[quem];
  const raras = save.raras ?? [];

  const medalhao = (n: NoArvore, grande = false) => {
    const e = estado(n);
    const galho = arv.galhos.find((g) => g.id === n.galho);
    const c = galho?.cor ?? cor;
    const sel = escolhido === n.id;
    const escolha = save.arvore?.escolhas[n.id];
    return (
      <button
        key={n.id}
        type="button"
        onClick={() => {
          tocar('selecionar');
          setEscolhido(n.id);
          setAviso(null);
        }}
        className={`forja-no relative flex flex-col items-center gap-1 ${e === 'pode' ? 'forja-pode' : ''}`}
        aria-label={`${n.nome}: ${e === 'tem' ? 'forjado' : e === 'pode' ? 'pode forjar' : 'ainda não'}`}
        aria-pressed={sel}
      >
        <span
          className="flex aspect-square items-center justify-center rounded-full border-[3px]"
          style={{
            width: grande ? '4.4rem' : '3.4rem',
            borderColor: e === 'longe' ? '#3a3440' : c,
            background: e === 'tem' ? `radial-gradient(circle at 35% 30%, ${c}, ${c}88 60%, #140c22)` : '#140c22',
            boxShadow: e === 'tem' ? `0 0 14px ${c}aa` : sel ? `0 0 0 3px #fff8` : undefined,
            outline: sel ? '2px solid #fff' : undefined,
            outlineOffset: 3,
            opacity: e === 'longe' ? 0.55 : 1,
          }}
        >
          <Icone nome={n.degrau === 4 ? 'coroa' : galho?.icone ?? 'estrela'} className="w-[58%]" />
        </span>
        {n.opcoes && tem(n.id) && (
          <span className="absolute -right-1 top-0 rounded bg-black px-1 font-pixel text-[9px]" style={{ color: c }}>
            {escolha === 'b' ? 'B' : 'A'}
          </span>
        )}
        <span className="max-w-[6.5rem] text-center font-pixel text-[8px] leading-tight sm:text-[9px]" style={{ color: e === 'longe' ? '#8a8276' : '#f4e2b4' }}>
          {n.nome}
        </span>
      </button>
    );
  };

  const final = arv.nos.find((n) => n.degrau === 4)!;
  const preco = PRECO[no.degrau];
  const pode = podeComprar(save, no.id);

  return (
    <div className="forja-tela fixed inset-0 z-[85] overflow-y-auto bg-[#0b0810]/95 p-3" role="dialog" aria-modal="true" aria-label="A forja do Brutus">
      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        {/* o topo: a forja, as peças e as raras */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="forja-fogo relative block h-9 w-9" aria-hidden>
              <Icone nome="fogo" className="w-full" />
            </span>
            <div>
              <p className="font-pixel text-sm text-[#f2c14e] sm:text-base">A FORJA DO BRUTUS</p>
              <p className="text-[11px] text-white/60">Cada degrau forjado aparece na luta.</p>
            </div>
          </div>
          <button type="button" onClick={onFechar} className="pixel-box px-3 py-1.5 font-pixel text-[10px] text-[#f4e2b4]" aria-label="Fechar a forja">
            VOLTAR
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="pixel-box flex items-center gap-2 px-3 py-1.5 font-pixel text-[11px] text-[#f2c14e]">
            <span className="block w-5"><Icone nome="engrenagem" className="w-full" /></span>
            {save.pecas ?? 0} PEÇAS
          </span>
          <span className="pixel-box flex items-center gap-2 px-3 py-1.5 font-pixel text-[11px] text-[#c8a0ff]" title={raras.map(nomeDaRara).join(' · ')}>
            <span className="block w-5"><Icone nome="lampejo" className="w-full" /></span>
            {rarasLivres(save)} RARAS
            <span className="text-[9px] text-white/50">({raras.length} ganhas)</span>
          </span>
        </div>

        {/* os três gladiadores */}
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
              className="pixel-box flex items-center gap-2 p-2"
              style={{ boxShadow: quem === q ? `0 0 0 2px ${COR[q]}, 0 0 16px ${COR[q]}66` : undefined, opacity: quem === q ? 1 : 0.7 }}
            >
              <span className="block w-10 shrink-0 sm:w-12">
                <GladiadorVestido quem={q} peca={save.vestidas?.[q]} />
              </span>
              <span className="flex flex-col items-start">
                <span className="font-pixel text-[10px]" style={{ color: COR[q] }}>{NOMES[q]}</span>
                <span className="font-pixel text-[13px] text-[#f4e2b4]">NV {nivelDe(save, q)}</span>
              </span>
            </button>
          ))}
        </div>

        {/* a árvore */}
        <div className="forja-arvore relative overflow-hidden rounded-md border-2 border-[#3a2a1c] p-3" style={{ background: `radial-gradient(ellipse at 50% 110%, ${cor}33, transparent 60%), linear-gradient(#1a1018, #0e0a12)` }}>
          {faisca > 0 && (
            <div key={faisca} className="forja-faiscas pointer-events-none absolute inset-0" aria-hidden>
              {Array.from({ length: 14 }, (_, k) => (
                <span key={k} className="faisca absolute block h-1.5 w-1.5 rounded-full bg-[#ffd04a]" style={{ left: '50%', top: '60%', '--dx': `${Math.cos(k * 0.45) * 140}px`, '--dy': `${-Math.abs(Math.sin(k * 0.45)) * 120 - 20}px` } as CSSProperties} />
              ))}
            </div>
          )}
          <div className="flex flex-col items-center gap-3">
            {medalhao(final, true)}
            <span className="font-pixel text-[8px] text-white/45">GOLPE FINAL: ABRE COM 6 DEGRAUS</span>
            <div className="grid w-full grid-cols-3 gap-2">
              {arv.galhos.map((g) => {
                const nos = arv.nos.filter((x) => x.galho === g.id).sort((a, b) => b.degrau - a.degrau);
                const acesos = nos.filter((x) => tem(x.id)).length;
                return (
                  <div key={g.id} className="relative flex flex-col items-center gap-2">
                    {/* o tronco do galho: acende de baixo para cima */}
                    <span className="absolute bottom-8 top-6 left-1/2 block w-1.5 -translate-x-1/2 rounded bg-[#2a2030]" aria-hidden>
                      <span className="absolute bottom-0 left-0 block w-full rounded transition-all duration-500" style={{ height: `${(acesos / 3) * 100}%`, background: g.cor, boxShadow: `0 0 8px ${g.cor}` }} />
                    </span>
                    {nos.map((x) => medalhao(x))}
                    <span className="relative mt-1 flex items-center gap-1 font-pixel text-[9px]" style={{ color: g.cor }}>
                      <span className="block w-4"><Icone nome={g.icone} className="w-full" /></span>
                      {g.nome}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* o degrau escolhido */}
        <div className="pixel-box flex flex-col gap-2 p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-pixel text-xs" style={{ color: cor }}>{no.nome}</p>
            <p className="font-pixel text-[10px] text-white/60">{no.degrau === 4 ? 'GOLPE FINAL' : `DEGRAU ${no.degrau}`}</p>
          </div>
          <p className="text-sm text-white/85">{no.texto}</p>
          {no.opcoes && (
            <div className="grid gap-2 sm:grid-cols-2">
              {no.opcoes.map((o) => {
                const atual = tem(no.id) && (save.arvore?.escolhas[no.id] ?? 'a') === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => (tem(no.id) ? trocar(o.id) : forjar(o.id))}
                    className="pixel-box flex flex-col items-start gap-1 p-2 text-left"
                    style={{ boxShadow: atual ? `0 0 0 2px ${cor}` : undefined }}
                  >
                    <span className="font-pixel text-[10px]" style={{ color: atual ? cor : '#f4e2b4' }}>
                      {o.id.toUpperCase()}: {o.nome}
                      {atual ? ' (USANDO)' : ''}
                    </span>
                    <span className="text-xs text-white/75">{o.texto}</span>
                    <span className="font-pixel text-[8px] text-white/50">{tem(no.id) ? (atual ? 'EM USO' : 'TOQUE PARA TROCAR (DE GRAÇA)') : 'TOQUE PARA FORJAR ESTA'}</span>
                  </button>
                );
              })}
            </div>
          )}
          {!tem(no.id) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-3 font-pixel text-[10px]">
                <span className="flex items-center gap-1 text-[#f2c14e]">
                  <span className="block w-4"><Icone nome="engrenagem" className="w-full" /></span>
                  {preco.pecas}
                </span>
                {preco.raras > 0 && (
                  <span className="flex items-center gap-1 text-[#c8a0ff]">
                    <span className="block w-4"><Icone nome="lampejo" className="w-full" /></span>
                    {preco.raras} RARA{preco.raras > 1 ? 'S' : ''}
                  </span>
                )}
              </span>
              {!no.opcoes && (
                <button type="button" onClick={() => forjar()} className={`pixel-box px-4 py-2 font-pixel text-[11px] ${pode.pode ? 'text-[#f2c14e]' : 'text-white/40'}`}>
                  FORJAR
                </button>
              )}
            </div>
          )}
          {!tem(no.id) && !pode.pode && <p className="text-xs text-white/50">{pode.motivo}</p>}
          {aviso && <p className="forja-aviso font-pixel text-[10px] text-[#f2c14e]" aria-live="polite">{aviso}</p>}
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
