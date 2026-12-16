import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { CHATO_DE_VERDADE, jeitoDoEnfeite, peDoQueVira, poseEmPe } from '../src/features/roma/emPe3d';
import {
  ELEV_BAIXA, ELEV_CASA_MIN, ELEV_CIDADE_MAX, ELEV_CIDADE_MIN, alcanceDaVista, alturaLivre, bracoDaCamera, janelaDaVista, olharParaCima, pertoQuandoBaixa, vistaBaixa,
} from '../src/features/roma/camera3d';
import { marcaDoBau, ondeFicaOBau } from '../src/game/roma/bauDoQuarto';
import { bauBrilha, brilhosPerto } from '../src/game/roma/brilhoDosObjetos';
import { DA_MOCHILA, ESPACOS_DA_MOCHILA, NADA, bolsinhoDe, lembreteDoBau, pedidosAtivos } from '../src/game/roma/objetosDaHistoria';
import { abriuOBau } from '../src/game/roma/bau';
import { HEROIS } from '../src/game/roma/romaNova';

const graus = (g: number) => (g * Math.PI) / 180;

describe('as coisas em pé ficam em pé de qualquer lado (16/12, "os objetos tão deitados")', () => {
  it('a banca, a estátua, a placa e o quadro do Brutus olham para a câmera; as plantas cruzam; o portão fica parado', () => {
    for (const t of ['banca', 'estatua-censor', 'placa', 'quadro', 'lampiao', 'boneco', 'lancas']) expect(jeitoDoEnfeite(t), t).toBe('vira');
    for (const t of ['pinheiro', 'cipreste', 'loureiro', 'junco']) expect(jeitoDoEnfeite(t), t).toBe('cruz');
    for (const t of ['portao', 'varal', 'cartaz', 'tapume']) expect(jeitoDoEnfeite(t), t).toBe('fixo');
    expect(CHATO_DE_VERDADE.has('banca')).toBe(false);
  });

  it('o que vira acompanha o giro da câmera e inclina igual à gente, de qualquer lado', () => {
    for (const g of [0, 0.7, Math.PI / 2, 2.5, Math.PI, -1.67]) {
      const p = poseEmPe('vira', 0, g, -0.6);
      expect(p.y).toBeCloseTo(g);
      expect(p.x).toBeCloseTo(-0.6);
    }
  });

  it('o fixo nunca deita: de lado fica reto, de frente inclina inteiro, de costas inclina para a câmera', () => {
    expect(poseEmPe('fixo', 0, 0, -0.6).x).toBeCloseTo(-0.6);
    expect(Math.abs(poseEmPe('fixo', 0, Math.PI / 2, -0.6).x)).toBeLessThan(1e-9);
    expect(Math.abs(poseEmPe('fixo', 0, -Math.PI / 2, -0.6).x)).toBeLessThan(1e-9);
    expect(poseEmPe('fixo', 0, Math.PI, -0.6).x).toBeCloseTo(0.6);
    // meio de lado já quase não inclina (antes: metade da inclinação, e parecia deitado na diagonal)
    expect(Math.abs(poseEmPe('fixo', 0, graus(66), -0.6).x)).toBeLessThan(0.05);
    expect(poseEmPe('fixo', 1.2, 2.5, -0.6).y).toBe(1.2);
  });

  it('a planta cruzada fica reta', () => {
    expect(poseEmPe('cruz', 0, 1, -0.6)).toEqual({ x: 0, y: 0 });
  });

  it('o pé do que vira fica na beirada da pegada do lado da câmera (de frente, o lugar de sempre)', () => {
    const sul = peDoQueVira(10, 20, 0);
    expect(sul.x).toBeCloseTo(10);
    expect(sul.z).toBeCloseTo(20.5);
    const norte = peDoQueVira(10, 20, Math.PI);
    expect(norte.z).toBeCloseTo(19.5);
    const oeste = peDoQueVira(10, 20, -Math.PI / 2);
    expect(oeste.x).toBeCloseTo(9.5);
  });
});

