/**
 * AS PEDRAS DO AQUEDUTO (Cap. 4 do Helios, o canal em cima dos arcos; novo em 03/12/2026).
 * O canal visto de cima: três fileiras de pedras dentro da água. O Helios vai de pedra em pedra
 * (uma por vez: frente, trás, cima, baixo) até o outro lado, antes de o sol nascer.
 *  - AS ONDAS descem o canal (da direita para a esquerda). Você vê a espuma chegando lá longe.
 *    Pedra BAIXA: qualquer onda cobre. Pedra MÉDIA (com limo): só a onda grande. Pedra ALTA: nunca.
 *    Estar numa pedra coberta quando a onda passa é ser levado (perde um coração). Pulando, no ar, passa.
 *  - O LIMO: pedra média escorregadia. Pisou, escorrega mais uma pedra para o mesmo lado (se do
 *    outro lado for água, cai). Às vezes é o atalho; às vezes é o buraco.
 *  - A PEDRA QUE AFUNDA: aguenta um pouco (borbulha e desce) e afunda. Não pare nela.
 *  - O ARCO QUEBRADO: no meio do caminho o canal cai numa cachoeira. Do último bloco do arco, pule
 *    o vão (salto comprido). A névoa da cachoeira sobe de tempos em tempos (ronca antes): pular com
 *    névoa é escorregar e cair.
 *  - Antes do arco as ondas são pequenas (o arco quebrado segura a água); depois dele, vêm as grandes.
 *  - O SOL: o céu clareia; se o sol nascer com o Helios no canal, os guardas veem. Perdeu.
 * Caiu ou foi levado: perde um coração e volta para a margem (ou para o arco, depois dele).
 * Chegar no arco do outro lado devolve um coração (é o meio do caminho).
 * As pedras, as ondas e a névoa são sorteadas a cada tentativa (semente opcional para os testes).
 * Todo canal sorteado é conferido (resolver): gente com 0,6 s entre um pulo e outro atravessa com folga
 * de tempo antes do sol; se não der, sorteia de novo.
 */

export type Tipo = "baixa" | "limo" | "alta" | "afunda" | "arco";
export const VIDAS = 4;
export const LINHAS = 3;
export const N = 38; // colunas (0..N-1); -1 é a margem do começo e N a do fim
export const BEIRA = 17; // o último bloco do arco antes do vão
export const VAO = [18, 19];
export const PATAMAR = 20; // o bloco do arco do outro lado
export const PULO = 0.3;
export const PULO_VAO = 0.55;
export const AFUNDA = 2.0; // segundos em cima até afundar
export const LARG_ONDA = 1.5; // colunas que a espuma cobre
export const NEVOA_AVISO = 0.9;
export const NEVOA_DUR = 1.0;
export const AMANHECER = 110; // segundos até o sol nascer
export const QUEDA = 1.0;

export interface Onda {
  t0: number; // quando a frente passa pela coluna N + 3
  vel: number; // colunas por segundo
  grande: boolean;
}
export interface Lugar {
  c: number;
  l: number;
}
export type Dir = "dir" | "esq" | "cima" | "baixo";
export type Aviso =
  | "pulo"
  | "levado"
  | "afundou"
  | "escorregou"
  | "caiu-vao"
  | "limo"
  | "ronco"
  | "onda"
  | "chegou-arco"
  | "acabou"
  | "amanheceu";
