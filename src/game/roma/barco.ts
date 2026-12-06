import { DIA, LARGURA, MADRUGADA, RUA, fracaoDoDia, type CoisaRoma, type Enfeite, type EstadoRoma, type ParadaBarco } from './romaNova';

/**
 * O BARCO PELO RIO (06/12/2026): o barco do Glauco desce e sobe o Tibre parando em quatro lugares, do
 * norte para o sul: o Campo de Marte (perto da Biblioteca), a Ilha, o Fórum Boário (o mercado do boi) e a
 * ponta do píer de Óstia. Em cada parada tem um barco amarrado: chega perto, escolhe para onde ir e a hora
 * passa remando (mais longe, mais tempo). Nunca passa da madrugada: o Glauco não rema de madrugada.
 */
export interface Parada {
  id: ParadaBarco;
  nome: string;
  /** Onde se desce (o chão da beira). */
  x: number;
  y: number;
  /** O barco amarrado (na água, do lado). */
  barco: { x: number; y: number };
}

/** As paradas, na ordem do rio (do norte para o mar). */
export const PARADAS: Parada[] = [
  { id: 'campo', nome: 'CAMPO DE MARTE', x: 62, y: 96, barco: { x: 61, y: 96 } },
  { id: 'ilha', nome: 'ILHA DO TIBRE', x: 82, y: 151, barco: { x: 83, y: 151 } },
  { id: 'boario', nome: 'FÓRUM BOÁRIO', x: 97, y: 151, barco: { x: 96, y: 151 } },
  { id: 'ostia', nome: 'ÓSTIA', x: 42, y: 217, barco: { x: 42, y: 218 } },
];

export const paradaDe = (id: ParadaBarco) => PARADAS.find((p) => p.id === id)!;

/** Quanto do dia passa remando de uma parada até a outra (cada trecho, um pouquinho). */
export function tempoDeBarco(de: ParadaBarco, para: ParadaBarco): number {
  const a = PARADAS.findIndex((p) => p.id === de);
  const b = PARADAS.findIndex((p) => p.id === para);
  return Math.abs(a - b) * 0.025 * DIA;
}

/** Desce do barco na outra parada: a hora passou (sem nunca chegar na madrugada). */
export function chegarDeBarco(s: EstadoRoma, de: ParadaBarco, para: ParadaBarco): EstadoRoma {
  const p = paradaDe(para);
  const falta = (MADRUGADA - 0.005 - fracaoDoDia(s.relogio)) * DIA;
  const passa = Math.max(0, Math.min(tempoDeBarco(de, para), falta));
  return { ...s, andar: 'rua', x: p.x + 0.5, y: p.y + 0.8, relogio: s.relogio + passa, andando: false };
}

/** As coisas do barco: o barco amarrado em cada parada (perto dele aparece NAVEGAR). */
export function coisasDoBarco(): CoisaRoma[] {
  return PARADAS.map((p) => ({
    id: `barco-${p.id}`,
    andar: 'rua',
    x: p.barco.x,
    y: p.barco.y,
    barco: p.id,
    falas: [{ quem: 'feirante', nome: 'Glauco, o barqueiro', texto: 'Sobe! O Tibre leva a gente.' }],
  }));
}

/** O desenho do barco amarrado do lado de cada parada (onde ainda não tinha). */
export function enfeitesDoBarco(): Enfeite[] {
  return [
    { id: 'barco-parada-campo', tipo: 'barco-rio', x: 59, y: 96 },
    { id: 'barco-parada-ilha', tipo: 'barco-rio', x: 85, y: 151 },
    { id: 'barco-parada-boario', tipo: 'barco-rio', x: 93, y: 151 },
    { id: 'barco-parada-ostia', tipo: 'barco-rio', x: 41, y: 219 },
  ];
}

/** O que o Glauco fala na chegada (rascunho: o Lucas reescreve). */
export const FALA_DA_CHEGADA: Record<ParadaBarco, string> = {
  campo: 'Campo de Marte! A Biblioteca é logo ali. Cuidado com os livros, que eles mordem quem não lê.',
  ilha: 'A Ilha! Dizem que ela é um navio de pedra que encalhou aqui antes de Roma existir.',
  boario: 'Fórum Boário! Cheiro de boi e de peixe. O mercado mais barulhento de Roma.',
  ostia: 'Óstia! Daqui para a frente é só o mar. Até eu tenho medo dele.',
};

/** O cais do Campo: na beira do Campo de Marte tinha só a fileira de árvores; abre um caminho de pedra até a água. */
export const CAIS_DO_CAMPO = { x0: 62, x1: 68, y0: 95, y1: 96 };
export function abrirCaisDoCampo(rua: Uint8Array, enfeites: Enfeite[]): Enfeite[] {
  const c = CAIS_DO_CAMPO;
  for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) if (rua[y * LARGURA + x] !== RUA.RIO) rua[y * LARGURA + x] = RUA.CAIS;
  return enfeites.filter((e) => !(e.x >= c.x0 && e.x <= c.x1 && e.y >= c.y0 && e.y <= c.y1 && e.tipo !== 'barco-rio'));
}
