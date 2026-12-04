/**
 * OS ANÉIS DA NAUMAQUIA (refeito em 03/12/2026; Round 2 no mesmo dia): a arena inundada vista de cima.
 * No centro, o barco do campeão; em volta, três anéis de barcos girando (cada anel para um lado).
 * Você anda pela beira (ou em cima do barco onde está) e pula para o anel de dentro quando um barco
 * vai estar na sua frente.
 *  - Cada tentativa é outra arena: quantos barcos, o tamanho deles, a velocidade de cada anel.
 *  - Os remadores não remam igual: cada anel acelera e freia (dá para ver pelos remos).
 *  - Barcos de TODOS os anéis afundam de vez em quando (borbulham antes). Quem está em cima tem que
 *    sair: pular para dentro, para fora, ou andar.
 *  - A tela mostra onde você cai (a marca) e acende quando tem barco PERTO, não quando o pulo dá
 *    certo: quem lê o barco chegando acerta; quem só olha a marca cai na água.
 * Ângulos em graus; 90° é "embaixo" (a câmera gira para você ficar sempre embaixo).
 */

export interface Barco {
  /** onde começa (graus) no tempo 0 */
  a0: number;
  /** o tamanho do barco (graus) */
  tam: number;
  /** quando ele começa a afundar (cada vez fica AFUNDADO segundos no fundo) */
  afunda: number[];
  /** o barco da bandeira do anel: pise nele para tomar o anel (e poder pular para o próximo) */
  bandeira: boolean;
}
export interface Anel {
  raio: number;
  /** graus por segundo, em média (positivo = sentido horário na tela) */
  vel: number;
  /** os remadores aceleram e freiam: vel * (1 + amp * sin(w t + fase)) */
  surto: { amp: number; w: number; fase: number };
  barcos: Barco[];
}

export const RAIO_BEIRA = 9.3;
export const RAIO_CENTRO = 1.4;
export const RAIOS = [8.0, 6.7, 5.4, 4.1, 2.85];
export const N_ANEIS = 5;
/** chances (cair na água custa uma; você volta para o último anel alcançado) */
export const VIDAS = 3;

export const VEL_ANDAR = 3.2; // unidades por segundo
export const PULO_DURA = 0.5;
/** quanto tempo o barco fica afundado, e quanto tempo antes ele avisa (borbulha) */
export const AFUNDADO = 2.4;
export const AVISO_AFUNDA = 1.5;
/** a marca de onde você cai acende quando algum barco está a menos disso (graus) dela */
export const PERTO_MARCA = 30;

export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** O ângulo normalizado para 0..360. */
export const norm = (a: number) => ((a % 360) + 360) % 360;

/** A arena desta tentativa: barcos, tamanhos, velocidades e quando cada barco afunda. */
export function sortearAneis(semente: number): Anel[] {
  const rnd = sorteio(semente);
  const entre = (a: number, b: number) => a + rnd() * (b - a);
  const lado = rnd() < 0.5 ? 1 : -1;
  // de fora para dentro: barcos menores, anéis mais rápidos, afundando mais vezes
  const formas = [
    { n: 4, tam: [28, 36], vel: [10, 15], afunda: [18, 28] },
    { n: 3, tam: [28, 36], vel: [17, 24], afunda: [12, 20] },
    { n: 3, tam: [30, 38], vel: [26, 34], afunda: [9, 15] },
    { n: rnd() < 0.5 ? 3 : 2, tam: [34, 44], vel: [34, 44], afunda: [7, 12] },
    { n: 2, tam: [44, 54], vel: [42, 54], afunda: [6, 10] },
  ];
  return formas.map((f, k) => {
    const passo = 360 / f.n;
    const giro = rnd() * 360;
    const comBandeira = Math.floor(rnd() * f.n);
    const barcos: Barco[] = Array.from({ length: f.n }, (_, i) => {
      // o barco da bandeira é maior e afunda menos (é o ponto de controle do anel)
      const tam = entre(f.tam[0]!, f.tam[1]!) * (i === comBandeira ? 1 : 1);
      const folga = passo - tam - 14; // sempre sobra água entre dois barcos
      const afunda: number[] = [];
      const vezes = i === comBandeira ? 2 : 1;
      for (let s = entre(4, 12) + k; s < 400; s += entre(f.afunda[0]!, f.afunda[1]!) * vezes) afunda.push(s);
      return { a0: norm(giro + i * passo + rnd() * Math.max(0, folga)), tam, afunda, bandeira: i === comBandeira };
    });
    return {
      raio: RAIOS[k]!,
      vel: entre(f.vel[0]!, f.vel[1]!) * (k % 2 === 0 ? lado : -lado),
      surto: { amp: entre(0.3, 0.55), w: (2 * Math.PI) / entre(4.5, 8), fase: rnd() * 2 * Math.PI },
      barcos,
    };
  });
}

