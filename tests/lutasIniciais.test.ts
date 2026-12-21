import { describe, expect, it } from 'vitest';
import { novaLutaAcao, novaLutaHistoria, passoAcao, type EstadoAcao } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import { atributosDoSave, criarSaveUnica } from '@/game/historia/saves';
import { criarBot, DT, jogarOnda, type Habilidade } from './botsOndas';

/**
 * AS PRIMEIRAS LUTAS MAIS FÁCEIS (21/12/2026, o Lucas: "o começo está difícil"). Os robôs de teste jogam as 3
 * primeiras lutas que quase todo mundo vê, no NORMAL:
 * - a Biblioteca (a primeira luta da História: o Incinerador, treino que não se perde; acaba na CITAÇÃO ou
 *   quando ele cai): uns 40 a 60 s para quem joga normal;
 * - a onda de treino das Ondas (3 fraquinhos): uns 60 s;
 * - o Leão Mecânico (o primeiro chefão: na História, o duelo começa com 55% da vida; no modo ação, inteiro).
 * Dois jeitos de jogar: o "iniciante" (aperta GOLPE, ESCUDO e ESQUIVA ao acaso e reage mal) e o "bom".
 */
const atr = atributosDoSave(criarSaveUnica(new Date(2026, 11, 20)));

export function biblioteca(): EstadoAcao {
  return novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], vida: atr.vida, forca: atr.forca, defesa: atr.defesa, treino: true, lugar: 'biblioteca-chamas' });
}
export function leaoHistoria(): EstadoAcao {
  return novaLutaHistoria({ quem: 'cassius', equipe: ['cassius', 'octavius', 'helios'], inimigos: [INIMIGOS['leao-mecanico']!], vida: atr.vida, forca: atr.forca, defesa: atr.defesa, vidaInicial: 0.55, lugar: 'coliseu' });
}

export interface Medida {
  venceu: boolean;
  tempo: number;
  /** A vida que sobrou (0 a 1). */
  vida: number;
}

/** Joga até acabar: a vitória, a derrota, o tempo ou (no treino da Biblioteca) a primeira CITAÇÃO. */
export function jogar(s0: EstadoAcao, hab: Habilidade, semente: number, o: { citacao?: boolean; limite?: number } = {}): Medida {
  let s = s0;
  const bot = criarBot(hab, semente * 17 + 3);
  const limite = o.limite ?? 300;
  for (let t = 0; t < limite; t += DT) {
    s = passoAcao(s, bot(s), DT);
    const citou = o.citacao && s.eventos.some((ev) => ev.tipo === 'carga');
    if (citou || s.fim === 'vitoria') return { venceu: true, tempo: t, vida: s.heroi.vida / s.heroi.vidaMax };
    if (s.fim === 'derrota') return { venceu: false, tempo: t, vida: 0 };
  }
  return { venceu: false, tempo: limite, vida: s.heroi.vida / s.heroi.vidaMax };
}

const SEMENTES = [1, 2, 3, 4, 5, 6];
/** A média de várias sementes (tempo e vida) e quantas venceu. */
export function media(f: (semente: number) => Medida) {
  const r = SEMENTES.map(f);
  return {
    venceu: r.filter((x) => x.venceu).length,
    de: r.length,
    tempo: Math.round(r.reduce((a, x) => a + x.tempo, 0) / r.length),
    vida: Math.round((r.reduce((a, x) => a + x.vida, 0) / r.length) * 100),
  };
}

export const LUTAS = {
  biblioteca: (hab: Habilidade, k: number) => jogar(biblioteca(), hab, k, { citacao: true }),
  ondasTreino: (hab: Habilidade, k: number) => {
    const r = jogarOnda(0, hab, k, { limite: 300, vantagens: [] });
    return { venceu: r.venceu, tempo: r.tempo, vida: r.venceu ? 1 - r.perdeu : 0 };
  },
  leaoHistoria: (hab: Habilidade, k: number) => jogar(leaoHistoria(), hab, k),
  leaoAcao: (hab: Habilidade, k: number) => jogar(novaLutaAcao('cassius', 'chefe', 'leao'), hab, k),
};

describe('as primeiras lutas (robôs de teste)', () => {
  const tabela: string[] = [];
  const res: Record<string, ReturnType<typeof media>> = {};
  for (const [nome, f] of Object.entries(LUTAS))
    for (const hab of ['iniciante', 'bom'] as Habilidade[])
      it(`${nome} / ${hab}`, () => {
        const m = media((k) => f(hab, k));
        res[`${nome}/${hab}`] = m;
        tabela.push(`${nome.padEnd(13)} ${hab.padEnd(10)} venceu ${m.venceu}/${m.de}  tempo ${m.tempo}s  vida ${m.vida}%`);
        expect(m.de).toBe(SEMENTES.length);
      }, 120_000);
  it('mostra a tabela', () => {
    console.log(`\nAS PRIMEIRAS LUTAS (média de ${SEMENTES.length} sementes)\n${tabela.join('\n')}`);
    expect(tabela.length).toBe(8);
  });
});
