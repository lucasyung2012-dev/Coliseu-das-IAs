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

/** Quanto a câmera fica longe da parede (para não ver por dentro dela). */
export const FOLGA_DA_PAREDE = 0.35;
/** Meia largura da câmera, para os lados: mais que meio quadradinho, para ela não entrar numa porta estreita. */
export const LARGURA_DA_CAMERA = 0.6;
/** O mais perto que a câmera chega dele. */
export const PERTO_MINIMO = 0.15;

/**
 * Até onde a câmera pode ir para trás dele sem entrar numa parede: anda do pé dele, (ox, oz), na direção da
 * câmera (o giro), de pouquinho em pouquinho, até `distMax` (no chão). Se bate numa parede, para antes dela
 * com uma folga. `eParede(x, y)` diz se o quadradinho é parede.
 */
export function distanciaLivre(eParede: (x: number, y: number) => boolean, ox: number, oz: number, giro: number, distMax: number, passo = 0.08) {
  const sx = Math.sin(giro);
  const sz = Math.cos(giro);
  const parede = (x: number, z: number) => eParede(Math.floor(x), Math.floor(z));
  // dos lados também (a câmera tem largura: numa porta estreita ela via por dentro do batente). O lado que
  // já é parede onde ele está (andando colado numa parede comprida) não conta.
  const px = sz * LARGURA_DA_CAMERA;
  const pz = -sx * LARGURA_DA_CAMERA;
  const ladoE = !parede(ox + px, oz + pz);
  const ladoD = !parede(ox - px, oz - pz);
  for (let t = passo; t <= distMax + FOLGA_DA_PAREDE; t += passo) {
    const x = ox + sx * t;
    const z = oz + sz * t;
    if (parede(x, z) || (ladoE && parede(x + px, z + pz)) || (ladoD && parede(x - px, z - pz))) return Math.max(PERTO_MINIMO, Math.min(distMax, t - passo - FOLGA_DA_PAREDE));
  }
  return distMax;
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