describe('a câmera da cidade desce mais (16/12, "quero poder ver mais pra cima")', () => {
  it('desce até perto de 9 graus (antes 24); dentro da casa cortada, os 24 de antes', () => {
    expect(ELEV_CIDADE_MIN).toBeLessThanOrEqual(graus(10));
    expect(ELEV_CIDADE_MIN).toBeGreaterThanOrEqual(graus(3));
    expect(ELEV_CASA_MIN).toBeCloseTo(graus(24));
    expect(ELEV_CIDADE_MAX).toBeGreaterThan(ELEV_BAIXA);
  });

  it('de cima, tudo como antes; bem baixa, chega mais perto e olha mais longe', () => {
    expect(vistaBaixa(graus(50))).toBe(0);
    expect(vistaBaixa(ELEV_BAIXA)).toBe(0);
    expect(vistaBaixa(ELEV_CIDADE_MIN)).toBe(1);
    expect(pertoQuandoBaixa(graus(50))).toBe(1);
    expect(pertoQuandoBaixa(ELEV_CIDADE_MIN)).toBeCloseTo(0.7);
    expect(alcanceDaVista(graus(50))).toEqual({ frente: 16, nevoaPerto: 34, nevoaLonge: 72 });
    const baixa = alcanceDaVista(ELEV_CIDADE_MIN);
    expect(baixa.frente).toBeGreaterThan(16);
    expect(baixa.nevoaLonge).toBeGreaterThan(72);
    // a cidade montada para a frente chega até a névoa (o que fica além nem aparece)
    const j = janelaDaVista(100, 100, 0, 40, baixa.frente);
    expect(100 - j.y0).toBeGreaterThanOrEqual(baixa.nevoaLonge - 30);
    // e não cresce sem fim (o celular)
    expect(baixa.nevoaLonge).toBeLessThanOrEqual(100);
  });

  it('não entra no chão: com um paredão atrás, sobe até passar por cima', () => {
    const plano = () => 0;
    expect(alturaLivre(plano, 0, 0.9, 0, 0, graus(9), 20)).toBeCloseTo(graus(9));
    // um patamar de 4 de altura a partir de 6 quadradinhos atrás (a câmera fica no sul: z maior)
    const paredao = (_x: number, z: number) => (z > 6 ? 4 : 0);
    const e = alturaLivre(paredao, 0, 0.9, 0, 0, graus(9), 20);
    expect(e).toBeGreaterThan(graus(9));
    for (let t = 1.5; t <= 20; t += 0.5) expect(paredao(0, Math.cos(e) * t) + 0.6).toBeLessThanOrEqual(0.9 + Math.sin(e) * t + 1e-9);
  });

  it('não atravessa prédio: bate longe, chega mais perto; bate perto, sobe', () => {
    const dist = () => 20;
    expect(bracoDaCamera(() => Infinity, 0.2, dist)).toEqual({ elev: 0.2, frac: 1 });
    const longe = bracoDaCamera(() => 15, 0.2, dist);
    expect(longe.elev).toBe(0.2);
    expect(longe.frac).toBeCloseTo((15 - 0.4) / 20);
    // o prédio logo atrás, até 0,6 de inclinação; acima disso, passa por cima
    const perto = bracoDaCamera((e) => (e < 0.6 ? 3 : Infinity), 0.2, dist);
    expect(perto.elev).toBeGreaterThanOrEqual(0.6);
    expect(perto.frac).toBe(1);
  });

  it('bem baixa, levanta o olhar (ele mais embaixo na tela); de cima, nada', () => {
    expect(olharParaCima(0, 1, 28)).toBe(0);
    expect(olharParaCima(1, 1, 28)).toBeGreaterThan(0);
    // no celular deitado (a parte de baixo escondida) ela levanta menos
    expect(olharParaCima(1, 0.7, 28)).toBeLessThan(olharParaCima(1, 1, 28));
  });
});

