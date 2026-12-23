import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { baseDe, novaRoma, pertoRoma, type AlvoRoma, type EstadoRoma } from '../src/game/roma/romaNova';
import { aindaAlcanca, chaveDoAlvo, escolherAlvo, interativosPerto, RAIO_DOS_ICONES, rotuloDoAlvo } from '../src/game/roma/interativos';
import { linhasDoPredio, lugarTocado, lugaresDoMapa, infoDoPredio, predioDaSala } from '../src/game/roma/lugaresDoMapa';
import { difAngulo, giroDentroDoLimite, LIMITE_DENTRO, proximoGiro } from '../src/features/roma/camera3d';
import { ETAPAS_DA_CARGA, etapaAgora, progressoDaCarga } from '../src/features/roma/cargaRoma';
import { ICONES } from '../src/ui/pixel/Icones';

/**
 * A CIDADE PARA QUEM ESTÁ CHEGANDO (21/12/2026, a rodada 3 dos jogadores de teste): as coisas que dá para usar se
 * mostram (ícone em cima e o botão com o verbo e o nome), o mapa diz o nome dos lugares e marca o destino, a porta
 * não vira o bueiro do lado, a câmera de dentro de casa não dá meia-volta e a carga anda por etapas.
 */
const ro = romaNova();
const em = (andar: EstadoRoma['andar'], x: number, y: number, dir: EstadoRoma['dir'] = 'cima'): EstadoRoma => ({ ...novaRoma(ro), andar, x, y, dir });

describe('o botão diz o verbo e o nome', () => {
  it('barril: ABRIR BARRIL; mesa de xadrez: JOGAR XADREZ; placa: EXAMINAR', () => {
    const barril = ro.coisas.find((c) => c.guardado?.tipo === 'barril')!;
    expect(barril).toBeTruthy();
    expect(rotuloDoAlvo(ro, { tipo: 'coisa', c: barril }, em(barril.andar, barril.x + 0.5, barril.y + 1.5)).texto).toBe('ABRIR BARRIL');
    const mesa = ro.coisas.find((c) => c.jogo === 'xadrez')!;
    expect(rotuloDoAlvo(ro, { tipo: 'coisa', c: mesa }, em(mesa.andar, mesa.x + 0.5, mesa.y + 1.5)).texto).toBe('JOGAR XADREZ');
    const placa = ro.coisas.find((c) => !c.guardado && !c.jogo && !c.barco && !c.treino && !c.mirante && !c.caixaImagens && !c.bauDe)!;
    expect(rotuloDoAlvo(ro, { tipo: 'coisa', c: placa }, em(placa.andar, placa.x, placa.y)).texto).toBe('EXAMINAR');
    expect(rotuloDoAlvo(ro, null, em('rua', 1, 1)).texto).toBe('CHEGUE PERTO');
  });

  it('a porta da frente é ENTRAR; a de trás, ENTRAR PELOS FUNDOS', () => {
    const p = ro.predios.find((q) => q.portasDeFora?.some((d) => d.lado === 'fundo'))!;
    const fundos = p.portasDeFora!.find((d) => d.lado === 'fundo')!;
    const s = em('rua', p.porta! + 0.5, baseDe(p) + 0.8);
    expect(rotuloDoAlvo(ro, { tipo: 'porta', predio: p }, s).texto).toBe('ENTRAR');
    expect(rotuloDoAlvo(ro, { tipo: 'porta', predio: p, pelos: fundos }, s).texto).toBe('ENTRAR PELOS FUNDOS');
  });

  it('o bueiro diz para onde leva: DESCER AO ESGOTO (e lá embaixo, SUBIR À RUA)', () => {
    const g = ro.passagens.find((q) => q.id === 'bueiro-forum')!;
    const naRua = em('rua', g.a.x + 0.5, g.a.y + 0.6);
    const alvo = pertoRoma(ro, naRua);
    expect(alvo?.tipo).toBe('passagem');
    expect(rotuloDoAlvo(ro, alvo, naRua).texto).toBe('DESCER AO ESGOTO');
    const embaixo = em('baixo', g.b.x + 0.5, g.b.y + 0.6);
    const sobe = pertoRoma(ro, embaixo);
    expect(sobe?.tipo === 'passagem' && sobe.g.id).toBe('bueiro-forum');
    expect(rotuloDoAlvo(ro, sobe, embaixo).texto).toBe('SUBIR À RUA');
  });

  it('a escada para o porão da casa diz DESCER AO PORÃO', () => {
    const g = ro.passagens.find((q) => {
      const [de, para] = [q.a.andar, q.b.andar];
      const sala = (a: string) => (a.startsWith('sala:') ? ro.salas[a.slice(5)] : undefined);
      return (sala(para)?.nivel ?? 0) < 0 && (sala(de)?.nivel ?? 0) === 0 && sala(para)?.estilo !== 'catacumbas';
    })!;
    expect(g).toBeTruthy();
    const s = em(g.a.andar, g.a.x + 0.5, g.a.y + 0.6);
    expect(rotuloDoAlvo(ro, { tipo: 'passagem', g, sobe: false }, s).texto).toBe('DESCER AO PORÃO');
  });

  it('nas catacumbas a descida diz o nome do lugar, não porão', () => {
    const g = ro.passagens.find((q) => q.id === 'descida-ossario')!;
    expect(g).toBeTruthy();
    const s = em(g.a.andar, g.a.x + 0.5, g.a.y + 0.6);
    expect(rotuloDoAlvo(ro, { tipo: 'passagem', g, sobe: false }, s).texto).toBe('DESCER AO OSSÁRIO');
    const n = ro.passagens.find((q) => q.id === 'tunel-ninho')!;
    expect(rotuloDoAlvo(ro, { tipo: 'passagem', g: n, sobe: false }, em(n.a.andar, n.a.x + 0.5, n.a.y + 0.6)).texto).toBe('DESCER AO NINHO DOS RATOS');
  });
});

