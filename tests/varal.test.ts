import { describe, expect, it } from 'vitest';
import { ACABA, ANDA, ANDA_PANO, FIRME, FORTE, SEGURA, SEGURA_ANDANDO, VELA, VIDAS, ZONA_GATO, bandeira, cordaAtual, empurrao, gato, novoJogo, panoEm, passo, ventoEm, type Entrada, type Jogo } from '@/game/historia/minigames/varal';

const DT = 1 / 60;

/** Leva o corpo (pose) até `alvo`, segurando o lado certo (ou soltando quando já chegou). */
function rumo(pose: number, alvo: number): -1 | 0 | 1 {
  if (alvo > pose + 0.06) return 1;
  if (alvo < pose - 0.06) return -1;
  return Math.abs(alvo) > 0.5 ? (Math.sign(alvo) as -1 | 1) : 0;
}

/** O equilibrista atento: inclina contra a rajada um pouco antes de ela chegar, espera o lençol e o gato. */
function esperto(pre = true) {
  let fimUltima = -99;
  return (j: Jogo): Entrada => {
    if (j.caindo || j.noTelhado > 0) return { lado: 0, andar: false };
    const c = cordaAtual(j);
    const b = bandeira(j);
    if (b && b.falta < 0) fimUltima = j.tc + b.falta + b.dur;
    const pano = panoEm(c, j.x);
    const mult = pano ? VELA : 1; // (só andando)
    // rajada forte chegando (ou soprando): para e firma os pés
    const parar = !!b && b.forca >= FORTE && b.falta < 0.5;
    let alvo = -1.4 * j.th - 0.9 * j.w;
    if (pre && b && b.falta < 0.4) alvo += -b.lado * Math.min(1, (b.forca * (parar ? FIRME : mult)) / (parar ? SEGURA : SEGURA_ANDANDO));
    else if (!pre) alvo += (-ventoEm(j.rajadas, j.tc) * (parar ? FIRME : mult)) / (parar ? SEGURA : SEGURA_ANDANDO);
    alvo = Math.max(-1, Math.min(1, alvo));
    const lado = rumo(j.pose, alvo);
    let andar = Math.abs(j.th) < 0.5 && !parar;
    const prox = c.panos.find((p) => p.tipo === 'lencol' && p.x - p.w / 2 - 0.15 > j.x - 0.01);
    if (prox && !pano && prox.x - prox.w / 2 - 0.15 - j.x < 0.35) {
      const logoDepois = !b && j.tc - fimUltima < 1.2 && j.tc - fimUltima > 0.1;
      if (!logoDepois) andar = false;
    }
    if (c.gato && j.x < c.L - ZONA_GATO && c.L - ZONA_GATO - j.x < 0.35) {
      const g = gato(j);
      const tempo = (ZONA_GATO + 0.5) / ANDA + 0.3;
      if (!(g.fase === 'espera' && g.proximo - j.tc > tempo) && !(g.fase === 'bote' && g.p > 0.95)) andar = false;
    }
    return { lado, andar };
  };
}

/**
 * Gente de verdade: vê tudo (o balanço e a bandeira) com meio segundo de atraso, erra um pouco a hora
 * de inclinar (`lead` ± `erro`), para na bandeira comprida, espera o lençol e o gato. `lead` < 0: não
 * usa a bandeira para inclinar, só para parar (inclina depois que a rajada já bateu).
 */
function humano(semente: number, o: { lead?: number; erro?: number; atraso?: number } = {}) {
  const lead = o.lead ?? 0.5;
  const erro = o.erro ?? 0.25;
  const atraso = Math.round((o.atraso ?? 0.5) / DT);
  const hist: Jogo[] = [];
  let x = semente * 7919 + 13;
  const acaso = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  let leadAgora = lead;
  let qual = -1;
  return (j: Jogo): Entrada => {
    hist.push(j);
    if (hist.length > 60) hist.shift();
    const v = hist[Math.max(0, hist.length - 1 - atraso)]!;
    if (j.caindo || j.noTelhado > 0 || v.caindo || v.noTelhado > 0 || v.corda !== j.corda) return { lado: 0, andar: false };
    const c = cordaAtual(v);
    const prev = v.th + v.w * 0.4 + (acaso() - 0.5) * 0.15;
    let lado: -1 | 0 | 1 = prev > 0.12 ? -1 : prev < -0.12 ? 1 : 0;
    let andar = Math.abs(v.th) < 0.5;
    const b = bandeira(v);
    if (b) {
      const chega = v.tc + b.falta;
      if (chega !== qual) {
        qual = chega;
        leadAgora = lead + (acaso() * 2 - 1) * erro;
      }
      const falta = b.falta - atraso * DT; // quanto falta de verdade (o que ele estima)
      if (b.forca >= FORTE && falta < 1.2) andar = false;
      if (falta < leadAgora && !(v.th * -b.lado > 0.5)) lado = -b.lado as -1 | 1;
      if (panoEm(c, j.x + 0.25) && !panoEm(c, j.x) && falta < 2.2) andar = false;
    }
    if (c.gato) {
      const g = gato(v);
      const zona = c.L - ZONA_GATO;
      if (j.x < zona && j.x > zona - 0.4 && (g.fase !== 'espera' || g.proximo - j.tc < (c.L - j.x) / ANDA + 0.3)) andar = false;
    }
    return { lado, andar };
  };
}

