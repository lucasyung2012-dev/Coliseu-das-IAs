import { describe, expect, it } from "vitest";
import {
  COMECO,
  MARCAS,
  PRECISA,
  RODA,
  luaCoberta,
  luz,
  novoJogo,
  passo,
  posLua,
  type Entrada,
  type Jogo,
} from "@/game/historia/minigames/rodasol";

const DT = 1 / 30;
const GRAU = Math.PI / 180;
const ang = (x: number, y: number) => Math.atan2(y, x);
/** A face que manda a luz de `de` para `para`, num espelho em (x, y): a bissetriz das duas direções. */
function bissetriz(
  e: { x: number; y: number },
  de: { x: number; y: number },
  para: { x: number; y: number },
) {
  const a = { x: de.x - e.x, y: de.y - e.y };
  const b = { x: para.x - e.x, y: para.y - e.y };
  const ma = Math.hypot(a.x, a.y);
  const mb = Math.hypot(b.x, b.y);
  return ang(a.x / ma + b.x / mb, a.y / ma + b.y / mb);
}
/** O espelho pega luar agora? (testa com ele virado para a lua) */
function pegaLuar(j: Jogo, i: 0 | 1) {
  const S = posLua(j.lua);
  const e = j.espelhos[i];
  const virado = { ...e, ang: ang(S.x - e.x, S.y - e.y) };
  const esp = [...j.espelhos] as Jogo["espelhos"];
  esp[i] = virado;
  return luz({ ...j, espelhos: esp, nuvens: [] }).luar.find(
    (s) => s.espelho === i,
  )!.ok;
}

/** Quem pensa: se o espelho do pilar pega luar, manda direto na roda; senão, usa o do chão e dá a volta. */
function esperto(j: Jogo, k: number): Entrada {
  const S = posLua(j.lua);
  const [e1, e2] = j.espelhos;
  if (pegaLuar(j, 1))
    return { mirar: { espelho: 1, ang: bissetriz(e2, S, RODA) } };
  if (k % 2) return { mirar: { espelho: 1, ang: bissetriz(e2, e1, RODA) } };
  return { mirar: { espelho: 0, ang: bissetriz(e1, S, e2) } };
}
/** Só usa o espelho do pilar, direto na roda (nunca dá a volta). */
function soPilar(j: Jogo): Entrada {
  return {
    mirar: { espelho: 1, ang: bissetriz(j.espelhos[1], posLua(j.lua), RODA) },
  };
}
/** Só dá a volta (nunca usa o do pilar direto). */
function soVolta(j: Jogo, k: number): Entrada {
  const [e1, e2] = j.espelhos;
  if (k % 2) return { mirar: { espelho: 1, ang: bissetriz(e2, e1, RODA) } };
  return { mirar: { espelho: 0, ang: bissetriz(e1, posLua(j.lua), e2) } };
}

/**
 * Gente: vê o jogo com meio segundo de atraso; só mexe quando vê a luz fora da roda (ou o raio
 * apagadinho fora dela, na nuvem); cada mexida leva ~0,5 s e erra até `erro` graus para cada lado.
 * Na volta, acerta primeiro o espelho de cima e depois acompanha o do chão.
 */
function humano(seed: number, erroGraus = 3) {
  let x = (seed * 7919) % 2147483647 || 1;
  const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const hist: Jogo[] = [];
  let prox = 0;
  return (jAgora: Jogo): Entrada => {
    hist.push(jAgora);
    if (jAgora.t < prox) return {};
    prox = jAgora.t + 0.4 + r() * 0.25;
    const j = hist[Math.max(0, hist.length - 1 - Math.round(0.5 / DT))]!;
    const ok = luaCoberta(j, j.t) ? luz(j, true).roda : j.acesa;
    if (ok) return {};
    const S = posLua(j.lua);
    const [e1, e2] = j.espelhos;
    const erro = () => (r() * 2 - 1) * erroGraus * GRAU;
    if (pegaLuar(j, 1))
      return { mirar: { espelho: 1, ang: bissetriz(e2, S, RODA) + erro() } };
    // a volta: o de cima primeiro (se ainda não está mandando do chão para a roda), depois o do chão
    const d2 = e2.ang - bissetriz(e2, e1, RODA);
    if (Math.abs(Math.atan2(Math.sin(d2), Math.cos(d2))) > 4 * GRAU)
      return { mirar: { espelho: 1, ang: bissetriz(e2, e1, RODA) + erro() } };
    return { mirar: { espelho: 0, ang: bissetriz(e1, S, e2) + erro() } };
  };
}

function rodar(
  semente: number,
  bot: (j: Jogo, k: number) => Entrada,
  desde?: { parte: 0 | 1 | 2; comporta: number },
) {
  let j = novoJogo(semente, desde);
  for (let k = 0; k < 200 / DT && !j.fim; k++) j = passo(j, bot(j, k), DT);
  return j;
}
/** Até `vezes` tentativas, cada uma voltando do ponto de volta da parte em que perdeu. */
function tentativas(
  semente: number,
  criaBot: (s: number) => (j: Jogo, k: number) => Entrada,
  vezes = 3,
) {
  let desde: { parte: 0 | 1 | 2; comporta: number } | undefined;
  let tempo = 0;
  for (let v = 1; v <= vezes; v++) {
    const j = rodar(semente * 31 + v, criaBot(semente * 31 + v), desde);
    tempo += j.t;
    if (j.fim === "ganhou") return { v, tempo };
    desde =
      j.inicio.parte === j.falhou
        ? j.inicio
        : { parte: j.falhou!, comporta: MARCAS[j.falhou! - 1] ?? 0 };
  }
  return { v: 0, tempo };
}

