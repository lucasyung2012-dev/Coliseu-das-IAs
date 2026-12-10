import type { LuzDoDia } from './romaNova';

/**
 * O VÉU DA HORA (10/12/2026, o Lucas: "tira o brilho do personagem"): a cor de cada hora por cima da cidade.
 * Antes, de noite, ficava um círculo de luz sempre em volta do gladiador, e parecia que ELE brilhava (como uma
 * lanterna saindo do corpo). Agora a noite é igual em todo lugar: o gladiador fica tão escuro quanto a rua em
 * volta, e o que clareia são os lampiões, as lanternas das portas e o farol (desenhados por cima).
 * A noite ficou um pouco mais clara que o escuro de fora do círculo de antes, para ainda dar para jogar.
 */
export const CLARO_DA_NOITE = 0.82;

export function veuDaHora(luz: Pick<LuzDoDia, 'cor' | 'forca' | 'noite'>): { background: string; mixBlendMode: 'normal' | 'multiply' } {
  const cor = luz.cor.join(',');
  if (luz.noite > 0.05) return { background: `rgba(${cor},${+(luz.forca * CLARO_DA_NOITE).toFixed(3)})`, mixBlendMode: 'normal' };
  return { background: `rgba(${cor},${luz.forca})`, mixBlendMode: 'multiply' };
}
