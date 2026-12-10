import * as THREE from 'three';
import { FACHADA, type Predio } from '@/game/roma/romaNova';
import { MARGENS } from '@/game/roma/margens';
import { PX } from './desenhoRoma';
import { escurecer, material, quad, sorteio, tela, textura } from './pixel3d';

/**
 * OS PRÉDIOS MODERNOS DE ROMA (06/12/2026, o Lucas: "como é uma rua futurista sem prédio? Troca a maioria
 * das casas por prédio. Prédio moderno mesmo, não casa empilhada em cima de casa. Recepção e tudo. Mas com
 * estilo de Roma antiga ainda").
 *
 * Cada prédio: o TÉRREO alto (a recepção: travertino, a porta de bronze da loja de sempre, colunas finas e
 * uma marquise de bronze), o CORPO de vários andares (pilastras de mármore entre janelões escuros de vidro,
 * uma faixa de bronze em cada andar), a CORNIJA de mármore e, lá em cima, o TERRAÇO recuado com pérgula de
 * colunas e jardim (ciprestes em vaso). Cada um com a sua altura, a sua cor e o seu jeito de janela.
 * A Margem Velha e Óstia (a Roma de antes) continuam com as casas antigas.
 */

const ANTIGOS = new Set(MARGENS.map((p) => p.id));
/** Os jeitos que continuam casa (a Roma de antes, lugares pequenos que pedem casa). */
// o Ludus continua a escola antiga dos gladiadores (cozinha, enfermaria, armaria, casa do Brutus, troféus)
const CASA_SEMPRE = new Set<string>(['casa-calpurnia', 'oficina-fio', 'estabulo', 'viveiro', 'refeitorio', 'enfermaria', 'armaria', 'sala-brutus', 'trofeus', 'quarto-cassius', 'quarto-octavius', 'quarto-helios', 'salao-escuro', 'sala-batalhas']);

const hash = (p: Predio) => {
  let h = 7;
  for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h;
};

/** Vira prédio moderno? (a maioria das casas e ínsulas da cidade nova) */
export function ehTorre(p: Predio): boolean {
  if (ANTIGOS.has(p.id) || CASA_SEMPRE.has(p.jeito)) return false;
  if (p.tipo === 'grande') return false;
  if (p.w < 5) return false;
  // um em cada cinco continua casa (a rua fica variada: prédio, casa, prédio)
  return hash(p) % 5 !== 0;
}

export const ALTO_DO_TERREO = 2.7;
export const ALTO_DO_ANDAR = 1.45;

/** Quantos andares (acima do térreo): os largos sobem mais. */
export function andaresDe(p: Predio) {
  const h = hash(p);
  const base = p.tipo === 'fundo' ? 4 : 3;
  return base + (h % 4) + Math.min(3, Math.floor(p.w / 6));
}

/** A altura do prédio inteiro (para a sombra e para a câmera). */
export function alturaDaTorre(p: Predio) {
  return ALTO_DO_TERREO + andaresDe(p) * ALTO_DO_ANDAR + 0.5;
}

/** As cores de cada prédio: o mármore (do jeito da parede), o bronze e o vidro. */
function paleta(p: Predio) {
  const h = hash(p);
  const pedras = ['#ece4d2', '#e4d6bc', '#efe9de', '#d9cbb0', '#e8dccb', '#d6d2c6'];
  const vidros = ['#2a3640', '#26303a', '#33302a', '#1f2a34', '#2c3a3a'];
  return {
    pedra: pedras[h % pedras.length]!,
    bronze: ['#b07a3a', '#9a6a34', '#c08a44'][h % 3]!,
    vidro: vidros[(h >> 2) % vidros.length]!,
    destaque: p.telhado,
  };
}

