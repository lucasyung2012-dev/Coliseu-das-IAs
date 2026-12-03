import { describe, expect, it } from "vitest";
import {
  AFUNDA,
  AMANHECER,
  BEIRA,
  LINHAS,
  N,
  PATAMAR,
  PULO,
  PULO_VAO,
  VIDAS,
  alagaEm,
  alturaOnda,
  destino,
  frente,
  nevoaEm,
  novoJogo,
  passo,
  resolver,
  saltoLimpo,
  tipoEm,
  type Dir,
  type Jogo,
} from "@/game/historia/minigames/pedras";

const DT = 1 / 60;
const S = 0.1;
const DIRS: Dir[] = ["dir", "cima", "baixo", "esq"];

/** Fica parado em (c, l) de t0 a t1 sem ser levado? */
function segura(j: Jogo, c: number, l: number, t0: number, t1: number) {
  for (let t = t0; t <= t1 + 1e-6; t += 0.02)
    if (alagaEm(j, c, l, t)) return false;
  return true;
}

/** O Helios pensando: procura (no tempo) o caminho que vai mais longe sem molhar, olhando as ondas que vêm. */
/** O tempo de pensar antes de cada pulo (gente de verdade). */
let PAUSA = 0;
function planejar(j: Jogo): Dir | null {
  type No = {
    c: number;
    l: number;
    k: number;
    s: number;
    primeiro: Dir | "esperar" | null;
  };
  const K = PAUSA > 0 ? 50 : 36;
  const fila: No[] = [
    {
      c: j.pos.c,
      l: j.pos.l,
      k: 0,
      s: Math.round(j.pisou / S),
      primeiro: null,
    },
  ];
  const visto = new Set<string>();
  let melhor: No = fila[0]!;
  let melhorNota = -Infinity;
  const nota = (n: No) => {
    const t = tipoEm(j, n.c, n.l);
    const firme = t === "alta" || t === "arco" || t === "margem";
    return n.c * 10 + (firme ? (PAUSA > 0 ? 25 : 6) : 0) - n.k * 0.01;
  };
  while (fila.length) {
    const n = fila.shift()!;
    const chave = `${n.c},${n.l},${n.k},${tipoEm(j, n.c, n.l) === "afunda" ? n.s : 0}`;
    if (visto.has(chave)) continue;
    visto.add(chave);
    if (nota(n) > melhorNota) {
      melhorNota = nota(n);
      melhor = n;
    }
    if (n.c >= N || n.k >= K) continue;
    const t = j.t + n.k * S;
    const aqui = tipoEm(j, n.c, n.l);
    // esperar
    if (
      segura(j, n.c, n.l, t, t + S) &&
      !(aqui === "afunda" && (n.s + 1) * S >= AFUNDA - 0.15)
    )
      fila.push({
        c: n.c,
        l: n.l,
        k: n.k + 1,
        s: n.s + 1,
        primeiro: n.primeiro ?? "esperar",
      });
    // pular
    for (const d of DIRS) {
      const dd = destino(j, { c: n.c, l: n.l }, d);
      if (!dd || dd.cai) continue;
      const dur = dd.vao ? PULO_VAO : PULO * (dd.escorrega ? 1.8 : 1);
      if (dd.vao && !saltoLimpo(j, t + PAUSA + 0.02)) continue;
      const passos = Math.ceil((dur + PAUSA) / S + 0.01);
      const chega = t + passos * S;
      // tem que poder ficar lá pelo menos um pouquinho
      if (!segura(j, n.c, n.l, t, t + PAUSA)) continue;
      if (
        !segura(
          j,
          dd.para.c,
          dd.para.l,
          t + PAUSA + dur,
          chega + (PAUSA > 0 ? PAUSA + 0.4 : 0.05),
        )
      )
        continue;
      fila.push({
        c: dd.para.c,
        l: dd.para.l,
        k: n.k + passos,
        s: 0,
        primeiro: n.primeiro ?? d,
      });
    }
  }
  return melhor.primeiro === "esperar" ? null : melhor.primeiro;
}