describe("A Roda de Sol (de noite, com o luar)", () => {
  it("quem acompanha a lua e troca de espelho na hora certa abre a comporta (várias noites)", () => {
    for (let s = 1; s <= 8; s++) {
      const j = rodar(s, esperto);
      expect(j.fim).toBe("ganhou");
      expect(j.t).toBeGreaterThan(34);
    }
  });

  it("uma pessoa atenta (meio segundo de atraso, erra a mira em até 3 graus) ganha quase sempre de primeira", () => {
    let primeira = 0;
    let ate3 = 0;
    for (let s = 1; s <= 30; s++) {
      const r = tentativas(s, (q) => humano(q, 3));
      if (r.v === 1) primeira++;
      if (r.v >= 1) ate3++;
    }
    expect(primeira).toBeGreaterThanOrEqual(24);
    expect(ate3).toBe(30);
  });

  it("mesmo errando a mira em até 5 graus, com os pontos de volta, ganha em até 3 tentativas", () => {
    let ganhou = 0;
    for (let s = 1; s <= 20; s++)
      if (tentativas(s, (q) => humano(q, 5)).v >= 1) ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(17);
  });

  it("não mexer em nada: a roda nem gira, e perde na primeira parte", () => {
    const j = rodar(1, () => ({}));
    expect(j.fim).toBe("perdeu");
    expect(j.falhou).toBe(0);
    expect(j.comporta).toBe(0);
  });

  it("só o espelho do pilar não basta: com a lua alta ele fica na sombra (perde na segunda parte)", () => {
    for (let s = 1; s <= 6; s++) {
      const j = rodar(s, soPilar);
      expect(j.fim).toBe("perdeu");
      expect(j.falhou).toBe(1);
    }
  });

  it("só dar a volta também não basta (perde na primeira parte)", () => {
    for (let s = 1; s <= 6; s++) {
      const j = rodar(s, soVolta);
      expect(j.fim).toBe("perdeu");
      expect(j.falhou).toBe(0);
    }
  });

  it("o ponto de volta: a tentativa nova começa no começo da parte em que perdeu, com a comporta na marca", () => {
    const j = novoJogo(5, { parte: 1, comporta: MARCAS[0] });
    expect(j.lua).toBe(COMECO[1]);
    expect(j.comporta).toBeCloseTo(1 / 3);
    const g = rodar(5, esperto, { parte: 2, comporta: MARCAS[1] });
    expect(g.fim).toBe("ganhou");
  });

  it("deixar o espelho parado onde acertou: a lua anda e a luz escorrega", () => {
    for (let s = 1; s <= 4; s++) {
      let fixo: number | null = null;
      const j = rodar(s, (jj) => {
        if (fixo === null && jj.t > 2)
          fixo = bissetriz(jj.espelhos[1], posLua(jj.lua), RODA);
        return fixo === null
          ? soPilar(jj)
          : { mirar: { espelho: 1, ang: fixo } };
      });
      expect(j.fim).toBe("perdeu");
    }
  });

  it("girar ao acaso (ou varrer sem parar) não acende a roda o bastante", () => {
    for (let s = 1; s <= 6; s++) {
      let x = s * 7;
      const j = rodar(s, (_, k) => {
        if (k % 9) return {};
        x = (x * 9301 + 49297) % 233280;
        return {
          mirar: {
            espelho: (x % 2) as 0 | 1,
            ang: (x / 233280) * Math.PI * 2 - Math.PI,
          },
        };
      });
      expect(j.fim).toBe("perdeu");
      const v = rodar(s, (jj) => ({
        mirar: {
          espelho: (Math.floor(jj.t / 4) % 2) as 0 | 1,
          ang: Math.sin(jj.t * 3) * Math.PI,
        },
      }));
      expect(v.fim).toBe("perdeu");
    }
  });

  it("o espelho do chão não acerta a roda direto (as pedras e o pilar estão no caminho)", () => {
    const j = novoJogo(1);
    for (let s = 0.3; s < 0.56; s += 0.02) {
      const jj = { ...j, lua: s, nuvens: [] };
      const S = posLua(s);
      const e1 = { ...j.espelhos[0], ang: bissetriz(j.espelhos[0], S, RODA) };
      const e2 = { ...j.espelhos[1], ang: Math.PI / 2 };
      expect(luz({ ...jj, espelhos: [e1, e2] }).roda).toBe(false);
    }
  });

  it("nuvem na frente da lua: sem luz, mas o raio apagadinho continua; com a mira certa a roda vai no embalo", () => {
    const j0 = novoJogo(2);
    const n = j0.nuvens[0]!;
    expect(luaCoberta(j0, n.t0 + 0.1)).toBe(true);
    // gira a roda até a nuvem chegar, mirando certo
    let j = j0;
    while (j.t < n.t0 - 0.05) j = passo(j, esperto(j, 0), DT);
    const giroAntes = j.giro;
    let largado = j;
    for (let k = 0; k < 2 / DT; k++) {
      j = passo(j, esperto(j, k), DT);
      largado = passo(
        largado,
        { mirar: { espelho: 1, ang: -Math.PI / 2 } },
        DT,
      );
    }
    expect(luz(j).trechos.length).toBe(0);
    expect(luz(j, true).roda).toBe(true);
    expect(j.giro).toBeGreaterThan(giroAntes - 0.2);
    expect(largado.giro).toBeLessThan(giroAntes - 0.5);
  });

  it("cada noite é outra (nuvens e a velocidade da lua)", () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(a.nuvens[0]!.t0).not.toBe(b.nuvens[0]!.t0);
    expect(a.vel[1]).not.toBe(b.vel[1]);
  });

  it("precisa de bastante roda girando", () => {
    expect(PRECISA).toBeGreaterThan(25);
  });
});
