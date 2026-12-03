import { describe, expect, it } from "vitest";
import {
  ANTES,
  DEPOIS,
  FASES,
  VIDAS,
  altura,
  gerarBatidas,
  novoJogo,
  passo,
  ultimaVaga,
  veias,
  type Batida,
  type Jogo,
} from "@/game/historia/minigames/comporta";

const DT = 1 / 60;

function rodar(
  semente: number,
  bot: (j: Jogo) => boolean,
  fase = 0,
  max = 200,
) {
  let j = novoJogo(semente, fase);
  for (let k = 0; k < 60 * max && !j.fim; k++) j = passo(j, bot(j), DT);
  return j;
}

/** Sabe tudo: gira em cada TUM de verdade, um pouquinho antes. */
function esperto() {
  let feito: Batida | null = null;
  return (j: Jogo) => {
    const b = j.batidas.find(
      (x) => x.tipo === "tum" && !x.usada && x.t - 0.03 <= j.t && x !== feito,
    );
    if (b && j.t <= b.t) {
      feito = b;
      return true;
    }
    return false;
  };
}

/**
 * Gente de verdade: conta o compasso pelo que já ouviu (o intervalo das duas últimas batidas), olha as
 * veias com meio segundo de atraso (apagadas: não gira; tremendo: espera o tropeço), erra o tempo
 * um pouco (para mais e para menos) e, de vez em quando, cai no eco.
 */
function humano(semente: number) {
  let x = semente * 7919 + 17;
  const acaso = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const ruido = () => (acaso() + acaso() + acaso() - 1.5) * 0.08; // ~ +-0.07 s
  let plano: { em: number; vaga: number } | null = null;
  let feita = -1; // a vaga do compasso que já foi decidida
  let ultEco = -1;
  return (j: Jogo) => {
    if (j.t < j.pausaAte) {
      plano = null;
      return false;
    }
    // às vezes o eco engana
    const eco = j.batidas.find(
      (b) => b.tipo === "eco" && b.t <= j.t && b.t > j.t - DT * 1.5,
    );
    if (eco && eco.t !== ultEco) {
      ultEco = eco.t;
      if (acaso() < 0.04) return true;
    }
    if (plano && j.t >= plano.em) {
      plano = null;
      return true;
    }
    if (plano) return false;
    // as duas últimas batidas ouvidas (as vagas do compasso)
    const u = ultimaVaga(j, j.t);
    if (!u) return false;
    const antes = j.batidas
      .filter((b) => b.tipo !== "eco" && b.t < u.t - 0.01)
      .pop();
    const iv = antes ? u.vaga - antes.vaga : 1;
    const vaga = u.vaga + iv;
    if (Math.abs(vaga - feita) < 0.05) return false;
    // as veias, olhadas meio segundo depois da última batida
    if (j.t < u.t + 0.5) return false;
    feita = vaga;
    const v = veias(j);
    if (v.apagada) return false; // o coração segura: não gira
    plano = { em: (v.treme ? vaga + iv * 0.4 : vaga) - 0.03 + ruido(), vaga };
    return false;
  };
}

describe("A Comporta do TUM", () => {
  it("quem gira em cada TUM (e não no eco) abre a comporta sem perder coração", () => {
    for (let s = 1; s <= 10; s++) {
      const j = rodar(s, esperto());
      expect(j.fim, `semente ${s}`).toBe("ganhou");
      expect(j.vidas).toBe(VIDAS);
      expect(altura(j)).toBe(1);
    }
  });

  it("gente de verdade (conta o compasso, olha as veias, erra um pouco) abre na maioria das vezes, voltando da parte em que parou", () => {
    let ganhou = 0;
    for (let s = 1; s <= 10; s++) {
      // até 3 tentativas, sempre do começo da parte em que perdeu (como na tela)
      let fase = 0;
      for (let tent = 0; tent < 3; tent++) {
        const j = rodar(s * 31 + tent, humano(s * 7 + tent), fase);
        if (j.fim === "ganhou") {
          ganhou++;
          break;
        }
        fase = j.fase;
      }
    }
    expect(ganhou).toBeGreaterThanOrEqual(9);
  });

  it("girar sem parar trava", () => {
    let k = 0;
    expect(rodar(1, () => k++ % 6 === 0).fim).toBe("perdeu");
  });

  it("girar num ritmo fixo (sem acompanhar o TUM) trava ou deixa a água vencer", () => {
    for (const p of [0.9, 0.8, 0.7]) {
      let k = 0;
      const passos = Math.round(p * 60);
      expect(rodar(2, () => k++ % passos === 0).fim).toBe("perdeu");
    }
  });

  it("girar quando ouve qualquer batida (TUM ou eco), com o atraso de quem reage, trava", () => {
    for (let s = 1; s <= 5; s++) {
      const ouvidas: number[] = [];
      const bot = (j: Jogo) => {
        for (const a of j.avisos)
          if ((a.tipo === "tum" || a.tipo === "eco") && !ouvidas.includes(a.t))
            ouvidas.push(a.t);
        return ouvidas.some((t) => Math.abs(j.t - (t + 0.18)) < DT / 2);
      };
      expect(rodar(s, bot).fim).toBe("perdeu");
    }
  });

  it("não fazer nada: a água vence a comporta", () => {
    expect(rodar(3, () => false).fim).toBe("perdeu");
  });

  it("o toque vale um pouco antes e bem em cima do TUM", () => {
    expect(ANTES).toBeGreaterThan(DEPOIS);
    const j = novoJogo(4);
    const b = j.batidas.find((x) => x.tipo === "tum")!;
    expect(passo({ ...j, t: b.t - 0.1 }, true, DT).progresso).toBe(1);
    expect(passo({ ...j, t: b.t + 0.2 }, true, DT).vidas).toBe(VIDAS - 1);
  });

  it("cada tentativa tem outro compasso; as falta e tropeço aparecem só nas partes de cima", () => {
    expect(JSON.stringify(gerarBatidas(FASES[2]!, 0, 1))).not.toBe(
      JSON.stringify(gerarBatidas(FASES[2]!, 0, 2)),
    );
    expect(
      gerarBatidas(FASES[0]!, 0, 1).some(
        (b) => b.tipo === "falta" || b.tropeco,
      ),
    ).toBe(false);
    const f3 = gerarBatidas(FASES[2]!, 0, 3);
    expect(f3.some((b) => b.tipo === "falta")).toBe(true);
    expect(f3.some((b) => b.tropeco)).toBe(true);
    expect(f3.some((b) => b.tipo === "eco")).toBe(true);
  });
});