/** Vai sempre em frente (desvia para cima ou para baixo quando não tem pedra na frente). */
function guloso(j: Jogo): Dir | null {
  if (j.pulo || j.caindo) return null;
  const d = destino(j, j.pos, "dir");
  if (d && !d.cai) return "dir";
  for (const v of ["cima", "baixo"] as Dir[]) {
    const dv = destino(j, j.pos, v);
    if (dv && !dv.cai) return v;
  }
  return "dir";
}

/** Reage à espuma: espera quando a onda está a 2 colunas, senão vai em frente (sem olhar a altura da pedra). */
function reage(j: Jogo): Dir | null {
  if (j.pulo || j.caindo) return null;
  const perto = j.ondas.some((o) => {
    const x = frente(o, j.t);
    return x > j.pos.c - 0.5 && x < j.pos.c + 2.5;
  });
  if (perto) return null;
  return guloso(j);
}

/** Decide, e só pula `pausa` segundos depois (o tempo de reação de gente). */
function comPausa(pausa: number, erros = 0, semente = 1) {
  let marcado: { d: Dir; em: number } | null = null;
  let x = semente * 9301 + 49297;
  const acaso = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  return (j: Jogo): Dir | null => {
    PAUSA = pausa;
    if (marcado) {
      if (j.t < marcado.em) return null;
      const d = marcado.d;
      marcado = null;
      return d;
    }
    const d = planejar(j);
    // às vezes demora mais um pouco para decidir (gente se distrai)
    if (d)
      marcado = { d, em: j.t + pausa + (acaso() < erros ? acaso() * 0.4 : 0) };
    return null;
  };
}

function rodar(semente: number, bot: (j: Jogo) => Dir | null) {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * (AMANHECER + 5) && !j.fim; k++) {
    const m = !j.pulo && !j.caindo ? bot(j) : null;
    j = passo(j, m, DT);
  }
  return j;
}

