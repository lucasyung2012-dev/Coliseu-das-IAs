/**
 * OS ESPELHOS DO POVO (Cap. 6 do Helios, o Coliseu no eclipse; novo em 03/12/2026).
 * A arquibancada inteira trouxe espelhos: escudos, bandejas, panelas. A última luz do sol entra por um
 * lado do Coliseu e bate no primeiro da fila. Toque nas pessoas, uma depois da outra: quem está com a
 * luz vira o espelho para a próxima, e a luz dá a volta na arena até o grande espelho do meio.
 *  - Cada coisa joga a luz até uma distância: o ESCUDO vai longe, a BANDEJA vai médio, a PANELA vai
 *    pertinho. Quem segura pão, galinha, jarra ou criança não reflete nada. A tribuna do Censor (os
 *    guardas) não ajuda ninguém.
 *  - No meio, a paliçada só tem uma abertura: o espelho do meio só pega luz de quem está de frente
 *    para ela, e de longe (só um escudo alcança).
 *  - Toque errado (sem espelho, longe demais, atrás da paliçada): a luz se perde e o eclipse avança.
 *  - O povo se distrai olhando o eclipse: quem está na corrente começa a baixar o espelho (toque nele
 *    para ele voltar). Se baixar, a corrente quebra ali.
 *  - Chegou no meio: o grande espelho enche de luz enquanto a corrente aguenta. Cheio, os guardas do
 *    Censor giram a paliçada: a abertura vai para outro lado e a corrente precisa continuar dando a volta
 *    na arena (três vezes: a última acende a arena inteira).
 *  - O eclipse fechando é o tempo. Cada Coliseu é diferente (quem segura o quê, a abertura e a tribuna).
 */

export type Coisa =
  | "escudo"
  | "bandeja"
  | "panela"
  | "pao"
  | "galinha"
  | "jarra"
  | "crianca"
  | "guarda";
export const ALCANCE: Record<Coisa, number> = {
  escudo: 128,
  bandeja: 82,
  panela: 56,
  pao: 0,
  galinha: 0,
  jarra: 0,
  crianca: 0,
  guarda: 0,
};
export const reflete = (c: Coisa) => ALCANCE[c] > 0;

export const CENTRO = { x: 160, y: 106 };
/** O chão é visto de cima e de frente: na tela, o eixo y fica achatado por este tanto. */
export const ACHATA = 2.3;
export const FILAS = [
  { rx: 146, ry: 62, n: 36 }, // a de trás
  { rx: 122, ry: 50, n: 30 }, // a da frente
];
export const PALICADA = 50; // raio (no chão) da paliçada em volta do meio
export const ABERTURA = (34 * Math.PI) / 180; // meia abertura da paliçada
export const DUR_ECLIPSE = 112;
export const ERRO = 4; // segundos que o eclipse avança num toque errado
export const CARGA = 10; // segundos de luz no meio para encher o grande espelho (em cada volta)
export const ENTRADA = 0; // a primeira pessoa (a da esquerda, na fila de trás) pega o sol

export interface Pessoa {
  id: number;
  fila: 0 | 1;
  ang: number; // ângulo no chão (0 = direita, pi/2 = embaixo, na tela)
  x: number;
  y: number;
  coisa: Coisa;
  cor: number; // a cor da roupa (só desenho)
}
export type Aviso =
  | "virou"
  | "luz"
  | "errou"
  | "longe"
  | "bloqueado"
  | "sem-espelho"
  | "distraiu"
  | "voltou"
  | "caiu"
  | "meio"
  | "acendeu"
  | "acabou";
export interface Jogo {
  t: number;
  eclipse: number; // 0 a 1
  pessoas: Pessoa[];
  corrente: number[]; // ids, a partir de quem pega o sol
  noMeio: boolean;
  carga: number; // 0 a 1
  distraidos: Record<number, number>; // id -> há quanto tempo está distraído
  cansados: Record<number, number>; // id -> até quando está com o espelho baixado (depois que a corrente quebrou)
  abertura: number; // ângulo da abertura da paliçada agora
  aberturas: [number, number, number]; // as três posições da abertura (a paliçada gira duas vezes)
  etapa: 0 | 1 | 2;
  semente: number;
  erro: { de: number; para: { x: number; y: number }; t: number } | null;
  /** O quanto do eclipse foi perdido nesta tentativa por toque errado e por corrente quebrada (para dizer o que deu errado). */
  perdas: { erro: number; caiu: number };
  avisos: { tipo: Aviso; t: number }[];
  fim: "ganhou" | "perdeu" | null;
}

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}

