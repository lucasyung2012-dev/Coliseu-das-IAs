import type { CSSProperties, ReactNode } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { EMBLEMAS, MAX_EMBLEMAS, nomeDaRara } from '@/game/historia/arvore';
import { COR_DA_RARIDADE, NOME_DA_RARIDADE, extraDaRara, raridadeDaRara } from '@/game/historia/extrasEquipamento';
import Icone from '@/ui/pixel/Icones';
import { svgDaOmbreira, visualDaRara } from './PecaVestida';

/**
 * O EQUIPAMENTO EM CARTÕES (16/12/2026, o Lucas: "faz tudo bem mais visual e bonito, com texto de 'extra', e
 * destaca mais os equipamentos"). O mesmo jeito em todo lugar: a forja, o álbum, a luta e a Roma.
 * - CartaoDaRara: a peça rara grande, com a moldura da raridade, o brilho, o nome, o poder e o EXTRA;
 * - EmblemaIcone: o emblema pequeno e redondo, brilhando;
 * - FaixaEquipamento: o que o gladiador usa (a peça vestida e os 2 emblemas, com o espaço vazio).
 */
export const NOMES_GLADIADOR: Record<Quem, string> = { cassius: 'CASSIUS', octavius: 'OCTAVIUS', helios: 'HELIOS' };
export const COR_GLADIADOR: Record<Quem, string> = { cassius: '#e0782c', octavius: '#4ad46a', helios: '#7ad0ff' };

/** O emblema redondo, com o símbolo do chefão e o brilho da raridade. `agiu`: acabou de agir na luta (pisca). */
export function EmblemaIcone({ rara, className = 'w-6', agiu = false, brilha = true }: { rara?: string; className?: string; agiu?: boolean; brilha?: boolean }) {
  if (!rara)
    return (
      <span className={`block aspect-square shrink-0 rounded-full border-2 border-dashed border-white/25 bg-black/40 ${className}`} aria-hidden />
    );
  const v = visualDaRara(rara);
  const cor = COR_DA_RARIDADE[raridadeDaRara(rara)];
  return (
    <span
      key={agiu ? 'agiu' : 'parado'}
      className={`relative block aspect-square shrink-0 rounded-full border-2 ${brilha ? 'emblema-brilho' : ''} ${agiu ? 'emblema-agiu' : ''} ${className}`}
      style={{ borderColor: cor, background: `radial-gradient(circle at 35% 30%, ${v.cor}66, #120c1a 70%)`, '--cor': cor } as CSSProperties}
      title={nomeDaRara(rara)}
      aria-hidden
    >
      <span className="absolute inset-[14%] block">
        <Icone nome={v.icone} className="w-full" />
      </span>
    </span>
  );
}

/** A peça vestida pequena: a ombreira com o símbolo, num quadrado com a moldura da raridade. */
export function PecaIcone({ rara, className = 'w-7' }: { rara?: string; className?: string }) {
  if (!rara) return <span className={`block aspect-square shrink-0 rounded-[3px] border-2 border-dashed border-white/25 bg-black/40 ${className}`} aria-hidden />;
  const v = visualDaRara(rara);
  const cor = COR_DA_RARIDADE[raridadeDaRara(rara)];
  return (
    <span className={`relative block aspect-square shrink-0 rounded-[3px] border-2 bg-[#120c1a] ${className}`} style={{ borderColor: cor, boxShadow: `0 0 6px ${cor}99` }} title={nomeDaRara(rara)} aria-hidden>
      <span className="absolute inset-x-[8%] top-[18%] block" dangerouslySetInnerHTML={{ __html: svgDaOmbreira(v.cor, 'style="display:block;width:100%"') }} />
      <span className="absolute left-1/2 top-[20%] block w-[40%] -translate-x-1/2 rounded-full border border-black bg-black/60 p-[5%]">
        <Icone nome={v.icone} className="w-full" />
      </span>
    </span>
  );
}

/**
 * A faixa do equipamento: a peça vestida e os emblemas (com os espaços vazios). `agiu`: o emblema que acabou de
 * agir na luta pisca.
 */