/** Não olha a bandeira: só inclina contra o vento (e para, se for forte) `atraso` s depois de sentir. */
function soSente(atraso: number) {
  const hist: Jogo[] = [];
  const n = Math.round(atraso / DT);
  return (j: Jogo): Entrada => {
    hist.push(j);
    if (hist.length > 60) hist.shift();
    const v = hist[Math.max(0, hist.length - 1 - n)]!;
    const bal = hist[Math.max(0, hist.length - 1 - Math.round(0.25 / DT))]!;
    if (j.caindo || j.noTelhado > 0) return { lado: 0, andar: false };
    const prev = bal.th + bal.w * 0.4;
    let lado: -1 | 0 | 1 = prev > 0.12 ? -1 : prev < -0.12 ? 1 : 0;
    const vento = v.corda === j.corda ? ventoEm(v.rajadas, v.tc) : 0;
    if (Math.abs(vento) > 0.3) lado = vento > 0 ? -1 : 1;
    return { lado, andar: Math.abs(vento) < FORTE * 0.9 && Math.abs(bal.th) < 0.5 };
  };
}

/** Só reage: inclina contra o lado para onde está pendendo, e anda sempre. */
const reage = (j: Jogo): Entrada => ({ lado: j.th > 0.04 ? -1 : j.th < -0.04 ? 1 : 0, andar: true });

function rodar(semente: number, bot: (j: Jogo) => Entrada, max = 300) {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * max && !j.fim; k++) j = passo(j, bot(j), DT);
  return j;
}