describe('os ícones do que dá para usar', () => {
  it('perto de um barril aparece o ícone do barril; perto da mesa, o do xadrez', () => {
    const barril = ro.coisas.find((c) => c.guardado?.tipo === 'barril')!;
    const s = em(barril.andar, barril.x + 0.5, barril.y + 1.8);
    const perto = interativosPerto(ro, s);
    expect(perto.find((i) => i.id === `c:${barril.id}`)?.icone).toBe('barril');
    const mesa = ro.coisas.find((c) => c.jogo === 'xadrez')!;
    const s2 = em(mesa.andar, mesa.x + 0.5, mesa.y + 1.8);
    expect(interativosPerto(ro, s2).find((i) => i.id === `c:${mesa.id}`)?.icone).toBe('xadrez');
  });

  it('no máximo 3, os mais perto, só a poucos passos, e nunca o que é escondido de propósito', () => {
    let algum = 0;
    for (const p of ro.predios.slice(0, 80)) {
      if (p.porta === undefined) continue;
      const s = em('rua', p.porta + 0.5, baseDe(p) + 1.2);
      const perto = interativosPerto(ro, s);
      expect(perto.length).toBeLessThanOrEqual(3);
      for (let i = 1; i < perto.length; i++) expect(perto[i]!.d).toBeGreaterThanOrEqual(perto[i - 1]!.d);
      for (const it of perto) {
        expect(it.d).toBeLessThanOrEqual(RAIO_DOS_ICONES);
        if (it.alvo.tipo === 'coisa') expect(it.alvo.c.escondida || it.alvo.c.noAlto || it.alvo.c.segredo).toBeFalsy();
        // todo ícone existe em Icones.tsx (nada de emoji)
        expect(ICONES).toContain(it.icone);
      }
      if (perto.some((it) => it.icone === 'porta')) algum++;
    }
    expect(algum).toBeGreaterThan(20);
  });

  it('o que o botão usa agora tem o ícone (a mesma chave)', () => {
    const p = ro.predios.find((q) => q.id === 'basilica')!;
    const s = em('rua', p.porta! + 0.5, baseDe(p) + 0.8);
    const alvo = pertoRoma(ro, s)!;
    expect(interativosPerto(ro, s).map((i) => i.id)).toContain(chaveDoAlvo(alvo));
  });
});

describe('a porta da Basílica não vira o bueiro do lado (a Sofia: "encostei numa porta e fui parar nos esgotos")', () => {
  const p = ro.predios.find((q) => q.id === 'basilica')!;
  const porta: AlvoRoma = { tipo: 'porta', predio: p };
  const g = ro.passagens.find((q) => q.id === 'bueiro-forum')!;

  it('o bueiro fica colado na porta (por isso a confusão)', () => {
    expect(Math.hypot(g.a.x + 0.5 - (p.porta! + 0.5), g.a.y + 0.6 - (baseDe(p) - 0.2))).toBeLessThan(1.5);
  });

  it('se o botão mostrava ENTRAR e ele escorregou para cima do bueiro, o toque entra na porta', () => {
    const escorregou = em('rua', g.a.x + 0.5, g.a.y + 0.6, 'baixo');
    const agora = pertoRoma(ro, escorregou);
    expect(agora?.tipo).toBe('passagem');
    expect(aindaAlcanca(ro, escorregou, porta)).toBe(true);
    expect(escolherAlvo(ro, escorregou, porta, agora)).toBe(porta);
  });

  it('mas se o botão já dizia DESCER AO ESGOTO, desce (e longe da porta, a porta não vale mais)', () => {
    const sobre = em('rua', g.a.x + 0.5, g.a.y + 0.6, 'baixo');
    const agora = pertoRoma(ro, sobre)!;
    expect(escolherAlvo(ro, sobre, agora, agora)).toBe(agora);
    const longe = em('rua', p.porta! + 6.5, baseDe(p) + 4);
    expect(aindaAlcanca(ro, longe, porta)).toBe(false);
    expect(escolherAlvo(ro, longe, porta, null)).toBe(null);
  });
});