export function FaixaEquipamento({ peca, emblemas = [], className = 'gap-1', tamanho = 'w-6', agiu }: { peca?: string; emblemas?: string[]; className?: string; tamanho?: string; agiu?: string | null }) {
  const vagas = Array.from({ length: MAX_EMBLEMAS }, (_, k) => emblemas[k]);
  return (
    <span className={`flex items-center ${className}`}>
      <PecaIcone rara={peca} className={tamanho} />
      {vagas.map((e, k) => (
        <EmblemaIcone key={`${k}-${e ?? 'vazio'}`} rara={e} className={tamanho} agiu={!!e && agiu === e} />
      ))}
    </span>
  );
}

/** A etiqueta pequena de cima do cartão (VESTINDO, EMBLEMA 1...). */
function Etiqueta({ cor, children, escura = false }: { cor: string; children: ReactNode; escura?: boolean }) {
  return (
    <span className="whitespace-nowrap rounded-[2px] px-1 py-[1px] font-pixel text-[7px] leading-[9px] sm:text-[8px]" style={{ background: cor, color: escura ? '#1a1008' : '#fff', boxShadow: '0 0 0 1px #000' }}>
      {children}
    </span>
  );
}

export interface UsoDaRara {
  /** Quem veste esta peça (no ombro). */
  vestidaPor?: Quem;
  /** Quem usa como emblema, e em que espaço (1 ou 2). */
  emblemaDe?: { quem: Quem; vaga: number };
}

/**
 * O CARTÃO DA PEÇA RARA: moldura e brilho da raridade, a ombreira grande com o símbolo, o nome, o poder do
 * emblema e o EXTRA (a lembrança de onde veio). `quem`: o gladiador escolhido agora (destaca o que é dele).
 */
export function CartaoDaRara({ rara, uso = {}, quem, acoes, compacto = false }: { rara: string; uso?: UsoDaRara; quem?: Quem; acoes?: ReactNode; compacto?: boolean }) {
  const v = visualDaRara(rara);
  const r = raridadeDaRara(rara);
  const cor = COR_DA_RARIDADE[r];
  const meu = !!quem && (uso.vestidaPor === quem || uso.emblemaDe?.quem === quem);
  const poder = EMBLEMAS[rara];
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-[4px] ${meu ? 'cartao-rara-brilho' : ''}`}
      style={{
        '--cor': cor,
        background: `linear-gradient(180deg, ${v.cor}30 0%, #160f1e 46%, #0e0a14 100%)`,
        boxShadow: meu ? undefined : `0 0 0 2px ${cor}aa, 0 0 6px ${cor}55`,
        border: '2px solid #000',
      } as CSSProperties}
    >
      {/* o reflexo passando (só na épica e na lendária) */}
      {r !== 'rara' && <span className="cartao-rara-reflexo pointer-events-none absolute inset-y-0 left-0 block w-[30%]" style={{ background: 'linear-gradient(90deg, transparent, #ffffff22, transparent)' }} aria-hidden />}
      {/* em cima: a raridade e o que ela está fazendo agora */}
      <div className="relative flex flex-wrap items-center gap-1 px-1.5 pt-1">
        <Etiqueta cor={cor} escura={r !== 'epica'}>{NOME_DA_RARIDADE[r]}{rara.endsWith('+') ? ' · OVAÇÃO' : ''}</Etiqueta>
        {uso.vestidaPor && <Etiqueta cor={COR_GLADIADOR[uso.vestidaPor]} escura>{uso.vestidaPor === quem ? 'VESTINDO' : `NO ${NOMES_GLADIADOR[uso.vestidaPor]}`}</Etiqueta>}
        {uso.emblemaDe && (
          <Etiqueta cor={COR_GLADIADOR[uso.emblemaDe.quem]} escura>
            {uso.emblemaDe.quem === quem ? `EMBLEMA ${uso.emblemaDe.vaga}` : `EMBLEMA DO ${NOMES_GLADIADOR[uso.emblemaDe.quem]}`}
          </Etiqueta>
        )}
      </div>
      <div className={`relative flex gap-2 px-1.5 ${compacto ? 'py-1' : 'py-1.5'}`}>
        {/* a peça grande: a ombreira com o símbolo, num pedestal com o brilho */}
        <span className={`relative block aspect-square shrink-0 rounded-[3px] ${compacto ? 'w-11' : 'w-14 sm:w-16'}`} style={{ background: `radial-gradient(circle at 50% 55%, ${cor}55, #0c0812 70%)`, boxShadow: `inset 0 0 0 2px ${cor}66` }} aria-hidden>
          <span className="absolute inset-x-[10%] top-[22%] block" style={{ filter: `drop-shadow(0 0 3px ${cor})` }} dangerouslySetInnerHTML={{ __html: svgDaOmbreira(v.cor, 'style="display:block;width:100%"') }} />
          <span className="absolute left-1/2 top-[20%] block w-[42%] -translate-x-1/2 rounded-full border-2 border-black bg-black/60 p-[5%]">
            <Icone nome={v.icone} className="w-full" />
          </span>
          {/* três brilhinhos em volta (a lendária tem mais) */}
          {Array.from({ length: r === 'lendaria' ? 4 : r === 'epica' ? 2 : 1 }, (_, k) => (
            <span key={k} className="absolute block h-[3px] w-[3px]" style={{ background: '#fff8d0', left: `${[12, 82, 78, 18][k]}%`, top: `${[14, 20, 80, 76][k]}%`, boxShadow: `0 0 3px ${cor}` }} />
          ))}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="font-pixel text-[9px] leading-tight sm:text-[10px]" style={{ color: v.cor, textShadow: '1px 1px 0 #000' }}>{nomeDaRara(rara)}</p>
          {poder ? (
            <p className="text-[11px] leading-snug text-white/90">
              <span className="font-pixel text-[7px] text-[#f2c14e] sm:text-[8px]">PODER </span>
              {poder}
            </p>
          ) : (
            <p className="text-[11px] leading-snug text-white/60">Não é emblema: vale para a forja (níveis 2 e 3).</p>
          )}
        </div>
      </div>
      {/* o EXTRA: a lembrança de onde a peça veio */}
      {!compacto && (
        <p className="relative mx-1.5 mb-1 rounded-[2px] border border-[#5a4426] bg-[#2a2014]/80 px-1.5 py-0.5 text-[10.5px] italic leading-snug text-[#f0dcae]">
          <span className="mr-1 font-pixel text-[7px] not-italic text-[#d8a84a] sm:text-[8px]">EXTRA</span>
          {extraDaRara(rara)}
        </p>
      )}
      {acoes && <div className="relative flex gap-1 px-1.5 pb-1.5">{acoes}</div>}
    </div>
  );
}

