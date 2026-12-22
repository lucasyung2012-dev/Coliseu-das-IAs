// @vitest-environment node
import { ACERTO_NAS_ONDAS, CHEFOES, inimigosDaOnda, LISTA_DAS_ONDAS, ondaDaLista, tamanhoDaOnda } from '@/game/historia/ondasColiseu';
import { jogarOnda } from './botsOndas';

/**
 * A CURVA DAS ONDAS (20/12/2026). Os robôs de teste (tests/botsOndas.ts) jogaram todas as ondas e os números foram
 * acertados para a dificuldade subir devagar (o relatório completo: tests/ondasEquilibrioRelatorio.test.ts).
 * Estes testes seguram a curva: se alguém mexer num inimigo e ele sair muito da linha, um deles avisa.
 */

/** O "peso" de uma onda: a vida de todos somada vezes o golpe médio (uma conta rápida, sem jogar). */
function peso(n: number) {
  const is = inimigosDaOnda(n);
  const vida = is.reduce((a, i) => a + i.vida, 0);
  const golpe = is.reduce((a, i) => a + (i.forcaGolpe ?? 0) * (i.danoMult ?? 1), 0) / is.length;
  return vida * golpe;
}
const COMUNS_ATE = 20;
const ULTIMA = COMUNS_ATE + CHEFOES.length;

describe('a curva das Ondas', () => {
  it('o tamanho de cada onda sobe um pouquinho a cada onda (comuns e chefões)', () => {
    for (let n = 2; n <= ULTIMA; n++) {
      if (n === COMUNS_ATE + 1) continue; // a primeira dos chefões recomeça com os comuns do começo da lista
      const a = tamanhoDaOnda(n - 1);
      const b = tamanhoDaOnda(n);
      expect(b.vida, `onda ${n + 1}`).toBeGreaterThan(a.vida);
      expect(b.golpe, `onda ${n + 1}`).toBeGreaterThan(a.golpe);
      if (a.vidaChefe && b.vidaChefe) expect(b.vidaChefe).toBeGreaterThan(a.vidaChefe);
    }
  });

  it('nos comuns, cada onda pesa parecido com a anterior (sem pulo grande)', () => {
    for (let n = 2; n <= COMUNS_ATE; n++) {
      const r = peso(n) / peso(n - 1);
      expect(r, `onda ${n + 1}`).toBeGreaterThan(0.8);
      expect(r, `onda ${n + 1}`).toBeLessThan(1.4);
    }
  });

  it('a onda 21 (a última dos comuns) pesa no máximo 5 vezes a primeira (antes: 14 vezes)', () => {
    expect(peso(COMUNS_ATE) / peso(1)).toBeLessThan(5);
  });

  it('nos chefões, nenhuma onda pesa muito mais que a anterior', () => {
    for (let n = COMUNS_ATE + 2; n <= ULTIMA; n++) {
      // o chefão com acerto (o Gigante, que só apanha no espelho, o Censor...) é mais leve na conta de propósito
      if (ACERTO_NAS_ONDAS[ondaDaLista(n).chefao!] || ACERTO_NAS_ONDAS[ondaDaLista(n - 1).chefao!]) continue;
      const r = peso(n) / peso(n - 1);
      expect(r, `onda ${n + 1} (${ondaDaLista(n).chefao})`).toBeGreaterThan(0.75);
      expect(r, `onda ${n + 1} (${ondaDaLista(n).chefao})`).toBeLessThan(1.35);
    }
  });

  it('o chefão é sempre o mais duro da onda dele', () => {
    for (let n = COMUNS_ATE + 1; n <= ULTIMA; n++) {
      const is = inimigosDaOnda(n);
      const chefe = is[is.length - 1]!;
      for (const i of is.slice(0, -1)) expect(chefe.vida, `${chefe.id} contra ${i.id}`).toBeGreaterThan(i.vida);
    }
  });

  it('o acerto só fala de quem está na lista, com números de verdade', () => {
    for (const [id, a] of Object.entries(ACERTO_NAS_ONDAS)) {
      expect(LISTA_DAS_ONDAS).toContain(id);
      for (const v of [a.vida ?? 1, a.dano ?? 1]) expect(v >= 0.25 && v <= 2.5, id).toBe(true);
      expect(Math.abs(a.aviso ?? 0)).toBeLessThan(0.5);
    }
  });
});

describe('os robôs nas Ondas', () => {
  it('o robô fraco vence o treino e a primeira onda de verdade', () => {
    expect(jogarOnda(0, 'fraco', 1).venceu).toBe(true);
    expect(jogarOnda(1, 'fraco', 1).venceu).toBe(true);
  }, 120000);

  it('o robô bom vence uma onda do meio dos comuns sem demorar demais', () => {
    const r = jogarOnda(10, 'bom', 1);
    expect(r.venceu).toBe(true);
    expect(r.tempo).toBeLessThan(100);
  }, 120000);

  it('o robô fraco não passa do Núcleo (o fim não é fácil)', () => {
    expect(jogarOnda(ULTIMA, 'fraco', 1).venceu).toBe(false);
  }, 120000);

  it('as cartas fazem diferença: com dois Braço Forte e duas Pele de Bronze a mesma onda fica bem mais fácil', () => {
    // (22/12/2026: com o forte e o terrível nas Ondas, uma semente só variava demais; agora a média de 6)
    const custo = (r: ReturnType<typeof jogarOnda>) => r.tempo + r.perdeu * 60;
    const sementes = [1, 2, 3, 4, 5, 6];
    const sem = sementes.map((k) => jogarOnda(15, 'medio', k));
    const com = sementes.map((k) => jogarOnda(15, 'medio', k, { vantagens: ['forca', 'forca', 'defesa', 'defesa'] }));
    expect(com.filter((r) => r.venceu).length).toBeGreaterThanOrEqual(Math.max(5, sem.filter((r) => r.venceu).length));
    const soma = (rs: ReturnType<typeof jogarOnda>[]) => rs.reduce((a, r) => a + custo(r), 0);
    expect(soma(com)).toBeLessThan(soma(sem));
  }, 120000);
});
