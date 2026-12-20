import { describe, expect, it } from 'vitest';
import { ANTES, DEPOIS, FASES, QUEM_INICIO, TROCA_FOLGA, VIDAS, altura, gerarBatidas, luzDe, novoJogo, passo, proximoTum, veiaEco, veias, type Jogo, type Quem } from '@/game/historia/minigames/comporta';

const DT = 1 / 60;

/** Troca quem está na alavanca para a cor do próximo TUM, um tempo de reação depois do TUM anterior. */
function trocaQuemVe(reacao = 0.3) {
  return (j: Jogo): Quem | null => {
    const p = proximoTum(j);
    if (!p || p.quem === j.naAlavanca) return null;
    const ant = j.batidas.filter((b) => b.tipo !== 'eco' && b.t < p.t).pop();
    return !ant || j.t >= ant.t + reacao ? p.quem : null;
  };
}

function rodar(semente: number, bot: (j: Jogo) => boolean, fase = 0, max = 300, troca: (j: Jogo) => Quem | null = trocaQuemVe()) {
  let j = novoJogo(semente, fase);
  for (let k = 0; k < 60 * max && !j.fim; k++) j = passo(j, bot(j), DT, troca(j));
  return j;
}

/** Sabe tudo: puxa em cada TUM de verdade, um pouquinho antes. */
function esperto() {
  let feito = -1;
  return (j: Jogo) => {
    const b = j.batidas.find((x) => x.tipo === 'tum' && !x.usada && x.t - 0.03 <= j.t && x.t !== feito);
    if (b && j.t <= b.t) {
      feito = b.t;
      return true;
    }
    return false;
  };
}

/**
 * Gente de verdade: olha a luz correndo pelas veias (precisa ver uns 0,3 s dela andando para saber a
 * velocidade; se ela para, espera voltar a andar e olha de novo), puxa quando acha que ela vai chegar,
 * erra o tempo um pouco (desvio de ~0,07 s), às vezes se distrai (puxa atrasado ou cedo demais) e de
 * vez em quando cai no eco.
 */
function humano(semente: number) {
  let x = semente * 7919 + 17;
  const acaso = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const ruido = () => (acaso() + acaso() + acaso() + acaso() - 2) * 0.12; // desvio ~0,07 s
  let decidida = -1;
  let em: number | null = null;
  let ultEco = -1;
  return (j: Jogo) => {
    const p = j.batidas.find((b) => b.tipo === 'tum' && !b.usada && b.t > j.t - 0.1);
    if (p && p.t !== decidida) {
      const ini = p.t - p.enche;
      const anda = p.enche - p.parada;
      const viu = (p.parada ? ini + anda * 0.5 + p.parada : ini) + 0.3; // leu a velocidade
      if (j.t >= viu) {
        decidida = p.t;
        const d = acaso();
        em = d < 0.03 ? p.t + 0.25 : d < 0.05 ? p.t - 0.35 : p.t - 0.03 + ruido();
        if (em < j.t) em = j.t;
      }
    }
    const eco = j.batidas.find((b) => b.tipo === 'eco' && b.t <= j.t && b.t > j.t - DT * 1.5);
    if (eco && eco.t !== ultEco) {
      ultEco = eco.t;
      if (acaso() < 0.02) return true;
    }
    if (em !== null && j.t >= em) {
      em = null;
      return true;
    }
    return false;
  };
}

/** Reage quando a luz COMEÇA a correr (sem ler a velocidade), com um atraso fixo de quem reage. */
function reageAoComeco(atraso: number) {
  let armado = false;
  const fila: number[] = [];
  return (j: Jogo) => {
    const v = veias(j);
    if (v.luz > 0 && !v.apagada && !armado) {
      armado = true;
      fila.push(j.t + atraso);
    }
    if (v.luz === 0) armado = false;
    if (fila.length && j.t >= fila[0]!) {
      fila.shift();
      return true;
    }
    return false;
  };
}

