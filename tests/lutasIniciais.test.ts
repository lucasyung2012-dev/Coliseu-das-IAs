import { describe, expect, it } from 'vitest';
import { COMECO, LEAO_FASE1, novaLutaAcao, novaLutaHistoria, passoAcao, SEM_ENTRADA, VIDA_DA_HISTORIA, VIDA_INIMIGO, type EstadoAcao } from '@/game/acao/motor';
import { forcaDaOnda } from '@/game/historia/ondasColiseu';
import { INIMIGOS } from '@/game/historia/inimigos';
import { atributosDoSave, criarSaveUnica } from '@/game/historia/saves';
import { criarBot, DT, jogarOnda, type Habilidade } from './botsOndas';

/**
 * AS PRIMEIRAS LUTAS MAIS FÁCEIS (21/12/2026, o Lucas: "o começo está difícil"). Os robôs de teste jogam as 3
 * primeiras lutas que quase todo mundo vê, no NORMAL:
 * - a Biblioteca (a primeira luta da História: o Incinerador, treino que não se perde; acaba no 2º GOLPE CARREGADO ou
 *   quando ele cai): uns 40 a 60 s para quem joga normal;
 * - a onda de treino das Ondas (3 fraquinhos): uns 60 s;
 * - o Leão Mecânico (o primeiro chefão: na História, o duelo começa com 55% da vida; no modo ação, inteiro).
 * Dois jeitos de jogar: o "iniciante" (aperta GOLPE, ESCUDO e ESQUIVA ao acaso e reage mal) e o "bom".
 */
const atr = atributosDoSave(criarSaveUnica(new Date(2026, 11, 20)));

export function biblioteca(): EstadoAcao {
  return novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], vida: atr.vida, forca: atr.forca, defesa: atr.defesa, treino: true, lugar: 'biblioteca-chamas', comeco: true });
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

/** Joga até acabar: a vitória, a derrota, o tempo ou (no treino da Biblioteca) o segundo GOLPE CARREGADO. */
export function jogar(s0: EstadoAcao, hab: Habilidade, semente: number, o: { carregados?: boolean; limite?: number } = {}): Medida {
  let s = s0;
  const bot = criarBot(hab, semente * 17 + 3);
  const limite = o.limite ?? 300;
  let carregados = 0;
  let ultimo = 0;
  for (let t = 0; t < limite; t += DT) {
    s = passoAcao(s, bot(s), DT);
    for (const ev of s.eventos) if (ev.id > ultimo) {
      ultimo = ev.id;
      if (ev.tipo === 'golpe' && ev.texto === 'forte') carregados++;
    }
    const treinou = o.carregados && carregados >= 2;
    if (treinou || s.fim === 'vitoria') return { venceu: true, tempo: t, vida: s.heroi.vida / s.heroi.vidaMax };
    if (s.fim === 'derrota') return { venceu: false, tempo: t, vida: 0 };
  }
  return { venceu: false, tempo: limite, vida: s.heroi.vida / s.heroi.vidaMax };
}

// 24 sementes: com só 6, a sorte de uma semente mudava o resultado (21/12/2026: 2/6 com 6 sementes, 13/24 com 24)
const SEMENTES = Array.from({ length: 24 }, (_, i) => i + 1);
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
  biblioteca: (hab: Habilidade, k: number) => jogar(biblioteca(), hab, k, { carregados: true }),
  ondasTreino: (hab: Habilidade, k: number) => {
    const r = jogarOnda(0, hab, k, { limite: 300, vantagens: [] });
    return { venceu: r.venceu, tempo: r.tempo, vida: r.venceu ? 1 - r.perdeu : 0 };
  },
  leaoHistoria: (hab: Habilidade, k: number) => jogar(leaoHistoria(), hab, k),
  leaoAcao: (hab: Habilidade, k: number) => jogar(novaLutaAcao('cassius', 'chefe', 'leao'), hab, k),
};

/**
 * Os números de antes (20/12/2026, mesmos robôs) e o limite de agora. Os robôs são bem mais rápidos que gente (sabem
 * onde ficar e não se perdem): a Biblioteca de antes levava 32 s para o robô iniciante e mais de 2 minutos para os
 * jogadores de teste; agora o robô iniciante acaba em uns 10 s (o jogador, uns 40 a 60 s).
 * Antes: biblioteca 32 s / 20 s; treino das Ondas 29 s / 15 s; Leão na História 4 de 6 / 6 de 6; Leão no modo ação
 * 1 de 6 / 6 de 6 (iniciante / bom).
 */
const LIMITES: Record<string, { venceu: number; tempo: number }> = {
  'biblioteca/iniciante': { venceu: 24, tempo: 16 },
  'biblioteca/bom': { venceu: 24, tempo: 12 },
  'ondasTreino/iniciante': { venceu: 24, tempo: 24 },
  'ondasTreino/bom': { venceu: 24, tempo: 16 },
  'leaoHistoria/iniciante': { venceu: 20, tempo: 70 },
  'leaoHistoria/bom': { venceu: 24, tempo: 45 },
  'leaoAcao/iniciante': { venceu: 12, tempo: 100 },
  'leaoAcao/bom': { venceu: 24, tempo: 65 },
};

describe('as primeiras lutas: o que mudou', () => {
  it('a Biblioteca: o Incinerador com metade da vida, sem aprender, e qualquer escudo segura o ataque forte', () => {
    const s = biblioteca();
    const i = s.inimigos[0]!;
    expect(i.vidaMax).toBe(Math.round(Math.round(INIMIGOS.incinerador!.vida * VIDA_DA_HISTORIA) * COMECO.vida));
    expect(s.comeco).toBe(true);
    // outras lutas da História não mudam
    const outra = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS.incinerador!], treino: true });
    expect(outra.comeco).toBeFalsy();
    expect(outra.inimigos[0]!.vidaMax).toBe(Math.round(INIMIGOS.incinerador!.vida * VIDA_DA_HISTORIA));
  });
  it('o treino das Ondas mais fraco; as outras ondas iguais', () => {
    expect(forcaDaOnda(0)).toBeLessThanOrEqual(0.12);
    expect(forcaDaOnda(1)).toBeCloseTo(0.565);
  });
  it('o Leão: menos vida, e só a fase 1 mais calma', () => {
    expect(VIDA_INIMIGO.leao).toBeLessThan(420);
    expect(LEAO_FASE1.aviso).toBeGreaterThan(1.2);
    const aviso = (fase: number) => {
      let s = novaLutaAcao('cassius', 'chefe', 'leao');
      s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, fase, estadoAte: 0, x: s.heroi.x + 2 })) };
      s = passoAcao(s, SEM_ENTRADA, 1 / 60);
      const l = s.inimigos[0]!;
      return { ataque: l.ataque, dura: l.estadoAte - s.t };
    };
    const f1 = aviso(0);
    const f2 = aviso(1);
    expect(f1.ataque).toBe('garra');
    expect(f2.ataque).toBe('garra');
    expect(f1.dura).toBeGreaterThan(f2.dura * 1.3);
  });
});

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
        const lim = LIMITES[`${nome}/${hab}`];
        if (lim) {
          expect(m.venceu).toBeGreaterThanOrEqual(lim.venceu);
          expect(m.tempo).toBeLessThanOrEqual(lim.tempo);
        }
      }, 120_000);
  it('mostra a tabela', () => {
    console.log(`\nAS PRIMEIRAS LUTAS (média de ${SEMENTES.length} sementes)\n${tabela.join('\n')}`);
    expect(tabela.length).toBe(8);
  });
});
