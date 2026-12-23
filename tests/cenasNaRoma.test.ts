import { describe, expect, it } from 'vitest';
import { parte1 } from '@/game/historia/historiaUnica';
import { MAPAS, MUNDOS, mundoDoExplorar } from '@/game/historia/mundos';
import type { Mundo } from '@/game/historia/mundo';
import type { Cena } from '@/game/historia/roteiro';
import { CENAS_NA_ROMA, lugarNaRoma, podeAndarPorRoma } from '@/game/historia/cenasNaRoma';
import { romaNova } from '@/game/roma/criarRoma';
import { SALA, novaRoma, type AlvoRoma, type Roma, type SalaRoma } from '@/game/roma/romaNova';
import { barreiraDoAlvo, comecoDaCena, idNaCidade, montarCena, novaCena, objetivoDaCena, podeSairPelaSala, saidaAberta, tentarSair, verNaCena } from '@/game/roma/cenaNaRoma';
import { comBiblioteca } from '@/game/roma/versoesDosPredios';
import { faseDaBiblioteca } from '@/game/roma/versoes';

/**
 * AS CENAS DA HISTÓRIA DENTRO DA ROMA 3D (23/12/2026, o Lucas: "um mundo só"). A cena de explorar troca só de TELA
 * (do mapa 2D para a Roma 3D): o id, a ordem, as falas e os pontos obrigatórios continuam os mesmos.
 */
const caps = parte1();
const ro = romaNova();
const cenaPorId = (id: string): Cena => caps.flatMap((c) => c.cenas).find((c) => c.id === id)!;
function mundoDa(id: string): Mundo {
  const c = cenaPorId(id);
  if (c.tipo === 'mundo') return MUNDOS[c.mundo]!;
  if (c.tipo === 'explorar' && c.mapa) return mundoDoExplorar(c, MAPAS[c.mapa]!);
  throw new Error(`a cena ${id} não tem mapa`);
}
const salaDe = (r: Roma, andar: string): SalaRoma => r.salas[andar.slice(5)]!;
const chao = (s: SalaRoma, x: number, y: number) => [SALA.PISO, SALA.TAPETE].includes(s.grade[y * s.w + x] as 1 | 5);
const pertoDoChao = (s: SalaRoma, x: number, y: number) => chao(s, x, y) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => chao(s, x + dx!, y + dy!));

describe('a ordem das cenas (os saves guardam a posição)', () => {
  it('a lista de cenas da história única, ato por ato, é exatamente a de antes', () => {
    expect(caps.map((c) => c.cenas.map((x) => x.id))).toEqual(ORDEM);
  });
  it('as cenas que foram para a Roma 3D continuam no mesmo lugar da lista', () => {
    expect(caps[0]!.cenas.findIndex((c) => c.id === 'c1-estantes')).toBe(4);
    const ultimo = caps[caps.length - 1]!.cenas;
    expect(ultimo.findIndex((c) => c.id === 'f-biblioteca')).toBe(ORDEM[ORDEM.length - 1]!.indexOf('f-biblioteca'));
  });
});

