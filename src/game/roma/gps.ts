import { ALTURA, LARGURA, baseDe, fechadoEm, livreRoma, topoDe, type EstadoRoma, type Roma } from './romaNova';

/**
 * O GPS DE ROMA (04/12/2026, o Lucas: "no mini mapa poder marcar lugar e vira tipo GPS"). Acha o
 * caminho a pé, pelas ruas, de onde você está até a marca. Se a marca está no outro andar (rua ou
 * subsolo), o caminho leva até a descida ou a escada mais perto que dá lá.
 */
export type Camada = 'rua' | 'baixo';
export interface Ponto {
  x: number;
  y: number;
}

const passa = (r: Roma, s: EstadoRoma, a: Camada, tx: number, ty: number) =>
  tx >= 0 && ty >= 0 && tx < LARGURA && ty < ALTURA && livreRoma(r, a, tx + 0.5, ty + 0.8) && !fechadoEm(r, s, a, tx + 0.5, ty + 0.8);

/** O quadradinho livre mais perto de (x, y), procurando até `ate` de distância. */
function livreMaisPerto(r: Roma, s: EstadoRoma, a: Camada, x: number, y: number, ate = 3): Ponto | null {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  for (let raio = 0; raio <= ate; raio++)
    for (let dy = -raio; dy <= raio; dy++)
      for (let dx = -raio; dx <= raio; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== raio) continue;
        if (passa(r, s, a, x0 + dx, y0 + dy)) return { x: x0 + dx, y: y0 + dy };
      }
  return null;
}

/**
 * O caminho, em quadradinhos (só as curvas), de `de` até a marca. null quando não tem caminho.
 * `de` é onde você está na cidade (na rua ou no subsolo).
 */
export function rotaGps(r: Roma, s: EstadoRoma, de: Ponto & { andar: Camada }, marca: Ponto & { andar: Camada }): { pontos: Ponto[]; andar: Camada; troca: boolean } | null {
  const a = de.andar;
  const ini = livreMaisPerto(r, s, a, de.x, de.y - 0.3);
  if (!ini) return null;
  // os alvos: a marca (mesmo andar) ou as passagens que levam ao andar da marca
  const alvos = new Set<number>();
  const troca = marca.andar !== a;
  if (!troca) {
    // marcou em cima de um prédio (o Coliseu, um templo): vai até a porta dele (ou a rua mais perto)
    const predio = a === 'rua' ? r.predios.find((p) => p.porta !== undefined && marca.x >= p.x && marca.x <= p.x + p.w && marca.y >= topoDe(p) - 1 && marca.y <= baseDe(p) + 0.5) : undefined;
    const fim = predio ? livreMaisPerto(r, s, a, predio.porta! + 0.5, baseDe(predio) + 0.85, 4) ?? livreMaisPerto(r, s, a, marca.x, marca.y, 16) : livreMaisPerto(r, s, a, marca.x, marca.y, 16);
    if (!fim) return null;
    alvos.add(fim.y * LARGURA + fim.x);
  } else {
    for (const p of r.passagens) {
      const [aqui, la] = p.a.andar === a ? [p.a, p.b] : p.b.andar === a ? [p.b, p.a] : [null, null];
      if (!aqui || !la || la.andar !== marca.andar) continue;
      const q = livreMaisPerto(r, s, a, aqui.x + 0.5, aqui.y + 0.5);
      if (q) alvos.add(q.y * LARGURA + q.x);
    }
    if (!alvos.size) return null;
  }
  // busca em largura, com as diagonais quando as duas laterais estão livres
  const veio = new Int32Array(LARGURA * ALTURA).fill(-1);
  const comeco = ini.y * LARGURA + ini.x;
  veio[comeco] = comeco;
  const fila = new Int32Array(LARGURA * ALTURA);
  let le = 0;
  let poe = 0;
  fila[poe++] = comeco;
  let achou = -1;
  const livre = new Map<number, boolean>();
  const ok = (tx: number, ty: number) => {
    const k = ty * LARGURA + tx;
    let v = livre.get(k);
    if (v === undefined) livre.set(k, (v = passa(r, s, a, tx, ty)));
    return v;
  };
  const passos = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ] as const;
  while (le < poe) {
    const k = fila[le++]!;
    if (alvos.has(k)) {
      achou = k;
      break;
    }
    const x = k % LARGURA;
    const y = (k - x) / LARGURA;
    for (const [dx, dy] of passos) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= LARGURA || ny >= ALTURA) continue;
      const nk = ny * LARGURA + nx;
      if (veio[nk] !== -1 || !ok(nx, ny)) continue;
      if (dx && dy && (!ok(x + dx, y) || !ok(x, y + dy))) continue;
      veio[nk] = k;
      fila[poe++] = nk;
    }
  }
  if (achou < 0) return null;
  const todos: Ponto[] = [];
  for (let k = achou; ; k = veio[k]!) {
    todos.push({ x: (k % LARGURA) + 0.5, y: Math.floor(k / LARGURA) + 0.5 });
    if (k === comeco) break;
  }
  todos.reverse();
  // só as curvas
  const pontos: Ponto[] = [todos[0]!];
  for (let i = 1; i < todos.length - 1; i++) {
    const p = todos[i - 1]!;
    const q = todos[i]!;
    const n = todos[i + 1]!;
    if (q.x - p.x !== n.x - q.x || q.y - p.y !== n.y - q.y) pontos.push(q);
  }
  if (todos.length > 1) pontos.push(todos[todos.length - 1]!);
  return { pontos, andar: a, troca };
}