/** O barco do campeão gira devagar (vai e volta); só dá para subir pela prancha (este ângulo, mais ou menos PRANCHA graus). */
export const PRANCHA = 20;
export function anguloPrancha(t: number): number {
  return norm(200 + Math.sin(t * 0.35) * 160 + t * 9);
}
/** A prancha está na sua frente (no ângulo a)? */
export function naPrancha(a: number, t: number, folga = 0): boolean {
  const d = norm(a - anguloPrancha(t));
  return Math.min(d, 360 - d) <= PRANCHA - folga;
}

/** Quanto o anel já girou até o tempo t (graus). */
export function giroDoAnel(anel: Anel, t: number) {
  const { amp, w, fase } = anel.surto;
  return anel.vel * (t - (amp / w) * (Math.cos(w * t + fase) - Math.cos(fase)));
}
/** A velocidade do anel agora (graus por segundo). */
export const velDoAnel = (anel: Anel, t: number) => anel.vel * (1 + anel.surto.amp * Math.sin(anel.surto.w * t + anel.surto.fase));

export function anguloDoBarco(anel: Anel, b: Barco, t: number) {
  return norm(b.a0 + giroDoAnel(anel, t));
}

/** Como está o barco: boiando, avisando (borbulhando) ou afundado. */
export function estadoDoBarco(b: Barco, t: number): 'boia' | 'avisa' | 'afundado' {
  for (const s of b.afunda) {
    if (s - AVISO_AFUNDA > t) break;
    if (t >= s && t < s + AFUNDADO) return 'afundado';
    if (t >= s - AVISO_AFUNDA && t < s) return 'avisa';
  }
  return 'boia';
}

/** Qual barco do anel está embaixo do ângulo a (e a que distância do começo dele, em graus). */
export function barcoEm(anel: Anel, a: number, t: number, margem = 3): { i: number; dentro: number } | null {
  for (let i = 0; i < anel.barcos.length; i++) {
    const b = anel.barcos[i]!;
    if (estadoDoBarco(b, t) === 'afundado') continue;
    const d = norm(a - anguloDoBarco(anel, b, t));
    if (d >= margem && d <= b.tam - margem) return { i, dentro: d };
  }
  return null;
}

export type Aviso = 'caiu' | 'pulou' | 'anel' | 'chegou' | 'afundou' | 'trancado';

export interface Jogo {
  t: number;
  aneis: Anel[];
  /** -1 = na beira; 0..2 = nos anéis; 3 = no barco do campeão */
  anel: number;
  /** na beira: o ângulo; num barco: qual barco e quanto para dentro dele */
  angulo: number;
  barco: { i: number; dentro: number } | null;
  pulo: { de: number; para: number; t0: number; angulo: number } | null;
  vidas: number;
  /** o anel mais de dentro já tomado (pisou no barco da bandeira): é o ponto de controle */
  melhor: number;
  imuneAte: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'chegou' | 'perdeu' | null;
}

export function novoJogo(semente = Math.floor(Math.random() * 1e9)): Jogo {
  const aneis = sortearAneis(semente);
  // o barco da bandeira do 1º anel já vem chegando (de 40 a 100 graus antes de você, a favor da
  // correnteza): ninguém começa esperando meia volta do anel
  const a0 = aneis[0]!;
  const b = a0.barcos.find((x) => x.bandeira)!;
  const antes = 40 + (Math.abs(Math.floor(semente)) % 61);
  const giro = norm(90 - Math.sign(a0.vel) * antes - (b.a0 + b.tam / 2));
  aneis[0] = { ...a0, barcos: a0.barcos.map((x) => ({ ...x, a0: norm(x.a0 + giro) })) };
  return { t: 0, aneis, anel: -1, angulo: 90, barco: null, pulo: null, vidas: VIDAS, melhor: -1, imuneAte: 0, avisos: [], fim: null };
}