/** O uso de cada peça no save: quem veste e quem usa como emblema (com a vaga). */
export function usoDasRaras(vestidas: Partial<Record<Quem, string>> | undefined, emblemas: Partial<Record<Quem, string[]>> | undefined): Record<string, UsoDaRara> {
  const u: Record<string, UsoDaRara> = {};
  for (const q of Object.keys(vestidas ?? {}) as Quem[]) {
    const r = vestidas?.[q];
    if (r) (u[r] ??= {}).vestidaPor = q;
  }
  for (const q of Object.keys(emblemas ?? {}) as Quem[])
    (emblemas?.[q] ?? []).forEach((r, k) => {
      (u[r] ??= {}).emblemaDe = { quem: q, vaga: k + 1 };
    });
  return u;
}

/**
 * SÓ PARA TESTE (dev): um save de teste (na memória) com peças raras, uma vestida e 2 emblemas em cada um,
 * para ver o equipamento na forja, na luta e na Roma sem mexer em save nenhum.
 */
export function comEquipamentoDeTeste<T extends { raras?: string[]; vestidas?: Partial<Record<Quem, string>>; emblemas?: Partial<Record<Quem, string[]>> }>(s: T): T {
  return {
    ...s,
    raras: ['fornalha', 'almirante-ferrugem', 'eclipse', 'arquivista', 'cobrador', 'pretor-de-aco', 'leao-mecanico', 'leviata', 'gigante-sombras', 'nucleo', 'fornalha+'],
    vestidas: { cassius: 'leao-mecanico', octavius: 'almirante-ferrugem', helios: 'eclipse' },
    emblemas: { cassius: ['fornalha', 'pretor-de-aco'], octavius: ['cobrador', 'leviata'], helios: ['gigante-sombras', 'nucleo'] },
  };
}
