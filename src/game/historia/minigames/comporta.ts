/**
 * A COMPORTA DO TUM (o hipogeu, perto do fim da História Única; novo em 03/12/2026).
 * O túnel está fechado por uma comporta de água. A manivela só gira no ritmo do TUM, o coração de
 * pedra gigante que bate lá no fundo. Cada TUM certo é uma volta da manivela: a comporta sobe.
 *  - TOQUE NO TUM. Antes de cada TUM de verdade, as veias da parede enchem de luz até o coração;
 *    o toque vale um pouquinho antes ou bem em cima da batida (depois, já passou).
 *  - O ECO: entre um TUM e outro, a câmara devolve um "tum" mais fraco, das pedras do lado (sem as
 *    veias acenderem). Girar no eco TRAVA a manivela: perde um coração e a comporta desce um pouco.
 *  - O TUM QUE FALTA: às vezes o coração segura a batida. As veias ficam apagadas (e o coração
 *    cinza): não gire.
 *  - O TROPEÇO: às vezes a batida atrasa. O coração treme vermelho antes, e as veias enchem mais
 *    devagar: espere.
 *  - Deixar passar TUM demais (4 seguidos) é a água vencer a comporta: perde um coração.
 * Três partes (um terço da comporta cada), cada vez mais rápidas e mais traiçoeiras. Perdeu, volta
 * para o começo da parte em que estava (a comporta não desce o que já subiu).
 * As batidas são sorteadas a cada tentativa (semente opcional para os testes).
 */

export const VIDAS = 3;
export const ANTES = 0.17; // o toque vale até este tanto antes do TUM
export const DEPOIS = 0.12; // e até este tanto depois
export const TRAVA = 0.6; // a manivela travada não gira
export const PAUSA_FASE = 2.2; // a comporta sobe um terço (e o TUM dá um tempo)
export const DEIXOU_MAX = 4;
export const ENCHE = 0.7; // fração do intervalo em que as veias enchem antes do TUM

export interface Fase {
  meta: number;
  ini: number; // intervalo no começo
  fim: number; // intervalo no fim (acelera)
  eco: number;
  falta: number;
  tropeco: number;
}
export const FASES: Fase[] = [
  { meta: 8, ini: 1.0, fim: 0.9, eco: 0.3, falta: 0, tropeco: 0 },
  { meta: 10, ini: 0.86, fim: 0.72, eco: 0.4, falta: 0.18, tropeco: 0 },
  { meta: 12, ini: 0.78, fim: 0.64, eco: 0.4, falta: 0.14, tropeco: 0.2 },
];

export type TipoBatida = "tum" | "eco" | "falta";
export interface Batida {
  t: number; // quando (no caso do tropeço, já atrasada)
  tipo: TipoBatida;
  vaga: number; // o tempo "certo" da batida no compasso (sem o tropeço)
  tropeco: boolean;
  usada: boolean; // já girou nela
}
export type Aviso =
  | "tum"
  | "eco"
  | "girou"
  | "travou"
  | "deixou"
  | "enchente"
  | "fase"
  | "acabou";
export interface Jogo {
  t: number;
  fase: number;
  progresso: number; // voltas certas nesta parte
  batidas: Batida[];
  vidas: number;
  travadaAte: number;
  deixou: number; // TUM seguidos sem girar
  pausaAte: number; // entre uma parte e outra
  semente: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: "ganhou" | "perdeu" | null;
}

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}
function gerador(semente: number) {
  let s = semente >>> 0;
  return () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
}

/** O compasso de uma parte, começando em t0. As 3 primeiras batidas de cada parte são sempre simples. */
export function gerarBatidas(f: Fase, t0: number, semente: number): Batida[] {
  const r = gerador(semente);
  const out: Batida[] = [];
  const n = f.meta * 3 + 8;
  let t = t0;
  let antesFoiTruque = false;
  for (let k = 0; k < n; k++) {
    const iv = f.ini + (f.fim - f.ini) * Math.min(1, k / (f.meta * 1.6));
    t += iv;
    const simples = k < 3 || antesFoiTruque;
    let tipo: TipoBatida = "tum";
    let tropeco = false;
    if (!simples && r() < f.falta) tipo = "falta";
    else if (!simples && r() < f.tropeco) tropeco = true;
    antesFoiTruque = tipo === "falta" || tropeco;
    const bt = tropeco ? t + iv * 0.4 : t;
    out.push({ t: bt, tipo, vaga: t, tropeco, usada: false });
    // o eco: no meio do caminho até a próxima (nunca logo depois de um tropeço)
    if (k >= 2 && !tropeco && r() < f.eco)
      out.push({
        t: t + iv * 0.5,
        tipo: "eco",
        vaga: t + iv * 0.5,
        tropeco: false,
        usada: false,
      });
  }
  return out.sort((a, b) => a.t - b.t);
}