describe("As Pedras do Aqueduto", () => {
  it("quem olha as ondas, as pedras e a névoa chega do outro lado antes do sol (vários canais)", () => {
    let tempo = 0;
    for (let s = 1; s <= 10; s++) {
      PAUSA = 0;
      const j = rodar(s, planejar);
      expect(j.fim, `semente ${s}`).toBe("ganhou");
      expect(j.vidas).toBe(VIDAS);
      tempo += j.t;
    }
    expect(tempo / 10).toBeGreaterThan(10);
  });

  it("gente de verdade (meio segundo para reagir a cada pulo, e às vezes mais) ganha, em perto de um minuto", () => {
    let ganhou = 0;
    let tempo = 0;
    for (let s = 1; s <= 10; s++) {
      const j = rodar(s, comPausa(0.5, 0.25, s));
      if (j.fim === "ganhou") ganhou++;
      tempo += j.t;
    }
    PAUSA = 0;
    expect(ganhou).toBeGreaterThanOrEqual(9);
    expect(tempo / 10).toBeGreaterThan(25);
    expect(tempo / 10).toBeLessThan(90);
  });

  it("1000 canais sorteados: todos dá para atravessar (gente com 0,6 s por pulo, ondas e névoa contadas)", () => {
    for (let s = 1; s <= 1000; s++) {
      const j = novoJogo(s);
      const t = resolver(j);
      expect(t, `semente ${s}`).not.toBeNull();
      expect(t!).toBeLessThan(AMANHECER - 25);
    }
  }, 120000);

  it("o caminho nunca fica cortado no meio do canal (o caso da semente 12, coluna 22)", () => {
    for (const s of [12, 7, 33, 101]) {
      const j = novoJogo(s);
      // da margem dá para chegar em cada coluna (sem contar as ondas)
      const visto = new Set<string>(["-1,1"]);
      const fila = [{ c: -1, l: 1 }];
      let longe = -1;
      while (fila.length) {
        const p = fila.pop()!;
        longe = Math.max(longe, p.c);
        if (p.c >= N) continue;
        for (const d of DIRS) {
          const q = destino(j, p, d);
          if (!q || q.cai || visto.has(`${q.para.c},${q.para.l}`)) continue;
          visto.add(`${q.para.c},${q.para.l}`);
          fila.push(q.para);
        }
      }
      expect(longe, `semente ${s}`).toBe(N);
    }
  });

  it("quem foi levado sabe por qual onda: a pequena cobre a pedra baixa; a grande, até o limo", () => {
    const j0 = novoJogo(9);
    // pedra baixa antes do arco: onda pequena
    const c = [1, 2, 3, 4, 5].find((x) =>
      [0, 1, 2].some((l) => tipoEm(j0, x, l) === "baixa"),
    )!;
    const l = [0, 1, 2].find((x) => tipoEm(j0, c, x) === "baixa")!;
    const o = j0.ondas.find((w) => w.t0 > 0)!;
    const tChega = o.t0 + (N + 3 - c - 0.5) / o.vel + 0.05;
    let j: Jogo = { ...j0, pos: { c, l }, t: tChega - 0.02, pisou: 0 };
    for (let k = 0; k < 10 && !j.caindo; k++) j = passo(j, null, 0.01);
    expect(j.caindo?.por).toBe("levado");
    expect(j.caindo?.grande).toBe(false);
    // limo depois do arco com onda grande
    const grade = j0.grade.map((col) => [...col]);
    const cg = PATAMAR + 3;
    grade[cg] = ["limo", "limo", "limo"];
    const og = j0.ondas.find((w) => w.grande && w.t0 > 0)!;
    expect(alturaOnda(og, cg)).toBe(2);
    const tg = og.t0 + (N + 3 - cg - 0.5) / og.vel + 0.05;
    let g: Jogo = {
      ...j0,
      grade,
      pos: { c: cg, l: 1 },
      t: tg - 0.02,
      pisou: 0,
      volta: PATAMAR,
    };
    for (let k = 0; k < 10 && !g.caindo; k++) g = passo(g, null, 0.01);
    expect(g.caindo?.por).toBe("levado");
    expect(g.caindo?.grande).toBe(true);
    expect(LINHAS).toBe(3);
  });

  it("ir sempre em frente: as ondas levam e o limo derruba", () => {
    let perdeu = 0;
    for (let s = 1; s <= 8; s++)
      if (rodar(s, guloso).fim === "perdeu") perdeu++;
    expect(perdeu).toBeGreaterThanOrEqual(7);
  });

  it("só esperar a espuma chegar perto não basta (a pedra baixa, o limo e a pedra que afunda)", () => {
    let perdeu = 0;
    for (let s = 1; s <= 8; s++) if (rodar(s, reage).fim === "perdeu") perdeu++;
    expect(perdeu).toBeGreaterThanOrEqual(7);
  });

  it("ficar na margem: o sol nasce", () => {
    const j = rodar(3, () => null);
    expect(j.fim).toBe("perdeu");
    expect(j.avisos.some((a) => a.tipo === "amanheceu")).toBe(true);
  });

  it("pular o vão com névoa é cair", () => {
    let j = novoJogo(4);
    const n = j.nevoas[0]!;
    j = { ...j, pos: { c: BEIRA, l: 1 }, t: n - 0.2 };
    j = passo(j, "dir", DT);
    for (let k = 0; k < 60 && !j.caindo; k++) j = passo(j, null, DT);
    expect(j.caindo?.por).toBe("caiu-vao");
    expect(nevoaEm(j, n + 0.1).fase).toBe("nevoa");
  });

  it("cada tentativa tem outro canal", () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(JSON.stringify(a.grade)).not.toBe(JSON.stringify(b.grade));
    expect(a.ondas[0]!.t0).not.toBe(b.ondas[0]!.t0);
  });
});