describe('onde está o meu baú (16/12, "onde estão os baús")', () => {
  const ro = romaNova();
  const UM_DE_CADA = [...new Map(DA_MOCHILA.map((o) => [bolsinhoDe(o.id), o.id])).values()];

  it('cada gladiador tem o baú no quarto de cima da casa dele', () => {
    for (const h of HEROIS) {
      const b = ondeFicaOBau(ro, h);
      expect(b, h).not.toBeNull();
      expect(b!.andar).toBe(`sala:casa-quarto-${h}-1`);
    }
  });

  it('o mapa marca SEU BAÚ: no quarto, em cima do baú; no térreo, na escada; na rua, na porta da casa', () => {
    for (const h of HEROIS) {
      const b = ondeFicaOBau(ro, h)!;
      const noQuarto = marcaDoBau(ro, h, b.andar);
      expect(noQuarto).toEqual({ x: b.x + 0.5, y: b.y + 0.5, rotulo: 'SEU BAÚ' });
      const terreo = marcaDoBau(ro, h, `sala:casa-quarto-${h}`);
      expect(terreo?.rotulo, h).toBe('SEU BAÚ: SUBA');
      const rua = marcaDoBau(ro, h, 'rua');
      expect(rua?.rotulo).toBe('SEU BAÚ');
      // na porta da casa dele, no Ludus
      const casa = ro.predios.find((p) => p.id === `quarto-${h}`)!;
      expect(rua!.x).toBeGreaterThanOrEqual(casa.x - 1);
      expect(rua!.x).toBeLessThanOrEqual(casa.x + casa.w + 1);
      expect(marcaDoBau(ro, h, 'sala:casa-quarto-cassius-1')?.rotulo === 'SEU BAÚ').toBe(h === 'cassius');
    }
  });

  it('o baú dele brilha até a primeira vez que abre, e de novo com a mochila quase cheia; o dos outros, não', () => {
    const b = ondeFicaOBau(ro, 'octavius')!;
    const c = ro.coisas.find((q) => q.bauDe === 'octavius')!;
    expect(bauBrilha(c, NADA, 'octavius')).toBe(true);
    expect(bauBrilha(c, NADA, 'cassius')).toBe(false);
    expect(bauBrilha(c, abriuOBau(NADA), 'octavius')).toBe(false);
    expect(bauBrilha(c, { ...abriuOBau(NADA), tem: UM_DE_CADA.slice(0, ESPACOS_DA_MOCHILA - 1) }, 'octavius')).toBe(true);
    // na cena: entrando no quarto (do outro lado), já brilha
    const s = { andar: b.andar as never, x: b.x + 4.5, y: b.y + 0.5, relogio: 0, achados: [], quem: 'octavius' as const };
    expect(brilhosPerto(ro, s, NADA).some((l) => l.id === c.id)).toBe(true);
    expect(brilhosPerto(ro, { ...s, quem: 'helios' }, NADA).some((l) => l.id === c.id)).toBe(false);
  });

  it('o Brutus diz onde fica o baú desde o começo, até a primeira vez que abre', () => {
    const l = lembreteDoBau(NADA, 'helios');
    expect(l).toHaveLength(1);
    expect(l[0]!.quem).toBe('Brutus');
    expect(l[0]!.texto).toContain('casa do Helios');
    expect(l[0]!.texto).toContain('andar de cima');
    expect(l[0]!.texto).toContain('SEU BAÚ');
    expect(lembreteDoBau(abriuOBau(NADA), 'helios')).toEqual([]);
    // a lista de sempre (pedidosAtivos) não muda: sem pedido, nada
    expect(pedidosAtivos(NADA)).toEqual([]);
  });

  it('nada de palavra proibida nem emoji no texto novo', () => {
    const t = lembreteDoBau(NADA, 'cassius')[0]!.texto + JSON.stringify(marcaDoBau(ro, 'cassius', 'rua'));
    expect(t.toLowerCase()).not.toContain('subura');
    expect(/\p{Extended_Pictographic}/u.test(t)).toBe(false);
  });
});