export const raioDoAnel = (j: Jogo, k: number) => (k < 0 ? RAIO_BEIRA : k >= j.aneis.length ? RAIO_CENTRO : j.aneis[k]!.raio);

/** O ângulo onde o herói está agora (no barco, ele gira junto). */
export function anguloDoHeroi(j: Jogo): number {
  if (j.pulo) return j.pulo.angulo;
  if (j.anel >= 0 && j.anel < j.aneis.length && j.barco) {
    const anel = j.aneis[j.anel]!;
    return norm(anguloDoBarco(anel, anel.barcos[j.barco.i]!, j.t) + j.barco.dentro);
  }
  return j.angulo;
}

/** O raio onde o herói está (no meio do pulo, entre os dois anéis). */
export function raioDoHeroi(j: Jogo): number {
  if (!j.pulo) return raioDoAnel(j, j.anel);
  const k = Math.min(1, (j.t - j.pulo.t0) / PULO_DURA);
  return raioDoAnel(j, j.pulo.de) + (raioDoAnel(j, j.pulo.para) - raioDoAnel(j, j.pulo.de)) * k;
}

/** O barco em que o herói está (ou null). */
export function barcoDoHeroi(j: Jogo): Barco | null {
  if (j.pulo || j.anel < 0 || j.anel >= j.aneis.length || !j.barco) return null;
  return j.aneis[j.anel]!.barcos[j.barco.i]!;
}

/** Pode pular para dentro? Da beira sempre; de um anel, só depois de tomar a bandeira dele. */
export const podeEntrar = (j: Jogo) => j.anel < 0 || j.melhor >= j.anel;
/** O anel para onde você vai precisa da bandeira (ainda não foi tomado)? */
export const precisaBandeira = (j: Jogo, para: number) => para === j.melhor + 1 && para < j.aneis.length;

export interface Entrada {
  andar: number; // -1 esquerda, 1 direita (na tela)
  dentro: boolean; // pular para dentro
  fora: boolean; // pular para fora
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  if (j.pulo) {
    if (j.t - j.pulo.t0 >= PULO_DURA) {
      const para = j.pulo.para;
      const a = j.pulo.angulo;
      j.pulo = null;
      if (para < 0) {
        j.anel = -1;
        j.angulo = a;
        j.barco = null;
      } else if (para >= j.aneis.length) {
        // bateu no casco do campeão, fora da prancha: água!
        if (!naPrancha(a, j.t)) return caiu(j, a);
        j.anel = para;
        j.fim = 'chegou';
        avisar('chegou');
        return j;
      } else {
        const b = barcoEm(j.aneis[para]!, a, j.t, 1.5);
        if (!b) return caiu(j, a);
        j.anel = para;
        j.barco = b;
        if (para === j.melhor + 1 && j.aneis[para]!.barcos[b.i]!.bandeira) {
          j.melhor = para;
          avisar('anel');
        }
      }
    }
    return j;
  }

  // em cima de um barco que afundou: água!
  const meu = barcoDoHeroi(j);
  if (meu && estadoDoBarco(meu, j.t) === 'afundado') {
    avisar('afundou');
    return caiu(j, anguloDoHeroi(j));
  }

  // andar (na tela: para a esquerda = sentido horário, porque o herói fica embaixo)
  if (ent.andar) {
    const r = raioDoAnel(j, j.anel);
    const graus = ((VEL_ANDAR * dt) / r) * (180 / Math.PI) * ent.andar * -1;
    if (j.anel < 0) j.angulo = norm(j.angulo + graus);
    else if (j.barco && meu) j.barco = { ...j.barco, dentro: Math.max(2, Math.min(meu.tam - 2, j.barco.dentro + graus)) };
  }