describe('a tabela: cada cena no seu lugar da Roma 3D', () => {
  for (const [id, lugar] of Object.entries(CENAS_NA_ROMA)) {
    it(`${id}: a cena existe, todo ponto tem lugar e tudo cai no chão da sala`, () => {
      const mundo = mundoDa(id);
      const { ro: r } = montarCena(ro, mundo, lugar);
      const sala = salaDe(r, lugar.salas[0]!);
      expect(sala).toBeTruthy();
      expect(chao(sala, lugar.inicio[0], lugar.inicio[1])).toBe(true);
      for (const p of [...mundo.coisas, ...mundo.pessoas]) {
        const onde = lugar.pontos[p.id];
        expect(onde, `o ponto ${p.id}`).toBeTruthy();
        expect(pertoDoChao(sala, onde![0], onde![1]), `o ponto ${p.id} perto do chão`).toBe(true);
      }
      for (const [quem, rota] of Object.entries(lugar.rotas ?? {})) for (const [x, y] of rota) expect(chao(sala, x, y), `a rota de ${quem} em ${x},${y}`).toBe(true);
      if (lugar.saida) {
        const g = r.passagens.find((q) => q.id === lugar.saida!.passagem);
        expect(g && (lugar.salas as string[]).includes(g.a.andar)).toBe(true);
      } else expect(mundo.saida?.rotulo).toBeTruthy();
    });
    it(`${id}: as mesmas falas e os mesmos obrigatórios do mapa 2D`, () => {
      const mundo = mundoDa(id);
      const { ro: r } = montarCena(ro, mundo, lugar);
      for (const c of mundo.coisas) {
        const na3d = r.coisas.find((q) => q.id === idNaCidade(c.id)) ?? r.pessoas.find((q) => q.id === idNaCidade(c.id));
        expect(na3d?.falas).toEqual(c.falas);
      }
      for (const p of mundo.pessoas) expect(r.pessoas.find((q) => q.id === idNaCidade(p.id))?.falas).toEqual(p.falas);
      // nas salas da cena só tem a gente da cena, nada de missão nem banco de esperar
      const salas = new Set<string>(lugar.salas);
      expect(r.pessoas.filter((p) => salas.has(p.andar)).every((p) => p.id.startsWith('cena-'))).toBe(true);
      expect(r.descansos.some((d) => salas.has(d.andar ?? 'rua'))).toBe(false);
      expect(r.coisas.some((c) => salas.has(c.andar) && (c.missao || c.historia || c.bauDe))).toBe(false);
    });
  }
  it('cena que não está na tabela continua no mapa 2D', () => {
    expect(lugarNaRoma('c4-tuneis')).toBeUndefined();
    expect(lugarNaRoma('o1-cais')).toBeUndefined();
    expect(lugarNaRoma(undefined)).toBeUndefined();
  });
  it('a primeira cena do jogo e a última são a mesma Biblioteca (a mesma sala da Roma 3D)', () => {
    expect(CENAS_NA_ROMA['c1-estantes']!.salas[0]).toBe('sala:casa-biblioteca');
    expect(CENAS_NA_ROMA['f-biblioteca']!.salas[0]).toBe('sala:casa-biblioteca');
  });
});

