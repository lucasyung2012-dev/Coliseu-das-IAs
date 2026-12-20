import { useEffect, useRef, useState } from 'react';
import type { EstadoAcao } from '@/game/acao/motor';
import { andarAula, aulaAcabou, erroDoPasso, jaViu, marcarAula, type AndamentoAula, type AulaLuta, type FalaAula, type PassoAula } from '@/game/historia/tutoriais';
import { Retrato } from './Cenarios';
import { CaixaFala } from './Cenas';

/**
 * O PROFESSOR (07/12/2026): quem explica as coisas novas. Na luta, fala no canto e espera o jogador fazer;
 * nos menus (quadro, forja, mochila), um balão com o rosto, toque para seguir. Ver tutoriais.ts.
 */

/** A aula num menu: as falas por cima de tudo, uma por toque. */
export function AulaMenu({ falas, onFim }: { falas: FalaAula[]; onFim: () => void }) {
  const [k, setK] = useState(0);
  const f = falas[k];
  if (!f) return null;
  return (
    <div className="fixed inset-0 z-[600] bg-black/45" role="dialog" aria-modal="true" aria-label={`${f.nome} explica`} onPointerDown={(ev) => ev.stopPropagation()}>
      <CaixaFala key={k} fala={{ quem: f.quem, nome: f.nome, texto: f.texto }} onSeguir={() => (k + 1 < falas.length ? setK(k + 1) : onFim())} />
    </div>
  );
}

/** A aula do menu só na primeira vez (cada aparelho): depois de ouvir, não aparece mais. */
export function AulaUmaVez({ id, falas }: { id: string; falas: FalaAula[] }) {
  const [aberta, setAberta] = useState(() => !jaViu(id));
  if (!aberta) return null;
  return (
    <AulaMenu
      falas={falas}
      onFim={() => {
        marcarAula(id);
        setAberta(false);
      }}
    />
  );
}

/**
 * O balão do professor durante a luta (não pega o toque: a luta continua). Se o jogador acabou de errar, o
 * professor reage (`erro`). JÁ SEI pula a aula inteira (quem já sabe não precisa ouvir).
 */
export function BalaoProfessor({ passo, n, total, erro, onPular, naFaixa }: { passo: PassoAula; n: number; total: number; erro?: string | null; onPular?: () => void; naFaixa?: boolean }) {
  return (
    // 20/12/2026 (os jogadores: "a dica do Brutus cobre a vida e o especial"): no meio, logo abaixo das barras de cima.
    // naFaixa (a luta de ação, rodada 3: "a dica da Lívia cobre o objetivo"): entra na fila da faixa de cima, embaixo
    // do objetivo, em vez de ficar solto por cima
    <div className={`balao-professor pointer-events-none flex w-max max-w-[58%] items-end gap-[1vmin] text-left ${naFaixa ? 'relative' : 'absolute left-1/2 top-[27%] z-[60] -translate-x-1/2'}`} role="status" aria-live="polite">
      <span className="block w-[7vmin] shrink-0 drop-shadow-[0_0.4vmin_0_#000]">
        <Retrato quem={passo.quem} />
      </span>
      <span className="rounded-[0.6vmin] border-[0.5vmin] border-double border-[#e8d8b0] bg-black/85 px-[1.4vmin] py-[0.9vmin]">
        <span className="flex items-center justify-between gap-[2vmin] font-pixel text-[max(10px,1.7vmin)] text-[#f2c14e]">
          {passo.nome.toUpperCase()}
          <span className="flex items-center gap-[1.2vmin] text-white/50">
            {n}/{total}
            {onPular && (
              <button
                type="button"
                className="pointer-events-auto relative rounded-[0.4vmin] border-[0.3vmin] border-white/40 bg-white/10 px-[max(8px,0.9vmin)] py-[max(4px,0.3vmin)] font-pixel text-[max(10px,1.5vmin)] text-white/85 before:absolute before:-inset-x-[6px] before:-inset-y-[14px] before:content-['']"
                onPointerDown={(ev) => ev.stopPropagation()}
                onClick={(ev) => {
                  ev.stopPropagation();
                  onPular();
                }}
              >
                JÁ SEI
              </button>
            )}
          </span>
        </span>
        <span className={`mt-[0.4vmin] block text-[max(12px,2.3vmin)] leading-snug ${erro ? 'text-[#ffb070]' : 'text-white'}`}>{erro ?? passo.texto}</span>
      </span>
    </div>
  );
}

/**
 * Anda pelas aulas da luta: a primeira que ainda não acabou fica valendo. Quando uma acaba, avisa (`onAula`)
 * para guardar no save e não repetir. Devolve o passo a mostrar agora (ou nada).
 */
export function useAulasDaLuta(aulas: AulaLuta[] | undefined, s: EstadoAcao, parado: boolean, onAula?: (id: string) => void) {
  const feitas = useRef(new Set<string>());
  const andamento = useRef<{ id: string; a: AndamentoAula | null } | null>(null);
  const [, redesenhar] = useState(0);
  const aula = aulas?.find((x) => !feitas.current.has(x.id));
  useEffect(() => {
    if (!aula || parado || s.fim) return;
    const atual = andamento.current?.id === aula.id ? andamento.current.a : null;
    const novo = andarAula(aula, atual, s);
    if (novo !== atual) {
      andamento.current = { id: aula.id, a: novo };
      if (aulaAcabou(aula, novo)) {
        feitas.current.add(aula.id);
        andamento.current = null;
        onAula?.(aula.id);
      }
      redesenhar((n) => n + 1);
    }
  });
  const a = aula && andamento.current?.id === aula.id ? andamento.current.a : null;
  if (!aula || !a || parado || s.fim) return null;
  const passo = aula.passos[a.passo];
  // JÁ SEI: a aula acaba aqui (e fica marcada, igual a quem fez tudo)
  const onPular = () => {
    feitas.current.add(aula.id);
    andamento.current = null;
    onAula?.(aula.id);
    redesenhar((n) => n + 1);
  };
  return passo ? { passo, n: a.passo + 1, total: aula.passos.length, erro: erroDoPasso(passo, s, a.comeco), onPular } : null;
}
