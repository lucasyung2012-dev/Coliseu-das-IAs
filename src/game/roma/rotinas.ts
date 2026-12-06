import { dentroDe, type EstadoRoma, type Hora, type PessoaRoma, type Roma } from './romaNova';

/**
 * AS ROTINAS DE TODO MUNDO (06/12/2026, o Lucas: "rotinas de todos"). Cada um tem a sua parte do dia na rua,
 * pela profissão:
 * - criança: manhã e tarde (de noite está em casa, dormindo);
 * - feirante e cozinheiro de banca: abre de manhã; uns fecham de tarde; de noite a banca fecha (menos a
 *   feira da noite, um em cada quatro);
 * - copista, arquivista e sacerdote: trabalham de dia (o templo e o arquivo fecham de noite);
 * - povo: a maioria de dia; uns ficam até a noite (os da taverna); uns só saem de tarde;
 * - guarda e sargento: sempre (a ronda não para);
 * - quem mora DENTRO de uma casa: sempre (de noite, está em casa);
 * - os da história (Brutus, Lívia, o Fio, a Sibila...) e quem fica numa sala: sempre.
 */
const DIA: Hora[] = ['manha', 'tarde'];
const SEMPRE: Hora[] = ['manha', 'tarde', 'noite'];

/** Um número fixo para cada pessoa (a mesma pessoa tem sempre a mesma rotina). */
function sorteio(id: string): number {
  let h = 17;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 12;
}

export function turnoDe(p: PessoaRoma, r: Pick<Roma, 'predios'>): Hora[] {
  if (p.andar !== 'rua') return SEMPRE;
  const [x, y] = p.rota[0] ?? [0, 0];
  if (dentroDe(r as Roma, { andar: 'rua', x: x + 0.5, y: y + 0.5 } as EstadoRoma)) return SEMPRE;
  const k = sorteio(p.id);
  switch (p.quem) {
    case 'crianca':
      return DIA;
    case 'feirante':
    case 'cozinheiro':
      return k < 3 ? SEMPRE : k < 7 ? DIA : ['manha'];
    case 'copista':
    case 'arquivista':
    case 'sacerdote':
      return DIA;
    case 'povo':
      return k < 3 ? SEMPRE : k < 5 ? ['tarde', 'noite'] : DIA;
    default:
      return SEMPRE;
  }
}

/** Dá a rotina a todo mundo (quem já é só da noite, ou já tem a sua, continua como está). */
export function comRotinas<T extends Pick<Roma, 'predios' | 'pessoas'>>(r: T): T {
  return { ...r, pessoas: r.pessoas.map((p) => (p.soNoite || p.turno ? p : { ...p, turno: turnoDe(p, r) })) };
}