/** Distância "no chão" (o y da tela achatado volta ao normal). */
export function distancia(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  return Math.hypot(a.x - b.x, (a.y - b.y) * ACHATA);
}
/** O segmento a-b passa por dentro da paliçada? (no chão) */
function cortaPalicada(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  const ax = a.x - CENTRO.x;
  const ay = (a.y - CENTRO.y) * ACHATA;
  const bx = b.x - CENTRO.x;
  const by = (b.y - CENTRO.y) * ACHATA;
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(
    0,
    Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)),
  );
  return Math.hypot(ax + dx * t, ay + dy * t) < PALICADA;
}
/** O ângulo (no chão) de um ponto visto do meio. */
export function anguloNoChao(p: { x: number; y: number }) {
  return Math.atan2((p.y - CENTRO.y) * ACHATA, p.x - CENTRO.x);
}
const difAng = (a: number, b: number) =>
  Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Quem está com a luz pode mandar para `alvo`? */
export function podeMandar(
  j: Pick<Jogo, "pessoas"> & { cansados?: Record<number, number>; t?: number },
  de: number,
  alvo: number,
): "ok" | "sem-espelho" | "longe" | "bloqueado" {
  const a = j.pessoas[de]!;
  const b = j.pessoas[alvo]!;
  if (!reflete(b.coisa) || cansado(j, alvo)) return "sem-espelho";
  if (distancia(a, b) > ALCANCE[a.coisa]) return "longe";
  if (cortaPalicada(a, b)) return "bloqueado";
  return "ok";
}
/** Baixou o espelho quando a corrente quebrou: por uns segundos, não levanta. */
export function cansado(
  j: { cansados?: Record<number, number>; t?: number },
  id: number,
) {
  return !!j.cansados && (j.cansados[id] ?? -1) > (j.t ?? 0);
}
export const CANSA = 7;

/** Quem está com a luz consegue acertar o espelho do meio? (escudo, de frente para a abertura) */
export function podeMeio(
  j: Pick<Jogo, "pessoas" | "abertura">,
  de: number,
): "ok" | "longe" | "bloqueado" {
  const a = j.pessoas[de]!;
  if (difAng(anguloNoChao(a), j.abertura) > ABERTURA) return "bloqueado";
  if (distancia(a, CENTRO) > ALCANCE[a.coisa]) return "longe";
  return "ok";
}

/** O caminho mais curto de `de` até o meio (lista de ids depois de `de`), ou null. */
export function caminho(
  j: Pick<Jogo, "pessoas" | "abertura"> & {
    cansados?: Record<number, number>;
    t?: number;
  },
  de: number,
  evitar: Set<number> = new Set(),
): number[] | null {
  const ant = new Map<number, number>([[de, -1]]);
  const fila = [de];
  while (fila.length) {
    const p = fila.shift()!;
    if (podeMeio(j, p) === "ok") {
      const out: number[] = [];
      for (let q = p; q !== de; q = ant.get(q)!) out.unshift(q);
      return out;
    }
    for (const o of j.pessoas) {
      if (ant.has(o.id) || evitar.has(o.id)) continue;
      if (podeMandar(j, p, o.id) === "ok") {
        ant.set(o.id, p);
        fila.push(o.id);
      }
    }
  }
  return null;
}

