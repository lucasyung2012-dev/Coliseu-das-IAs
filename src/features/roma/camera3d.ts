/**
 * A CÂMERA DE DENTRO DE CASA (09/12/2026, o Lucas: "tá muito perto... gostaria de deixar inclinada em terceira
 * pessoa"). Nas salas a câmera fica atrás do gladiador, baixa, e vira junto com ele:
 *
 * - O giro (`giro`) é o ângulo da câmera em volta dele: 0 = a câmera no sul olhando para o norte. A câmera fica
 *   em (sen giro, cos giro) a partir dele, então "atrás de quem anda para (dx, dz)" é atan2(-dx, -dz).
 * - Ela só vira quando ele anda para a frente ou para o lado (até 120 graus do "para a frente da câmera").
 *   Andando na direção da câmera (para baixo na tela) ela fica parada: dá para voltar sem a câmera dar meia
 *   volta de repente. Uma zona morta pequena não deixa a câmera tremer com o dedo mexendo um tiquinho.
 * - Vira devagar e suave (chega perto do ângulo em ~0,5 s), pelo tempo de verdade de cada quadro.
 * - O controle segue a câmera: "para cima" no joystick é para a frente da câmera (`entradaRelativa`).
 * - Ela não atravessa parede: se tem parede entre ele e o lugar da câmera, ela chega mais perto
 *   (`distanciaLivre`).
 *
 * 09/12/2026, de novo (o Lucas: "eu bato na parede e a câmera bate também, fica pulando. E a câmera vai por
 * cima. Quero inclinada para trás, uma terceira pessoa de verdade"): a câmera fica SEMPRE na mesma inclinação
 * baixa (atrás e um pouco acima do ombro), nunca sobe por cima da cabeça. Sem pulo:
 * - o ponto que ela segue é o dele suavizado, com uma folguinha (`seguirComFolga`): o empurrãozinho da parede
 *   quando ele bate não chega na câmera;
 * - a distância de verdade vai até a distância livre por uma mola criticamente amortecida (`molaCritica`):
 *   o mesmo jeito para chegar perto e para voltar, sem passar do ponto e sem tremer;
 * - a distância livre é medida com uma bolinha de raio (`distanciaLivre`), contínua: um tiquinho de mudança
 *   na posição não vira um pulo;
 * - bem perto (parede logo atrás), em vez de subir, o gladiador fica meio transparente (`opacidadeDePerto`).
 */

/** Diferença de ângulo de `a` até `b`, entre -pi e pi. */
export function difAngulo(a: number, b: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

/** O giro da câmera atrás de quem anda na direção (dx, dz). */
export const giroAtras = (dx: number, dz: number) => Math.atan2(-dx, -dz);

/** Abaixo disto (em graus) a câmera não vira: o dedo tremendo no joystick não gira nada. */
export const ZONA_MORTA = (8 * Math.PI) / 180;
/** Andando mais virado para a câmera do que isto, ela não vira (ele está voltando, para baixo da tela). */
export const LIMITE_DE_FRENTE = (120 * Math.PI) / 180;
/** Quanto tempo (ms) a câmera leva para chegar perto do ângulo novo (2/3 do caminho). */
export const TEMPO_DO_GIRO = 480;

/**
 * O próximo giro da câmera: `mov` é para onde ele anda agora (no chão: x e z), ou null parado.
 * O giro devolvido é contínuo (pode passar de pi), para a câmera nunca pular.
 */
export function proximoGiro(giro: number, mov: { x: number; z: number } | null, dt: number) {
  if (!mov || Math.hypot(mov.x, mov.z) < 1e-4) return giro;
  const d = difAngulo(giro, giroAtras(mov.x, mov.z));
  if (Math.abs(d) > LIMITE_DE_FRENTE || Math.abs(d) < ZONA_MORTA) return giro;
  const k = 1 - Math.exp(-Math.max(0, dt) / TEMPO_DO_GIRO);
  return giro + d * k;
}

/**
 * O joystick relativo à câmera: (ix, iy) na tela (y para baixo positivo) vira a direção no mapa (vx, vy).
 * "Para cima" (iy = -1) é para a frente da câmera; "para a direita", para a direita da tela.
 */
export function entradaRelativa(ix: number, iy: number, giro: number) {
  const c = Math.cos(giro);
  const sn = Math.sin(giro);
  return { vx: ix * c + iy * sn, vy: -ix * sn + iy * c };
}

/** O raio da câmera (no chão): o quanto ela fica longe das paredes. */
export const RAIO_DA_CAMERA = 0.4;
/**
 * O mais perto que a câmera chega dele: até em cima dele (de costas na parede, ela fica no lugar dele, e ele
 * transparente), nunca dentro da parede.
 */
export const PERTO_MINIMO = 0;

/** A distância do ponto (x, z) até a parede mais perto (0 se está dentro de uma), olhando até 2 quadradinhos. */
export function folgaDaParede(eParede: (x: number, y: number) => boolean, x: number, z: number) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  let melhor = Infinity;
  for (let j = iz - 2; j <= iz + 2; j++)
    for (let i = ix - 2; i <= ix + 2; i++) {
      if (!eParede(i, j)) continue;
      const dx = Math.max(i - x, 0, x - (i + 1));
      const dz = Math.max(j - z, 0, z - (j + 1));
      melhor = Math.min(melhor, Math.hypot(dx, dz));
    }
  return melhor;
}

