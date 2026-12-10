import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import {
  CHAVE_MISSOES,
  CHAVE_PEDIDAS,
  falasDaMissao,
  falasDaVolta,
  falasDoGlauco,
  fazerMissao,
  foragidosQueVoltam,
  idDaMissao,
  jaPediu,
  lerMissoes,
  lerPedidas,
  missaoAgora,
  missaoDe,
  MISSOES,
  MISSOES_SEGUINTES,
  missoesDe,
  ouvirPedido,
  premioDaMissao,
  situacaoDoForagido,
  TODAS_AS_MISSOES,
} from '../src/game/roma/missoes';
import { baseDe, livreRoma, novaRoma, presente, relogioAte } from '../src/game/roma/romaNova';
import { FORAGIDOS } from '../src/game/historia/ruas';
import { criarSaveUnica, pagarMissao } from '../src/game/historia/saves';

describe('a 2ª e a 3ª missão de cada foragido', () => {
  const ro = romaNova();
  beforeEach(() => {
    localStorage.removeItem(CHAVE_MISSOES);
    localStorage.removeItem(CHAVE_PEDIDAS);
  });

  it('cada um dos 6 foragidos tem 3 missões, na ordem, com ids diferentes', () => {
    expect(MISSOES_SEGUINTES).toHaveLength(12);
    for (const f of FORAGIDOS) {
      const ms = missoesDe(f.id);
      expect(ms.map((m) => m.etapa ?? 1)).toEqual([1, 2, 3]);
      expect(ms.map(idDaMissao)).toEqual([f.id, `${f.id}-2`, `${f.id}-3`]);
    }
    expect(new Set(TODAS_AS_MISSOES.map(idDaMissao)).size).toBe(18);
  });

  it('a coisa de cada missão está na rua, perto da porta de um prédio que existe, num lugar onde dá para chegar', () => {
    for (const m of MISSOES_SEGUINTES) {
      const p = ro.predios.find((x) => x.id === m.pertoDe);
      expect(p, m.pertoDe).toBeDefined();
      const c = ro.coisas.find((x) => x.missao === idDaMissao(m));
      expect(c, idDaMissao(m)).toBeDefined();
      expect(c!.andar).toBe('rua');
      expect(livreRoma(ro, 'rua', c!.x + 0.5, c!.y + 0.8)).toBe(true);
      expect(Math.hypot(c!.x - (p!.porta ?? p!.x), c!.y - baseDe(p!)), idDaMissao(m)).toBeLessThan(16);
      // antes do pedido, só uma coisa estranha
      expect(c!.falas[0]!.texto).toBe(m.antes);
    }
  });

  it('pagam peças e têm como ajudar; o Ferrolho abre um caminho que existe', () => {
    for (const m of MISSOES_SEGUINTES) {
      expect(m.pecas).toBeGreaterThan(0);
      expect(m.ajuda).toBeTruthy();
      expect(m.volta).toBeTruthy();
      expect(premioDaMissao(m)).toBe(`missao-${idDaMissao(m)}`);
      expect(falasDaMissao(m, true, false).at(-1)!.texto).toContain(`+${m.pecas} peças`);
    }
    for (const m of TODAS_AS_MISSOES) if (m.abre) expect(ro.obstaculos.some((o) => o.id === m.abre), m.abre).toBe(true);
    // a 1ª continua sem prêmio de peças (como sempre foi)
    for (const m of MISSOES) expect(premioDaMissao(m)).toBeNull();
  });

  it('o foragido volta ao beco depois da 1ª missão, pede a próxima, e some de vez depois da 3ª', () => {
    const f = 'foragido-pavio';
    expect(foragidosQueVoltam([f], [])).toEqual([]);
    expect(foragidosQueVoltam([], [f])).toEqual([]); // ainda não achou (protótipo): não volta
    expect(foragidosQueVoltam([f], [f])).toEqual([f]);
    expect(missaoAgora(f, [f])!.etapa).toBe(2);
    const volta = falasDaVolta(f, 'cozinheiro', 'Pavio, o foragido', [f])!;
    expect(volta.map((x) => x.texto)).toContain(missaoDe(`${f}-2`)!.pedido);
    expect(foragidosQueVoltam([f], [f, `${f}-2`])).toEqual([f]);
    expect(foragidosQueVoltam([f], [f, `${f}-2`, `${f}-3`])).toEqual([]);
    expect(falasDaVolta(f, 'cozinheiro', 'Pavio', [f, `${f}-2`, `${f}-3`])).toBeNull();
    expect(missaoAgora(f, [f, `${f}-2`, `${f}-3`])).toBeNull();
  });

  it('de noite, o foragido que voltou aparece de novo na rua (o que não voltou, não)', () => {
    const p = ro.pessoas.find((x) => x.id === 'foragido-tecla')!;
    const noite = { ...novaRoma(ro), relogio: relogioAte(0, 'noite') + 1000 };
    const dia = { ...novaRoma(ro), relogio: relogioAte(0, 'manha') + 1000 };
    expect(presente(p, { ...noite, achados: ['foragido-tecla'] })).toBe(false);
    expect(presente(p, { ...noite, achados: ['foragido-tecla'], voltam: ['foragido-tecla'] })).toBe(true);
    expect(presente(p, { ...dia, achados: ['foragido-tecla'], voltam: ['foragido-tecla'] })).toBe(false);
  });

  it('só fecha a missão depois de ouvir o pedido, e fica guardado no aparelho', () => {
    const m = missaoDe('foragido-garoa-2')!;
    expect(jaPediu(m, ['foragido-garoa'], [], [])).toBe(false);
    expect(jaPediu(m, ['foragido-garoa'], ['foragido-garoa-2'], [])).toBe(false); // falta a 1ª
    ouvirPedido('foragido-garoa-2');
    ouvirPedido('foragido-garoa-2');
    expect(lerPedidas()).toEqual(['foragido-garoa-2']);
    expect(jaPediu(m, ['foragido-garoa'], lerPedidas(), ['foragido-garoa'])).toBe(true);
    const m3 = missaoDe('foragido-garoa-3')!;
    expect(jaPediu(m3, ['foragido-garoa'], ['foragido-garoa-3'], ['foragido-garoa'])).toBe(false);
    fazerMissao('foragido-garoa');
    fazerMissao('foragido-garoa-2');
    expect(lerMissoes()).toEqual(['foragido-garoa', 'foragido-garoa-2']);
  });

  it('a lista antiga do aparelho (só a 1ª missão) continua valendo', () => {
    localStorage.setItem(CHAVE_MISSOES, JSON.stringify(['foragido-ferrolho', 'foragido-tecla']));
    expect(lerMissoes()).toEqual(['foragido-ferrolho', 'foragido-tecla']);
    expect(missaoAgora('foragido-ferrolho', lerMissoes())!.etapa).toBe(2);
    localStorage.setItem(CHAVE_PEDIDAS, 'quebrado{');
    expect(lerPedidas()).toEqual([]);
  });

  it('o prêmio vai para o save uma vez só (campo novo e opcional)', () => {
    const s = { ...criarSaveUnica(), pecas: 10 };
    const a = pagarMissao(s, 'missao-foragido-tecla-2', 8);
    expect(a.pecas).toBe(18);
    expect(a.roma?.missoes).toEqual(['missao-foragido-tecla-2']);
    expect(pagarMissao(a, 'missao-foragido-tecla-2', 8)).toBe(a);
    expect(pagarMissao(s, 'roma-segredo-forum', 8)).toBe(s);
  });

  it('o caderno conta as missões feitas de cada um', () => {
    expect(situacaoDoForagido('foragido-bigorna', [])).toContain('pediu');
    expect(situacaoDoForagido('foragido-bigorna', ['foragido-bigorna'])).toContain('1/3');
    expect(situacaoDoForagido('foragido-bigorna', ['foragido-bigorna', 'foragido-bigorna-2', 'foragido-bigorna-3'])).toContain('3/3');
  });

  it('o Glauco fala diferente depois das missões da Garoa', () => {
    const base = [{ quem: 'feirante' as const, texto: 'de sempre' }];
    expect(falasDoGlauco([], base)).toBe(base);
    expect(falasDoGlauco(['foragido-garoa', 'foragido-garoa-2'], base)[0]!.texto).toContain('Três nós');
    expect(falasDoGlauco(['foragido-garoa', 'foragido-garoa-2', 'foragido-garoa-3'], base)[0]!.texto).toContain('farol');
    // o Glauco existe na Roma nova, com o desenho de barqueiro
    const g = ro.pessoas.find((p) => p.id === 'glauco')!;
    expect(g.visual?.carrega).toBe('remo');
  });
});
