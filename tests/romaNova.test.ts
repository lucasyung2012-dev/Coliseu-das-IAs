import type { EntradaMundo } from '@/game/historia/mundo';
import {
  ALTURA, DIA, LARGURA, PARTE_DO_DIA, PEDACO, horaDe, luzDoDia, proximasHoras, relogioAte, atravessar, atrasDe, baseDe, criarRomaTeste, dentroDe, entrarNaSala, ladrilho, livreRoma, naSaida, novaRoma, passoRoma, pedacosVisiveis,
  pertoRoma, sairDaSala, solido, topoDe, type EstadoRoma,
} from '@/game/roma/romaNova';

/** A Roma nova, Lote 1 (03/12/2026): o motor do mapa aberto. */
const ro = criarRomaTeste();
const nada: EntradaMundo = { cima: false, baixo: false, esq: false, dir: false };
const em = (s: EstadoRoma, x: number, y: number, andar: EstadoRoma['andar'] = 'rua'): EstadoRoma => ({ ...s, andar, x: x + 0.5, y: y + 0.8 });
const anda = (s: EstadoRoma, e: Partial<EntradaMundo>, passos: number, roma = ro) => {
  for (let k = 0; k < passos; k++) s = passoRoma(roma, s, { ...nada, ...e }, 50);
  return s;
};