/**
 * Até onde a câmera pode ir para trás dele sem encostar numa parede: anda do ponto dele, (ox, oz), na direção
 * da câmera (o giro), de pouquinho em pouquinho, até `distMax` (no chão), com uma bolinha de raio `raio`.
 * Colado numa parede (andando junto dela), a parede do lado não conta: a bolinha só para quando chega MAIS
 * perto de uma parede do que ele já está. O resultado muda pouco quando ele mexe pouco (sem pulo).
 */
export function distanciaLivre(eParede: (x: number, y: number) => boolean, ox: number, oz: number, giro: number, distMax: number, raio = RAIO_DA_CAMERA, passo = 0.05) {
  const sx = Math.sin(giro);
  const sz = Math.cos(giro);
  const f0 = folgaDaParede(eParede, ox, oz);
  const limite = Math.min(raio, f0 * 0.98);
  let antes = f0;
  for (let t = passo; t <= distMax + 1e-9; t += passo) {
    const f = folgaDaParede(eParede, ox + sx * t, oz + sz * t);
    if (f <= 0 || f < limite) {
      // entre o passo de antes (livre) e este: a conta de onde a folga cruzou o limite
      const fa = antes;
      const frac = fa > f ? Math.max(0, Math.min(1, (fa - limite) / (fa - f))) : 0;
      return Math.max(PERTO_MINIMO, Math.min(distMax, t - passo + passo * frac));
    }
    antes = f;
  }
  return distMax;
}

/**
 * A MOLA SEM PULO: leva `x` até `alvo` como uma mola criticamente amortecida (o jeito mais rápido de chegar sem
 * passar do ponto). `tempo` (ms) é o quanto ela demora (~2/3 do caminho num `tempo`). Igual para os dois
 * lados (chegar perto e voltar). `v` é a velocidade (por ms), guardada de um quadro para o outro.
 */
export function molaCritica(x: number, v: number, alvo: number, dt: number, tempo: number): { x: number; v: number } {
  if (dt <= 0) return { x, v };
  const w = 2 / Math.max(1, tempo);
  const e = Math.exp(-w * dt);
  const d = x - alvo;
  const tmp = (v + w * d) * dt;
  let nx = alvo + (d + tmp) * e;
  let nv = (v - w * tmp) * e;
  // nunca passa do alvo (com a velocidade de antes contra, a conta exata passaria um tiquinho)
  if ((d > 0 && nx < alvo) || (d < 0 && nx > alvo)) {
    nx = alvo;
    nv = 0;
  }
  return { x: nx, v: nv };
}

