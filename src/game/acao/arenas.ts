import type { TemaArena } from './temas';

/**
 * A ARENA DE CADA LUTA (29/11/2026, pedido do Lucas: "os mapas não precisam ser todos iguais para todos os
 * chefes. Podem ser menores, maiores, ter diferentes níveis de altura. Personalizado para a área, o bicho que
 * você está lutando e a parte da história").
 * - LARGURA: o túnel das Catacumbas é apertado (16); o Coliseu e o canal do Aqueduto são compridos (24 a 26).
 * - DEGRAUS: pedaços do chão mais altos, sempre presos no chão (nada solto no ar): a tribuna do Fórum, o
 *   tombadilho do navio, os telhados de alturas diferentes, o altar do Templo, a pilha de caixas do cais.
 *   Dá para subir pulando; descer é só andar. Os golpes do chão do inimigo pegam em cima do degrau também
 *   (o degrau não é esconderijo: é o terreno).
 */
export type DesenhoDegrau = 'pedra' | 'madeira' | 'telhado' | 'altar' | 'cais' | 'tribuna' | 'ilha';
export interface Degrau {
  x0: number;
  x1: number;
  alt: number;
  desenho: DesenhoDegrau;
}
export interface ArenaDef {
  largura: number;
  degraus: Degrau[];
  /** Uma frase curta para o mapinha (o nome do lugar). */
  nome: string;
}

const d = (x0: number, x1: number, alt: number, desenho: DesenhoDegrau): Degrau => ({ x0, x1, alt, desenho });

/** As arenas dos chefões (pelo id do chefão na história). */
const DOS_CHEFES: Record<string, ArenaDef> = {
  // O Leão: a areia grande do Coliseu, os dois portões das jaulas nas pontas.
  leao: { largura: 24, degraus: [], nome: 'A AREIA DO COLISEU' },
  'leao-mecanico': { largura: 24, degraus: [], nome: 'A AREIA DO COLISEU' },
  // A Fornalha: a forja apertada, com a bigorna de pedra num canto.
  fornalha: { largura: 18, degraus: [d(15.6, 18, 0.6, 'pedra')], nome: 'A FORJA' },
  // O Arquivista: o túnel estreito das Catacumbas.
  arquivista: { largura: 16, degraus: [d(0, 2.2, 0.5, 'pedra')], nome: 'O TÚNEL DAS CATACUMBAS' },
  // O Pretor: o Fórum, com a TRIBUNA dos discursos numa ponta.
  'pretor-de-aco': { largura: 22, degraus: [d(18.4, 22, 0.75, 'tribuna')], nome: 'O FÓRUM' },
  // O Almirante Ferrugem: o cais comprido, com a pilha de caixas do lado do mar.
  'almirante-ferrugem': { largura: 24, degraus: [d(0, 2.8, 0.6, 'cais')], nome: 'O CAIS DE ÓSTIA' },
  // O Feitor: o convés da galera (apertado), o tombadilho mais alto na popa.
  'feitor-tambor': { largura: 18, degraus: [d(15.2, 18, 0.8, 'madeira')], nome: 'O CONVÉS DA GALERA' },
  // O Almirante de Aço: o navio de guerra, proa e popa mais altas.
  'almirante-aco': { largura: 22, degraus: [d(0, 3, 0.7, 'madeira'), d(19, 22, 0.7, 'madeira')], nome: 'O NAVIO DE GUERRA' },
  // O Leviatã: o Coliseu alagado, com a ilha de pedra no meio.
  leviata: { largura: 22, degraus: [d(9.6, 12.4, 0.5, 'ilha')], nome: 'O COLISEU ALAGADO' },
  // O Cobrador: a viela da Subura, a escada de uma casa num lado.
  cobrador: { largura: 18, degraus: [d(0, 2.6, 0.55, 'pedra')], nome: 'A VIELA DA BAIXADA' },
  // O Eclipse: os telhados do Observatório, cada casa de uma altura.
  eclipse: { largura: 22, degraus: [d(0, 5.5, 0.8, 'telhado'), d(16, 22, 0.45, 'telhado')], nome: 'OS TELHADOS DO OBSERVATÓRIO' },
  // O Caçador de Sombras: telhados de novo, com o meio mais alto.
  'cacador-sombras': { largura: 20, degraus: [d(8, 12, 0.6, 'telhado')], nome: 'OS TELHADOS DE ROMA' },
  // O Guardião: o canal comprido do Aqueduto.
  'guardiao-aqueduto': { largura: 26, degraus: [d(0, 2.4, 0.5, 'pedra'), d(23.6, 26, 0.5, 'pedra')], nome: 'O CANAL DO AQUEDUTO' },
  // A Sibila: o Templo, com o ALTAR no meio.
  'sibila-corrompida': { largura: 18, degraus: [d(7.4, 10.6, 0.6, 'altar')], nome: 'O TEMPLO DO ORÁCULO' },
  // O Gigante de Sombras e o Censor: o Coliseu grande.
  'gigante-sombras': { largura: 24, degraus: [], nome: 'O COLISEU NO ESCURO' },
  'censor-tita': { largura: 24, degraus: [], nome: 'O COLISEU' },
  'censor-tita-octavius': { largura: 24, degraus: [], nome: 'O COLISEU' },
  'censor-tita-helios': { largura: 24, degraus: [], nome: 'O COLISEU' },
};

/** As arenas das lutas comuns (pelo lugar). */
const DOS_TEMAS: Record<TemaArena, ArenaDef> = {
  ludus: { largura: 18, degraus: [], nome: 'O PÁTIO DO LUDUS' },
  coliseu: { largura: 22, degraus: [], nome: 'A AREIA DO COLISEU' },
  biblioteca: { largura: 18, degraus: [d(15.8, 18, 0.55, 'pedra')], nome: 'A BIBLIOTECA' },
  porto: { largura: 22, degraus: [d(0, 2.6, 0.6, 'cais')], nome: 'O PORTO' },
  navio: { largura: 20, degraus: [d(16.6, 20, 0.7, 'madeira')], nome: 'O CONVÉS' },
  telhados: { largura: 20, degraus: [d(0, 5, 0.7, 'telhado'), d(15, 20, 0.4, 'telhado')], nome: 'OS TELHADOS' },
  subterraneo: { largura: 16, degraus: [], nome: 'O SUBTERRÂNEO' },
  rua: { largura: 18, degraus: [d(15.6, 18, 0.5, 'pedra')], nome: 'A RUA' },
  forum: { largura: 20, degraus: [d(17, 20, 0.7, 'tribuna')], nome: 'O FÓRUM' },
  templo: { largura: 18, degraus: [d(7.6, 10.4, 0.55, 'altar')], nome: 'O TEMPLO' },
  aqueduto: { largura: 22, degraus: [d(0, 2.4, 0.5, 'pedra')], nome: 'O AQUEDUTO' },
};

/** A arena de uma luta: a do chefão (se tiver) ou a do lugar. */
export function arenaDe(chefe: string | undefined, tema: TemaArena): ArenaDef {
  return (chefe && DOS_CHEFES[chefe]) || DOS_TEMAS[tema];
}

/** A altura do chão em x (0 = a areia; mais alto em cima de um degrau). */
export function chaoNos(degraus: Degrau[] | undefined, x: number): number {
  let alt = 0;
  for (const g of degraus ?? []) if (x >= g.x0 && x <= g.x1 && g.alt > alt) alt = g.alt;
  return alt;
}

/** Quanto dá para subir só andando (mais alto que isso, só pulando). */
export const SOBE_ANDANDO = 0.3;
