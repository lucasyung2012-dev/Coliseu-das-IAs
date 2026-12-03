import type { EntradaMundo } from '@/game/historia/mundo';
import {
  ALTURA, DIA, LARGURA, PARTE_DO_DIA, PEDACO, horaDe, luzDoDia, proximasHoras, relogioAte, atravessar, atrasDe, atrasDeEnfeite, baseDe, dentroDe, entrarNoPredio, entrarNaSala, ladrilho, livreRoma, naSaida, novaRoma, passoRoma, pedacosVisiveis,
  pertoRoma, sairDaSala, solido, topoDe, type EstadoRoma,
} from '@/game/roma/romaNova';
import { criarRoma } from '@/game/roma/criarRoma';

/** A Roma nova (03/12/2026): o motor do mapa aberto (Lote 1) com o Fórum e a Via Sacra (Lote 2). */
const ro = criarRoma();
const vazia = { ...ro, pessoas: [] };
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
    for (const c of ro.coisas) expect(c.falas.length, c.id).toBeGreaterThan(0);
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
    // o muro do sul segura (atrás das casas do sul)
    s = anda(em(s, 90, 88), { baixo: true }, 20);
    expect(s.y).toBeLessThan(90);
    // a barricada fecha a Via Sacra
    s = anda(em(s, 152, 68), { dir: true }, 40);
    expect(s.x).toBeLessThan(157);
  });

  it('ninguém passa por trás dos prédios (antes parecia que o gladiador subia no telhado)', () => {
    for (const p of ro.predios)
      for (let y = topoDe(p); y < p.y; y++) for (let x = p.x; x < p.x + p.w; x++) expect(solido(ro, 'rua', x + 0.5, y + 0.5), `${p.id} em ${x},${y}`).toBe(true);
    expect(atrasDe(ro, em(novaRoma(vazia), 90, 73))).toBeNull();
  });

  it('toda porta é de verdade: a do prédio pequeno e a do grande dizem ENTRAR; a casa trancada diz por quê', () => {
    for (const p of ro.predios.filter((k) => k.tipo !== 'casa')) {
      const s = { ...em(novaRoma(vazia), p.porta!, baseDe(p)), dir: 'cima' as const };
      expect(pertoRoma(vazia, s)?.tipo, p.id).toBe('porta');
    }
    const pequeno = ro.predios.find((k) => k.id === 'vinhos')!;
    const dentro = entrarNoPredio(em(novaRoma(vazia), pequeno.porta!, baseDe(pequeno)), pequeno);
    expect(livreRoma(ro, 'rua', dentro.x, dentro.y)).toBe(true);
    expect(dentroDe(ro, dentro)?.id).toBe('vinhos');
    for (const p of ro.predios.filter((k) => k.tipo === 'casa' && k.fechada)) {
      const s = { ...em(novaRoma(vazia), p.porta!, baseDe(p)), dir: 'cima' as const };
      expect(pertoRoma(vazia, s), p.id).toMatchObject({ tipo: 'coisa' });
    }
  });

  it('o jardim só abre pelo portão', () => {
    // pela cerca viva não passa
    let s = anda(em(novaRoma(vazia), 75, 77), { baixo: true }, 20, vazia);
    expect(s.y).toBeLessThan(79);
    // pelo portão, entra
    s = anda(em(novaRoma(vazia), 89, 77), { baixo: true }, 30, vazia);
    expect(s.y).toBeGreaterThan(81);
  });

  it('nos prédios pequenos (templo, basílica, vinhos), entra pela porta e o telhado some', () => {
    for (const t of ro.predios.filter((p) => p.tipo === 'pequeno')) {
      let s = em(novaRoma(vazia), t.porta!, baseDe(t));
      expect(dentroDe(ro, s), t.id).toBeNull();
      s = anda(s, { cima: true }, 10, vazia);
      expect(dentroDe(ro, s)?.id, t.id).toBe(t.id);
    }
  });

  it('atrás da estátua e embaixo do arco, só o contorno do gladiador aparece', () => {
    expect(atrasDeEnfeite(ro, em(novaRoma(vazia), 89, 65))?.id).toBe('estatua');
    expect(atrasDeEnfeite(ro, em(novaRoma(vazia), 139, 67))?.id).toMatch(/^arco/);
    expect(atrasDeEnfeite(ro, em(novaRoma(vazia), 90, 73))).toBeNull();
  });

  it('na Cúria (prédio grande), entra na sala própria e sai pela porta', () => {
    const salao = ro.predios.find((p) => p.tipo === 'grande')!;
    let s = em(novaRoma(vazia), salao.porta!, baseDe(salao));
    s = { ...s, dir: 'cima' };
    const alvo = pertoRoma(vazia, s);
    expect(alvo?.tipo).toBe('porta');
    s = entrarNaSala(ro, s, salao);
    expect(s.andar).toBe('sala:senado');
    expect(livreRoma(ro, s.andar, s.x, s.y)).toBe(true);
    s = anda(s, { baixo: true }, 10, vazia);
    expect(naSaida(ro, s)).toBe(true);
    s = sairDaSala(ro, s);
    expect(s.andar).toBe('rua');
    expect(livreRoma(ro, 'rua', s.x, s.y)).toBe(true);
  });

  it('a escada da praça desce para o porão (e o botão diz SUBIR lá embaixo)', () => {
    const g = ro.passagens.find((k) => k.id === 'descida-porao')!;
    const s = em(novaRoma(vazia), g.a.x, g.a.y);
    expect(pertoRoma(vazia, s)).toMatchObject({ tipo: 'passagem', sobe: false });
    const la = atravessar(s, g);
    expect(la.andar).toBe('sala:porao');
    expect(pertoRoma(vazia, la)).toMatchObject({ tipo: 'passagem', sobe: true });
  });

  it('cada escada liga dois lugares livres, nos dois sentidos', () => {
    for (const g of ro.passagens) {
      expect(solido(ro, g.a.andar, g.a.x + 0.5, g.a.y + 0.5), `${g.id} a`).toBe(false);
      expect(solido(ro, g.b.andar, g.b.x + 0.5, g.b.y + 0.5), `${g.id} b`).toBe(false);
      const s = em(novaRoma(ro), g.a.x, g.a.y, g.a.andar);
      const alvo = pertoRoma(vazia, s);
      expect(alvo?.tipo, g.id).toBe('passagem');
      const la = atravessar(s, g);
      expect(la.andar).toBe(g.b.andar);
      expect(livreRoma(ro, la.andar, la.x, la.y), g.id).toBe(true);
      expect(atravessar(la, g).andar).toBe(g.a.andar);
    }
  });

  it('no telhado da Basílica dá para andar de ponta a ponta (e não cai para fora)', () => {
    let s = em(novaRoma(vazia), 108, 51, 'telhado');
    s = anda(s, { esq: true }, 120, vazia);
    expect(s.x).toBeLessThan(91);
    expect(s.x).toBeGreaterThan(90);
    expect(ladrilho(ro, 'telhado', 100, 70)).toBe(0);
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

  it('dá para sentar nos bancos e na beira das fontes', () => {
    for (const d of ro.descansos) {
      const s = { ...em(novaRoma(vazia), d.x, d.y + 1), dir: 'cima' as const };
      expect(livreRoma(ro, 'rua', s.x, s.y), d.id).toBe(true);
      expect(pertoRoma(vazia, s)?.tipo, d.id).toBe('descanso');
    }
  });
});