export interface Jogo {
  t: number;
  grade: (Tipo | null)[][]; // [coluna][linha]
  ondas: Onda[];
  nevoas: number[]; // quando cada névoa sobe (depois do ronco)
  pos: Lugar;
  pulo: {
    de: Lugar;
    para: Lugar;
    t0: number;
    dur: number;
    escorrega: boolean;
    dir: Dir;
  } | null;
  pisou: number; // há quanto tempo está parado nesta pedra
  vidas: number;
  volta: number; // a coluna onde volta (a margem ou o patamar do arco)
  /** grande: foi a onda grande (a que cobre até o limo) que levou. */
  caindo: {
    t: number;
    onde: Lugar;
    por: "levado" | "afundou" | "escorregou" | "caiu-vao";
    grande?: boolean;
  } | null;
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

/** As pedras: sempre dá para passar, com pedra alta de tempos em tempos para esperar a onda. */
function gerarGrade(r: () => number): (Tipo | null)[][] {
  const g: (Tipo | null)[][] = [];
  for (let c = 0; c < N; c++) {
    if (c === BEIRA || c === PATAMAR) {
      g.push(["arco", "arco", "arco"]);
      continue;
    }
    if (VAO.includes(c)) {
      g.push([null, null, null]);
      continue;
    }
    const depois = c > PATAMAR;
    const col: (Tipo | null)[] = [];
    for (let l = 0; l < LINHAS; l++) {
      const v = r();
      if (v < (depois ? 0.3 : 0.22)) col.push(null);
      else if (v < (depois ? 0.48 : 0.52)) col.push("baixa");
      else if (v < (depois ? 0.68 : 0.62)) col.push("limo");
      else if (v < (depois ? 0.86 : 0.84)) col.push("afunda");
      else col.push("alta");
    }
    // nunca a coluna toda de água
    if (!col.some(Boolean)) col[Math.floor(r() * 3)] = "baixa";
    // o começo ensina: só pedra baixa e alta
    if (c < 6)
      for (let l = 0; l < LINHAS; l++)
        if (col[l] === "limo" || col[l] === "afunda") col[l] = "baixa";
    g.push(col);
  }
  // uma pedra alta a cada 2 ou 3 colunas (o lugar de esperar a onda), sem repetir a linha
  let ult = -1;
  for (let c = 1; c < N; c += 2) {
    if (g[c]![0] === "arco" || (g[c]![0] === null && VAO.includes(c))) continue;
    let l = Math.floor(r() * 3);
    if (l === ult) l = (l + 1) % 3;
    ult = l;
    g[c]![l] = "alta";
  }
  // sempre um caminho reto possível entre duas colunas vizinhas (fora do vão): pelo menos uma linha
  // com pedra boa (não limo) nas duas
  for (let c = 0; c < N - 1; c++) {
    if (VAO.includes(c) || VAO.includes(c + 1)) continue;
    const ok = [0, 1, 2].some((l) => bom(g[c]![l]!) && bom(g[c + 1]![l]!));
    if (!ok) {
      const l = [0, 1, 2].find((x) => bom(g[c]![x]!)) ?? 1;
      if (!bom(g[c]![l]!)) g[c]![l] = "baixa";
      g[c + 1]![l] = g[c + 1]![l] === "alta" ? "alta" : "baixa";
    }
  }
  // a primeira coluna: só baixa e alta (para aprender)
  g[0] = g[0]!.map((x) => (x === "limo" || x === "afunda" ? "baixa" : x));
  // e sempre ligado de ponta a ponta: se o caminho (sem contar as ondas) para numa coluna, põe pedra na seguinte
  for (let volta = 0; volta < N * 3; volta++) {
    const alcance = alcancaveis(g);
    let fim = -1;
    for (const k of alcance) fim = Math.max(fim, Math.floor(k / LINHAS) - 1);
    if (fim >= N) break;
    const ls = [0, 1, 2].filter((l) => alcance.has((fim + 1) * LINHAS + l));
    const l = ls[Math.floor(r() * ls.length)]!;
    const c = VAO.includes(fim + 1) ? PATAMAR : fim + 1;
    g[c]![l] = c === PATAMAR ? "arco" : r() < 0.5 ? "baixa" : "alta";
  }
  return g;
}

/** As pedras que dá para alcançar da margem (sem contar as ondas): chave (c + 1) * LINHAS + l. */
function alcancaveis(g: (Tipo | null)[][]): Set<number> {
  const visto = new Set<number>([0 * LINHAS + 1]);
  const fila: Lugar[] = [{ c: -1, l: 1 }];
  while (fila.length) {
    const p = fila.pop()!;
    if (p.c >= N) continue;
    for (const d of ["dir", "cima", "baixo", "esq"] as Dir[]) {
      const q = destino({ grade: g }, p, d);
      if (!q || q.cai) continue;
      const k = (q.para.c + 1) * LINHAS + q.para.l;
      if (visto.has(k)) continue;
      visto.add(k);
      fila.push(q.para);
    }
  }
  return visto;
}
const bom = (t: Tipo | null) =>
  t === "baixa" || t === "alta" || t === "arco" || t === "afunda";

function gerarOndas(r: () => number): Onda[] {
  const out: Onda[] = [];
  let t = -14 + r(); // o canal já começa com ondas descendo
  while (t < AMANHECER + 20) {
    const grande = r() < 0.4;
    out.push({ t0: t, vel: 2.4 + r() * 0.7, grande });
    t += 2.5 + r() * 1.4;
  }
  return out;
}
function gerarNevoas(r: () => number): number[] {
  const out: number[] = [];
  let t = 3 + r() * 2;
  while (t < AMANHECER + 20) {
    out.push(t);
    t += NEVOA_DUR + 1.8 + r() * 1.8;
  }
  return out;
}

export function novoJogo(semente?: number): Jogo {
  const s = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const r = gerador(s ^ 0x51ed270b);
  // sorteia até sair um canal que gente de verdade consegue atravessar (com as ondas e a névoa sorteadas)
  let j: Jogo | null = null;
  for (let tentativa = 0; tentativa < 60; tentativa++) {
    const n: Jogo = {
      t: 0,
      grade: gerarGrade(r),
      ondas: gerarOndas(r),
      nevoas: gerarNevoas(r),
      pos: { c: -1, l: 1 },
      pulo: null,
      pisou: 0,
      vidas: VIDAS,
      volta: -1,
      caindo: null,
      avisos: [],
      fim: null,
    };
    j = n;
    if (resolver(n) !== null) break;
  }
  return j!;
}

/**
 * Dá para atravessar? Procura no tempo (de 0,1 em 0,1 s) um caminho sem cair, como gente faria:
 * pelo menos `reacao` segundos entre um pulo e o próximo, nunca parado numa pedra que a onda cobre
 * até `folga` segundos antes ou depois, nem na pedra rachada perto de afundar, nem pulando o vão perto da
 * névoa; e chegando com `sobra` segundos antes do sol. Devolve quando chega (segundos) ou null.
 */
export function resolver(
  j: Pick<Jogo, "grade" | "ondas" | "nevoas">,
  reacao = 0.6,
  folga = 0.2,
  sobra = 25,
): number | null {
  const DT = 0.1;
  const max = Math.round((AMANHECER - sobra) / DT);
  const C = N + 2;
  // onde a água cobre: molhada[(tick * C + c + 1) * LINHAS + l], já com a folga
  const molhada = new Uint8Array((max + 2) * C * LINHAS);
  for (const o of j.ondas)
    for (let c = 0; c < N; c++) {
      // a espuma cobre c quando frente <= c + 0.5 <= frente + LARG_ONDA
      const ta = o.t0 + (N + 3 - c - 0.5) / o.vel - folga;
      const tb = o.t0 + (N + 3 - c - 0.5 + LARG_ONDA) / o.vel + folga;
      const k0 = Math.max(0, Math.floor(ta / DT));
      const k1 = Math.min(max + 1, Math.ceil(tb / DT));
      for (let l = 0; l < LINHAS; l++) {
        if (alturaOnda(o, c) < alturaPedra(tipoEm(j, c, l))) continue;
        for (let k = k0; k <= k1; k++)
          molhada[(k * C + c + 1) * LINHAS + l] = 1;
      }
    }
  const espera = Math.round(Math.max(0, reacao - PULO) / DT);
  const afundaK = Math.floor((AFUNDA - folga) / DT);
  // as casas (c de -1 a N) e para onde cada uma leva (calculado uma vez só)
  const NC = C * LINHAS;
  const casa = (c: number, l: number) => (c + 1) * LINHAS + l;
  const afunda = new Uint8Array(NC);
  const saidas: { para: number; k: number; vao: boolean }[][] = [];
  for (let c = -1; c <= N; c++)
    for (let l = 0; l < LINHAS; l++) {
      const i = casa(c, l);
      afunda[i] = tipoEm(j, c, l) === "afunda" ? 1 : 0;
      const out: { para: number; k: number; vao: boolean }[] = [];
      if (c < N)
        for (const d of ["dir", "cima", "baixo", "esq"] as Dir[]) {
          const q = destino(j, { c, l }, d);
          if (!q || q.cai) continue;
          const dur = q.vao ? PULO_VAO : PULO * (q.escorrega ? 1.8 : 1);
          out.push({
            para: casa(Math.min(N, q.para.c), q.para.l),
            k: Math.round(dur / DT),
            vao: q.vao,
          });
        }
      saidas[i] = out;
    }
  // estados de cada tick: pares (casa, tick em que pisou); chegadas futuras guardadas por tick
  const chegadas: number[][] = Array.from({ length: max + 2 }, () => []);
  const melhor = new Int32Array(NC);
  const onde = new Int32Array(NC);
  const vistoAf = new Set<number>();
  let agora: number[] = [casa(-1, 1), -100000];
  for (let s = 0; s < max; s++) {
    const t = s * DT;
    melhor.fill(2147483647);
    vistoAf.clear();
    const prox: number[] = [];
    const por = (i: number, pisou: number) => {
      if (afunda[i]) {
        const k = i * 8192 + pisou;
        if (vistoAf.has(k)) return;
        vistoAf.add(k);
        prox.push(i, pisou);
      } else if (melhor[i] === 2147483647) {
        onde[i] = prox.length;
        prox.push(i, pisou);
        melhor[i] = pisou;
      } else if (pisou < melhor[i]!) {
        prox[onde[i]! + 1] = pisou;
        melhor[i] = pisou;
      }
    };
    const vem = chegadas[s + 1]!;
    for (let q = 0; q < vem.length; q += 2) por(vem[q]!, vem[q + 1]!);
    let limpo: boolean | null = null;
    for (let q = 0; q < agora.length; q += 2) {
      const i = agora[q]!;
      const pisou = agora[q + 1]!;
      const c = Math.floor(i / LINHAS) - 1;
      if (c >= N) return t;
      if (c >= 0 && molhada[s * NC + i]) continue;
      if (afunda[i] && s - pisou >= afundaK) continue;
      por(i, pisou);
      if (c >= 0 && s - pisou < espera) continue;
      for (const o of saidas[i]!) {
        if (o.vao) {
          if (limpo === null)
            limpo =
              saltoLimpo(j, t - folga) &&
              saltoLimpo(j, t) &&
              saltoLimpo(j, t + folga);
          if (!limpo) continue;
        }
        const s2 = s + o.k;
        if (s2 > max) continue;
        chegadas[s2]!.push(o.para, s2);
      }
    }
    agora = prox;
  }
  return null;
}

/** O que tem em (c, l): margem, bloco do arco, pedra ou água (null). */
export function tipoEm(
  j: Pick<Jogo, "grade">,
  c: number,
  l: number,
): Tipo | "margem" | null {
  if (l < 0 || l >= LINHAS) return null;
  if (c < 0 || c >= N) return "margem";
  return j.grade[c]![l]!;
}

/** Onde está a frente de cada onda no tempo t (coluna; a espuma vai de x até x + LARG_ONDA). */
export const frente = (o: Onda, t: number) => N + 3 - o.vel * (t - o.t0);

/** A altura da onda na coluna c: antes do arco quebrado, todas são pequenas. */
export const alturaOnda = (o: Onda, c: number) =>
  o.grande && c > PATAMAR ? 2 : 1;
export const alturaPedra = (t: Tipo | "margem" | null) =>
  t === "baixa" || t === "afunda" ? 1 : t === "limo" ? 2 : t === null ? 0 : 9;

/** A onda que cobre (c, l) no tempo t (e leva quem está em cima), ou null. */
export function alagaEm(
  j: Pick<Jogo, "grade" | "ondas">,
  c: number,
  l: number,
  t: number,
): Onda | null {
  const tipo = tipoEm(j, c, l);
  const h = alturaPedra(tipo);
  if (h >= 9) return null;
  for (const o of j.ondas) {
    const x = frente(o, t);
    if (x > c + 0.5) continue;
    if (x + LARG_ONDA < c + 0.5) continue;
    if (alturaOnda(o, c) >= h) return o;
  }
  return null;
}

/** A névoa da cachoeira: 'calma', 'ronco' (vai subir) ou 'nevoa'. */
export function nevoaEm(
  j: Pick<Jogo, "nevoas">,
  t: number,
): { fase: "calma" | "ronco" | "nevoa"; p: number } {
  for (const n of j.nevoas) {
    if (t < n - NEVOA_AVISO) return { fase: "calma", p: 0 };
    if (t < n) return { fase: "ronco", p: 1 - (n - t) / NEVOA_AVISO };
    if (t < n + NEVOA_DUR) return { fase: "nevoa", p: (t - n) / NEVOA_DUR };
  }
  return { fase: "calma", p: 0 };
}
/** O salto do vão dá certo se não tiver névoa nenhuma de agora até o fim dele. */
export function saltoLimpo(j: Pick<Jogo, "nevoas">, t: number): boolean {
  for (let k = 0; k <= 10; k++)
    if (nevoaEm(j, t + (PULO_VAO * k) / 10).fase === "nevoa") return false;
  return true;
}

const PASSO: Record<Dir, [number, number]> = {
  dir: [1, 0],
  esq: [-1, 0],
  cima: [0, -1],
  baixo: [0, 1],
};

/** Para onde a jogada leva (com o escorregão do limo), ou null se não dá para ir. */
export function destino(
  j: Pick<Jogo, "grade">,
  de: Lugar,
  d: Dir,
): { para: Lugar; escorrega: boolean; vao: boolean; cai: boolean } | null {
  const [dc, dl] = PASSO[d];
  // do bloco do arco, para a frente, é o salto do vão
  if (de.c === BEIRA && d === "dir")
    return {
      para: { c: PATAMAR, l: de.l },
      escorrega: false,
      vao: true,
      cai: false,
    };
  let p = { c: de.c + dc, l: de.l + dl };
  if (p.c > N) return null;
  if (p.c < -1) return null;
  let t = tipoEm(j, p.c, p.l);
  if (t === null) return null; // água: não dá para pisar (não pula)
  let escorrega = false;
  // o limo: escorrega mais uma (ou mais, se for limo de novo)
  while (t === "limo") {
    escorrega = true;
    const q = { c: p.c + dc, l: p.l + dl };
    const tq = tipoEm(j, q.c, q.l);
    if (tq === null || q.c > N || (VAO.includes(q.c) && tq === null))
      return { para: q, escorrega, vao: false, cai: true };
    p = q;
    t = tq;
  }
  return { para: p, escorrega, vao: false, cai: false };
}

export function passo(j0: Jogo, mover: Dir | null, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5),
  };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const cair = (
    por: "levado" | "afundou" | "escorregou" | "caiu-vao",
    onde: Lugar,
    grande = false,
  ) => {
    j.vidas--;
    j.caindo = { t: j.t, onde, por, grande };
    j.pulo = null;
    j.pisou = 0;
    avisar(por);
    if (j.vidas <= 0) {
      j.fim = "perdeu";
      avisar("acabou");
    }
  };

  // sons: a névoa vai subir; uma onda vem chegando perto do Helios
  if (nevoaEm(j, j.t).fase === "ronco" && nevoaEm(j, j0.t).fase === "calma")
    avisar("ronco");
  for (const o of j.ondas)
    if (frente(o, j0.t) > j.pos.c + 6 && frente(o, j.t) <= j.pos.c + 6)
      avisar("onda");

  if (j.t >= AMANHECER) {
    j.fim = "perdeu";
    avisar("amanheceu");
    avisar("acabou");
    return j;
  }
  if (j.caindo) {
    if (j.t - j.caindo.t >= QUEDA) {
      j.caindo = null;
      j.pos = { c: j.volta, l: 1 };
      j.pisou = 0;
    }
    return j;
  }
  if (j.pulo) {
    const p = j.pulo;
    if (j.t - p.t0 < p.dur) return j;
    j.pulo = null;
    j.pos = p.para;
    j.pisou = 0;
    if (p.dur === PULO_VAO) {
      if (!saltoLimpo(j, p.t0)) {
        cair("caiu-vao", { c: VAO[1]!, l: p.para.l });
        return j;
      }
      j.volta = PATAMAR;
      // o arco do outro lado: descansa e recupera um coração
      if (j.vidas < VIDAS) j.vidas++;
      avisar("chegou-arco");
    }
    if (p.escorrega) avisar("limo");
    const t = tipoEm(j, j.pos.c, j.pos.l);
    if (t === null) {
      cair("escorregou", j.pos);
      return j;
    }
    if (j.pos.c >= N) {
      j.fim = "ganhou";
      avisar("acabou");
      return j;
    }
  }
  // parado numa pedra
  const aqui = tipoEm(j, j.pos.c, j.pos.l);
  j.pisou += dt;
  if (aqui === "afunda" && j.pisou >= AFUNDA) {
    cair("afundou", j.pos);
    return j;
  }
  const onda = alagaEm(j, j.pos.c, j.pos.l, j.t);
  if (onda) {
    cair("levado", j.pos, alturaOnda(onda, j.pos.c) === 2);
    return j;
  }
  if (mover) {
    const d = destino(j, j.pos, mover);
    if (d) {
      const dur = d.vao ? PULO_VAO : PULO * (d.escorrega ? 1.8 : 1);
      j.pulo = {
        de: j.pos,
        para: d.para,
        t0: j.t,
        dur,
        escorrega: d.escorrega,
        dir: mover,
      };
      avisar("pulo");
    }
  }
  return j;
}