describe('o mapa grande: nomes e destino', () => {
  it('as mesas de xadrez dos barqueiros, do contador de histórias e do barbeiro aparecem com ícone', () => {
    const xadrez = lugaresDoMapa(ro).filter((l) => l.icone === 'xadrez');
    expect(xadrez.length).toBe(3);
    const nomes = xadrez.map((l) => l.nome).join(' | ');
    expect(nomes).toMatch(/BARQUEIRO/);
    expect(nomes).toMatch(/CONTADOR/);
    expect(nomes).toMatch(/BARBEARIA/);
  });

  it('as entradas do esgoto aparecem na rua (e as saídas, no subsolo)', () => {
    const l = lugaresDoMapa(ro);
    expect(l.filter((x) => x.andar === 'rua' && x.icone === 'bueiro').length).toBeGreaterThan(8);
    expect(l.filter((x) => x.andar === 'baixo').length).toBeGreaterThan(8);
  });

  it('tocar na casa do barbeiro mostra o nome, que tem xadrez, e marca a porta', () => {
    const l = lugaresDoMapa(ro).find((x) => x.icone === 'xadrez' && /BARBEARIA/.test(x.nome))!;
    const t = lugarTocado(ro, l.x + 0.3, l.y - 0.2, 'rua')!;
    expect(t.nome).toMatch(/BARBEARIA/);
    expect(t.linhas).toContain('TEM MESA DE XADREZ');
    const p = predioDaSala(ro, ro.coisas.find((c) => c.jogo === 'xadrez' && /barbeiro/.test(c.andar))!.andar.slice(5))!;
    expect(t.marca).toEqual({ x: p.porta, y: baseDe(p), andar: 'rua' });
  });

  it('tocar em cima de um prédio qualquer diz o nome dele e marca a porta', () => {
    const p = ro.predios.find((q) => q.id === 'taverna')!;
    const t = lugarTocado(ro, p.x + p.w / 2, p.y + 1, 'rua', 0.5)!;
    expect(t.nome).toBe(p.nome.toUpperCase());
    expect(t.marca).toEqual({ x: p.porta, y: baseDe(p), andar: 'rua' });
    // a taverna tem adega
    expect(linhasDoPredio(infoDoPredio(ro, 'taverna')!)).toContain('TEM PORÃO');
  });

  it('tocar num bueiro diz que desce ao esgoto', () => {
    const g = ro.passagens.find((q) => q.id === 'bueiro-campo')!;
    const t = lugarTocado(ro, g.a.x + 0.5, g.a.y + 0.5, 'rua')!;
    expect(t.icone).toBe('bueiro');
    expect(t.nome).toMatch(/ESGOTO/);
  });

  it('um ponto vazio do campo não é lugar nenhum', () => {
    expect(lugarTocado(ro, 2, 2, 'rua', 0.5)).toBeNull();
  });
});

describe('a câmera de dentro de casa não dá meia-volta (a Sofia)', () => {
  it('andando para todo lado, ela nunca passa de 90 graus do norte', () => {
    let giro = 0;
    const rumos = [
      { x: 1, z: 0 },
      { x: 0, z: 1 },
      { x: -1, z: 0.2 },
      { x: 0, z: 1 },
      { x: 1, z: 1 },
      { x: -1, z: 0 },
      { x: 0, z: 1 },
    ];
    for (const r of rumos) for (let k = 0; k < 200; k++) {
      giro = proximoGiro(giro, r, 16, 1, LIMITE_DENTRO);
      expect(Math.abs(difAngulo(0, giro))).toBeLessThanOrEqual(LIMITE_DENTRO + 1e-6);
    }
  });

  it('andando para baixo (para a câmera) ela não vira; para o lado, vira atrás dele', () => {
    expect(proximoGiro(0, { x: 0, z: 1 }, 16, 1, LIMITE_DENTRO)).toBe(0);
    expect(proximoGiro(0, { x: 1, z: 0 }, 16, 1, LIMITE_DENTRO)).toBeLessThan(0);
  });

  it('girada com o dedo para trás, volta devagar para dentro do limite', () => {
    let g = Math.PI;
    for (let k = 0; k < 300; k++) g = giroDentroDoLimite(g, 16, 1);
    expect(Math.abs(difAngulo(0, g))).toBeLessThan(LIMITE_DENTRO + 0.01);
    // com o dedo segurando (peso 0), fica onde o dedo deixou
    expect(giroDentroDoLimite(Math.PI, 16, 0)).toBe(Math.PI);
  });
});

describe('a barra da carga anda por etapas', () => {
  it('cada etapa feita aumenta a barra, e todas juntas enchem', () => {
    let antes = 0;
    const feitas: (typeof ETAPAS_DA_CARGA)[number]['id'][] = [];
    for (const e of ETAPAS_DA_CARGA) {
      expect(etapaAgora(feitas)).toBe(e.nome);
      feitas.push(e.id);
      const p = progressoDaCarga(feitas);
      expect(p).toBeGreaterThan(antes);
      antes = p;
    }
    expect(antes).toBeCloseTo(1, 5);
  });
});
