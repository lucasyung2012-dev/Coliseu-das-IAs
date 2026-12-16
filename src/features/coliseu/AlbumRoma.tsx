import type { ReactNode } from 'react';
import Icone from '@/ui/pixel/Icones';
import type { SaveHistoria } from '@/game/historia/saves';
import { atributosDoSave, FERREIRO } from '@/game/historia/saves';
import { NOMES, type Falante } from '@/game/historia/roteiro';
import { capitulosDoSave } from '@/game/historia/roteiro4';
import { chefoesVencidos } from '@/game/historia/historiaUnica';
import { INIMIGOS } from '@/game/historia/inimigos';
import { CORES_NOTA, NOMES_NOTA } from '@/game/historia/notas';
import { EMBLEMAS, nomeDaRara, poderesDe } from '@/game/historia/arvore';
import { COR_DA_RARIDADE, raridadeDaRara } from '@/game/historia/extrasEquipamento';
import { FaixaEquipamento } from './CartaoEquipamento';
import { lembrancasDoSave } from '@/game/historia/lembrancas';
import { TOTAL_ROMA } from '@/game/historia/roma';
import { FORAGIDOS } from '@/game/historia/ruas';
import { GLADIADORES_ACAO, type Quem } from '@/game/acao/golpes';
import { Retrato } from './Cenarios';
import { GladiadorVestido } from './PecaVestida';

/**
 * O ÁLBUM DE ROMA, AS MISSÕES E OS GLADIADORES (03/12/2026, pedido do Lucas: "um álbum de Roma pode ser
 * legal, dentro do menu; melhorar o menu, muito"). Tudo sai do save, sem guardar nada novo:
 * - ÁLBUM: quem você já conheceu (com desenho e uma frase), os chefões vencidos com a nota da plateia, os
 *   objetos (peças raras, o que o ferreiro fez, os pedaços da chave), os segredos de Roma (com "?" nos que
 *   faltam) e as lembranças que os personagens já comentaram.
 * - MISSÕES: onde a história está agora, os atos (feitos, o de agora e os que faltam) e o que falta em Roma.
 * - GLADIADORES: os três de corpo inteiro, com a arma, a defesa, o especial, o nível na forja e os emblemas.
 * As frases das pessoas são RASCUNHO: o Lucas reescreve do jeito dele.
 */

/** Quem entra no álbum, nesta ordem (os outros personagens não aparecem). */
const PESSOAS: { quem: Falante; frase: string }[] = [
  { quem: 'cassius', frase: 'O escudo. Segura a linha para os outros passarem.' },
  { quem: 'octavius', frase: 'A rede. Sempre tem um plano (às vezes dá errado).' },
  { quem: 'helios', frase: 'A sombra. Enxerga no escuro e chega antes.' },
  { quem: 'brutus', frase: 'O treinador do Ludus. 99 vitórias e um segredo.' },
  { quem: 'livia', frase: 'Lê em voz alta o que o Censor mandou queimar.' },
  { quem: 'fio', frase: 'Canta as músicas da irmã pela Roma inteira.' },
  { quem: 'eco', frase: 'A irmã do Fio. Inventava canções.' },
  { quem: 'copista', frase: 'Copia livros proibidos à mão, de noite.' },
  { quem: 'marco', frase: 'Velho capitão do Esperança. Canta desafinado.' },
  { quem: 'gaivota', frase: 'A gaivota que acha qualquer caminho.' },
  { quem: 'nina', frase: '' },
  { quem: 'pistao', frase: '' },
  { quem: 'caio', frase: '' },
  { quem: 'rufus', frase: 'Vende qualquer segredo. Até o seu.' },
  { quem: 'sibila', frase: 'Lê o céu e os enigmas do Oráculo.' },
  { quem: 'lumen', frase: 'Enxerga no escuro e guia as noites.' },
  { quem: 'pintora', frase: '' },
  { quem: 'censor', frase: 'A voz da Lei da Resposta Única.' },
];

