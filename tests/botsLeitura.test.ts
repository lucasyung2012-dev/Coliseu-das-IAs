import { describe, expect, it } from 'vitest';
import { novaLutaHistoria, passoAcao, type EstadoAcao } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import { atributosDoSave, criarSaveUnica } from '@/game/historia/saves';
import { criarBot, DT, type Habilidade } from './botsOndas';

/**
 * QUEM LÊ O INIMIGO GANHA DE QUEM REPETE (21/12/2026, o Lucas: "a ideia de você não poder ficar spamando o botão de
 * atacar ou de ficar pulando e atacando é boa"). Os robôs que leem (botsOndas.ts: LEEM) defendem todos do mesmo jeito
 * (e leem o forte amarelo e o terrível vermelho); muda só o jeito de bater:
 * - leitor: varia e guarda o golpe carregado para a hora em que o inimigo está aberto;
 * - spam: só a sequência; spamAr: só pula e bate; carregado: só o golpe carregado.
 * O que tem que dar: o leitor vence mais e mais rápido que os que repetem; só carregado não é melhor que variar.
 */
/** Joga até vencer, cair ou acabar o tempo (como em lutasIniciais.test.ts). */
function jogar(s0: EstadoAcao, hab: Habilidade, semente: number, limite = 180) {
  let s = s0;
  const bot = criarBot(hab, semente * 17 + 3);
  for (let t = 0; t < limite; t += DT) {
    s = passoAcao(s, bot(s), DT);
    if (s.fim === 'vitoria') return { venceu: true, tempo: t, vida: s.heroi.vida / s.heroi.vidaMax };
    if (s.fim === 'derrota') return { venceu: false, tempo: t, vida: 0 };
  }
  return { venceu: false, tempo: limite, vida: s.heroi.vida / s.heroi.vidaMax };
}
const SEMENTES = Array.from({ length: 24 }, (_, i) => i + 1);
function media(f: (semente: number) => ReturnType<typeof jogar>) {
  const r = SEMENTES.map(f);
  const soma = (g: (x: ReturnType<typeof jogar>) => number) => r.reduce((a, x) => a + g(x), 0) / r.length;
  return { venceu: r.filter((x) => x.venceu).length, de: r.length, tempo: Math.round(soma((x) => x.tempo)), vida: Math.round(soma((x) => x.vida) * 100) };
}
const atr = atributosDoSave(criarSaveUnica(new Date(2026, 11, 20)));
const luta = (ids: string[]) => novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: ids.map((id) => INIMIGOS[id]!), vida: atr.vida, forca: atr.forca, defesa: atr.defesa, lugar: 'coliseu' });
const LUTAS: string[][] = [['pretoriano-batedor'], ['incinerador'], ['pretoriano-veterano'], ['gladiador-de-sucata'], ['leao-mecanico'], ['pretoriano-batedor', 'pretoriano-lanceiro']];
const ROBOS: Habilidade[] = ['leitor', 'spam', 'spamAr', 'carregado'];

describe('quem lê ganha de quem repete (robôs de teste, lutas da História)', () => {
  const res: Record<string, Record<string, ReturnType<typeof media>>> = {};
  const total = (hab: Habilidade) => Object.values(res).reduce((a, r) => ({ venceu: a.venceu + r[hab]!.venceu, tempo: a.tempo + r[hab]!.tempo }), { venceu: 0, tempo: 0 });
  for (const ids of LUTAS)
    it(ids.join(' + '), () => {
      const r: Record<string, ReturnType<typeof media>> = {};
      for (const hab of ROBOS) r[hab] = media((k) => jogar(luta(ids), hab, k));
      res[ids.join('+')] = r;
      // em toda luta, o leitor vence pelo menos tanto quanto cada um dos que repetem
      for (const hab of ['spam', 'spamAr', 'carregado'] as Habilidade[]) expect(r.leitor!.venceu, hab).toBeGreaterThanOrEqual(r[hab]!.venceu);
    }, 300_000);
  it('no total: o leitor vence mais e mais rápido', () => {
    const linhas = Object.entries(res).map(([nome, r]) => `${nome.padEnd(40)} ${ROBOS.map((h) => `${h} ${r[h]!.venceu}/${r[h]!.de} ${r[h]!.tempo}s ${r[h]!.vida}%`).join('  |  ')}`);
    console.log(`\nQUEM LÊ x QUEM REPETE (média de 24 sementes)\n${linhas.join('\n')}`);
    expect(Object.keys(res).length).toBe(LUTAS.length);
    const leitor = total('leitor');
    const spam = total('spam');
    const ar = total('spamAr');
    const carregado = total('carregado');
    // spam: perde lutas que o leitor vence; pulando e batendo: bem mais devagar
    expect(leitor.venceu - spam.venceu).toBeGreaterThanOrEqual(10);
    expect(leitor.tempo).toBeLessThan(spam.tempo);
    expect(ar.tempo).toBeGreaterThan(leitor.tempo * 1.3);
    expect(leitor.venceu).toBeGreaterThanOrEqual(ar.venceu);
    // só o golpe carregado não ganha de variar
    expect(carregado.venceu).toBeLessThanOrEqual(leitor.venceu);
    expect(carregado.tempo).toBeGreaterThan(leitor.tempo);
  });
});
