import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { SALA } from '@/game/roma/romaNova';
import { andaresDoPredio, caixaDaCasa, comodoEm, corDoMovel, ehParedeMacica, ehSubida, janelasDaSala, nomesDosComodos, portasDaSala, rotuloDoAndar } from '@/game/roma/mapaDaCasa';

/** O mapa de dentro da casa (08/12/2026, o Lucas: dentro da casa da Lívia, que hoje é a Casa do Relojoeiro, o mapa grande mostrava a cidade). */
const ro = criarRoma();
const terreo = ro.salas['casa-casa-calpurnia']!;

describe('mapa de dentro da casa', () => {
  it('a Casa do Relojoeiro (a que era da Lívia) tem sótão, térreo e porão, de cima para baixo, de qualquer andar', () => {
    const a = andaresDoPredio(ro, 'casa-casa-calpurnia');
    expect(a.map((x) => x.rotulo)).toEqual(['SÓTÃO', 'TÉRREO', 'PORÃO']);
    expect(a.map((x) => x.nivel)).toEqual([1, 0, -1]);
    expect(andaresDoPredio(ro, a[0]!.id).map((x) => x.id)).toEqual(a.map((x) => x.id));
    expect(andaresDoPredio(ro, a[2]!.id).map((x) => x.id)).toEqual(a.map((x) => x.id));
  });

  it('o prédio de vários andares (com elevador) lista todos, e a sala de um andar só lista ela mesma', () => {
    const insula = andaresDoPredio(ro, 'casa-insula-pombos');
    expect(insula.length).toBeGreaterThan(2);
    expect(insula[insula.length - 1]!.rotulo).toBe('TÉRREO');
    for (const id of Object.keys(ro.salas)) {
      const a = andaresDoPredio(ro, id);
      expect(a.some((x) => x.id === id)).toBe(true);
      expect(new Set(a.map((x) => x.id)).size).toBe(a.length);
    }
  });

  it('o nome curto do andar cabe no botão', () => {
    for (const s of Object.values(ro.salas)) expect(rotuloDoAndar(s).length).toBeLessThanOrEqual(12);
  });

  it('cada cômodo tem o nome no meio do chão dele', () => {
    const nomes = nomesDosComodos(terreo);
    expect(nomes.map((n) => n.nome)).toContain('QUARTO DOS NETOS');
    expect(nomes.map((n) => n.nome)).toContain('ÁTRIO');
    for (const n of nomes) expect(terreo.grade[Math.floor(n.y) * terreo.w + Math.floor(n.x)]).not.toBe(SALA.PAREDE);
    // a sala sem planta tem um nome só
    const outra = Object.values(ro.salas).find((s) => !s.comodos)!;
    expect(nomesDosComodos(outra)).toHaveLength(1);
  });

  it('sabe em que cômodo você está', () => {
    expect(comodoEm(terreo, 19.5, 25.8)).toBe('ÁTRIO');
    expect(comodoEm(terreo, 38.5, 16.5)).toBe('QUARTO DOS NETOS');
    expect(comodoEm(terreo, 0, 0)).toBeNull();
  });

  it('acha as portas entre os cômodos, todas no chão e com parede dos dois lados', () => {
    const portas = portasDaSala(terreo);
    expect(portas.length).toBeGreaterThan(8);
    const t = (x: number, y: number) => terreo.grade[y * terreo.w + x];
    // (09/12: a porta pode ser larga, de n quadradinhos; a parede fica dos dois lados da porta inteira)
    for (const p of portas) {
      for (let k = 0; k < p.n; k++) expect(p.deitada ? t(p.x + k, p.y) : t(p.x, p.y + k)).toBe(SALA.PISO);
      if (p.deitada) expect([t(p.x - 1, p.y), t(p.x + p.n, p.y)]).toEqual([SALA.PAREDE, SALA.PAREDE]);
      else expect([t(p.x, p.y - 1), t(p.x, p.y + p.n)]).toEqual([SALA.PAREDE, SALA.PAREDE]);
    }
  });

  it('as janelas ficam na parede de fora, e o porão não tem janela', () => {
    const j = janelasDaSala(terreo);
    expect(j.length).toBeGreaterThan(4);
    for (const w of j) expect(w.x === 0 || w.y === 0 || w.x === terreo.w - 1 || w.y === terreo.h - 1).toBe(true);
    const porao = ro.salas[andaresDoPredio(ro, 'casa-casa-calpurnia').find((a) => a.nivel < 0)!.id]!;
    expect(janelasDaSala(porao)).toEqual([]);
  });

  it('o sótão (metade da largura) abre mostrando só a casa de verdade', () => {
    const sotao = ro.salas[andaresDoPredio(ro, 'casa-casa-calpurnia')[0]!.id]!;
    const c = caixaDaCasa(sotao);
    expect(c.x1 - c.x0 + 1).toBeLessThan(sotao.w);
    expect(ehParedeMacica(sotao, 1, 1)).toBe(true);
    // no térreo, a casa ocupa a sala inteira
    expect(caixaDaCasa(terreo)).toEqual({ x0: 0, y0: 0, x1: terreo.w - 1, y1: terreo.h - 1 });
  });

  it('cada móvel tem uma forma e uma cor no mapa; as escadas da planta viram ícone', () => {
    expect(corDoMovel('cama').forma).toBe('cama');
    expect(corDoMovel('tapete-azul').forma).toBe('tapete');
    expect(corDoMovel('vaso-oliveira').forma).toBe('planta');
    expect(corDoMovel('fogao').forma).toBe('fogo');
    expect(corDoMovel('estante').forma).toBe('guardar');
    expect(corDoMovel('tanque-agua').forma).toBe('agua');
    expect(corDoMovel('qualquer-coisa-nova').cor).toMatch(/^#[0-9a-f]{6}$/);
    for (const s of Object.values(ro.salas))
      for (const m of s.moveis) {
        const c = corDoMovel(m.tipo);
        expect(c.cor).toMatch(/^#[0-9a-f]{6}$/);
        expect(c.borda).toMatch(/^#[0-9a-f]{6}$/);
      }
    const subidas = terreo.moveis.filter(ehSubida);
    expect(subidas).toHaveLength(2);
    expect(subidas.every((m) => m.escada === 'desce' || m.escada === 'sobe')).toBe(true);
  });
});