/** A fachada dos andares: pilastras de mármore, janelões de vidro, faixa de bronze em cada andar. */
function telaDosAndares(larg: number, andares: number, p: Predio, lado: number) {
  const c = tela(Math.round(larg * PX), Math.round(andares * ALTO_DO_ANDAR * PX));
  const g = c.getContext('2d');
  if (!g) return c;
  const cor = paleta(p);
  const s = sorteio(hash(p) * 7 + lado);
  const W = c.width;
  const H = c.height;
  const A = ALTO_DO_ANDAR * PX;
  g.fillStyle = cor.pedra;
  g.fillRect(0, 0, W, H);
  // o jeito das janelas deste prédio: 0 = janelões altos, 1 = janelas em arco (romanas), 2 = faixas de vidro
  const jeito = hash(p) % 3;
  const passo = jeito === 2 ? W : Math.max(10, Math.round(PX * (0.9 + (hash(p) % 3) * 0.2)));
  for (let a = 0; a < andares; a++) {
    const y = Math.round(a * A);
    // a faixa de bronze do andar
    g.fillStyle = cor.bronze;
    g.fillRect(0, y + Math.round(A) - 3, W, 2);
    g.fillStyle = escurecer(cor.pedra, 0.86);
    g.fillRect(0, y + Math.round(A) - 1, W, 1);
    if (jeito === 2) {
      // a faixa de vidro de ponta a ponta, com as colunas finas na frente
      g.fillStyle = cor.vidro;
      g.fillRect(2, y + 4, W - 4, Math.round(A) - 9);
      g.fillStyle = 'rgba(200,220,235,0.18)';
      for (let x = 4; x < W - 4; x += 9) g.fillRect(x, y + 5, 2, Math.round(A) - 11);
      g.fillStyle = escurecer(cor.pedra, 0.95);
      for (let x = 0; x < W; x += 12) g.fillRect(x, y + 3, 2, Math.round(A) - 6);
      continue;
    }
    for (let x = Math.round((W % passo) / 2) + 2; x + passo - 4 <= W; x += passo) {
      const w = passo - 5;
      const h = Math.round(A) - 8;
      g.fillStyle = cor.vidro;
      if (jeito === 1) {
        // a janela em arco
        g.fillRect(x, y + 6, w, h - 2);
        g.fillRect(x + 1, y + 5, w - 2, 1);
        g.fillRect(x + 2, y + 4, w - 4, 1);
      } else {
        g.fillRect(x, y + 4, w, h);
      }
      // o brilho do céu no vidro e, às vezes, uma luz acesa ou uma planta no parapeito
      g.fillStyle = 'rgba(210,228,240,0.22)';
      g.fillRect(x + 1, y + 6, 1, h - 6);
      if (s() < 0.18) {
        g.fillStyle = '#e8c070';
        g.fillRect(x + 2, y + Math.round(h / 2), w - 4, Math.round(h / 3));
      }
      if (s() < 0.2) {
        g.fillStyle = '#4a7a3a';
        g.fillRect(x - 1, y + h + 2, w + 2, 2);
      }
      // a pilastra de mármore entre as janelas
      g.fillStyle = escurecer(cor.pedra, 1.04);
      g.fillRect(x + w + 1, y + 2, 2, Math.round(A) - 4);
    }
  }
  return c;
}

/** O térreo: travertino em blocos grandes, com a fachada da loja (a porta de sempre) no meio. */
function telaDoTerreo(larg: number, p: Predio, sprite: HTMLCanvasElement | null) {
  const c = tela(Math.round(larg * PX), Math.round(ALTO_DO_TERREO * PX));
  const g = c.getContext('2d');
  if (!g) return c;
  const cor = paleta(p);
  const W = c.width;
  const H = c.height;
  g.fillStyle = escurecer(cor.pedra, 0.92);
  g.fillRect(0, 0, W, H);
  g.fillStyle = escurecer(cor.pedra, 0.8);
  for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 1);
  for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 12; x < W; x += 24) g.fillRect(x, y, 1, 8);
  if (sprite) {
    // a fachada de pixel do jogo (a porta, a vitrine, o letreiro da loja) embaixo
    g.imageSmoothingEnabled = false;
    const f = FACHADA * PX;
    g.drawImage(sprite, 0, sprite.height - f, sprite.width, f, 0, H - f, W, f);
  }
  // a faixa de bronze em cima do térreo, com o nome escrito em letras (traços)
  g.fillStyle = cor.bronze;
  g.fillRect(0, 0, W, 5);
  g.fillStyle = escurecer(cor.bronze, 0.6);
  for (let x = 6; x < W - 6; x += 4) if ((x * 7) % 5 !== 0) g.fillRect(x, 2, 2, 1);
  return c;
}

/** A coluna fina da recepção (mármore claro, base e capitel de bronze). */
function colunaFina(x: number, z: number, de: number, ate: number, bronze: string) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, ate - de, 8), new THREE.MeshBasicMaterial({ color: '#f4efe4' }));
  corpo.position.set(x, (de + ate) / 2, z);
  g.add(corpo);
  for (const y of [de + 0.05, ate - 0.05]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.34), new THREE.MeshBasicMaterial({ color: bronze }));
    b.position.set(x, y, z);
    g.add(b);
  }
  return g;
}

