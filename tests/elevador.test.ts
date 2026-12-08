import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { ALTO_DA_ESCADA, FUNDO_DA_ESCADA, andarDoElevador, ehEscadaDaCasa, irDeElevador, novaRoma, passoNaEscada, pertoRoma, type EstadoRoma } from '@/game/roma/romaNova';
import { PLANTAS } from '@/game/roma/plantasDaCidade';

/** O elevador de verdade (08/12/2026): trocar de andar, e o botão aparece na frente da porta. */
const ro = criarRoma();
const hosp = ro.elevadores!.find((e) => e.id === 'elevador-insula-pombos')!;

describe('elevador', () => {
  it('sabe em que andar o gladiador está', () => {
    expect(andarDoElevador(hosp, 'sala:casa-insula-pombos')).toBe(0);
    expect(andarDoElevador(hosp, 'sala:casa-insula-pombos-2')).toBe(2);
    expect(andarDoElevador(hosp, 'rua')).toBe(-1);
  });

  it('leva para o quadradinho de embarcar do andar escolhido, de costas para a porta', () => {
    const s0: EstadoRoma = { ...novaRoma(ro), andar: 'sala:casa-insula-pombos', x: hosp.x + 0.5, y: hosp.y + 1.8, dir: 'cima', andando: true };
    const s1 = irDeElevador(s0, hosp, 2);
    expect(s1.andar).toBe('sala:casa-insula-pombos-2');
    expect(Math.floor(s1.y)).toBe(hosp.y + 1);
    expect(s1.x).toBe(hosp.x + (hosp.w ?? 1) / 2); // no meio dos dois quadradinhos de embarcar
    expect(s1.dir).toBe('baixo');
    expect(s1.andando).toBe(false);
    // andar que não existe: fica onde está
    expect(irDeElevador(s0, hosp, 9)).toBe(s0);
  });

  it('o quebrado não leva a lugar nenhum', () => {
    const rach = ro.elevadores!.find((e) => e.id === 'elevador-insula-rachada')!;
    const s0: EstadoRoma = { ...novaRoma(ro), andar: rach.andares[0]!.andar, x: rach.x + 0.5, y: rach.y + 1.8, dir: 'cima' };
    expect(irDeElevador(s0, rach, 1)).toBe(s0);
  });

  it('na frente da porta, o botão é o do elevador (em todo andar)', () => {
    hosp.andares.forEach((a, k) => {
      const s: EstadoRoma = { ...novaRoma(ro), andar: a.andar, x: hosp.x + 0.5, y: hosp.y + 1.8, dir: 'cima' };
      const alvo = pertoRoma(ro, s);
      expect(alvo?.tipo).toBe('elevador');
      if (alvo?.tipo === 'elevador') expect(alvo.andar).toBe(k);
    });
  });
});

describe('moradores', () => {
  it('todo andar de toda ínsula tem quem mora nele (rascunho), e o elevador da cidade leva isso para o painel', () => {
    for (const e of ro.elevadores!) {
      const id = e.id.replace('elevador-', '');
      expect(id.startsWith('insula-'), e.id).toBe(true);
      e.andares.forEach((a, k) => {
        expect(a.moradores?.length, `${e.id} andar ${k}`).toBeGreaterThan(0);
        expect(a.moradores).toEqual(PLANTAS[id]!.andares[k]!.moradores);
      });
    }
  });
});

/** Subir a escada andando (08/12/2026): o caminho do gladiador nos degraus. */
describe('a escada da casa', () => {
  const [ex, ey] = [5, 1];
  it('indo: anda até o pé, sobe os degraus até o patamar e a tela escurece no fim', () => {
    const de = { x: 4.2, y: ey + 1.9 };
    const p0 = passoNaEscada(ex, ey, true, true, 0, de);
    expect(p0).toMatchObject({ x: de.x, y: de.y, alt: 0, escuro: 0, dir: 'cima' });
    const meio = passoNaEscada(ex, ey, true, true, 0.6, de);
    expect(meio.x).toBe(ex + 0.5);
    expect(meio.alt).toBeGreaterThan(0.5);
    expect(meio.alt).toBeLessThan(ALTO_DA_ESCADA);
    expect(meio.escuro).toBe(0);
    const fim = passoNaEscada(ex, ey, true, true, 1, de);
    expect(fim.alt).toBeCloseTo(ALTO_DA_ESCADA);
    expect(fim.y).toBeLessThan(ey + 0.5);
    expect(fim.escuro).toBe(1);
    // a altura só sobe (degrau por degrau)
    let antes = -1;
    for (let t = 0; t <= 1; t += 0.02) {
      const a = passoNaEscada(ex, ey, true, true, t, de).alt;
      expect(a).toBeGreaterThanOrEqual(antes - 1e-9);
      antes = a;
    }
    // descendo pelo buraco: a altura vai para baixo do chão
    expect(passoNaEscada(ex, ey, true, false, 1, de).alt).toBeCloseTo(-FUNDO_DA_ESCADA);
  });

  it('chegando: começa na escada no escuro e termina no pé, de frente para baixo, com a tela clara', () => {
    for (const degraus of [true, false]) {
      const p0 = passoNaEscada(ex, ey, false, degraus, 0);
      expect(p0.escuro).toBe(1);
      expect(Math.abs(p0.alt)).toBeGreaterThan(1);
      const fim = passoNaEscada(ex, ey, false, degraus, 1);
      expect(fim).toMatchObject({ x: ex + 0.5, y: ey + 1.8, alt: 0, escuro: 0, dir: 'baixo' });
    }
  });

  it('só as escadas de dentro das casas com planta andam (as outras passagens continuam iguais)', () => {
    const daCasa = ro.passagens.filter((g) => ehEscadaDaCasa(ro, g));
    expect(daCasa.length).toBeGreaterThan(20);
    expect(daCasa.every((g) => g.id.startsWith('escada-'))).toBe(true);
    expect(ro.passagens.filter((g) => g.tipo === 'bueiro').some((g) => ehEscadaDaCasa(ro, g))).toBe(false);
  });

  it('cada andar sabe para onde vai a escada (o desenho da subida ou do buraco que desce)', () => {
    const s = (id: string) => ro.salas[id]!.moveis.find((m) => m.escada);
    expect(s('casa-insula-pombos')?.escada).toBe('sobe');
    expect(s('casa-insula-pombos-2')?.escada).toBe('desce');
    expect(s('casa-casa-sibila-1')?.escada).toBe('ambos');
    // a adega fica embaixo: do térreo, a escada desce
    expect(s('casa-vinhos')?.escada).toBe('desce');
    expect(s('casa-vinhos-1')?.escada).toBe('sobe');
  });
});
