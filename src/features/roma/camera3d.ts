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
export function proximoGiro(giro: number, mov: { x: number; z: number } | null, dt: number, forca = 1, limite?: number) {
  if (!mov || Math.hypot(mov.x, mov.z) < 1e-4 || forca <= 0) return giro;
  const atras = giroAtras(mov.x, mov.z);
  let d = difAngulo(giro, atras);
  if (Math.abs(d) > LIMITE_DE_FRENTE || Math.abs(d) < ZONA_MORTA) return giro;
  // (21/12) dentro de casa: a câmera nunca passa do `limite` para um lado ou para o outro do norte
  if (limite !== undefined) d = difAngulo(giro, Math.max(-limite, Math.min(limite, atras)));
  // `forca` (0 a 1): logo depois do dedo, ela volta a seguir devagarinho (retomarSeguir)
  const k = 1 - Math.exp((-Math.max(0, dt) * Math.min(1, forca)) / TEMPO_DO_GIRO);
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

/*
 * MEXER A CÂMERA COM O DEDO (10/12/2026, o Lucas: "quero poder mexer a câmera com o dedo. E no computador mexer
 * a câmera com o botão direito"). Arrastando na tela (fora do joystick e dos botões), a câmera gira em volta
 * dele; para cima e para baixo, inclina um pouco. Dentro de casa, gira para qualquer lado; ela fica onde o dedo
 * deixou até ele andar de novo, e aí volta devagar a seguir atrás dele (sem pulo).
 *
 * NA CIDADE, A VOLTA INTEIRA (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios"): antes o
 * giro parava em 55 graus para cada lado, porque os prédios eram só a fachada de frente. Agora cada prédio tem
 * os quatro lados (janelas, portas dos fundos, calhas, varandas) e o telhado de verdade (predios3d.ts), então a
 * câmera dá a volta inteira, 360 graus.
 */

/** O quanto a câmera gira arrastando o dedo a tela inteira de um lado ao outro (radianos). */
export const GIRO_POR_LARGURA = Math.PI * 1.1;
/** O quanto ela inclina arrastando a tela inteira de cima a baixo (radianos). */
export const INCLINA_POR_ALTURA = Math.PI * 0.4;
/** Na cidade: o quanto ela pode girar para cada lado, a partir da vista de frente (sem limite: a volta inteira). */
export const LIMITE_DA_CIDADE = Infinity;
/**
 * Na cidade: a inclinação mais baixa e a mais alta (radianos).
 * 16/12/2026 (o Lucas: "a câmera trava em um ângulo meio ruim, quero poder ver mais pra cima"): antes parava em 24
 * graus, olhando sempre meio de cima. Agora o dedo desce até 9 graus, quase atrás do ombro: dá para ver a rua lá
 * na frente, até o horizonte. Bem baixa, ela chega mais perto dele (`pertoQuandoBaixa`), não entra no chão nem
 * nos morros (`alturaLivre`), e a cidade é montada mais longe para a frente, com a névoa mais longe (`vistaBaixa`).
 * Dentro de uma casa pequena (cortada, vista de cima) ela continua parando nos 24 graus de antes.
 */
// 16/12 (o Lucas: "a câmera poder descer, ver o céu mas não tudo"): desce até 4 graus, quase rente ao chão.
// Com um prédio atrás, ela chega mais perto (até 20% da distância) em vez de subir; sobe no máximo até 40 graus.
export const ELEV_CIDADE_MIN = (4 * Math.PI) / 180;
export const ELEV_CASA_MIN = (24 * Math.PI) / 180;
/** Abaixo desta inclinação a câmera conta como "baixa" (chega mais perto, olha mais longe). */
export const ELEV_BAIXA = (30 * Math.PI) / 180;

/** O quanto a câmera está baixa: 0 de 30 graus para cima, 1 na mais baixa (suave nas pontas). */
export function vistaBaixa(elev: number) {
  const t = limitar((ELEV_BAIXA - elev) / (ELEV_BAIXA - ELEV_CIDADE_MIN), 0, 1);
  return t * t * (3 - 2 * t);
}
/** Bem baixa, a câmera chega mais perto dele (terceira pessoa): a distância vezes isto (1 de cima, 0,7 rente). */
export const pertoQuandoBaixa = (elev: number) => 1 - 0.3 * vistaBaixa(elev);
/** Até onde a cidade é montada para a frente da câmera (quadradinhos a mais além do raio) e a névoa. */
export function alcanceDaVista(elev: number) {
  const b = vistaBaixa(elev);
  // (16/12, "a névoa bege lava tudo") bem baixa, a névoa começa bem mais longe (antes 46): a rua lá na frente aparece
  return { frente: 16 + 18 * b, nevoaPerto: 34 + 22 * b, nevoaLonge: 72 + 26 * b };
}

/**
 * A CÂMERA NÃO ATRAVESSA OS PRÉDIOS (16/12/2026): bem baixa, numa rua estreita, o prédio de trás ficava entre ela e
 * o gladiador. `bate(e, d)` diz a que distância a linha que sai dele, na inclinação `e`, bate no primeiro prédio
 * (Infinity se não bate até `d`). Se bate longe (mais de `minFrac` do caminho), a câmera só chega mais perto
 * (`frac`); se bate perto, ela sobe de pouquinho até passar por cima. Devolve a inclinação e a fração da distância.
 */
export function bracoDaCamera(bate: (e: number, d: number) => number, quer: number, dist: (e: number) => number, minFrac = 0.5, max = 1.4): { elev: number; frac: number } {
  let e = quer;
  for (let k = 0; k < 40; k++) {
    const d = dist(e);
    const t = bate(e, d);
    if (t >= d) return { elev: e, frac: 1 };
    if (t >= minFrac * d || e >= max) return { elev: e, frac: Math.max(minFrac * 0.7, (t - 0.4) / d) };
    e = Math.min(max, e + 0.035);
  }
  return { elev: e, frac: 1 };
}

/**
 * Bem baixa, para onde a câmera olha: ele mais embaixo na tela (`fracao` da parte que aparece, de cima) para a rua
 * lá na frente aparecer em cima. `visivel` é quanto da tela de desenho aparece (no celular deitado, a parte de
 * baixo fica escondida); `campo` é o campo de visão (graus). Devolve quanto levantar o olhar (radianos); com
 * `baixa` 0, nada (o de sempre).
 */
export function olharParaCima(baixa: number, visivel: number, campo: number, fracao = 0.68) {
  if (baixa <= 0) return 0;
  const q = 0.5 + baixa * (fracao * visivel - 0.5);
  return Math.atan((2 * q - 1) * Math.tan((campo * Math.PI) / 360));
}

/**
 * A CÂMERA NÃO ENTRA NO CHÃO (16/12/2026): com ela baixa, um morro, um patamar ou a subida atrás dele podia ficar
 * entre a câmera e ele (ou a câmera ficava dentro do chão). Anda do ponto que ela olha (ox, oy, oz) até a câmera,
 * na inclinação `elev` e no giro `giro`, até `dist`, e devolve a menor inclinação (a partir de `elev`, subindo de
 * pouquinho) em que a linha passa por cima do chão com `folga`. `altura(x, z)` é a altura do chão.
 */
export function alturaLivre(altura: (x: number, z: number) => number, ox: number, oy: number, oz: number, giro: number, elev: number, dist: number, folga = 0.6, max = 1.4) {
  const sx = Math.sin(giro);
  const sz = Math.cos(giro);
  let e = elev;
  for (let k = 0; k < 40 && e < max; k++) {
    let tapado = false;
    const ce = Math.cos(e);
    const se = Math.sin(e);
    for (let t = 1.5; t <= dist + 1e-9 && !tapado; t += 1) {
      if (altura(ox + sx * ce * t, oz + sz * ce * t) + folga > oy + se * t) tapado = true;
    }
    if (!tapado) return e;
    e = Math.min(max, e + 0.035);
  }
  return e;
}
export const ELEV_CIDADE_MAX = (72 * Math.PI) / 180;
/** Dentro de casa: a inclinação mais baixa e a mais alta (nunca por cima da cabeça). */
export const ELEV_DENTRO_MIN = (6 * Math.PI) / 180;
/**
 * 11/12/2026 (o Lucas: "quando você entra na arena, tem só um monte de preto em volta"): na arena, a céu aberto,
 * o dedo também inclina a câmera para OLHAR PARA CIMA (a arquibancada, o velário e o céu). Ela não desce do chão:
 * quando chegaria embaixo dele, fica rente ao chão e o ponto para onde ela olha sobe.
 */
export const ELEV_ARENA_MIN = (-20 * Math.PI) / 180;
export const CHAO_DA_CAMERA = 0.45;
export function olharDeBaixo(altoQuer: number, olharY: number): { camY: number; olharY: number } {
  if (altoQuer >= CHAO_DA_CAMERA) return { camY: altoQuer, olharY };
  return { camY: CHAO_DA_CAMERA, olharY: olharY + (CHAO_DA_CAMERA - altoQuer) * 2.4 };
}
export const ELEV_DENTRO_MAX = (38 * Math.PI) / 180;
/** Quanto tempo (ms), depois que ele volta a andar, até a câmera seguir atrás dele com toda a força. */
export const TEMPO_DE_RETOMAR = 900;

export const limitar = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * Um arrasto do dedo (dx, dy em pixels, numa tela de `largura` x `altura`) vira giro e inclinação. Igual aos
 * visualizadores 3D: arrastando para a direita, o mundo gira junto com o dedo (a câmera vai para a esquerda);
 * arrastando para baixo, a câmera sobe (olha mais de cima).
 */
export function arrastoParaGiro(dx: number, dy: number, largura: number, altura: number) {
  return { giro: (-dx / Math.max(1, largura)) * GIRO_POR_LARGURA, elev: (dy / Math.max(1, altura)) * INCLINA_POR_ALTURA };
}

/**
 * Na cidade: o giro do dedo (somado ao giro sozinho da câmera, `auto`) não passa de `limite` para cada lado da
 * vista de frente do lugar (`frente`). Devolve o giro do dedo já cortado (para arrastar mais não acumular).
 * Com o limite de sempre (sem limite), o dedo gira à vontade: só guarda o giro numa volta (entre -pi e pi da
 * frente), para o número não crescer sem fim de tanto girar.
 */
export function giroManualDaCidade(manual: number, auto: number, frente: number, limite = LIMITE_DA_CIDADE) {
  if (!Number.isFinite(limite)) return frente - auto + difAngulo(0, auto + manual - frente);
  const total = limitar(auto + manual, frente - limite, frente + limite);
  return total - auto;
}

/**
 * Até onde os pedaços do chão, os prédios e a gente são montados em volta dele (x de..ate, y de..ate). A
 * câmera olha de `giro` (0 = do sul para o norte): para a frente da câmera vai mais longe (`raio` + `frente`),
 * para trás dela, menos (`raio` - `frente`). Com o giro 0 é o mesmo de sempre (40 para os lados, 56 para o
 * norte, 24 para o sul).
 */
export function janelaDaVista(x: number, y: number, giro: number, raio = 40, frente = 16) {
  // a frente da câmera, no chão: (-sen giro, -cos giro)
  const fx = -Math.sin(giro);
  const fz = -Math.cos(giro);
  return { x0: x - (raio - frente * fx), x1: x + raio + frente * fx, y0: y - (raio - frente * fz), y1: y + raio + frente * fz };
}

/**
 * A volta a seguir atrás dele depois do dedo: `forca` vai de 0 (o dedo acabou de soltar: a câmera fica onde
 * estava) a 1 (segue como sempre), só enquanto ele anda, em `TEMPO_DE_RETOMAR` ms, pelo tempo de verdade.
 */
export function retomarSeguir(forca: number, andando: boolean, dt: number) {
  if (!andando) return forca;
  return Math.min(1, forca + Math.max(0, dt) / TEMPO_DE_RETOMAR);
}
/** A força de verdade: começa e termina devagar (sem tranco na hora que ele sai andando). */
export const pesoDeRetomar = (forca: number) => {
  const f = limitar(forca, 0, 1);
  return f * f * (3 - 2 * f);
};

/**
 * Suavizar pelo tempo de verdade (não pelo quadro): a fração do caminho até o alvo andada em `dt` ms, com
 * `tempo` ms para chegar a ~2/3. Num celular mais lento (menos quadros por segundo) o resultado é o mesmo.
 */
export function suave(dt: number, tempo: number) {
  if (dt <= 0) return 0;
  return 1 - Math.exp(-dt / Math.max(1e-6, tempo));
}

/**
 * Para que lado da tela o desenho dele olha (true = esquerda), com folga: só troca quando ele anda mesmo para
 * o outro lado (mais de `FOLGA_DO_LADO` do passo para o lado). Andando quase reto para cima ou para baixo da
 * tela, ou escorregando na parede, o desenho não fica virando de um lado para o outro.
 */
export const FOLGA_DO_LADO = 0.3;
export function olhaParaEsquerda(mov: { x: number; z: number }, giro: number, antes: boolean) {
  const n = Math.hypot(mov.x, mov.z);
  if (n < 1e-4) return antes;
  const d = (mov.x * Math.cos(giro) - mov.z * Math.sin(giro)) / n;
  if (d < -FOLGA_DO_LADO) return true;
  if (d > FOLGA_DO_LADO) return false;
  return antes;
}

/**
 * O GLADIADOR NO PIXEL CERTO: o desenho dele é em pixel (sem borrar); parando entre dois pixels da tela, os
 * pixels do desenho mudam de largura de um quadro para o outro e ele "treme". A câmera anda o pedacinho de
 * pixel que falta para ele cair certinho num pixel. Recebe onde ele cai na tela (-1 a 1) e o tamanho da tela;
 * devolve o deslocamento (em pixels, menos de meio) para a câmera.
 */
export function encaixeNoPixel(ndcX: number, ndcY: number, largura: number, altura: number) {
  const px = ((ndcX + 1) / 2) * largura;
  const py = ((1 - ndcY) / 2) * altura;
  return { x: px - Math.round(px), y: py - Math.round(py) };
}

/**
 * A CÂMERA DE DENTRO NÃO DÁ MEIA-VOLTA (21/12/2026, a Sofia: "dentro de outra casa a câmera ficou invertida, o N do
 * minimapa ficou embaixo, o joystick parecia andar pro lado errado e eu fiquei presa num canto"). Ela continua
 * virando atrás dele, mas no máximo 90 graus para cada lado do norte (o mesmo "para cima" da rua): o norte do
 * minimapa nunca fica embaixo. O dedo ainda gira para onde quiser; quando ele volta a andar, a câmera volta devagar.
 */
export const LIMITE_DENTRO = Math.PI / 2;

/** Puxa o giro de volta para dentro do limite (devagar, pelo `peso` de seguir: 0 = o dedo segurando, não puxa). */
export function giroDentroDoLimite(giro: number, dt: number, peso = 1, limite = LIMITE_DENTRO) {
  const d = difAngulo(0, giro);
  if (Math.abs(d) <= limite || peso <= 0) return giro;
  const k = 1 - Math.exp((-Math.max(0, dt) * Math.min(1, peso)) / TEMPO_DO_GIRO);
  return giro + (Math.sign(d) * limite - d) * k;
}