  const nadando = j.t < j.imuneAte;
  if (nadando) return j;
  if (ent.dentro && j.anel < j.aneis.length && !podeEntrar(j)) {
    // sem a bandeira deste anel, não dá para ir mais para dentro
    if (!j.avisos.some((a) => a.tipo === 'trancado' && j.t - a.t < 0.6)) avisar('trancado');
  } else if (ent.dentro && j.anel < j.aneis.length) {
    j.pulo = { de: j.anel, para: j.anel + 1, t0: j.t, angulo: anguloDoHeroi(j) };
    avisar('pulou');
  } else if (ent.fora && j.anel >= 0) {
    j.pulo = { de: j.anel, para: j.anel - 1, t0: j.t, angulo: anguloDoHeroi(j) };
    avisar('pulou');
  }
  return j;
}

/** Depois da água, quanto tempo você fica nadando de volta (sem poder pular). */
export const NADANDO = 1.1;

function caiu(j: Jogo, angulo: number): Jogo {
  j.avisos = [...j.avisos, { tipo: 'caiu', t: j.t }];
  j.vidas--;
  j.pulo = null;
  j.imuneAte = j.t + NADANDO;
  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    return j;
  }
  // o ponto de controle: você volta para o anel mais de dentro que já alcançou, num barco firme
  // (o mais perto de onde caiu); se ainda não alcançou nenhum, para a beira
  const k = j.melhor;
  const anel = k >= 0 ? j.aneis[k] : undefined;
  if (anel) {
    const firmes = anel.barcos
      .map((b, i) => ({ b, i }))
      .filter(({ b }) => {
        for (let s = 0; s < NADANDO + 2.5; s += 0.1) if (estadoDoBarco(b, j.t + s) !== 'boia') return false;
        return true;
      });
    const meio = (b: Barco) => norm(anguloDoBarco(anel, b, j.t) + b.tam / 2);
    const dist = (b: Barco) => Math.min(norm(meio(b) - angulo), norm(angulo - meio(b)));
    // de preferência o barco da bandeira (o ponto de controle), senão o mais perto
    const melhor = firmes.sort((x, y) => Number(y.b.bandeira) - Number(x.b.bandeira) || dist(x.b) - dist(y.b))[0];
    if (melhor) {
      j.anel = k;
      j.barco = { i: melhor.i, dentro: melhor.b.tam / 2 };
      return j;
    }
  }
  j.angulo = angulo;
  j.anel = -1;
  j.barco = null;
  return j;
}

/**
 * A marca de onde você cai acende? Só diz que tem barco PERTO da marca agora (chegando ou indo
 * embora), não que o pulo dá certo. É o que a tela mostra.
 */
export function marcaAcesa(j: Jogo): boolean {
  const para = j.anel + 1;
  if (j.pulo || para >= j.aneis.length) return false;
  const anel = j.aneis[para]!;
  const a = anguloDoHeroi(j);
  return anel.barcos.some((b) => {
    if (estadoDoBarco(b, j.t) === 'afundado') return false;
    const d = norm(a - anguloDoBarco(anel, b, j.t));
    return d <= b.tam + PERTO_MARCA || d >= 360 - PERTO_MARCA;
  });
}

/**
 * Pular para dentro (ou para fora) agora daria certo, e o barco aguenta um tempo depois?
 * Só para os testes e os robôs: a tela NÃO mostra isso.
 */
export function pousaria(j: Jogo, para = j.anel + 1, folga = 4, aguenta = 1.4): boolean {
  if (para > j.anel && !podeEntrar(j)) return false;
  if (para >= j.aneis.length) return naPrancha(anguloDoHeroi(j), j.t + PULO_DURA, folga);
  if (para < 0) return true;
  const t = j.t + PULO_DURA;
  const b = barcoEm(j.aneis[para]!, anguloDoHeroi(j), t, folga);
  if (!b) return false;
  const barco = j.aneis[para]!.barcos[b.i]!;
  // para dentro, num anel ainda não tomado, só vale cair no barco da bandeira
  if (para > j.anel && precisaBandeira(j, para) && !barco.bandeira) return false;
  for (let s = 0; s < aguenta; s += 0.1) if (estadoDoBarco(barco, t + s) !== 'boia') return false;
  return true;
}
