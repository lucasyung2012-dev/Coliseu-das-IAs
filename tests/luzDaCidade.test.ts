import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { romaNova } from '../src/game/roma/criarRoma';
import { SALA } from '../src/game/roma/romaNova';
import { claridade, fundoDoLugar, lugarDe } from '../src/features/roma/luz3d';
import {
  climaDeLuz,
  escolherLuzes,
  fontesDaRua,
  FUNDO_DO_ECLIPSE,
  fundoComClima,
  janelaAcesa,
  janelasDaCidade,
  luzAcesa,
  luzesComClima,
  NOITE_DA_RUA,
  olhosDoCensor,
  pedirClimaDeLuz,
} from '../src/features/roma/luzDaCidade';
import { fachoDaJanela, janelasDaSala } from '../src/features/roma/luzDaJanela';
import { LUZES_DO_FILTRO } from '../src/features/roma/sombras3d';

/**
 * A LUZ DA CIDADE, SEGUNDA PARTE (20/12/2026): a noite na rua (lampiões e janelas acesas), o sol entrando pelas
 * janelas das casas e os climas de luz da história (eclipse e Censor).
 */
describe('a luz da cidade (segunda parte)', () => {
  const ro = romaNova();

  it('as luzes da rua acendem no anoitecer, ficam acesas de noite e apagam de dia', () => {
    expect(luzAcesa(0.2)).toBe(0);
    expect(luzAcesa(0.45)).toBe(0);
    expect(luzAcesa(0.62)).toBeGreaterThan(0);
    expect(luzAcesa(0.62)).toBeLessThan(1);
    expect(luzAcesa(0.8)).toBe(1);
    expect(luzAcesa(0.9)).toBe(1);
    // nunca pula: de pouquinho em pouquinho, a diferença é pequena
    for (let f = 0; f < 1; f += 0.001) expect(Math.abs(luzAcesa(f + 0.001) - luzAcesa(f))).toBeLessThan(0.06);
  });

  it('a rua de noite é mais escura que antes, mas nunca escura a ponto de sumir o caminho', () => {
    const noite = claridade(new THREE.Color(NOITE_DA_RUA));
    expect(noite).toBeLessThan(claridade(fundoDoLugar('rua', 'noite')));
    expect(noite).toBeGreaterThan(0.38);
  });

  it('a rua tem lampiões, lanternas de porta e o resto (cada um com chama)', () => {
    const f = fontesDaRua(ro);
    const lampioes = ro.enfeites.filter((e) => e.tipo === 'lampiao').length;
    expect(f.length).toBeGreaterThanOrEqual(lampioes);
    expect(f.length).toBeGreaterThan(5);
    for (const q of f) {
      expect(Number.isFinite(q.x + q.y + q.z)).toBe(true);
      expect(q.chama.raio).toBeGreaterThan(0);
    }
    // feito uma vez só
    expect(fontesDaRua(ro)).toBe(f);
  });

  it('a escolha das luzes: só as mais perto, nunca mais que o limite, e a troca é devagar', () => {
    const cands = Array.from({ length: 60 }, (_, i) => ({ x: i * 2, z: 0 }));
    const pesos = new Map<{ x: number; z: number }, number>();
    const n = 10;
    let lista = escolherLuzes(cands, (q) => q, 0, 0, n, pesos, 0.25);
    expect(lista.length).toBeLessThanOrEqual(n);
    // as escolhidas são as mais perto do ponto
    expect(lista.map((l) => l.f.x)).toEqual([0, 2, 4, 6, 8, 10, 12, 14]);
    // ninguém acende de uma vez
    for (const l of lista) expect(l.peso).toBe(0.25);
    for (let k = 0; k < 6; k++) lista = escolherLuzes(cands, (q) => q, 0, 0, n, pesos, 0.25);
    for (const l of lista) expect(l.peso).toBe(1);
    // ele anda para longe: as de antes apagam devagar (continuam na lista, mais fracas), as novas acendem devagar
    const antes = new Map(lista.map((l) => [l.f, l.peso]));
    lista = escolherLuzes(cands, (q) => q, 60, 0, n, pesos, 0.25);
    expect(lista.length).toBeLessThanOrEqual(n);
    for (const l of lista) {
      const p0 = antes.get(l.f) ?? 0;
      expect(Math.abs(l.peso - p0)).toBeLessThanOrEqual(0.25 + 1e-9);
    }
    // depois de um tempo, só as novas
    for (let k = 0; k < 10; k++) lista = escolherLuzes(cands, (q) => q, 60, 0, n, pesos, 0.25);
    for (const l of lista) expect(Math.abs(l.f.x - 60)).toBeLessThanOrEqual(8);
    // e o filtro aguenta: as poças da rua mais o herói e o Censor cabem nas 16
    expect(n + 2).toBeLessThanOrEqual(LUZES_DO_FILTRO);
  });

  it('as janelas acesas são sempre as mesmas (nada sorteado a cada quadro), só de noite, e nem todas', () => {
    const js = janelasDaCidade(ro);
    expect(js.length).toBeGreaterThan(100);
    const noite = js.map((j) => janelaAcesa(j.predio, j.chave, 0.8));
    expect(js.map((j) => janelaAcesa(j.predio, j.chave, 0.8))).toEqual(noite);
    const acesas = noite.filter(Boolean).length;
    expect(acesas).toBeGreaterThan(js.length * 0.15);
    expect(acesas).toBeLessThan(js.length * 0.7);
    // de dia, nenhuma
    expect(js.some((j) => janelaAcesa(j.predio, j.chave, 0.3))).toBe(false);
    // cada casa de um jeito: tem casa toda escura e casa com janela acesa
    const porCasa = new Map<string, boolean[]>();
    js.forEach((j, i) => porCasa.set(j.predio, [...(porCasa.get(j.predio) ?? []), noite[i]!]));
    const casas = [...porCasa.values()].filter((l) => l.length >= 3);
    expect(casas.some((l) => l.every((v) => !v))).toBe(true);
    expect(casas.some((l) => l.some((v) => v))).toBe(true);
    // de madrugada algumas apagam (nenhuma acende de novo depois de apagar)
    const tarde = js.filter((j) => janelaAcesa(j.predio, j.chave, 0.99)).length;
    expect(tarde).toBeLessThan(acesas);
    for (const j of js) if (janelaAcesa(j.predio, j.chave, 0.95)) expect(janelaAcesa(j.predio, j.chave, 0.8)).toBe(true);
  });

  it('as casas por dentro ganham janelas nas paredes de fora (poucas, longe das portas e umas das outras)', () => {
    const casas = Object.values(ro.salas).filter((s) => lugarDe(`sala:${s.id}`, s) === 'casa');
    expect(casas.length).toBeGreaterThan(5);
    let comJanela = 0;
    for (const sala of casas) {
      const js = janelasDaSala(sala);
      expect(js.length, sala.id).toBeLessThanOrEqual(4);
      if (js.length) comJanela++;
      const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? undefined : sala.grade[y * sala.w + x]);
      for (const j of js) {
        expect(t(j.px, j.py), sala.id).toBe(SALA.PAREDE);
        const fora = t(j.px - j.nx, j.py - j.nz);
        expect(fora === undefined || fora === SALA.NADA, sala.id).toBe(true);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) expect(t(j.px + dx, j.py + dy), sala.id).not.toBe(SALA.SAIDA);
      }
      for (const a of js) for (const b of js) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(4);
      // sempre as mesmas
      expect(janelasDaSala(sala)).toEqual(js);
    }
    expect(comJanela).toBeGreaterThan(casas.length * 0.5);
  });

  it('o facho da janela muda com a hora: manhã dourada e comprida, meio-dia branco e curto, tarde laranja, noite azul fraca', () => {
    const leste = { x: 5, z: 5, nx: -1, nz: 0 }; // na parede do leste, olhando para dentro (oeste)
    const oeste = { x: 1, z: 5, nx: 1, nz: 0 };
    const manha = fachoDaJanela(leste, 0.08);
    const meio = fachoDaJanela(leste, 1 / 3);
    const tarde = fachoDaJanela(oeste, 0.6);
    const noite = fachoDaJanela(leste, 0.85);
    const comprido = (f: ReturnType<typeof fachoDaJanela>) => Math.hypot(f.cantos[3]![0] - f.cantos[0]![0], f.cantos[3]![1] - f.cantos[0]![1]);
    expect(comprido(manha)).toBeGreaterThan(comprido(meio) * 1.5);
    expect(comprido(tarde)).toBeGreaterThan(comprido(meio) * 1.5);
    // a cor: manhã mais amarela (menos azul), meio-dia quase branco, tarde laranja
    expect(meio.cor.b).toBeGreaterThan(manha.cor.b);
    expect(tarde.cor.g).toBeLessThan(manha.cor.g);
    expect(noite.cor.b).toBeGreaterThan(noite.cor.r);
    expect(noite.forca).toBeLessThan(manha.forca);
    // o sol da manhã entra mais forte pela janela do leste que pela do oeste; à tarde, o contrário
    expect(fachoDaJanela(leste, 0.08).forca).toBeGreaterThan(fachoDaJanela(oeste, 0.08).forca);
    expect(fachoDaJanela(oeste, 0.6).forca).toBeGreaterThan(fachoDaJanela(leste, 0.6).forca);
    // o facho fica dentro da sala (para o lado de dentro da parede)
    for (const f of [manha, meio, noite]) expect(f.cx).toBeLessThan(leste.x);
  });

  it('o clima de luz: a história pede, e o eclipse escurece-azula; o Censor esfria', () => {
    expect(climaDeLuz().clima).toBe('normal');
    pedirClimaDeLuz('eclipse');
    expect(climaDeLuz().clima).toBe('eclipse');
    const dia = new THREE.Color('#fff8ec');
    const ecl = fundoComClima(dia, 'eclipse', 1);
    expect(ecl.getHexString()).toBe(new THREE.Color(FUNDO_DO_ECLIPSE).getHexString());
    expect(claridade(ecl)).toBeLessThan(0.45);
    expect(ecl.b).toBeGreaterThan(ecl.r);
    // meio caminho: entre as duas (sem pulo)
    const meio = fundoComClima(dia, 'eclipse', 0.5);
    expect(claridade(meio)).toBeLessThan(claridade(dia));
    expect(claridade(meio)).toBeGreaterThan(claridade(ecl));
    // o porão (já escuro) não fica mais claro no eclipse
    const porao = fundoDoLugar('porao', 'manha');
    expect(claridade(fundoComClima(porao, 'eclipse', 1))).toBeLessThanOrEqual(claridade(porao) + 1e-6);
    // no eclipse as luzes quentes acendem, mesmo de dia
    expect(luzesComClima(0, 'eclipse', 1)).toBe(1);
    expect(luzesComClima(0, 'normal', 1)).toBe(0);
    // o Censor: frio (mais azul que vermelho), sem ficar muito mais claro nem preto
    pedirClimaDeLuz('censor', [{ x: 10, y: 4, z: 10 }]);
    expect(climaDeLuz().focos).toEqual([{ x: 10, y: 4, z: 10 }]);
    const tarde = new THREE.Color('#ffd6ae');
    const frio = fundoComClima(tarde, 'censor', 1);
    expect(frio.b).toBeGreaterThan(frio.r);
    expect(claridade(frio)).toBeLessThan(claridade(tarde));
    expect(claridade(frio)).toBeGreaterThan(0.45);
    pedirClimaDeLuz('normal');
    expect(climaDeLuz()).toEqual({ clima: 'normal', focos: null });
    // na rua, o vermelho vai para as estátuas do Censor (o olho lá em cima)
    const olhos = olhosDoCensor(ro);
    expect(olhos.length).toBeGreaterThan(0);
    for (const o of olhos) expect(o.y).toBeGreaterThan(3);
  });
});