function montar(semente: number) {
  let s = semente >>> 0;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
  // a abertura dá a volta na arena: primeiro de um lado (em cima ou embaixo, perto da entrada), depois
  // do outro lado do Coliseu, e por último do lado de lá (a corrente dá a volta inteira)
  const lado = r() < 0.5 ? -1 : 1;
  const aberturas: [number, number, number] = [
    lado * (2.0 + r() * 0.3),
    lado * (0.5 - r() * 0.9),
    -lado * (2.05 + r() * 0.3),
  ];
  // a tribuna do Censor: um pedaço da arquibancada no caminho da primeira ou da segunda volta
  const tribuna = lado * (Math.PI / 2 + (r() - 0.5) * 0.8);
  const pessoas: Pessoa[] = [];
  FILAS.forEach((f, fi) => {
    for (let k = 0; k < f.n; k++) {
      const ang = Math.PI + (k / f.n) * Math.PI * 2 + (fi ? Math.PI / f.n : 0);
      const id = pessoas.length;
      let coisa: Coisa;
      const naTribuna = difAng(ang, tribuna) < 0.36;
      if (id === ENTRADA) coisa = "bandeja";
      else if (naTribuna) coisa = "guarda";
      else {
        const v = r();
        coisa =
          v < 0.1
            ? "escudo"
            : v < 0.38
              ? "bandeja"
              : v < 0.58
                ? "panela"
                : (["pao", "galinha", "jarra", "crianca"] as const)[
                    Math.floor(r() * 4)
                  ]!;
      }
      pessoas.push({
        id,
        fila: fi as 0 | 1,
        ang,
        x: CENTRO.x + Math.cos(ang) * f.rx,
        y: CENTRO.y + Math.sin(ang) * f.ry,
        coisa,
        cor: Math.floor(r() * 6),
      });
    }
  });
  // em cada abertura, um escudo na fila da frente (sorteado entre os que ficam de frente para ela)
  for (const ab of aberturas) {
    const ok = pessoas.filter(
      (p) =>
        p.fila === 1 &&
        p.coisa !== "guarda" &&
        difAng(anguloNoChao(p), ab) < ABERTURA * 0.8,
    );
    if (ok.length) ok[Math.floor(r() * ok.length)]!.coisa = "escudo";
  }
  return { pessoas, aberturas, s };
}

/** Dá para fazer as três voltas, saindo de qualquer escudo que acerte o meio na volta anterior? */
function bomColiseu(pessoas: Pessoa[], aberturas: [number, number, number]) {
  const c0 = caminho({ pessoas, abertura: aberturas[0] }, ENTRADA);
  // a primeira volta é curta (para aprender); as outras duas atravessam meia arena
  if (!c0 || c0.length < 2 || c0.length > 5) return false;
  for (let e = 0; e < 2; e++) {
    const saidas = pessoas.filter(
      (p) =>
        reflete(p.coisa) &&
        podeMeio({ pessoas, abertura: aberturas[e]! }, p.id) === "ok",
    );
    for (const p of saidas) {
      const c = caminho({ pessoas, abertura: aberturas[e + 1]! }, p.id);
      if (!c || c.length < 4 || c.length > 11) return false;
    }
  }
  return true;
}

export function novoJogo(semente?: number): Jogo {
  let s0 = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  for (let tent = 0; ; tent++) {
    const m = montar(s0);
    if (bomColiseu(m.pessoas, m.aberturas) || tent > 400) {
      return {
        t: 0,
        eclipse: 0,
        pessoas: m.pessoas,
        corrente: [ENTRADA],
        noMeio: false,
        carga: 0,
        distraidos: {},
        cansados: {},
        abertura: m.aberturas[0],
        aberturas: m.aberturas,
        etapa: 0,
        semente: m.s,
        erro: null,
        perdas: { erro: 0, caiu: 0 },
        avisos: [],
        fim: null,
      };
    }
    s0 = (Math.imul(s0, 1664525) + 1013904223) >>> 0;
  }
}

/** Volta ao ponto de controle (o começo da volta em que perdeu): a corrente que já existia continua, e o eclipse volta um pouquinho. */
export function retomar(c: Jogo): Jogo {
  // nunca volta tão tarde que não dê mais tempo: cada volta que falta tem pelo menos FOLGA do eclipse
  const eclipse = Math.max(
    0,
    Math.min(c.eclipse - 0.06, 1 - (3 - c.etapa) * FOLGA),
  );
  return {
    ...c,
    distraidos: {},
    cansados: {},
    avisos: [],
    erro: null,
    fim: null,
    noMeio: false,
    carga: 0,
    eclipse,
    perdas: { erro: 0, caiu: 0 },
  };
}
export const FOLGA = 0.3;

/** Por que perdeu: toques errados demais, a corrente quebrando (ninguém acordou quem baixava o espelho), ou devagar. */
export function causa(j: Pick<Jogo, "perdas">): "erro" | "caiu" | "lento" {
  const { erro, caiu } = j.perdas;
  if (erro < 0.08 && caiu < 0.08) return "lento";
  return erro >= caiu ? "erro" : "caiu";
}

/** 0, 1 ou 2: o povo se distrai mais a cada volta. */
export const fase = (j: Pick<Jogo, "etapa">) => j.etapa;
export const tempoDeBaixar = (j: Pick<Jogo, "etapa">) =>
  [2.2, 1.8, 1.4][j.etapa]!;
export const ultimo = (j: Jogo) => j.corrente[j.corrente.length - 1]!;