describe('A Comporta do TUM', () => {
  it('quem puxa em cada TUM (e não no eco) abre a comporta sem perder coração, em 50-70 s', () => {
    for (let s = 1; s <= 10; s++) {
      const j = rodar(s, esperto());
      expect(j.fim, `semente ${s}`).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
      expect(altura(j)).toBe(1);
      expect(j.t).toBeGreaterThan(50);
      expect(j.t).toBeLessThan(72);
    }
  });

  it('gente de verdade (lê a luz, erra um pouco, se distrai às vezes) abre em até 3 tentativas, voltando da parte em que parou', () => {
    let ganhou = 0;
    let primeira = 0;
    for (let s = 1; s <= 20; s++) {
      let fase = 0;
      for (let tent = 0; tent < 3; tent++) {
        const j = rodar(s * 31 + tent, humano(s * 7 + tent), fase);
        if (j.fim === 'ganhou') {
          ganhou++;
          if (tent === 0) primeira++;
          break;
        }
        fase = j.fase;
      }
    }
    expect(ganhou).toBeGreaterThanOrEqual(18);
    expect(primeira).toBeGreaterThanOrEqual(10);
  });

  it('reagir quando a luz começa (0,35 a 0,6 s depois), sem ler a velocidade, não passa da primeira parte', () => {
    for (const atraso of [0.35, 0.45, 0.5, 0.6])
      for (let s = 1; s <= 8; s++) {
        const j = rodar(s, reageAoComeco(atraso));
        expect(j.fim, `atraso ${atraso} semente ${s}`).toBe('perdeu');
        expect(j.fase).toBe(0);
      }
  });

  it('a velocidade da luz muda de uma batida para a outra (não dá para contar o tempo)', () => {
    const bs = gerarBatidas(FASES[3]!, 0, 5).filter((b) => b.tipo !== 'eco');
    for (let k = 1; k < bs.length; k++) expect(Math.abs(bs[k]!.enche - bs[k]!.parada - (bs[k - 1]!.enche - bs[k - 1]!.parada))).toBeGreaterThan(0.1);
    const enches = bs.map((b) => b.enche - b.parada);
    expect(Math.max(...enches) - Math.min(...enches)).toBeGreaterThan(0.5);
  });

  it('seguir o compasso de ouvido (o intervalo das duas últimas batidas) escapa', () => {
    for (let s = 1; s <= 5; s++) {
      let k0 = -1;
      const bot = (j: Jogo) => {
        const u = j.batidas.filter((b) => b.tipo === 'tum' && b.t <= j.t).slice(-2);
        if (u.length < 2) return false;
        const em = u[1]!.t + (u[1]!.t - u[0]!.t) - 0.02;
        if (k0 !== u[1]!.t && j.t >= em) {
          k0 = u[1]!.t;
          return true;
        }
        return false;
      };
      expect(rodar(s, bot).fim).toBe('perdeu');
    }
  });

  it('puxar sem parar escapa', () => {
    let k = 0;
    expect(rodar(1, () => k++ % 6 === 0).fim).toBe('perdeu');
  });

  it('puxar num ritmo fixo (sem acompanhar a luz) escapa ou deixa a água vencer', () => {
    for (const p of [0.9, 1.1, 1.3]) {
      let k = 0;
      const passos = Math.round(p * 60);
      expect(rodar(2, () => k++ % passos === 0).fim).toBe('perdeu');
    }
  });

  it('puxar quando ouve qualquer batida (TUM ou eco) escapa no eco', () => {
    for (let s = 1; s <= 5; s++) {
      const ouvidas: number[] = [];
      const bot = (j: Jogo) => {
        for (const a of j.avisos) if ((a.tipo === 'tum' || a.tipo === 'eco') && !ouvidas.includes(a.t)) ouvidas.push(a.t);
        return ouvidas.some((t) => Math.abs(j.t - (t + 0.18)) < DT / 2);
      };
      expect(rodar(s, bot).fim).toBe('perdeu');
    }
  });

  it('não fazer nada: a água sobe a cada TUM perdido e vence a comporta', () => {
    let j = novoJogo(3);
    let maxDeixou = 0;
    while (!j.fim && j.t < 120) {
      j = passo(j, false, DT);
      maxDeixou = Math.max(maxDeixou, j.deixou);
    }
    expect(maxDeixou).toBe(3);
    expect(j.fim).toBe('perdeu');
  });

  it('o toque vale um pouco antes e bem em cima do TUM; logo depois não conta, mas não escapa', () => {
    expect(ANTES).toBeGreaterThan(DEPOIS);
    const j = novoJogo(4);
    const b = j.batidas.find((x) => x.tipo === 'tum')!;
    expect(passo({ ...j, t: b.t - 0.1 }, true, DT).progresso).toBe(1);
    const tarde = passo({ ...j, t: b.t + 0.2 }, true, DT);
    expect(tarde.vidas).toBe(VIDAS);
    expect(tarde.progresso).toBe(0);
    expect(passo({ ...j, t: b.t - 0.3 }, true, DT).vidas).toBe(VIDAS - 1);
  });

  it('a luz chega no coração bem no TUM; no tropeço ela para no meio; o eco tem a sua veia falsa', () => {
    const f3 = gerarBatidas(FASES[3]!, 0, 3);
    const tum = f3.find((b) => b.tipo === 'tum' && !b.parada)!;
    expect(luzDe(tum, tum.t - tum.enche)).toBe(0);
    expect(luzDe(tum, tum.t)).toBe(1);
    const tr = f3.find((b) => b.parada > 0)!;
    const ini = tr.t - tr.enche;
    const meio = ini + (tr.enche - tr.parada) * 0.5;
    expect(luzDe(tr, meio + tr.parada * 0.5)).toBeCloseTo(0.5);
    expect(veias({ batidas: f3, t: meio + 0.05 }).parada).toBe(true);
    const eco = f3.find((b) => b.tipo === 'eco')!;
    expect(veiaEco({ batidas: f3, t: eco.t - 0.01 }).luz).toBeGreaterThan(0.9);
  });

  it('cada tentativa tem outro compasso; falta e tropeço aparecem só nas partes de cima', () => {
    expect(FASES.length).toBe(4);
    expect(JSON.stringify(gerarBatidas(FASES[2]!, 0, 1))).not.toBe(JSON.stringify(gerarBatidas(FASES[2]!, 0, 2)));
    expect(gerarBatidas(FASES[0]!, 0, 1).some((b) => b.tipo === 'falta' || b.parada > 0)).toBe(false);
    const f3 = gerarBatidas(FASES[3]!, 0, 3);
    expect(f3.some((b) => b.tipo === 'falta')).toBe(true);
    expect(f3.some((b) => b.parada > 0)).toBe(true);
    expect(f3.some((b) => b.tipo === 'eco')).toBe(true);
  });

  it('a alavanca a três: cada TUM tem a cor de um herói, a cor fica uns TUM e muda com tempo para trocar', () => {
    for (let s = 1; s <= 10; s++)
      for (const f of FASES) {
        const bs = gerarBatidas(f, 0, s).filter((b) => b.tipo === 'tum');
        expect(bs[0]!.quem).toBe(QUEM_INICIO);
        expect(new Set(bs.map((b) => b.quem)).size).toBe(3);
        for (let k = 1; k < bs.length; k++) if (bs[k]!.quem !== bs[k - 1]!.quem) expect(bs[k]!.t - bs[k - 1]!.t).toBeGreaterThanOrEqual(TROCA_FOLGA - 1e-9);
      }
  });

  it('quem nunca troca de herói não abre a comporta (mesmo puxando em cada TUM)', () => {
    for (let s = 1; s <= 8; s++) expect(rodar(s, esperto(), 0, 300, () => null).fim, `semente ${s}`).toBe('perdeu');
  });

  it('puxar com o herói errado escapa e perde um coração; trocando, o puxão espera ele chegar', () => {
    const j = novoJogo(4);
    const b = j.batidas.find((x) => x.tipo === 'tum')!;
    const outro = ((b.quem + 1) % 3) as Quem;
    const errado = passo({ ...j, t: b.t - 0.05, naAlavanca: outro }, true, DT);
    expect(errado.vidas).toBe(VIDAS - 1);
    expect(errado.avisos.some((a) => a.tipo === 'errado')).toBe(true);
    // trocou agora: o puxão logo em seguida não sai (nem erra)
    const trocando = passo({ ...j, t: b.t - 0.05, naAlavanca: outro }, true, DT, b.quem);
    expect(trocando.naAlavanca).toBe(b.quem);
    expect(trocando.vidas).toBe(VIDAS);
    expect(trocando.progresso).toBe(0);
  });
});
