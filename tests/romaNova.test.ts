import type { EntradaMundo } from '@/game/historia/mundo';
import {
  ALTURA, DIA, LARGURA, PARTE_DO_DIA, PEDACO, horaDe, luzDoDia, proximasHoras, relogioAte, atravessar, RUA, atrasDeEnfeite, baseDe, dentroDe, entrarNoPredio, entrarNaSala, ladrilho, livreRoma, naSaida, novaRoma, passoRoma, pedacosVisiveis,
  pertoRoma, sairDaSala, solido, topoDe, type EstadoRoma,
} from '@/game/roma/romaNova';
import { criarRoma } from '@/game/roma/criarRoma';
import { NETO_DA_PESSOA } from '@/game/roma/netosDaCasa';
import { deAntes } from '@/game/roma/blocos';
import { LUDUS, LUDUS_CAIXA, PORTAO_LUDUS } from '@/game/roma/ludus';
import { PISOS, TRANCADOS } from '@/game/roma/interiores';
import { montarPessoa } from '@/ui/pixel/gente';
import { ESTILOS } from '@/features/roma/desenhoRoma';

/** A Roma nova (03/12/2026): o motor do mapa aberto (Lote 1) com o Fórum e a Via Sacra (Lote 2). */
const ro = criarRoma();
const vazia = { ...ro, pessoas: [] };
const nada: EntradaMundo = { cima: false, baixo: false, esq: false, dir: false };
const em = (s: EstadoRoma, x: number, y: number, andar: EstadoRoma['andar'] = 'rua'): EstadoRoma => ({ ...s, andar, x: x + 0.5, y: y + 0.8 });
/** Um ponto medido no mapa de antes (os bairros foram para o mapa novo). */
const ea = (s: EstadoRoma, x: number, y: number, andar: EstadoRoma['andar'] = 'rua') => em(s, ...deAntes(x, y), andar);
const X = (x: number, y: number) => deAntes(x, y)[0];
const Y = (x: number, y: number) => deAntes(x, y)[1];
const anda = (s: EstadoRoma, e: Partial<EntradaMundo>, passos: number, roma = ro) => {
  for (let k = 0; k < passos; k++) s = passoRoma(roma, s, { ...nada, ...e }, 50);
  return s;
};