/** O desenho de cada chefão no álbum. */
const DESENHO_CHEFE: Record<string, string> = {
  fornalha: 'fogo',
  arquivista: 'livro',
  'pretor-de-aco': 'coroa',
  'leao-mecanico': 'engrenagem',
  'almirante-ferrugem': 'ancora',
  'feitor-tambor': 'tambor',
  cobrador: 'moeda',
  'almirante-aco': 'navio',
  leviata: 'respingo',
  eclipse: 'eclipse',
  'cacador-sombras': 'lua',
  'guardiao-aqueduto': 'gota',
  'sibila-corrompida': 'espelho',
  'gigante-sombras': 'proibido',
};

/** Os pedaços da chave (Ato 4): quem guardava cada um. */
const PEDACOS_DA_CHAVE: { chefe: string; nome: string; desenho: string }[] = [
  { chefe: 'arquivista', nome: 'A PÁGINA RASGADA', desenho: 'pagina' },
  { chefe: 'almirante-aco', nome: 'A MOEDA DO OLHO RISCADO', desenho: 'moeda' },
  { chefe: 'sibila-corrompida', nome: 'O PEDAÇO DO MAPA DO LUMEN', desenho: 'mapa' },
];

/** Quem já apareceu nas cenas que você jogou (até a cena de agora). */
export function conhecidos(save: SaveHistoria): Set<string> {
  const vistos = new Set<string>();
  capitulosDoSave(save).forEach((cap, i) =>
    cap.cenas.forEach((c, j) => {
      if (i + 1 < save.capitulo || (i + 1 === save.capitulo && j < save.cena)) {
        for (const m of JSON.stringify(c).matchAll(/"quem":"([a-z-]+)"/g)) vistos.add(m[1]!);
      }
    }),
  );
  return vistos;
}