describe('O Varal do Vento', () => {
  it('quem lê a bandeira e espera o lençol e o gato atravessa os quatro varais (várias noites)', () => {
    let vidas = 0;
    let tempo = 0;
    for (let s = 1; s <= 12; s++) {
      const j = rodar(s, esperto());
      expect(j.fim, `semente ${s}`).toBe('ganhou');
      vidas += j.vidas;
      tempo += j.t;
    }
    expect(vidas).toBeGreaterThanOrEqual(12 * VIDAS - 2);
    expect(tempo / 12).toBeGreaterThan(35);
    expect(tempo / 12).toBeLessThan(100);
  });

  it('gente de verdade (tudo com meio segundo de atraso, errando um pouco a hora) atravessa na maioria das noites', () => {
    let ganhou = 0;
    for (let s = 1; s <= 12; s++) if (rodar(s, humano(s)).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(10);
  });

  it('inclinar contra o vento cedo (0,2 a 1,2 s antes) dá certo: o corpo nunca segura mais do que a rajada empurra', () => {
    for (const lead of [0.2, 0.8, 1.2]) {
      let ganhou = 0;
      for (let s = 1; s <= 10; s++) if (rodar(s, humano(s, { lead, erro: 0 })).fim === 'ganhou') ganhou++;
      expect(ganhou, `lead ${lead}`).toBeGreaterThanOrEqual(8);
    }
    // todo inclinado contra uma rajada fraca: sobra só o puxão leve da calmaria (bem menos que a rajada)
    expect(Math.abs(empurrao(1.6, -1, true))).toBeLessThan(0.25);
    expect(Math.abs(empurrao(-2.0, 1, false))).toBeLessThan(0.25);
    expect(Math.abs(empurrao(1.6, -1, true, -0.2))).toBeLessThan(0.1); // já pendendo para lá, quase nada
    // a forte, andando, não dá para segurar; parado e firme, dá
    expect(empurrao(4.4, -1, true)).toBeGreaterThan(1.5);
    expect(Math.abs(empurrao(4.4 * FIRME, -1, false))).toBeLessThan(0.6);
  });

  it('esperar sentir o vento para inclinar (0,3 a 0,5 s depois) cai, mesmo usando a bandeira para parar', () => {
    for (const atraso of [0.3, 0.4, 0.5]) {
      let ganhou = 0;
      for (let s = 1; s <= 15; s++) if (rodar(s, soSente(atraso)).fim === 'ganhou') ganhou++;
      expect(ganhou, `só sente ${atraso}`).toBe(0);
    }
    let ganhou = 0;
    for (let s = 1; s <= 15; s++) if (rodar(s, humano(s, { lead: -0.3, erro: 0 })).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeLessThanOrEqual(3);
  });

  it('TENTAR DE NOVO recomeça no varal em que caiu, com os corações cheios', () => {
    const j = novoJogo(7, 2);
    expect(j.corda).toBe(2);
    expect(j.vidas).toBe(VIDAS);
    expect(j.x).toBe(0);
    expect(novoJogo(7, 9).corda).toBe(3);
  });

  it('só reagir ao balanço (sem olhar a bandeira: anda na rajada forte, no lençol, no bote do gato) cai', () => {
    let perdeu = 0;
    for (let s = 1; s <= 12; s++) {
      const j = rodar(s, reage);
      if (j.fim === 'perdeu') perdeu++;
      expect(j.vidas).toBeLessThanOrEqual(1);
    }
    expect(perdeu).toBeGreaterThanOrEqual(9);
  });

  it('sem olhar a bandeira não dá: reagir ao balanço (0,3-0,4 s depois) e parar quando pende cai, mesmo em três tentativas', () => {
    for (const atraso of [18, 24]) {
      let ganhou = 0;
      for (let s = 1; s <= 30; s++) {
        for (let tent = 0; tent < 3; tent++) {
          const hist: Jogo[] = [];
          const bot = (j: Jogo): Entrada => {
            hist.push(j);
            const v = hist[Math.max(0, hist.length - 1 - atraso)]!;
            const pende = Math.abs(v.th) > 0.2;
            return { lado: pende ? (v.th > 0 ? -1 : 1) : 0, andar: !pende };
          };
          if (rodar(s * 100 + tent, bot).fim === 'ganhou') {
            ganhou++;
            break;
          }
        }
      }
      expect(ganhou, `atraso ${atraso}`).toBeLessThanOrEqual(3);
    }
  });

  it('parar firma os pés aos poucos: parar quando a rajada já bateu é tarde', () => {
    let j = novoJogo(1);
    j = passo(j, { lado: 0, andar: true }, DT);
    expect(j.firme).toBe(0);
    for (let k = 0; k < 12; k++) j = passo(j, { lado: 0, andar: false }, DT);
    expect(j.firme).toBeGreaterThan(0.1);
    expect(j.firme).toBeLessThan(0.5);
    for (let k = 0; k < 60; k++) j = passo(j, { lado: 0, andar: false }, DT);
    expect(j.firme).toBe(1);
  });

  it('só andar, sem inclinar: o vento derruba', () => {
    for (let s = 1; s <= 3; s++) expect(rodar(s, () => ({ lado: 0, andar: true })).fim).toBe('perdeu');
  });

  it('apertar sem parar (esquerda e direita trocando) cai', () => {
    for (let s = 1; s <= 4; s++) {
      let k = 0;
      expect(rodar(s, () => ({ lado: Math.floor(k++ / 12) % 2 ? 1 : -1, andar: true })).fim).toBe('perdeu');
    }
  });

  it('a bandeira avisa antes, e cada noite tem outros ventos', () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(a.rajadas[0]!.t).not.toBe(b.rajadas[0]!.t);
    const r = a.rajadas[0]!;
    expect(bandeira({ rajadas: a.rajadas, tc: r.t - 2.5 })).toBeNull();
    expect(bandeira({ rajadas: a.rajadas, tc: r.t - 1 })?.lado).toBe(r.lado);
    // e cai um pouco antes de a rajada acabar (hora de soltar)
    expect(bandeira({ rajadas: a.rajadas, tc: r.t + r.dur - ACABA + 0.05 })).toBeNull();
  });

  it('o gato derruba quem está na ponta na hora do bote', () => {
    let j = novoJogo(5);
    while (j.corda < 3) j = passo({ ...j, x: cordaAtual(j).L - 0.001, th: 0, w: 0 }, { lado: 0, andar: true }, DT);
    const c = cordaAtual(j);
    expect(c.gato).toBe(true);
    j = { ...j, x: c.L - 0.5, tc: j.botes[0]! - 0.01, rajadas: [] };
    const v = j.vidas;
    j = passo(j, { lado: 0, andar: false }, DT);
    expect(j.vidas).toBe(v - 1);
  });

  it('atravessar o lençol é devagar', () => {
    expect(ANDA_PANO).toBeLessThan(ANDA);
  });
});