/** Entrada: tocar numa pessoa (id) ou no espelho do meio ('meio'). */
export type Toque = number | "meio" | null;

export function passo(j0: Jogo, toque: Toque, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = {
    ...j0,
    t: j0.t + dt,
    avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5),
    distraidos: { ...j0.distraidos },
    perdas: { ...j0.perdas },
  };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  j.eclipse = Math.min(1, j.eclipse + dt / DUR_ECLIPSE);
  if (j.erro && j.t - j.erro.t > 0.7) j.erro = null;
  let s = j.semente;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };

  const errar = (tipo: Aviso, para: { x: number; y: number }) => {
    j.eclipse = Math.min(1, j.eclipse + ERRO / DUR_ECLIPSE);
    j.perdas.erro += ERRO / DUR_ECLIPSE;
    j.erro = { de: ultimo(j), para, t: j.t };
    avisar(tipo);
    avisar("errou");
  };

  if (toque !== null) {
    if (toque === "meio") {
      if (!j.noMeio) {
        const p = podeMeio(j, ultimo(j));
        if (p === "ok") {
          j.noMeio = true;
          avisar("meio");
        } else errar(p, CENTRO);
      }
    } else if (j.corrente.includes(toque)) {
      if (j.distraidos[toque] !== undefined) {
        delete j.distraidos[toque];
        avisar("voltou");
      } else if (toque !== ultimo(j)) {
        // puxar a luz de volta: a corrente termina nele (para tentar outro caminho)
        const i = j.corrente.indexOf(toque);
        for (const q of j.corrente.slice(i + 1)) delete j.distraidos[q];
        j.corrente = j.corrente.slice(0, i + 1);
        j.noMeio = false;
        avisar("luz");
      }
    } else if (j.noMeio) {
      // a luz já está no meio: tocar em outro não muda nada
    } else {
      const p = podeMandar(j, ultimo(j), toque);
      if (p === "ok") {
        j.corrente = [...j.corrente, toque];
        avisar("luz");
      } else errar(p, j.pessoas[toque]!);
    }
  }

  // o povo se distrai: cada um da corrente (menos o primeiro) pode começar a baixar o espelho
  const ph = fase(j);
  const taxa = [0.02, 0.06, 0.09][ph]! * (j.noMeio ? 1.8 : 1);
  for (const id of j.corrente.slice(1)) {
    if (j.distraidos[id] === undefined && r() < taxa * dt) {
      j.distraidos[id] = 0;
      avisar("distraiu");
    }
  }
  const limite = tempoDeBaixar(j);
  for (const k of Object.keys(j.distraidos)) {
    const id = +k;
    if (j.distraidos[id] === undefined) continue;
    j.distraidos[id]! += dt;
    if (j.distraidos[id]! >= limite) {
      // baixou o espelho: a corrente quebra ali
      // quem estava dali para a frente baixa o espelho também (por uns segundos), e a luz derramada
      // faz o eclipse avançar um pouco
      const i = j.corrente.indexOf(id);
      j.cansados = { ...j.cansados };
      for (const q of j.corrente.slice(i)) {
        delete j.distraidos[q];
        j.cansados[q] = j.t + CANSA;
      }
      j.corrente = j.corrente.slice(0, i);
      j.noMeio = false;
      j.eclipse = Math.min(1, j.eclipse + ERRO / 2 / DUR_ECLIPSE);
      // a corrente quebrada também custa o caminho todo de novo: conta mais que um toque errado
      j.perdas.caiu += ERRO / DUR_ECLIPSE + 0.02 * (j.corrente.length + 1);
      avisar("caiu");
    }
  }
  j.semente = s;

  if (j.noMeio) j.carga = Math.min(1, j.carga + dt / CARGA);
  else j.carga = Math.max(0, j.carga - dt * 0.05);
  if (j.carga >= 1 && j.etapa < 2) {
    // os guardas giram a paliçada: a abertura vai para o próximo lado
    j.etapa = (j.etapa + 1) as 1 | 2;
    j.abertura = j.aberturas[j.etapa];
    j.carga = 0;
    j.noMeio = false;
    j.perdas = { erro: 0, caiu: 0 };
    avisar("virou");
  } else if (j.carga >= 1) {
    j.fim = "ganhou";
    avisar("acendeu");
  } else if (j.eclipse >= 1) {
    j.fim = "perdeu";
    avisar("acabou");
  }
  return j;
}