/**
 * O ponto que a câmera segue: anda atrás dele numa coleira curta (`folga`). Mexidinhas menores que a folga
 * (o empurrão da parede quando ele bate, o escorregão na quina) não mexem o ponto; andando, o ponto vem junto.
 */
export function seguirComFolga(ponto: { x: number; z: number }, pos: { x: number; z: number }, folga: number) {
  const dx = pos.x - ponto.x;
  const dz = pos.z - ponto.z;
  const d = Math.hypot(dx, dz);
  if (d <= folga) return ponto;
  const k = (d - folga) / d;
  return { x: ponto.x + dx * k, z: ponto.z + dz * k };
}

/**
 * A CÂMERA DESVIA DA QUINA: entrando numa porta de lado (andando na diagonal), a parede do lado da porta fica
 * bem atrás dele e a câmera teria de chegar colada nele. Andando, ela procura o giro mais perto do de agora
 * com espaço livre atrás (pelo menos `bom` da distância que ela quer) e devolve esse giro; null se o de agora
 * já tem espaço ou se nenhum serve. Não passa do limite de virar (ela nunca dá meia volta).
 */
export function giroComEspaco(eParede: (x: number, y: number) => boolean, ox: number, oz: number, giro: number, quer: number, giroDoPasso: number, bom = 0.75) {
  if (distanciaLivre(eParede, ox, oz, giro, quer) >= quer * 0.5) return null;
  for (let k = 1; k <= 8; k++)
    for (const lado of [1, -1]) {
      const g = giro + lado * k * 0.15;
      if (Math.abs(difAngulo(giroDoPasso, g)) > LIMITE_DE_FRENTE) continue;
      if (distanciaLivre(eParede, ox, oz, g, quer) >= quer * bom) return g;
    }
  return null;
}

/** Bem perto dele (parede logo atrás), o gladiador fica meio transparente em vez de a câmera subir. */
export const PERTO_DEMAIS = 1.2;
export function opacidadeDePerto(dist: number) {
  if (dist >= PERTO_DEMAIS) return 1;
  return Math.max(0.4, 0.4 + (0.6 * (dist - 0.5)) / (PERTO_DEMAIS - 0.5));
}

/** O lado da tela para onde ele anda (para virar o desenho): -1 esquerda, 1 direita, 0 reto. */
export function ladoNaTela(mov: { x: number; z: number }, giro: number) {
  // a direita da câmera, no chão: (cos giro, -sen giro)
  const d = mov.x * Math.cos(giro) - mov.z * Math.sin(giro);
  return Math.abs(d) < 1e-3 ? 0 : Math.sign(d);
}

/** Se ele anda se afastando da câmera (mostra as costas): o quanto o passo vai para a frente da câmera. */
export function deCostas(mov: { x: number; z: number }, giro: number, antes: boolean) {
  const n = Math.hypot(mov.x, mov.z);
  if (n < 1e-4) return antes;
  // a frente da câmera, no chão: (-sen giro, -cos giro)
  const f = (-mov.x * Math.sin(giro) - mov.z * Math.cos(giro)) / n;
  if (f > 0.35) return true;
  if (f < -0.35) return false;
  return antes;
}

/** Quanto o dedo precisa mudar de direção no joystick (em graus) para o controle pegar o giro novo da câmera. */
export const MUDOU_O_DEDO = (25 * Math.PI) / 180;

/**
 * O controle "trava" no giro da câmera de quando o dedo encostou: segurando para um lado, ele segue reto no
 * mapa enquanto a câmera vira para trás dele (sem andar em círculo). Se o dedo muda de direção no joystick, o
 * controle pega o giro de agora: virou a câmera, "para cima" passa a ser a frente nova.
 * `trava` é null com o dedo solto; `ang` é o ângulo do dedo no joystick (ou null solto).
 */
export function travarGiro(trava: { giro: number; ang: number } | null, giroCamera: number, ang: number | null) {
  if (ang === null) return null;
  if (!trava || Math.abs(difAngulo(trava.ang, ang)) > MUDOU_O_DEDO) return { giro: giroCamera, ang };
  return trava;
}