describe('a Roma nova: o motor', () => {
  it('Roma tem o tamanho do mapa novo e o começo é livre', () => {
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
    // (10/12: os netos da Dona Calpúrnia são uma pessoa de manhã e outra de noite, com o mesmo nome)
    const nomes = ro.pessoas.filter((p) => !NETO_DA_PESSOA[p.id] || NETO_DA_PESSOA[p.id] === p.id).map((p) => p.nome);
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it('cada prédio tem o seu jeito e o seu nome (nenhum repetido)', () => {
    // (as casas da cidade em volta são "de fundo": só de fora, sem nome nem jeito só delas)
    const daHistoria = ro.predios.filter((p) => p.tipo !== 'fundo');
    const nomes = daHistoria.map((p) => p.nome);
    expect(new Set(nomes).size).toBe(nomes.length);
    // (10/12: as casas dos recantos agora abrem e têm nome, mas continuam com o jeito 'cidade' e a fachada própria)
    const jeitos = daHistoria.filter((p) => p.jeito !== 'cidade').map((p) => p.jeito);
    expect(new Set(jeitos).size).toBe(jeitos.length);
  });

  it('as paredes seguram e o gladiador anda', () => {
    let s = novaRoma(ro);
    const y0 = s.y;
    s = anda(s, { cima: true }, 10);
    expect(s.y).toBeLessThan(y0 - 1);
    // o muro do sul segura (atrás das casas do sul)
    s = anda(ea(s, 90, 88), { baixo: true }, 20);
    expect(s.y).toBeLessThan(Y(90, 88) + 2);
    // sem a barricada, a Via Sacra chega na praça do Coliseu
    s = anda(ea(s, 152, 68), { dir: true }, 100);
    expect(s.x).toBeGreaterThan(216); // chega na praça nova entre a Via Sacra e o Coliseu
    s = anda(em(s, 220, Y(165, 68)), { dir: true }, 100);
    expect(s.x).toBeGreaterThan(X(165, 68));
    // sem o tapume, o caminho do Ludus desce pelo bosque de ciprestes até a Via Ápia, atravessa a estrada e
    // para no muro atrás da Rua dos Ciprestes
    s = anda(ea(s, 162, 118), { baixo: true }, 400, vazia);
    expect(s.y).toBeGreaterThan(Y(162, 118) + 27);
    expect(s.y).toBeLessThan(Y(162, 118) + 32.5);
  });

  it('o Coliseu é redondo: dá para encostar nos cantos, mas o meio e a parede da frente não passam', () => {
    const p = ro.predios.find((k) => k.jeito === 'coliseu')!;
    const meio = p.x + Math.floor(p.w / 2);
    expect(solido(ro, 'rua', p.x + 0.5, topoDe(p) + 0.5)).toBe(false); // o canto de cima
    expect(solido(ro, 'rua', p.x + p.w - 0.5, p.y + p.h - 0.5)).toBe(false); // o canto de baixo
    expect(solido(ro, 'rua', meio + 0.5, topoDe(p) + 7.5)).toBe(true); // a arena
    expect(solido(ro, 'rua', meio + 0.5, p.y + p.h - 2.5)).toBe(true); // a parede da frente
  });

  it('atrás dos prédios não tem parede invisível: ou é a rua de trás, ou não se chega lá', () => {
    // (06/12/2026, no 3D o prédio é uma caixa de verdade: a faixa atrás dele vira a rua de trás)
    for (const p of ro.predios.filter((k) => k.jeito !== 'coliseu'))
      for (let x = p.x; x < p.x + p.w; x++) {
        const atras = topoDe(p) - 1;
        if (atras < 0 || solido(ro, 'rua', x + 0.5, atras + 0.5)) continue;
        for (let y = topoDe(p); y < p.y; y++) {
          const embaixoDeOutro = ro.predios.some((k) => x >= k.x && x < k.x + k.w && y >= k.y && y < k.y + k.h);
          if (!embaixoDeOutro && ladrilho(ro, 'rua', x, y) === RUA.PAREDE) expect.fail(`${p.id} em ${x},${y}`);
        }
      }
  });

  it('toda porta é de verdade: a do prédio pequeno e a do grande dizem ENTRAR; a casa trancada diz por quê', () => {
    for (const p of ro.predios.filter((k) => k.tipo !== 'casa' && k.tipo !== 'fundo')) {
      const s = { ...em(novaRoma(vazia), p.porta!, baseDe(p)), dir: 'cima' as const };
      expect(pertoRoma(vazia, s)?.tipo, p.id).toBe('porta');
    }
    // (10/12: a loja de lembranças ganhou planta grande; vale qualquer prédio pequeno que ainda não tem)
    const pequeno = ro.predios.find((k) => k.tipo === 'pequeno' && k.porta !== undefined && !k.inteiro)!;
    const dentro = entrarNoPredio(em(novaRoma(vazia), pequeno.porta!, baseDe(pequeno)), pequeno);
    expect(livreRoma(ro, 'rua', dentro.x, dentro.y)).toBe(true);
    expect(dentroDe(ro, dentro)?.id).toBe(pequeno.id);
    for (const p of ro.predios.filter((k) => k.tipo === 'casa' && k.fechada)) {
      const s = { ...em(novaRoma(vazia), p.porta!, baseDe(p)), dir: 'cima' as const };
      expect(pertoRoma(vazia, s), p.id).toMatchObject({ tipo: 'coisa' });
    }
  });

  it('o jardim só abre pelo portão', () => {
    // pela cerca viva não passa
    let s = anda(ea(novaRoma(vazia), 75, 77), { baixo: true }, 20, vazia);
    expect(s.y).toBeLessThan(Y(75, 77) + 2.1);
    // pelo portão, entra
    s = anda(ea(novaRoma(vazia), 89, 77), { baixo: true }, 30, vazia);
    expect(s.y).toBeGreaterThan(Y(89, 77) + 4);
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
    expect(atrasDeEnfeite(ro, ea(novaRoma(vazia), 89, 65))?.id).toBe('estatua');
    expect(atrasDeEnfeite(ro, ea(novaRoma(vazia), 139, 67))?.id).toMatch(/^arco/);
    expect(atrasDeEnfeite(ro, ea(novaRoma(vazia), 90, 73))).toBeNull();
  });

  // 10/12/2026: a Cúria ganhou o prédio inteiro (plantasDaHistoria.ts): a porta da rua dá no vestíbulo, e o
  // plenário (a sala dos atos, igual) fica atrás da porta de dentro
  it('na Cúria (prédio grande), entra na sala própria e sai pela porta', () => {
    const salao = ro.predios.find((p) => p.id === 'senado')!;
    let s = em(novaRoma(vazia), salao.porta!, baseDe(salao));
    s = { ...s, dir: 'cima' };
    const alvo = pertoRoma(vazia, s);
    expect(alvo?.tipo).toBe('porta');
    s = entrarNaSala(ro, s, salao);
    expect(s.andar).toBe('sala:casa-senado');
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
      const s = { ...em(novaRoma(ro), g.a.x, g.a.y, g.a.andar), abertos: ro.obstaculos.map((o) => o.id) };
      const alvo = pertoRoma(vazia, s);
      expect(alvo?.tipo, g.id).toBe('passagem');
      const la = atravessar(s, g);
      expect(la.andar).toBe(g.b.andar);
      expect(livreRoma(ro, la.andar, la.x, la.y), g.id).toBe(true);
      expect(atravessar(la, g).andar).toBe(g.a.andar);
    }
  });

  it('no telhado da Basílica dá para andar de ponta a ponta (e não cai para fora)', () => {
    let s = ea(novaRoma(vazia), 108, 51, 'telhado');
    s = anda(s, { esq: true }, 120, vazia);
    expect(s.x).toBeLessThan(X(108, 51) - 17);
    expect(s.x).toBeGreaterThan(X(108, 51) - 18);
    expect(ladrilho(ro, 'telhado', ...deAntes(100, 70))).toBe(0);
  });

  // ------------------------------------------------------------ a Subura (Lote 3)
  /** Todos os quadradinhos aonde dá para chegar andando, a partir de um ponto (sem passar por parede). */
  const alcance = (andar: EstadoRoma['andar'], x0: number, y0: number) => {
    const visto = new Set<number>([y0 * LARGURA + x0]);
    const fila = [[x0, y0]];
    while (fila.length) {
      const [x, y] = fila.pop()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x! + dx!;
        const ny = y! + dy!;
        const k = ny * LARGURA + nx;
        if (visto.has(k) || solido(ro, andar, nx + 0.5, ny + 0.5)) continue;
        visto.add(k);
        fila.push([nx, ny]);
      }
    }
    return (x: number, y: number) => visto.has(y * LARGURA + x);
  };

  it('a Baixada: do começo dá para chegar andando em toda pessoa e em toda porta (subindo pelo Argileto)', () => {
    const chega = alcance('rua', ro.inicio[0], ro.inicio[1]);
    for (const p of ro.pessoas.filter((k) => k.andar === 'rua')) for (const [x, y] of p.rota) expect(chega(x, y), `${p.id} em ${x},${y}`).toBe(true);
    for (const p of ro.predios.filter((k) => k.tipo !== 'fundo')) expect(chega(p.porta!, baseDe(p)), `porta de ${p.id}`).toBe(true);
    // as casas da cidade em volta: quase todas com a frente numa rua onde se chega andando
    const fundo = ro.predios.filter((k) => k.tipo === 'fundo');
    if (fundo.length) expect(fundo.filter((p) => chega(p.porta!, baseDe(p))).length / fundo.length).toBeGreaterThan(0.9);
    for (const c of ro.coisas.filter((k) => k.andar === 'rua')) {
      const perto = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => chega(c.x + dx!, c.y + dy!));
      expect(perto, c.id).toBe(true);
    }
    // anda de verdade: sai da Via Sacra, sobe o Argileto e chega na rua de baixo da Subura
    const s = anda(ea(novaRoma(vazia), 158, 62), { cima: true }, 120, vazia);
    expect(s.y).toBeLessThan(Y(158, 53) + 1);
  });

  it('a Baixada: pelos telhados, a escada da sapataria leva até a escada de mão da lavanderia (pela tábua)', () => {
    const sapataria = ro.passagens.find((g) => g.id === 'escada-sapataria')!;
    const lavanderia = ro.passagens.find((g) => g.id === 'escada-mao-lavanderia')!;
    const chega = alcance('telhado', sapataria.b.x, sapataria.b.y);
    expect(chega(lavanderia.b.x, lavanderia.b.y)).toBe(true);
    expect(chega(...deAntes(132, 18))).toBe(true); // o telhado da Ínsula dos Pombos, do outro lado do beco
    expect(ladrilho(ro, 'telhado', ...deAntes(145, 18))).not.toBe(0); // a tábua
    for (const [x, y] of ro.pessoas.find((p) => p.id === 'nico')!.rota) expect(chega(x, y), `nico ${x},${y}`).toBe(true);
    // a taverna não é de pisar: o telhado acaba antes dela
    expect(chega(...deAntes(165, 20))).toBe(false);
  });

  it('a Baixada: no cofre do Cobrador entra na sala própria, o Cobrador está lá, e sai pela porta', () => {
    const cofre = ro.predios.find((p) => p.id === 'cofre')!;
    let s: EstadoRoma = { ...em(novaRoma(vazia), cofre.porta!, baseDe(cofre)), dir: 'cima' };
    expect(pertoRoma(vazia, s)?.tipo).toBe('porta');
    s = entrarNaSala(ro, s, cofre);
    // 10/12: o prédio todo por dentro; o cofre redondo é a ala, pela porta de dentro do corredor
    expect(s.andar).toBe('sala:casa-cofre');
    const porta = ro.salas['casa-cofre']!.portas!.find((q) => q.para.andar === 'sala:cofre')!;
    s = sairDaSala(ro, { ...s, x: porta.x + 0.5, y: porta.y + 0.5 });
    expect(s.andar).toBe('sala:cofre');
    expect(ro.pessoas.some((p) => p.andar === 'sala:cofre')).toBe(true);
    s = anda(s, { baixo: true }, 10, vazia);
    expect(naSaida(ro, s)).toBe(true);
    expect(sairDaSala(ro, s).andar).toBe('sala:casa-cofre');
  });

  it('o Coliseu: entra pela porta grande na arena, e pelo túnel do Ludus também se chega lá', () => {
    const coliseu = ro.predios.find((p) => p.id === 'coliseu')!;
    let s: EstadoRoma = { ...em(novaRoma(vazia), coliseu.porta!, baseDe(coliseu)), dir: 'cima' };
    expect(pertoRoma(vazia, s)?.tipo).toBe('porta');
    s = entrarNaSala(ro, s, coliseu);
    // 10/12: o Coliseu tem o prédio todo por dentro (plantasDaHistoria.ts): a porta grande dá no átrio, e a
    // porta de dentro da galeria de baixo dá na arena (a arena continua igualzinha)
    expect(s.andar).toBe('sala:casa-coliseu');
    const porta = ro.salas['casa-coliseu']!.portas!.find((q) => q.para.andar === 'sala:arena')!;
    s = sairDaSala(ro, { ...s, x: porta.x + 0.5, y: porta.y + 0.5 });
    expect(s.andar).toBe('sala:arena');
    expect(ro.pessoas.filter((p) => p.andar === 'sala:arena').length).toBe(2);
    // as pessoas e as coisas da arena ficam na areia (ou encostadas nela)
    const arena = ro.salas.arena!;
    for (const p of ro.pessoas.filter((k) => k.andar === 'sala:arena')) for (const [x, y] of p.rota) expect(solido(ro, 'sala:arena', x + 0.5, y + 0.5), `${p.id} ${x},${y}`).toBe(false);
    for (const c of ro.coisas.filter((k) => k.andar === 'sala:arena')) {
      const perto = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => !solido(ro, 'sala:arena', c.x + dx! + 0.5, c.y + dy! + 0.5));
      expect(perto, c.id).toBe(true);
    }
    expect(arena.w).toBeGreaterThan(30);
    s = anda(s, { baixo: true }, 10, vazia);
    expect(naSaida(ro, s)).toBe(true);
    expect(sairDaSala(ro, s).andar).toBe('sala:casa-coliseu');
    // o alçapão do pátio desce no túnel, e o túnel vai dar embaixo da arena (23/12/2026: passando pelo túnel dos
    // gladiadores, a sala da parede dos nomes, que sobe do túnel de baixo e tem o portão da arena no fim)
    const alcapao = ro.passagens.find((g) => g.id === 'alcapao-ludus')!;
    const tunel = ro.passagens.find((g) => g.id === 'tunel-arena')!;
    const escada = ro.passagens.find((g) => g.id === 'escada-tunel-gladiadores')!;
    expect(escada.b.andar).toBe('baixo');
    expect(alcance('baixo', alcapao.b.x, alcapao.b.y)(escada.b.x, escada.b.y)).toBe(true);
    expect(escada.a.andar).toBe('sala:tunel-gladiadores');
    expect(tunel.b.andar).toBe('sala:tunel-gladiadores');
    expect(solido(ro, 'sala:tunel-gladiadores', escada.a.x + 0.5, escada.a.y + 0.5)).toBe(false);
    expect(solido(ro, 'sala:tunel-gladiadores', tunel.b.x + 0.5, tunel.b.y + 0.5)).toBe(false);
    expect(solido(ro, 'sala:arena', tunel.a.x + 0.5, tunel.a.y + 0.5)).toBe(false);
    const embaixo = atravessar(em(novaRoma(vazia), alcapao.a.x, alcapao.a.y), alcapao);
    expect(embaixo.andar).toBe('baixo');
  });

  it('o Ludus: só se entra pelo portão; lá dentro dá para chegar em todo mundo e em toda porta; as celas têm o canto de cada um', () => {
    const chega = alcance('rua', ro.inicio[0], ro.inicio[1]);
    const { x0, y0, x1, y1 } = LUDUS_CAIXA;
    // o muro em volta do Ludus: de fora, o pátio só é alcançado passando pelo portão
    for (let x = PORTAO_LUDUS.x0; x <= PORTAO_LUDUS.x1; x++) expect(chega(x, PORTAO_LUDUS.y), `portão ${x}`).toBe(true);
    for (let x = x0; x <= x1; x++) if (x < PORTAO_LUDUS.x0 || x > PORTAO_LUDUS.x1) expect(solido(ro, 'rua', x + 0.5, y0 + 0.5), `muro de cima ${x}`).toBe(true);
    for (let y = y0; y <= y1; y++) {
      expect(solido(ro, 'rua', x0 + 0.5, y + 0.5), `muro da esquerda ${y}`).toBe(true);
      expect(solido(ro, 'rua', x1 + 0.5, y + 0.5), `muro da direita ${y}`).toBe(true);
    }
    for (let x = x0; x <= x1; x++) expect(solido(ro, 'rua', x + 0.5, y1 + 0.5), `muro de baixo ${x}`).toBe(true);
    // toda porta do Ludus, e toda pessoa, e toda coisa (encostada) se alcança andando
    const doLudus = (x: number, y: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
    const predios = ro.predios.filter((p) => doLudus(p.x, p.y));
    expect(predios.map((p) => p.id).sort()).toEqual(LUDUS.map((p) => p.id).sort());
    for (const p of predios) expect(chega(p.porta!, baseDe(p)), `porta de ${p.id}`).toBe(true);
    for (const c of ro.coisas.filter((k) => k.andar === 'rua' && doLudus(k.x, k.y))) {
      const perto = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => chega(c.x + dx!, c.y + dy!));
      expect(perto, c.id).toBe(true);
    }
    const daqui = ro.pessoas.filter((p) => p.andar === 'rua' && p.rota.every(([x, y]) => doLudus(x, y)));
    expect(daqui.map((p) => p.id).sort()).toEqual(['brutus', 'cipiao', 'diao', 'fabricio', 'gala', 'lelia-ludus', 'lino-areia', 'marcelo-ludus', 'taurino', 'ticio', 'tiria']);
    // CAMINHO CERTO: ninguém atravessa parede, muro, móvel ou enfeite indo de um ponto para o outro
    for (const p of daqui)
      p.rota.forEach(([ax, ay], i) => {
        const [bx, by] = p.rota[(i + 1) % p.rota.length]!;
        for (let k = 0; k <= 40; k++) {
          const x = ax + 0.5 + ((bx - ax) * k) / 40;
          const y = ay + 0.8 + ((by - ay) * k) / 40;
          expect(solido(ro, 'rua', x, y), `${p.id}: de ${ax},${ay} para ${bx},${by}`).toBe(false);
        }
      });
    // os lugares de treino estão lá: a piscina com água, os alvos, as lâminas e o salão escuro
    expect(ro.grades.rua[152 * LARGURA + 314]).toBe(RUA.PISCINA);
    for (const id of ['areia-duelo', 'piscina-ludus', 'campo-alvos', 'muro-pedras', 'corredor-laminas', 'porta-salao-escuro']) expect(ro.coisas.some((c) => c.id === id), id).toBe(true);
    // as celas velhas (onde a história começa) continuam, com o canto de cada um
    const celas = ro.predios.find((p) => p.id === 'celas')!;
    let s: EstadoRoma = { ...em(novaRoma(vazia), celas.porta!, baseDe(celas)), dir: 'cima' };
    expect(pertoRoma(vazia, s)?.tipo).toBe('porta');
    s = entrarNaSala(ro, s, celas);
    // 10/12: o prédio todo por dentro; as celas são a ala, pela porta de dentro do corredor
    expect(s.andar).toBe('sala:casa-celas');
    const porta = ro.salas['casa-celas']!.portas!.find((q) => q.para.andar === 'sala:celas')!;
    s = sairDaSala(ro, { ...s, x: porta.x + 0.5, y: porta.y + 0.5 });
    expect(s.andar).toBe('sala:celas');
    for (const id of ['cela-cassius', 'cela-octavius', 'cela-helios']) {
      const c = ro.coisas.find((k) => k.id === id)!;
      expect(c.andar).toBe('sala:celas');
      expect(solido(ro, 'sala:celas', c.x + 0.5, c.y + 0.5), id).toBe(false);
    }
    s = anda(s, { baixo: true }, 10, vazia);
    expect(naSaida(ro, s)).toBe(true);
    expect(sairDaSala(ro, s).andar).toBe('sala:casa-celas');
  });

  it('quase tudo abre: só os quatro trancados da história continuam fechados, cada um com o seu motivo', () => {
    const casas = ro.predios.filter((p) => p.tipo === 'casa');
    expect(casas.map((p) => p.jeito).sort()).toEqual([...TRANCADOS].sort());
    for (const p of casas) expect(p.fechada?.length, p.id).toBeGreaterThan(10);
    const motivos = casas.map((p) => p.fechada);
    expect(new Set(motivos).size).toBe(motivos.length);
    // 10/12: quase todas as casas viraram casas grandes (com planta); as que abrem são as pequenas e as grandes
    expect(ro.predios.filter((p) => p.tipo === 'pequeno' || p.tipo === 'grande').length).toBeGreaterThan(100);
  });

  it('dentro de cada prédio aberto: o chão é só dele, os móveis são dele, e dá para chegar perto de tudo', () => {
    const chega = alcance('rua', ro.inicio[0], ro.inicio[1]);
    const abertos = ro.predios.filter((p) => p.tipo === 'pequeno');
    for (const p of abertos) expect(PISOS[p.jeito], p.id).toBeDefined();
    const pisos = abertos.map((p) => JSON.stringify(PISOS[p.jeito]));
    expect(new Set(pisos).size).toBe(pisos.length);
    // cada móvel novo fica num prédio só
    const ondeFica = new Map<string, Set<string>>();
    for (const m of ro.moveis) {
      const p = ro.predios.find((k) => m.x >= k.x && m.x < k.x + k.w && m.y >= k.y && m.y < k.y + k.h)!;
      expect(p, `${m.tipo} em ${m.x},${m.y}`).toBeDefined();
      if (!ondeFica.has(m.tipo)) ondeFica.set(m.tipo, new Set());
      ondeFica.get(m.tipo)!.add(p.id);
      // (um móvel grande, como a piscina, conta junto: basta um pedaço dele estar ao alcance)
      const vizinhos = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => [m.x + dx!, m.y + dy!] as const);
      const perto = vizinhos.some(([x, y]) => chega(x, y)) || (m.tipo === 'piscina' && vizinhos.some(([x, y]) => ro.moveis.some((k) => k.tipo === 'piscina' && k.x === x && k.y === y && [[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => chega(x + a!, y + b!)))));
      expect(perto, `${m.tipo} em ${m.x},${m.y}`).toBe(true);
    }
    const antigos = new Set(['coluna-interna', 'mesa-cambio', 'barril', 'mesa', 'balcao', 'banco']);
    for (const [tipo, onde] of ondeFica) if (!antigos.has(tipo)) expect(onde.size, tipo).toBe(1);
    // cada prédio aberto tem alguma coisa para olhar ou alguém dentro
    for (const p of abertos) {
      const dentro = (x: number, y: number) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h;
      const tem = ro.coisas.some((c) => c.andar === 'rua' && dentro(c.x, c.y)) || ro.pessoas.some((k) => k.rota.some(([x, y]) => dentro(x, y)));
      if (p.jeito !== 'basilica' && p.jeito !== 'concordia') expect(tem, p.id).toBe(true);
    }
  });

  it('cada pessoa tem o seu desenho (ninguém repete o corpo, o cabelo, a roupa e o que carrega)', () => {
    const daHistoria = new Set(['pintora', 'livia', 'fio', 'cobrador', 'brutus']);
    for (const p of ro.pessoas) if (!daHistoria.has(p.quem) && !p.soNoite) expect(p.visual, p.id).toBeDefined();
    const com = ro.pessoas.filter((p) => p.visual);
    const jeitos = com.map((p) => `${p.visual!.corpo}|${p.visual!.cabelo}|${p.visual!.roupa}|${p.visual!.carrega}`);
    expect(new Set(jeitos).size).toBe(jeitos.length);
    const desenhos = com.map((p) => JSON.stringify(montarPessoa(p.visual!)));
    expect(new Set(desenhos).size).toBe(desenhos.length);
  });

  it('cada prédio tem o seu jeito por fora (nenhum repete telhado, parede, janela e porta)', () => {
    const proprios = new Set(['senado', 'concordia', 'basilica', 'vesta', 'coliseu', 'templo-apolo', 'biblioteca', 'observatorio', 'castelo-agua']);
    const comuns = ro.predios.filter((p) => !proprios.has(p.jeito) && p.tipo !== 'fundo' && p.jeito !== 'cidade');
    for (const p of comuns) expect(ESTILOS[p.jeito], p.id).toBeDefined();
    const chaves = comuns.map((p) => JSON.stringify(ESTILOS[p.jeito]));
    expect(new Set(chaves).size).toBe(chaves.length);
    // e as casas da cidade em volta também não repetem a fachada entre elas
    const fundo = ro.predios.filter((p) => p.tipo === 'fundo' || p.jeito === 'cidade').map((p) => JSON.stringify(p.estilo));
    expect(new Set(fundo).size).toBe(fundo.length);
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

  it('correr: o joystick no máximo corre, o fôlego acaba e o gladiador cansa (depois volta)', () => {
    // uma rua comprida e livre (40 quadradinhos para a direita)
    let ponto: [number, number] | null = null;
    for (let y = 2; y < ALTURA - 2 && !ponto; y++) {
      for (let x = 2; x < LARGURA - 42 && !ponto; x++) {
        let ok = true;
        for (let k = 0; k < 40 && ok; k++) ok = livreRoma(vazia, 'rua', x + k + 0.5, y + 0.8);
        if (ok) ponto = [x, y];
      }
    }
    expect(ponto).not.toBeNull();
    const s0 = em(novaRoma(vazia), ponto![0], ponto![1]);
    // meio joystick: anda, não corre, não gasta
    const devagar = anda(s0, { vx: 0.6, vy: 0 }, 20, vazia);
    expect(devagar.correndo).toBe(false);
    expect(devagar.folego).toBe(1);
    // joystick no máximo: corre e gasta
    const corre = anda(s0, { vx: 1, vy: 0 }, 20, vazia);
    expect(corre.correndo).toBe(true);
    expect(corre.folego!).toBeLessThan(1);
    expect(corre.x - s0.x).toBeGreaterThan(devagar.x - s0.x);
    // 6 segundos correndo ainda tem fôlego (o Lucas: "quero poder correr bastante")
    let s = anda(s0, { vx: 1, vy: 0 }, 60, vazia);
    s = anda(s, { vx: -1, vy: 0 }, 60, vazia);
    expect(s.cansado).toBeFalsy();
    // correndo de lá para cá até acabar: cansa (não corre mais)
    for (let k = 0; k < 20 && !s.cansado; k++) s = anda(s, { vx: k % 2 ? -1 : 1, vy: 0 }, 30, vazia);
    expect(s.cansado).toBe(true);
    expect(s.correndo).toBe(false);
    // parado um pouquinho ainda não dá; esperando mais, recupera e corre de novo
    s = anda(s, {}, 30, vazia);
    expect(s.cansado).toBe(true);
    s = anda(s, {}, 90, vazia);
    expect(s.cansado).toBe(false);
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
      const andar = d.andar ?? 'rua';
      const s = { ...em(novaRoma(vazia), d.x, d.y + 1), andar, dir: 'cima' as const };
      expect(livreRoma(ro, andar, s.x, s.y), d.id).toBe(true);
      expect(pertoRoma(vazia, s)?.tipo, d.id).toBe('descanso');
    }
  });

  it('as camas das celas do Ludus: deitar para dormir', () => {
    const camas = ro.descansos.filter((d) => d.cama && d.andar === 'sala:celas');
    expect(camas.map((d) => d.id)).toEqual(['cama-cassius', 'cama-octavius', 'cama-helios']);
    // e no resto do Ludus: o banco da cozinha (sentar) e a maca da enfermaria (deitar)
    expect(ro.descansos.find((d) => d.id === 'sentar-refeitorio-0')?.cama).toBeUndefined();
    // (10/12: a enfermaria tem a planta inteira; o leito da sala dos leitos é a segunda cama dela)
    expect(ro.descansos.find((d) => d.id === 'cama-enfermaria-1')?.cama).toBe(true);
  });
});