/** Um cipreste num vaso (o jardim do terraço). */
function cipreste(x: number, z: number, y: number) {
  const g = new THREE.Group();
  const vaso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), new THREE.MeshBasicMaterial({ color: '#b8683a' }));
  vaso.position.set(x, y + 0.17, z);
  const copa = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 6), new THREE.MeshBasicMaterial({ color: '#2f5a34' }));
  copa.position.set(x, y + 1.0, z);
  g.add(vaso, copa);
  return g;
}

/** Monta o prédio moderno inteiro. */
export function montarTorre(g: THREE.Group, p: Predio, sprite: HTMLCanvasElement, x0: number, x1: number, z0: number, z1: number, chao: number, frenteChao: number) {
  const cor = paleta(p);
  const n = andaresDe(p);
  const larg = x1 - x0;
  const fundo = z1 - z0;
  // o térreo começa embaixo do chão (morro) e vai até a altura da recepção
  const t0 = chao;
  const t1 = frenteChao + ALTO_DO_TERREO;
  const terreo = textura(telaDoTerreo(larg, p, sprite));
  const terreoLado = textura(telaDoTerreo(fundo, p, null));
  g.add(new THREE.Mesh(quad([x0, t0, z1], [x1, t0, z1], [x1, t1, z1], [x0, t1, z1]), material(terreo)));
  g.add(new THREE.Mesh(quad([x1, t0, z1], [x1, t0, z0], [x1, t1, z0], [x1, t1, z1]), material(terreoLado, 0.8)));
  g.add(new THREE.Mesh(quad([x0, t0, z0], [x0, t0, z1], [x0, t1, z1], [x0, t1, z0]), material(terreoLado, 0.72)));
  g.add(new THREE.Mesh(quad([x1, t0, z0], [x0, t0, z0], [x0, t1, z0], [x1, t1, z0]), material(terreoLado, 0.66)));
  // a recepção: colunas finas na frente e a marquise de bronze por cima da porta
  const porta = p.porta !== undefined ? p.porta + 0.5 : (x0 + x1) / 2;
  const marqLarg = Math.min(larg - 0.4, 3.2);
  const mx = Math.max(x0 + marqLarg / 2 + 0.2, Math.min(x1 - marqLarg / 2 - 0.2, porta));
  const marquise = new THREE.Mesh(new THREE.BoxGeometry(marqLarg, 0.12, 1.1), new THREE.MeshBasicMaterial({ color: cor.bronze }));
  marquise.position.set(mx, frenteChao + 2.05, z1 + 0.55);
  g.add(marquise);
  g.add(colunaFina(mx - marqLarg / 2 + 0.15, z1 + 1.0, frenteChao, frenteChao + 2.0, cor.bronze));
  g.add(colunaFina(mx + marqLarg / 2 - 0.15, z1 + 1.0, frenteChao, frenteChao + 2.0, cor.bronze));
  // TUDO ACIMA DO TÉRREO fica num grupo só: quando o prédio tapa o gladiador, ele some (fica só o térreo,
  // como numa maquete cortada) e o jogo continua visível
  const alto = new THREE.Group();
  alto.name = 'alto-da-torre';
  g.add(alto);
  // o corpo: os andares, um pouco mais para dentro na frente (o térreo avança como um pódio)
  const r = 0.25;
  const b0 = t1;
  const b1 = t1 + n * ALTO_DO_ANDAR;
  const frente = textura(telaDosAndares(larg - r * 2, n, p, 0));
  const lado = textura(telaDosAndares(fundo - r * 2, n, p, 1));
  const tras = textura(telaDosAndares(larg - r * 2, n, p, 2));
  const X0 = x0 + r;
  const X1 = x1 - r;
  const Z0 = z0 + r;
  const Z1 = z1 - r;
  alto.add(new THREE.Mesh(quad([X0, b0, Z1], [X1, b0, Z1], [X1, b1, Z1], [X0, b1, Z1]), material(frente)));
  alto.add(new THREE.Mesh(quad([X1, b0, Z1], [X1, b0, Z0], [X1, b1, Z0], [X1, b1, Z1]), material(lado, 0.82)));
  alto.add(new THREE.Mesh(quad([X0, b0, Z0], [X0, b0, Z1], [X0, b1, Z1], [X0, b1, Z0]), material(lado, 0.74)));
  alto.add(new THREE.Mesh(quad([X1, b0, Z0], [X0, b0, Z0], [X0, b1, Z0], [X1, b1, Z0]), material(tras, 0.68)));
  // a laje em cima do térreo (a beira do pódio)
  const laje = new THREE.Mesh(new THREE.BoxGeometry(larg + 0.1, 0.18, fundo + 0.1), new THREE.MeshBasicMaterial({ color: escurecer(cor.pedra, 0.96) }));
  laje.position.set((x0 + x1) / 2, t1 + 0.09, (z0 + z1) / 2);
  alto.add(laje);
  // a cornija de mármore lá em cima, com o friso de bronze
  const cornija = new THREE.Mesh(new THREE.BoxGeometry(larg - r * 2 + 0.35, 0.3, fundo - r * 2 + 0.35), new THREE.MeshBasicMaterial({ color: escurecer(cor.pedra, 1.03) }));
  cornija.position.set((x0 + x1) / 2, b1 + 0.15, (z0 + z1) / 2);
  alto.add(cornija);
  const friso = new THREE.Mesh(new THREE.BoxGeometry(larg - r * 2 + 0.38, 0.07, fundo - r * 2 + 0.38), new THREE.MeshBasicMaterial({ color: cor.bronze }));
  friso.position.set((x0 + x1) / 2, b1 + 0.02, (z0 + z1) / 2);
  alto.add(friso);
  // o terraço recuado: a casinha de vidro, a pérgula de colunas e o jardim com ciprestes
  const topo = b1 + 0.3;
  const piso = new THREE.Mesh(new THREE.BoxGeometry(larg - r * 2, 0.05, fundo - r * 2), new THREE.MeshBasicMaterial({ color: escurecer(cor.pedra, 0.85) }));
  piso.position.set((x0 + x1) / 2, topo + 0.02, (z0 + z1) / 2);
  alto.add(piso);
  const cx = x0 + larg * 0.32;
  const cw = Math.max(1.4, larg * 0.36);
  const cd = Math.max(1.2, fundo * 0.5);
  const casinha = new THREE.Mesh(new THREE.BoxGeometry(cw, 1.2, cd), new THREE.MeshBasicMaterial({ color: cor.vidro }));
  casinha.position.set(cx, topo + 0.6, z0 + r + cd / 2 + 0.2);
  alto.add(casinha);
  const tampa = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.2, 0.12, cd + 0.2), new THREE.MeshBasicMaterial({ color: cor.pedra }));
  tampa.position.set(cx, topo + 1.26, casinha.position.z);
  alto.add(tampa);
  // a pérgula: colunas finas em fila e as vigas de madeira por cima
  const px0 = x0 + larg * 0.58;
  const px1 = x1 - r - 0.3;
  if (px1 - px0 > 0.8) {
    const nc = Math.max(2, Math.round((px1 - px0) / 0.9) + 1);
    for (let k = 0; k < nc; k++) {
      const x = px0 + ((px1 - px0) * k) / (nc - 1);
      alto.add(colunaFina(x, Z1 - 0.3, topo, topo + 1.3, cor.bronze));
      alto.add(colunaFina(x, Z0 + 0.4, topo, topo + 1.3, cor.bronze));
      const viga = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, Z1 - Z0 - 0.5), new THREE.MeshBasicMaterial({ color: '#6a4a2a' }));
      viga.position.set(x, topo + 1.35, (Z0 + Z1) / 2 + 0.05);
      alto.add(viga);
    }
    const trepadeira = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0 + 0.3, 0.1, Z1 - Z0 - 0.5), new THREE.MeshBasicMaterial({ color: '#4f7a3e', transparent: true, opacity: 0.85 }));
    trepadeira.position.set((px0 + px1) / 2, topo + 1.42, (Z0 + Z1) / 2 + 0.05);
    alto.add(trepadeira);
  }
  // os ciprestes nos cantos da frente do terraço
  alto.add(cipreste(X0 + 0.4, Z1 - 0.4, topo));
  alto.add(cipreste(X1 - 0.4, Z1 - 0.4, topo));
  // de vez em quando, a antena de bronze com a bandeirinha da cor do prédio (a cidade é do futuro)
  if (hash(p) % 3 === 0) {
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 4), new THREE.MeshBasicMaterial({ color: cor.bronze }));
    haste.position.set(cx, topo + 2.05, casinha.position.z);
    alto.add(haste);
    const bandeira = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ color: cor.destaque, side: THREE.DoubleSide }));
    bandeira.position.set(cx + 0.27, topo + 2.65, casinha.position.z);
    alto.add(bandeira);
  }
}
