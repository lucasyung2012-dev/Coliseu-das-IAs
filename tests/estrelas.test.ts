import { describe, expect, it } from 'vitest';
import { ACEL, CEU, COMPRIMENTO, MIRA, NOITE, ROCHA_LARGURA, alvo, dif, novaRota, novoJogo, passo, trechoDe, type Jogo } from '@/game/historia/minigames/estrelas';

const DT = 1 / 60;

/** Para onde a proa pode ir sem bater nas rochas que estão chegando (o rumo seguro mais perto da estrela). */
function rumoSeguro(j: Jogo, folga = 3): number {
  const est = alvo(j);
  const tr = trechoDe(j);
  const perto = tr.rochas.filter((r, k) => !j.rochasFeitas.includes(k) && r.p > j.p && r.p - j.p < 4.5);
  if (!perto.length) return est.az;
  const bloqueia = (d: number) => perto.some((r) => Math.abs(d - r.desvio) < ROCHA_LARGURA + 1);
  const candidatos = [0, ...perto.flatMap((r) => [r.desvio - ROCHA_LARGURA - folga, r.desvio + ROCHA_LARGURA + folga])].filter((d) => !bloqueia(d));
  candidatos.sort((a, b) => Math.abs(a) - Math.abs(b));
  return est.az + candidatos[0]!;
}

/** Vira para o rumo, soltando o leme antes (o navio continua girando um pouco depois de soltar). */
function virarPara(j: Jogo, quero: number): number {
  const e = dif(quero, j.rumo);
  const freia = (j.giro * j.giro) / (2 * ACEL);
  if (Math.abs(e) < 1 || (Math.sign(e) === Math.sign(j.giro) && Math.abs(e) <= freia)) return 0;
  return Math.sign(e);
}

function viagem(semente: number, bot: (j: Jogo, mem: Record<string, number>) => number) {
  let j = novoJogo(semente);
  const mem: Record<string, number> = {};
  let bateu = 0;
  for (let k = 0; k < 60 * 200 && !j.fim; k++) {
    j = passo(j, { leme: bot(j, mem), sinal: false }, DT);
    if (j.avisos.some((a) => a.tipo === 'bateu' && a.t === j.t)) bateu++;
  }
  return { j, bateu };
}

describe('Rota de Óstia', () => {
  it('cada viagem tem estrelas diferentes e bem separadas; muda com a semente', () => {
    const a = novaRota(1);
    const b = novaRota(2);
    expect(a.map((t) => t.estrela)).not.toEqual(b.map((t) => t.estrela));
    for (const s of [1, 2, 3, 4, 5]) {
      const r = novaRota(s);
      expect(new Set(r.map((t) => t.estrela)).size).toBe(r.length);
      let ultimo = 0;
      for (const t of r) {
        expect(CEU[t.estrela]).toBeTruthy();
        expect(Math.abs(dif(CEU[t.estrela]!.az, ultimo))).toBeGreaterThanOrEqual(45);
        ultimo = CEU[t.estrela]!.az;
        for (const ro of t.rochas) expect(ro.p).toBeLessThan(COMPRIMENTO);
      }
    }
  });

  it('as rochas são mais largas que a mira: uma rocha na rota obriga a sair dela', () => {
    expect(ROCHA_LARGURA).toBeGreaterThan(MIRA + 2);
  });

  it('o piloto atento (lembra a estrela e escolhe o vão) chega a Óstia antes do sol, sem bater', () => {
    for (const s of [1, 7, 42, 99, 123, 2024]) {
      const { j, bateu } = viagem(s, (j) => virarPara(j, rumoSeguro(j)));
      expect(j.fim).toBe('chegou');
      expect(bateu).toBe(0);
      expect(j.t).toBeLessThan(NOITE * 0.85);
    }
  });

  it('quem segue reto para a estrela e nunca desvia afunda', () => {
    for (const s of [1, 7, 42]) {
      const { j } = viagem(s, (j) => virarPara(j, alvo(j).az));
      expect(j.fim).toBe('afundou');
    }
  });

  it('ficar na beira da rota não escapa das rochas', () => {
    for (const s of [1, 7, 42, 99]) {
      const { j } = viagem(s, (j) => virarPara(j, alvo(j).az + MIRA + 2));
      expect(j.fim).not.toBe('chegou');
    }
  });

  it('quem não decora a estrela (gira até o navio acelerar) não chega antes do sol', () => {
    for (const s of [1, 7, 42, 99]) {
      // varre o céu para a direita; para quando a velocidade está subindo, volta a varrer quando cai
      const { j } = viagem(s, (j, m) => {
        const subindo = j.v > (m.v ?? 0) + 0.0005;
        m.v = j.v;
        return subindo && j.v > 1.2 ? 0 : 1;
      });
      expect(j.fim).not.toBe('chegou');
    }
  });

  it('o sinal só volta depois da recarga', () => {
    let j = novoJogo(5);
    const pronto = j.prontoEm;
    j = passo(j, { leme: 0, sinal: true }, 0.1);
    expect(j.prontoEm).toBe(pronto);
  });

  it('dif dá a menor volta', () => {
    expect(dif(170, -170)).toBe(-20);
    expect(dif(-170, 170)).toBe(20);
  });

  it('um piloto de verdade (lembra a estrela com erro de uns 4 graus, vê as rochas 0,5 s atrasado) chega quase sempre', () => {
    let chegou = 0;
    for (let s = 1; s <= 20; s++) {
      let rnd = s * 7907;
      const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
      const erro: number[] = [0, 1, 2, 3].map(() => (r() * 2 - 1) * 4);
      const hist: Jogo[] = [];
      const { j } = viagem(s, (j) => {
        hist.push(j);
        const visto = hist.length > 30 ? hist[hist.length - 31]! : hist[0]!;
        const quero = visto.trecho === j.trecho ? rumoSeguro({ ...j, p: visto.p, rochasFeitas: j.rochasFeitas }, 4) : alvo(j).az;
        return virarPara(j, quero + erro[j.trecho]!);
      });
      if (j.fim === 'chegou') chegou++;
    }
    expect(chegou).toBeGreaterThanOrEqual(16);
  });
});