describe('a Roma nova: o motor', () => {
  it('Roma tem 200 × 140 e o começo é livre', () => {
    expect(ro.grades.rua.length).toBe(LARGURA * ALTURA);
    expect(ro.grades.telhado.length).toBe(LARGURA * ALTURA);
    expect(ro.grades.baixo.length).toBe(LARGURA * ALTURA);
    const s = novaRoma(ro);
    expect(livreRoma(ro, 'rua', s.x, s.y)).toBe(true);
  });

  it('fora do bairro pronto, ninguém passa (é a planta da Roma que ainda vai ser feita)', () => {
    expect(solido(ro, 'rua', 10, 10)).toBe(true);
    expect(solido(ro, 'rua', -1, 50)).toBe(true);
  });

  it('cada pessoa e cada coisa ficam num lugar de verdade, e cada pessoa tem nome e falas', () => {
    for (const p of ro.pessoas) {
      expect(p.nome.length, p.id).toBeGreaterThan(2);
      expect(p.falas.length, p.id).toBeGreaterThan(0);
      for (const [x, y] of p.rota) expect(solido(ro, p.andar, x + 0.5, y + 0.5), `${p.id} em ${x},${y}`).toBe(false);
    }
    const nomes = ro.pessoas.map((p) => p.nome);
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it('cada prédio tem o seu jeito e o seu nome (nenhum repetido)', () => {
    const nomes = ro.predios.map((p) => p.nome);
    expect(new Set(nomes).size).toBe(nomes.length);
    const jeitos = ro.predios.map((p) => p.jeito);
    expect(new Set(jeitos).size).toBe(jeitos.length);
  });

  it('as paredes seguram e o gladiador anda', () => {
    let s = novaRoma(ro);
    const y0 = s.y;
    s = anda(s, { cima: true }, 10);
    expect(s.y).toBeLessThan(y0 - 1);
    // o muro do sul segura
    s = anda(em(s, 104, 84), { baixo: true }, 20);
    expect(s.y).toBeLessThan(85);
  });

  it('passando atrás de uma casa, ela cobre o gladiador', () => {
    const casa = ro.predios.find((p) => p.id === 'casa-flores')!;
    const s = em(novaRoma(ro), casa.x + 2, casa.y - 1);
    expect(livreRoma(ro, 'rua', s.x, s.y)).toBe(true);
    expect(s.y).toBeGreaterThan(topoDe(casa));
    expect(atrasDe(ro, s)?.id).toBe('casa-flores');
    // na frente dela, não
    expect(atrasDe(ro, em(s, casa.x + 2, baseDe(casa) + 1))).toBeNull();
  });

  it('na taverna (prédio pequeno), entra pela porta e o telhado some', () => {
    const t = ro.predios.find((p) => p.id === 'taverna')!;
    let s = em(novaRoma(ro), t.porta!, baseDe(t));
    expect(dentroDe(ro, s)).toBeNull();
    s = anda(s, { cima: true }, 12);
    expect(dentroDe(ro, s)?.id).toBe('taverna');
  });

  it('no salão (prédio grande), entra na sala própria e sai pela porta', () => {
    const salao = ro.predios.find((p) => p.tipo === 'grande')!;
    let s = em(novaRoma(ro), salao.porta!, baseDe(salao));
    s = { ...s, dir: 'cima' };
    const alvo = pertoRoma(ro, s);
    expect(alvo?.tipo).toBe('porta');
    s = entrarNaSala(ro, s, salao);
    expect(s.andar).toBe('sala:salao');
    expect(livreRoma(ro, s.andar, s.x, s.y)).toBe(true);
    s = anda(s, { baixo: true }, 10);
    expect(naSaida(ro, s)).toBe(true);
    s = sairDaSala(ro, s);
    expect(s.andar).toBe('rua');
    expect(livreRoma(ro, 'rua', s.x, s.y)).toBe(true);
  });

  it('cada escada e cada bueiro liga dois lugares livres, nos dois sentidos', () => {
    for (const g of ro.passagens) {
      expect(solido(ro, g.a.andar, g.a.x + 0.5, g.a.y + 0.5), `${g.id} a`).toBe(false);
      expect(solido(ro, g.b.andar, g.b.x + 0.5, g.b.y + 0.5), `${g.id} b`).toBe(false);
      const s = em(novaRoma(ro), g.a.x, g.a.y, g.a.andar);
      const alvo = pertoRoma(ro, s);
      expect(alvo?.tipo, g.id).toBe('passagem');
      const la = atravessar(s, g);
      expect(la.andar).toBe(g.b.andar);
      expect(livreRoma(ro, la.andar, la.x, la.y), g.id).toBe(true);
      expect(atravessar(la, g).andar).toBe(g.a.andar);
    }
  });

  it('nos telhados, a tábua liga as duas casas por cima do beco', () => {
    // sem a pintora no caminho (ela anda por ali)
    const vazia = { ...ro, pessoas: [] };
    let s = em(novaRoma(vazia), 76, 44, 'telhado');
    s = anda(s, { dir: true }, 80, vazia);
    expect(s.x).toBeGreaterThan(84);
    expect(ladrilho(ro, 'telhado', 80, 44)).toBe(2);
  });

  it('só os pedaços perto da tela são desenhados', () => {
    const p = pedacosVisiveis(100, 60, 12, 8);
    expect(p.length).toBeLessThanOrEqual(4);
    expect(p.length).toBeGreaterThan(0);
    for (const [px, py] of p) {
      expect(px * PEDACO).toBeLessThan(100 + 13);
      expect(py * PEDACO).toBeLessThan(60 + 9);
    }
  });

  it('o relógio de Roma: manhã, tarde e noite, 20 minutos cada, e para nas conversas', () => {
    expect(horaDe(0)).toBe('manha');
    expect(horaDe(PARTE_DO_DIA + 1)).toBe('tarde');
    expect(horaDe(2 * PARTE_DO_DIA + 1)).toBe('noite');
    expect(horaDe(DIA + 1)).toBe('manha');
    const s = novaRoma(ro);
    expect(passoRoma(ro, s, nada, 1000).relogio).toBe(s.relogio + 1000);
    expect(passoRoma(ro, s, nada, 1000, true).relogio).toBe(s.relogio);
  });

  it('esperar no banco: a próxima hora é sempre para a frente', () => {
    const agora = PARTE_DO_DIA * 0.5;
    expect(proximasHoras(agora)).toEqual(['tarde', 'noite', 'manha']);
    expect(relogioAte(agora, 'tarde')).toBe(PARTE_DO_DIA);
    expect(relogioAte(agora, 'manha')).toBe(DIA);
    expect(relogioAte(agora, 'manha')).toBeGreaterThan(agora);
  });

  it('a luz: de dia tem sombra (de manhã para a esquerda, de tarde para a direita); de noite, lanternas', () => {
    expect(luzDoDia(PARTE_DO_DIA * 0.3).sombraX).toBeLessThan(0);
    expect(luzDoDia(PARTE_DO_DIA * 1.7).sombraX).toBeGreaterThan(0);
    expect(luzDoDia(PARTE_DO_DIA * 0.5).noite).toBe(0);
    expect(luzDoDia(PARTE_DO_DIA * 2.5).noite).toBe(1);
    expect(luzDoDia(PARTE_DO_DIA * 2.5).sol).toBe(0);
  });

  it('dá para sentar nos bancos e na beira da fonte', () => {
    for (const d of ro.descansos) {
      const s = { ...em(novaRoma(ro), d.x, d.y + 1), dir: 'cima' as const };
      expect(livreRoma(ro, 'rua', s.x, s.y), d.id).toBe(true);
      expect(pertoRoma(ro, s)?.tipo, d.id).toBe('descanso');
    }
  });
});
