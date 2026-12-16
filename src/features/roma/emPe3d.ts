import { difAngulo } from './camera3d';

/**
 * AS COISAS EM PÉ FICAM EM PÉ DE QUALQUER LADO (16/12/2026, o Lucas: "os objetos tão deitados"). Com a câmera da
 * cidade dando a volta inteira (o dedo, `manual.giro`), os desenhos em pé que ficavam parados de frente para o sul
 * se estragavam:
 * - o desenho largo (a banca com o toldo listrado) inclinava para trás em volta do PRÓPRIO eixo, que só bate com o
 *   da câmera de frente: de lado ele aparecia deitado no chão, na diagonal;
 * - o desenho estreito (a estátua, a placa) virava duas placas cruzadas: de quina, duas metades tortas, parecendo
 *   quebrado ou esticado.
 *
 * Agora cada desenho em pé tem um jeito:
 * - 'vira' (quase tudo: bancas, estátuas, placas, o quadro do Brutus, lampiões, bonecos de treino, carroças...): olha sempre para a
 *   câmera, só girando em volta do eixo de pé, e inclina para trás junto com ela, igual à gente da rua. De
 *   qualquer lado se vê a coisa inteira, em pé. Ele fica na beirada da pegada do lado da câmera (de frente, o
 *   mesmo lugar de sempre);
 * - 'cruz' (as plantas): duas placas cruzadas, retas (de qualquer lado parece uma planta);
 * - 'fixo' (o que é chato de verdade ou faz parte de um muro: portão, tapume, varal, cartaz na parede): fica de
 *   frente para o lado dele, e só inclina o tanto que a câmera está de frente para ele (de lado, fica em pé e
 *   fino, como uma tábua de verdade; nunca deitado).
 * Tudo isso é só girar a malha a cada quadro: nada novo para desenhar (o iPhone nem sente).
 */
export type JeitoEmPe = 'vira' | 'cruz' | 'fixo';

/** As plantas: dois desenhos cruzados (de qualquer lado parecem uma planta). */
export const PLANTA_CRUZADA = new Set(['pinheiro', 'cipreste', 'loureiro', 'junco']);

/** O que é chato de verdade, ou faz parte de um muro ou de uma parede: fica de frente para o lado dele. */
export const CHATO_DE_VERDADE = new Set([
  'cartaz', 'altar-esquina', 'cipo-agua', 'portao', 'portao-ludus', 'tapume', 'varal', 'barricada', 'palanque',
  'pergola', 'camarote', 'carceres', 'rede-secando', 'roda-agua', 'bica-aqueduto', 'arco-viga', 'arco-pilar', 'arco-aqueduto', 'pilar-aqueduto',
]);

/** O jeito de cada enfeite da rua. */
export function jeitoDoEnfeite(tipo: string): JeitoEmPe {
  if (PLANTA_CRUZADA.has(tipo)) return 'cruz';
  if (CHATO_DE_VERDADE.has(tipo)) return 'fixo';
  return 'vira';
}

/**
 * Como o desenho fica neste quadro: a inclinação para trás (`x`, em radianos, já com o sinal do three.js) e o giro
 * em volta do eixo de pé (`y`). `giroFixo` é para onde o desenho fixo olha; `giroCamera` é o giro da câmera (0 = do
 * sul para o norte); `inclina` é a inclinação da gente (negativa: para trás).
 */
export function poseEmPe(jeito: JeitoEmPe, giroFixo: number, giroCamera: number, inclina: number): { x: number; y: number } {
  if (jeito === 'vira') return { x: inclina, y: giroCamera };
  if (jeito === 'cruz') return { x: 0, y: giroFixo };
  // fixo: de frente inclina inteiro; um pouco de lado já quase nada (inclinado e visto de quina, ele parecia
  // torto, deitando na diagonal); de lado, em pé; de costas, inclina para o outro lado (para a câmera)
  const c = Math.cos(difAngulo(giroFixo, giroCamera));
  return { x: inclina * c * c * c, y: giroFixo };
}

/**
 * Onde o pé do desenho que vira fica: no meio da pegada (cx, cz) mais `meio` para o lado da câmera. Com a câmera
 * no sul (giro 0) é a beirada sul, o lugar de sempre; com ela no norte, a beirada norte (a coisa não fica "atrás"
 * do próprio lugar).
 */
export function peDoQueVira(cx: number, cz: number, giroCamera: number, meio = 0.5) {
  return { x: cx + Math.sin(giroCamera) * meio, z: cz + Math.cos(giroCamera) * meio };
}