describe('a Biblioteca que muda com a história', () => {
  const linhaDe = (id: string): [number, number] => {
    for (let k = 0; k < caps.length; k++) {
      const i = caps[k]!.cenas.findIndex((c) => c.id === id);
      if (i >= 0) return [k + 1, i];
    }
    throw new Error(id);
  };
  it('escolhe a versão pelo ponto da história', () => {
    expect(faseDaBiblioteca(caps, ...linhaDe('c1-treino-paginas'))).toBe('antes');
    expect(faseDaBiblioteca(caps, ...linhaDe('c1-estantes'))).toBe('antes');
    expect(faseDaBiblioteca(caps, ...linhaDe('c1-salao'))).toBe('obra');
    expect(faseDaBiblioteca(caps, 3, 0)).toBe('obra');
    expect(faseDaBiblioteca(caps, 4, 2)).toBe('obra');
    expect(faseDaBiblioteca(caps, ...linhaDe('f-biblioteca'))).toBe('reaberta');
    expect(faseDaBiblioteca(caps, caps.length + 1, 0)).toBe('reaberta');
    // sem as cenas da Biblioteca (os caminhos antigos), a de sempre
    expect(faseDaBiblioteca([], 1, 0)).toBe('obra');
  });
  const tipos = (r: Roma) => new Set(salaDe(r, 'sala:casa-biblioteca').moveis.map((m) => m.tipo));
  it('em obra é a de sempre; antes do fogo e reaberta não têm o fogo nem o andaime', () => {
    expect(comBiblioteca(ro, 'obra')).toBe(ro);
    expect(tipos(ro).has('estante-queimada')).toBe(true);
    expect(tipos(ro).has('andaime')).toBe(true);
    for (const v of ['antes', 'reaberta'] as const) {
      const r = comBiblioteca(ro, v);
      for (const t of ['estante-queimada', 'andaime', 'viga-queimada', 'cinzas', 'livros-queimados']) expect(tipos(r).has(t as never), `${v} sem ${t}`).toBe(false);
      // as mesmas salas (os mesmos ids): a porta da rua, as escadas e o caderno continuam certos
      expect(Object.keys(r.salas).filter((k) => k.startsWith('casa-biblioteca')).sort()).toEqual(Object.keys(ro.salas).filter((k) => k.startsWith('casa-biblioteca')).sort());
      expect(r.passagens.filter((g) => g.id.startsWith('escada-biblioteca-')).map((g) => g.id).sort()).toEqual(ro.passagens.filter((g) => g.id.startsWith('escada-biblioteca-')).map((g) => g.id).sort());
      // nenhum texto de olhar repetido e nenhum fala do Aulo consertando
      const textos = r.coisas.filter((c) => c.andar === 'sala:casa-biblioteca' && c.id.startsWith('planta-biblioteca-')).map((c) => c.falas[0]!.texto);
      expect(new Set(textos).size).toBe(textos.length);
      expect(textos.some((t) => /FALTAM 41 ESTANTES|andaime do Aulo/.test(t))).toBe(false);
    }
    expect(comBiblioteca(ro, 'reaberta').predios.find((p) => p.id === 'biblioteca')?.reaberta).toBe(true);
    expect(comBiblioteca(ro, 'antes').predios.find((p) => p.id === 'biblioteca')?.reaberta).toBeFalsy();
  });
  it('em toda versão, todo chão do térreo se alcança da porta da rua', () => {
    for (const v of ['antes', 'obra', 'reaberta'] as const) {
      const s = salaDe(comBiblioteca(ro, v), 'sala:casa-biblioteca');
      const anda = (x: number, y: number) => [SALA.PISO, SALA.TAPETE, SALA.SAIDA].includes(s.grade[y * s.w + x] as 1);
      const visto = new Set<number>();
      const fila: [number, number][] = [[s.entrada[0], s.entrada[1]]];
      while (fila.length) {
        const [x, y] = fila.pop()!;
        if (x < 0 || y < 0 || x >= s.w || y >= s.h || visto.has(y * s.w + x) || !anda(x, y)) continue;
        visto.add(y * s.w + x);
        fila.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      let soltos = 0;
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (anda(x, y) && !visto.has(y * s.w + x)) soltos++;
      expect(soltos, v).toBe(0);
    }
  });
  it('a cena do Ato 1 abre na Biblioteca antes do fogo; a do fim, na reaberta', () => {
    const a = montarCena(ro, mundoDa('c1-estantes'), CENAS_NA_ROMA['c1-estantes']!).ro;
    const f = montarCena(ro, mundoDa('f-biblioteca'), CENAS_NA_ROMA['f-biblioteca']!).ro;
    expect(tipos(a).has('estante-queimada')).toBe(false);
    expect(tipos(a).has('janela-arco')).toBe(true);
    expect(tipos(f).has('estante-nova')).toBe(true);
    expect(f.predios.find((p) => p.id === 'biblioteca')?.reaberta).toBe(true);
  });
});

describe('o modo foragido (presa no prédio da cena)', () => {
  const lugar = CENAS_NA_ROMA['c1-estantes']!;
  const mundo = mundoDa('c1-estantes');
  const r = montarCena(ro, mundo, lugar).ro;
  const s = comecoDaCena({ ...novaRoma(r), quem: 'cassius' }, lugar);
  it('começa dentro da Biblioteca, de noite, sozinho', () => {
    expect(s.andar).toBe('sala:casa-biblioteca');
    expect(lugar.foragido).toBe(true);
    expect(lugar.noite).toBe(true);
  });
  it('a porta da rua e a escada de cima ficam fechadas, com o porquê; a escada do porão é a saída', () => {
    const porta: AlvoRoma = { tipo: 'porta', predio: r.predios.find((p) => p.id === 'biblioteca')! };
    expect(barreiraDoAlvo(lugar, s, porta)).toEqual({ tipo: 'fechado', texto: lugar.porque.rua });
    const cima = r.passagens.find((g) => g.id === 'escada-biblioteca-0')!;
    expect(barreiraDoAlvo(lugar, s, { tipo: 'passagem', g: cima, sobe: true })).toEqual({ tipo: 'fechado', texto: lugar.porque.outras });
    const porao = r.passagens.find((g) => g.id === 'escada-biblioteca-0-2')!;
    expect(barreiraDoAlvo(lugar, s, { tipo: 'passagem', g: porao, sobe: false })).toEqual({ tipo: 'saida' });
    // falar com gente e olhar coisas segue normal
    const livia = r.pessoas.find((p) => p.id === idNaCidade('livia'))!;
    expect(barreiraDoAlvo(lugar, s, { tipo: 'pessoa', p: livia })).toBeNull();
  });
  it('pisar na saída da sala (a porta da rua) não leva para a cidade', () => {
    const sala = salaDe(r, 'sala:casa-biblioteca');
    let porta: [number, number] = [0, 0];
    for (let y = 0; y < sala.h; y++) for (let x = 0; x < sala.w; x++) if (sala.grade[y * sala.w + x] === SALA.SAIDA) porta = [x, y];
    const naPorta = { ...s, x: porta[0] + 0.5, y: porta[1] + 0.5 };
    expect(podeSairPelaSala(r, lugar, naPorta)).toEqual({ pode: false, para: 'rua' });
  });
  it('nunca dá para ANDAR POR ROMA no meio de uma cena da Roma 3D (nem de dia, nem de noite)', () => {
    expect(podeAndarPorRoma(false, 'c1-estantes')).toBe(false);
    expect(podeAndarPorRoma(true, 'c1-estantes')).toBe(false);
    expect(podeAndarPorRoma(true, 'f-biblioteca')).toBe(false);
    // fora delas, as regras de sempre: só depois do Encontro
    expect(podeAndarPorRoma(true, 'c5-povo')).toBe(true);
    expect(podeAndarPorRoma(false, 'o1-cais')).toBe(false);
  });
});

describe('a saída da cena (o roteiro segue uma vez só)', () => {
  it('na Biblioteca do Ato 1: só com a Lívia achada, e uma vez', () => {
    const mundo = mundoDa('c1-estantes');
    const lugar = CENAS_NA_ROMA['c1-estantes']!;
    let e = novaCena(mundo);
    expect(saidaAberta(mundo, e)).toBe(false);
    expect(tentarSair(mundo, e).sai).toBe(false);
    e = verNaCena(verNaCena(e, 'estante'), 'mesa');
    expect(tentarSair(mundo, e).sai).toBe(false);
    expect(objetivoDaCena(mundo, lugar, e)).toBe(mundo.objetivo);
    e = verNaCena(e, 'livia');
    expect(objetivoDaCena(mundo, lugar, e)).toContain('ESCADA DAS CATACUMBAS');
    let chamou = 0;
    const sair = () => {
      const r = tentarSair(mundo, e);
      e = r.e;
      if (r.sai) chamou++;
    };
    sair();
    sair();
    sair();
    expect(chamou).toBe(1);
  });
  it('voltando pelo CONTINUAR, o que já tinha sido visto continua visto (e o que não é da cena some)', () => {
    const mundo = mundoDa('c1-estantes');
    expect(novaCena(mundo, ['livia', 'nada-disso', 'livia']).vistos).toEqual(['livia']);
    expect(tentarSair(mundo, novaCena(mundo, ['livia'])).sai).toBe(true);
  });
  it('no fim: precisa falar com a Lívia antes de FECHAR O LIVRO', () => {
    const mundo = mundoDa('f-biblioteca');
    expect(mundo.saida?.rotulo).toBe('FECHAR O LIVRO');
    expect(tentarSair(mundo, novaCena(mundo, ['brutus', 'fio'])).sai).toBe(false);
    expect(tentarSair(mundo, novaCena(mundo, ['livia'])).sai).toBe(true);
  });
});

const ORDEM: string[][] = [["c1-treino-paginas","u1-olho","c1-plano","c1-abertura","c1-estantes","c1-depois-treino","c1-luta1","u1-corte-1","o1-abertura","o1-cais","o1-decisao","o1-planos","o1-treino-tropeco","o1-depois-treino","u1-corte-2","h1-abertura","h1-observatorio","h1-telescopio","h1-ataque","h1-luta1","u1-corte-3","c1-esconder","c1-alcapao","c1-luta2","c1-salao","c1-luta3","u1-corte-4","o1-noite","o1-farol","o1-luta1","o1-gaivota","o1-luta2","u1-corte-5","h1-mapas","h1-luta2","h1-pretorianos","h1-luta3","h1-cupula","h1-lente","u1-corte-6","c1-escada","c1-luta4","c1-volta-salao","c1-luta5","c1-fornalha-chega","c1-chefao","c1-fim","u1-corte-7","o1-guincho","o1-luta3","o1-gira","o1-alarme","o1-barcos","o1-luta4","o1-abordagem","o1-chefao","o1-fim","u1-corte-8","h1-treino-luz","h1-depois-treino","h1-luta4","h1-profecia","h1-luta5","h1-eclipse-chega","h1-chefao","h1-fim","u1-gancho"],["u2-corte-0","h2-abertura","h2-saltos","h2-luta1","h2-janelas","h2-luta2","u2-corte-1","c2-abertura","c2-fio","c2-jaula","c2-fuga","c2-luta1","c2-beco","c2-fuga-mercado","c2-luta2","u2-corte-2","o2-porao","o2-remar","o2-pistao","o2-planejar","o2-motim","o2-luta1","o2-cozinha","o2-luta2","u2-corte-3","h2-lanterna","h2-sombras","h2-luta3","h2-duvida","h2-luta4","h2-saltos2","h2-luta5","h2-telhados","h2-cacador","h2-chefao","h2-fim","u2-corte-4","c2-carroca","c2-menino-salvo","c2-luta3","c2-capturado","c2-arena","c2-luta4","c2-fim","u2-corte-5","o2-escada","o2-convés","o2-conves-fase","o2-luta3","o2-tempestade","o2-luta4","o2-feitor","o2-chefao","o2-naufragio","u2-gancho"],["u3-corte-0","c3-chegada","u3-cela","u3-desconfianca","c3-forja","u3-estatua","u3-trio","u3-ludus","u3-polux","u3-gancho"],["u4-corte-0","c4-ludus","c4-descida","c4-alagados","c4-luta-ratos","c4-tuneis","c4-marcas","c4-luta-patrulha","c4-furtivo","c4-ossario","c4-luta-rato-rei","c4-luz-violeta","c4-luta-sargento","c4-gavetas","c4-arquivista-entra","u4-cata-chefe","c4-chefao","c4-virada","u4-cata-fim","u4-corte-1","o4-tunel","o4-selos","u4-sub-chega","o4-feira","o4-rota","o4-fase-telhados","o4-a1","o4-a-gato","o4-a2","o4-a-vista","o4-a3","o4-fase-esgoto","o4-b1","o4-b-agua","o4-b2","o4-b-ninho","o4-b3","o4-fase-feira","o4-c1","o4-c-multidao","o4-c2","o4-c-povo","o4-c3","o4-cofre","o4-guarda","o4-cobrador","u4-sub-chefe","o4-chefao","o4-fuga","o4-fim","u4-sub-fim","u4-corte-2","h4-abertura","u4-aq-chega","h4-canal","h4-luta1","h4-sibila-lenda","h4-luta2","h4-espelhos","h4-luta3","h4-arco-quebrado","h4-saltos","h4-luta4","h4-zelador","h4-luta5","h4-canal-fase","h4-guardiao","u4-aq-chefe","h4-chefao","h4-fim","u4-aq-fim","u4-corte-3","h5-sibila","u4-templo-chega","h5-enigmas","h5-luta1","h5-oraculo","h5-luta2","h5-profecia","h5-luta3","h5-duvida","h5-luta4","h5-visoes","h5-sumo","h5-luta5","h5-corrompida","u4-templo-chefe","h5-chefao","h5-fim","u4-postos","u4-corte-4","o5-frota","o5-caio","o5-tripulacao","o5-estrelas","o5-sentinela","o5-abordagem","o5-abordagem-fase","o5-imediato","o5-canhoes","o5-marujo","o5-almirante","o5-chefao","u4-corte-5","c5-plano","c5-ludus","c5-ludus-treino","c5-povo","c5-caminho","c5-forum","c5-onda1","c5-murmurio","c5-onda2","c5-marinha","c5-proteger","c5-onda3","c5-cancao","c5-onda4","c5-decuriao","c5-onda5","c5-pretor","c5-chefao","c5-fim","u4-gancho"],["u5-corte-0","c6-ludus","c6-nomes","c6-tunel","c6-retiario","c6-censor-irrita","c6-armadilhas","c6-mirmilao","c6-intervalo","c6-dimaquero","c6-leao","c6-chefao","c6-fim","u5-corte-1","o6-ludus","o6-arena","o6-jangada","o6-naumaquia","o6-tritao","o6-barcos","o6-mergulhador","o6-gaivota","o6-campeao","o6-caio","o6-elite","o6-leviata","o6-chefao","o6-fim","u5-corte-2","h6-ludus","h6-arena","h6-arena-olhar","h6-luta1","h6-escuridao","h6-luta2","h6-espelhos","h6-luta3","h6-tunel","h6-luta4","h6-lumen","h6-luta5","h6-eclipse-fase","h6-gigante","h6-chefao","h6-fim","u5-gancho"],["f-tunel","f-tita","f-chefao","f-desfecho","s-abertura","s-tres-juntos","s-ludus","s-trio","s-descida","s-hipogeu","s-sombra-cassius","s-copias","s-comporta","s-sombra-octavius","s-galeria","s-sombra-helios","s-porta-nucleo","s-plano","s-guardiao","s-nucleo-acorda","s-censor-azul","s-nucleo","s-desfecho","s-coliseu-livre","s-creditos","u6-meses","f-biblioteca","u6-creditos","u6-cano"]];
