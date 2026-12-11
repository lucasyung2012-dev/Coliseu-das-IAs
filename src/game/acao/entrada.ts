import type { EntradaInimigo } from '../historia/roteiro';
import { INIMIGOS } from '../historia/inimigos';
import { CHEFES } from '../historia/chefoesDefs';
import type { Inimigo } from './motor';

/**
 * A ENTRADA DE CINEMA (29/11/2026, o Lucas: "todo chefão, todo inimigo tem que ter a entrada cinematográfica dele").
 * Antes da luta começar, a luta para: faixas pretas em cima e embaixo, o inimigo CHEGA do jeito dele (cai do teto,
 * sai da sombra, entra correndo, sobe da água...) e o nome aparece. Chefão: a câmera fecha nele e entra o cartão
 * grande com o nome e o título. Inimigo comum: uma faixa curta com o nome. Toque (ou qualquer tecla) pula.
 */
export interface Apresentacao {
  /** Quem já foi apresentado (para não repetir no "tentar de novo"). */
  chave: string;
  chefao: boolean;
  nome: string;
  titulo?: string;
  cor: string;
  estilo: EntradaInimigo;
  /** Os inimigos que fazem a entrada. */
  ids: string[];
  /** Quanto tempo dura (segundos). */
  dura: number;
}

const DEF_DO_TIPO: Partial<Record<Inimigo['tipo'], string>> = {
  incinerador: 'incinerador',
  rato: 'rato-engrenagem',
  pretoriano: 'pretoriano-escudeiro',
  besteiro: 'pretoriano-besteiro',
  leao: 'leao-mecanico',
  fornalha: 'fornalha',
  arquivista: 'arquivista',
};
export const defIdDe = (i: Inimigo) => i.gen?.defId ?? i.chefe ?? DEF_DO_TIPO[i.tipo] ?? 'incinerador';

/** O jeito de chegar de cada bicho (o mesmo da luta antiga). */
export function estiloDeEntrada(id: string, chefao: boolean): EntradaInimigo {
  const chegada = CHEFES[id]?.chegada;
  if (chegada) return ({ cai: 'teto', sombra: 'sombra', corre: 'rapido', sobe: 'agua' } as Record<string, EntradaInimigo>)[chegada] ?? 'pesado';
  if (/estatua/.test(id)) return 'estatua';
  if (/apagador|sombra|sombrio|noturno|eclipse/.test(id) && !chefao) return 'sombra';
  if (/gato|vigia-telhado/.test(id)) return 'teto';
  if (/morcego|veloz|gaivota/.test(id)) return 'voando';
  if (/jacare|mergulhador|tritao|leviata|limpador-esgoto/.test(id)) return 'agua';
  if (/rato|caes|cacador/.test(id)) return 'rapido';
  if (chefao || /fornalha|tita|colosso|gigante|touro|leao|centuriao|pretor-de-aco/.test(id)) return 'pesado';
  return 'andando';
}

export function apresentacaoDe(inimigos: Inimigo[]): Apresentacao | null {
  const lutadores = inimigos.filter((i) => i.tipo !== 'boneco' && !i.copia && i.estado !== 'morto');
  if (!lutadores.length) return null;
  const chave = lutadores.map((i) => i.id).sort().join('|');
  const chefe = lutadores.find((i) => INIMIGOS[defIdDe(i)]?.chefao);
  if (chefe) {
    const id = defIdDe(chefe);
    return {
      chave,
      chefao: true,
      nome: (INIMIGOS[id]?.nome ?? id).toUpperCase(),
      titulo: CHEFES[id]?.titulo,
      cor: CHEFES[id]?.cor ?? '#ff5a3a',
      estilo: estiloDeEntrada(id, true),
      ids: [chefe.id],
      dura: 3.2,
    };
  }
  // inimigos comuns: os nomes juntos ("RATO DE ENGRENAGEM x3")
  const contagem = new Map<string, number>();
  for (const i of lutadores) {
    const nome = (INIMIGOS[defIdDe(i)]?.nome ?? defIdDe(i)).toUpperCase();
    contagem.set(nome, (contagem.get(nome) ?? 0) + 1);
  }
  const nome = [...contagem].map(([n, q]) => (q > 1 ? `${n} x${q}` : n)).join(' E ');
  return { chave, chefao: false, nome, cor: '#f2c14e', estilo: estiloDeEntrada(defIdDe(lutadores[0]!), false), ids: lutadores.map((i) => i.id), dura: 1.7 };
}