function Secao({ icone, titulo, conta, children }: { icone: string; titulo: string; conta?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 font-pixel text-[10px] text-[#f2c14e] sm:text-xs">
        <span className="block w-4 sm:w-5">
          <Icone nome={icone} className="w-full" />
        </span>
        {titulo}
        {conta && <span className="text-[#f4e2b4]/70">{conta}</span>}
      </h3>
      {children}
    </section>
  );
}

/** Um quadradinho de "ainda não achou". */
function Vazio({ alto = 'h-10' }: { alto?: string }) {
  return (
    <span className={`flex ${alto} w-full items-center justify-center rounded border-2 border-dashed border-white/15 bg-black/30`}>
      <span className="block w-4 opacity-40">
        <Icone nome="interrogacao" className="w-full" />
      </span>
    </span>
  );
}

export function AlbumRoma({ save }: { save: SaveHistoria }) {
  const vistos = conhecidos(save);
  const vencidos = chefoesVencidos(save.capitulo, save.cena);
  const pessoas = PESSOAS.filter((p) => vistos.has(p.quem));
  const faltam = PESSOAS.length - pessoas.length;
  const chave = PEDACOS_DA_CHAVE.filter((p) => vencidos.includes(p.chefe));
  const raras = [...new Set(save.raras ?? [])];
  const feitos = FERREIRO.filter((f) => save.equipamento?.includes(f.id));
  const elmo = save.equipamento?.includes('elmo-brutus');
  const objetos = chave.length + raras.length + feitos.length + (elmo ? 1 : 0);
  const segredos = save.roma?.segredos?.length ?? 0;
  const pedidos = save.roma?.pedidos?.length ?? 0;
  const foragidos = save.roma?.foragidos?.length ?? 0;
  const ouvidas = lembrancasDoSave(save).filter((l) => save.lembrou?.includes(l.id));
  return (
    <div className="album-roma flex flex-col gap-4 text-left">
      <Secao icone="pessoas" titulo="QUEM VOCÊ CONHECEU" conta={`${pessoas.length}/${PESSOAS.length}`}>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {pessoas.map((p) => (
            <li key={p.quem} className="pixel-box flex flex-col items-center gap-1 p-1.5 text-center">
              <span className="block w-10 sm:w-12">
                <Retrato quem={p.quem} />
              </span>
              <span className="font-pixel text-[8px] text-[#f4e2b4] sm:text-[9px]">{NOMES[p.quem]}</span>
              {p.frase && <span className="text-[10px] leading-tight text-white/70">{p.frase}</span>}
            </li>
          ))}
          {Array.from({ length: faltam }, (_, k) => (
            <li key={`f-${k}`}>
              <Vazio alto="h-20" />
            </li>
          ))}
        </ul>
      </Secao>

      <Secao icone="trofeu" titulo="CHEFÕES VENCIDOS" conta={`${vencidos.length}`}>
        {vencidos.length === 0 ? (
          <p className="text-xs text-white/60">Nenhum ainda. O primeiro está logo ali.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {vencidos.map((id) => {
              const nota = save.notas?.[id];
              return (
                <li key={id} className="pixel-box flex items-center gap-2 p-1.5">
                  <span className="block w-8 shrink-0">
                    <Icone nome={DESENHO_CHEFE[id] ?? 'coroa'} className="w-full" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="font-pixel text-[8px] leading-snug text-[#f4e2b4] sm:text-[9px]">{(INIMIGOS[id]?.nome ?? id).toUpperCase()}</span>
                    <span className="font-pixel text-[7px] sm:text-[8px]" style={{ color: nota ? CORES_NOTA[nota - 1] : '#8a8276' }}>
                      {nota ? NOMES_NOTA[nota - 1] : 'SEM NOTA'}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Secao>

      <Secao icone="chave" titulo="OBJETOS" conta={`${objetos}`}>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PEDACOS_DA_CHAVE.map((p) =>
            vencidos.includes(p.chefe) ? (
              <li key={p.chefe} className="pixel-box flex items-center gap-2 p-1.5">
                <span className="block w-7 shrink-0">
                  <Icone nome={p.desenho} className="w-full" />
                </span>
                <span className="font-pixel text-[8px] leading-snug text-[#f2c14e] sm:text-[9px]">{p.nome}</span>
              </li>
            ) : save.capitulo >= 4 ? (
              <li key={p.chefe}>
                <Vazio alto="h-12" />
              </li>
            ) : null,
          )}
          {elmo && (
            <li className="pixel-box flex items-center gap-2 p-1.5">
              <span className="block w-7 shrink-0">
                <Icone nome="coroa" className="w-full" />
              </span>
              <span className="font-pixel text-[8px] leading-snug text-[#f4e2b4] sm:text-[9px]">O ELMO DO BRUTUS</span>
            </li>
          )}
          {feitos.map((f) => (
            <li key={f.id} className="pixel-box flex items-center gap-2 p-1.5">
              <span className="block w-7 shrink-0">
                <Icone nome={f.icone} className="w-full" />
              </span>
              <span className="flex flex-col">
                <span className="font-pixel text-[8px] leading-snug text-[#f4e2b4] sm:text-[9px]">{f.nome.toUpperCase()}</span>
                <span className="text-[10px] text-white/60">{f.efeito}</span>
              </span>
            </li>
          ))}
          {raras.map((r) => (
            <li key={r} className="pixel-box flex items-center gap-2 p-1.5">
              <span className="block w-7 shrink-0">
                <Icone nome="peca" className="w-full" />
              </span>
              <span className="font-pixel text-[8px] leading-snug text-[#c8a0ff] sm:text-[9px]">{nomeDaRara(r)}</span>
            </li>
          ))}
        </ul>
        {objetos === 0 && <p className="text-xs text-white/60">Os pedaços da chave, as peças raras dos chefões e o que o ferreiro fizer aparecem aqui.</p>}
      </Secao>

      <Secao icone="interrogacao" titulo="SEGREDOS DE ROMA">
        <div className="grid grid-cols-3 gap-2">
          {[
            { nome: 'SEGREDOS', n: segredos, total: TOTAL_ROMA, desenho: 'olho' },
            { nome: 'PEDIDOS', n: pedidos, total: TOTAL_ROMA, desenho: 'mao' },
            { nome: 'FORAGIDOS', n: foragidos, total: FORAGIDOS.length, desenho: 'pessoas' },
          ].map((s) => (
            <div key={s.nome} className="pixel-box flex flex-col items-center gap-1 p-2 text-center">
              <span className="block w-7">
                <Icone nome={s.desenho} className="w-full" />
              </span>
              <span className="font-pixel text-[8px] text-[#f4e2b4] sm:text-[9px]">{s.nome}</span>
              <span className="font-pixel text-[10px] text-[#f2c14e] sm:text-xs">
                {s.n}/{s.total}
              </span>
              <span className="flex flex-wrap justify-center gap-0.5" aria-hidden>
                {Array.from({ length: s.total }, (_, k) => (
                  <span key={k} className={`block h-1.5 w-1.5 ${k < s.n ? 'bg-[#f2c14e]' : 'bg-white/15'}`} />
                ))}
              </span>
            </div>
          ))}
        </div>
      </Secao>

      <Secao icone="balao" titulo="LEMBRANÇAS" conta={`${ouvidas.length}`}>
        {ouvidas.length === 0 ? (
          <p className="text-xs text-white/60">Quando alguém lembrar de algo que você fez (uma queda, uma nota, uma peça), fica guardado aqui.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {ouvidas.map((l) => (
              <li key={l.id} className="pixel-box flex items-start gap-2 p-2">
                <span className="block w-8 shrink-0">
                  <Retrato quem="brutus" />
                </span>
                <span className="text-xs italic text-white/85">{l.brutus}</span>
              </li>
            ))}
          </ul>
        )}
      </Secao>
    </div>
  );
}

export function MissoesDoSave({ save }: { save: SaveHistoria }) {
  const caps = capitulosDoSave(save);
  const agora = caps[save.capitulo - 1];
  const total = agora?.cenas.length ?? 1;
  const pct = Math.round((Math.min(save.cena, total) / total) * 100);
  return (
    <div className="flex flex-col gap-4 text-left">
      {agora && (
        <section className="pixel-box flex flex-col gap-2 border-[#f2c14e] p-3">
          <span className="font-pixel text-[9px] text-white/70">AGORA · ATO {save.capitulo}</span>
          <span className="font-pixel text-sm text-[#f2c14e] sm:text-base">{agora.titulo.toUpperCase()}</span>
          <span className="text-xs text-white/75">{agora.lugar}</span>
          <span className="relative block h-2 w-full overflow-hidden rounded bg-white/10" aria-label={`${pct}% do ato`}>
            <span className="absolute inset-y-0 left-0 block bg-[#f2c14e]" style={{ width: `${pct}%` }} />
          </span>
          <span className="font-pixel text-[8px] text-white/60">{pct}% DO ATO</span>
        </section>
      )}
      <Secao icone="bandeira" titulo="A HISTÓRIA">
        <ol className="flex flex-col gap-1.5">
          {caps.map((c, i) => {
            const feito = i + 1 < save.capitulo;
            const atual = i + 1 === save.capitulo;
            return (
              <li key={c.numero} className={`pixel-box flex items-center gap-2 p-2 ${atual ? 'outline outline-2 outline-[#f2c14e]' : ''}`}>
                <span className="block w-5 shrink-0">
                  <Icone nome={feito ? 'check' : atual ? 'dir' : 'cadeado'} className="w-full" />
                </span>
                <span className={`font-pixel text-[9px] sm:text-[10px] ${feito ? 'text-[#4ad46a]' : atual ? 'text-[#f2c14e]' : 'text-white/40'}`}>
                  ATO {i + 1} · {feito || atual ? c.titulo.toUpperCase() : '???'}
                </span>
              </li>
            );
          })}
        </ol>
      </Secao>
      <p className="text-xs text-white/60">As histórias dos aliados (Brutus, Lívia, Fio, Marco Remo...) vão aparecer aqui quando a Roma nova chegar.</p>
    </div>
  );
}

export function GladiadoresDoSave({ save }: { save: SaveHistoria }) {
  const vistos = conhecidos(save);
  const at = atributosDoSave(save);
  const forja = poderesDe(save);
  const tres: Quem[] = ['cassius', 'octavius', 'helios'];
  return (
    <div className="flex flex-col gap-3 text-left">
      <div className="grid grid-cols-4 gap-2">
        {[
          { nome: 'VIDA', v: at.vida, desenho: 'coracao' },
          { nome: 'FORÇA', v: at.forca, desenho: 'gladio' },
          { nome: 'DEFESA', v: at.defesa, desenho: 'escudo' },
          { nome: 'CARISMA', v: at.carisma, desenho: 'estrela' },
        ].map((a) => (
          <div key={a.nome} className="pixel-box flex flex-col items-center gap-1 p-1.5 text-center">
            <span className="block w-6">
              <Icone nome={a.desenho} className="w-full" />
            </span>
            <span className="font-pixel text-[7px] text-white/70 sm:text-[8px]">{a.nome}</span>
            <span className="font-pixel text-[10px] text-[#f2c14e] sm:text-xs">{a.v}</span>
          </div>
        ))}
      </div>
      <ul className="grid gap-2 sm:grid-cols-3">
        {tres.map((q) => {
          const g = GLADIADORES_ACAO[q];
          if (!vistos.has(q))
            return (
              <li key={q}>
                <Vazio alto="h-40" />
              </li>
            );
          const emblemas = save.emblemas?.[q] ?? [];
          return (
            <li key={q} className="pixel-box flex flex-col items-center gap-1.5 p-2 text-center" style={{ boxShadow: `inset 0 -4px 0 ${g.cor}` }}>
              <span className="block w-16 sm:w-20">
                <GladiadorVestido quem={q} peca={save.vestidas?.[q]} />
              </span>
              <span className="font-pixel text-[10px] sm:text-xs" style={{ color: g.cor }}>
                {g.nome.toUpperCase()}
              </span>
              <span className="text-[11px] leading-snug text-white/80">
                Defesa: <b>{g.defesa.nome}</b> · Esquiva: <b>{g.esquiva.nome}</b>
                <br />
                Especial: <b>{g.especial.nome}</b>
              </span>
              <span className="font-pixel text-[8px] text-[#f2c14e]">FORJA: NÍVEL {forja[q]?.nivel ?? 0}</span>
              {/* O EQUIPAMENTO (16/12/2026): no mesmo jeito da forja (a peça vestida e os 2 emblemas, com os nomes) */}
              {(save.vestidas?.[q] || emblemas.length > 0) && (
                <span className="flex w-full flex-col gap-1 rounded border border-white/10 bg-black/30 p-1">
                  <FaixaEquipamento peca={save.vestidas?.[q]} emblemas={emblemas} className="justify-center gap-1" tamanho="w-6" />
                  {save.vestidas?.[q] && (
                    <span className="font-pixel text-[7px] sm:text-[8px]" style={{ color: COR_DA_RARIDADE[raridadeDaRara(save.vestidas[q]!)] }}>
                      VESTINDO: {nomeDaRara(save.vestidas[q]!)}
                    </span>
                  )}
                  {emblemas.map((e, k) => (
                    <span key={e} className="text-[10px] leading-tight text-white/75">
                      <span className="font-pixel text-[7px] sm:text-[8px]" style={{ color: COR_DA_RARIDADE[raridadeDaRara(e)] }}>EMBLEMA {k + 1}: {nomeDaRara(e)}</span>
                      <br />
                      {EMBLEMAS[e]}
                    </span>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