export function novoJogo(semente?: number, fase = 0): Jogo {
  const s = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const [, s2] = rnd(s ^ 0x7f4a7c15);
  return {
    t: 0,
    fase,
    progresso: 0,
    batidas: gerarBatidas(FASES[fase]!, 1.2, s2),
    vidas: VIDAS,
    travadaAte: -1,
    deixou: 0,
    pausaAte: 1.2,
    semente: s2,
    avisos: [],
    fim: null,
  };
}

/** A próxima batida do compasso (TUM ou falta, não o eco) depois de t. */
export function proximaVaga(
  j: Pick<Jogo, "batidas">,
  t: number,
): Batida | null {
  return j.batidas.find((b) => b.tipo !== "eco" && b.t > t) ?? null;
}
/** A última batida do compasso (TUM ou falta) até t. */
export function ultimaVaga(j: Pick<Jogo, "batidas">, t: number): Batida | null {
  let u: Batida | null = null;
  for (const b of j.batidas) {
    if (b.t > t) break;
    if (b.tipo !== "eco") u = b;
  }
  return u;
}

/**
 * As veias: 0..1 o quanto já encheram de luz até o próximo TUM (0 quando o próximo é falta).
 * `treme`: o próximo vai tropeçar. `apagada`: o próximo falta.
 */
export function veias(j: Pick<Jogo, "batidas" | "t">): {
  luz: number;
  treme: boolean;
  apagada: boolean;
} {
  const p = proximaVaga(j, j.t);
  if (!p) return { luz: 0, treme: false, apagada: false };
  const u = ultimaVaga(j, j.t);
  const de = u ? u.t : p.t - 1;
  const iv = p.t - de;
  const ini = p.t - iv * ENCHE;
  if (p.tipo === "falta") return { luz: 0, treme: false, apagada: true };
  return {
    luz: Math.max(0, Math.min(1, (j.t - ini) / (p.t - ini))),
    treme: p.tropeco,
    apagada: false,
  };
}

/** Quanto da comporta já subiu (0..1). */
export const altura = (j: Pick<Jogo, "fase" | "progresso">) =>
  Math.min(
    1,
    (j.fase + j.progresso / FASES[Math.min(j.fase, FASES.length - 1)]!.meta) /
      FASES.length,
  );

export function passo(j0: Jogo, girar: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5),
  };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const perderVida = () => {
    j.vidas--;
    if (j.vidas <= 0) {
      j.fim = "perdeu";
      avisar("acabou");
    }
  };
  if (j.t < j.pausaAte) return j;
  // os sons: o TUM e o eco
  let mudou = false;
  for (const b of j.batidas) {
    if (b.t > j.t) break;
    if (b.t > j0.t) {
      if (b.tipo === "tum") avisar("tum");
      if (b.tipo === "eco") avisar("eco");
    }
    // deixou passar um TUM
    if (
      b.tipo === "tum" &&
      !b.usada &&
      b.t + DEPOIS < j.t &&
      b.t + DEPOIS >= j0.t
    ) {
      j.deixou++;
      avisar("deixou");
      if (j.deixou >= DEIXOU_MAX) {
        j.deixou = 0;
        avisar("enchente");
        perderVida();
        if (j.fim) return j;
      }
    }
  }
  if (girar && j.t >= j.travadaAte) {
    const alvo = j.batidas.find(
      (b) =>
        b.tipo === "tum" &&
        !b.usada &&
        j.t >= b.t - ANTES &&
        j.t <= b.t + DEPOIS,
    );
    if (alvo) {
      j.batidas = j.batidas.map((b) =>
        b === alvo ? { ...b, usada: true } : b,
      );
      mudou = true;
      j.progresso++;
      j.deixou = 0;
      avisar("girou");
      const f = FASES[j.fase]!;
      if (j.progresso >= f.meta) {
        if (j.fase >= FASES.length - 1) {
          j.fim = "ganhou";
          avisar("acabou");
          return j;
        }
        j.fase++;
        j.progresso = 0;
        j.pausaAte = j.t + PAUSA_FASE;
        const [, s] = rnd(j.semente + j.fase);
        j.semente = s;
        j.batidas = gerarBatidas(FASES[j.fase]!, j.pausaAte - 0.6, s);
        avisar("fase");
      }
    } else {
      j.travadaAte = j.t + TRAVA;
      j.progresso = Math.max(0, j.progresso - 2);
      avisar("travou");
      perderVida();
    }
  }
  void mudou;
  return j;
}
