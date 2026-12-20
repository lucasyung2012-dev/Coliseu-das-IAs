import { LARGURA, RUA, SALA, baseDe, livreRoma, type Predio, type Roma, type SalaRoma } from './romaNova';

/**
 * AS PORTAS DOS FUNDOS QUE FUNCIONAM (20/12/2026, o Lucas: "muitas casas têm duas portas e a de trás não
 * funciona, só existe").
 *
 * Por quê: a parede de trás de TODA casa larga ganhava uma porta desenhada (e as paredes compridas do lado, às
 * vezes, uma portinha), só de enfeite (paredes3d.ts, vaosDaParede). O jogo só sabia entrar pela porta da frente.
 *
 * Agora cada porta de trás ou do lado é sorteada aqui e só fica no desenho se ela LEVA a algum lugar: do lado de
 * fora tem chão de rua para chegar, e do lado de dentro (o térreo da casa) tem uma parede com chão na frente,
 * que vira a saída dos fundos. Entrar por ela leva para dentro, do lado certo da casa; sair por ela volta para
 * a rua de trás. A porta que daria na parede do vizinho, num muro ou num móvel some do desenho.
 */

export type LadoDaPorta = 'fundo' | 'leste' | 'oeste';

export interface PortaDeFora {
  lado: LadoDaPorta;
  /** Onde fica na parede, de quem olha de fora: quadradinhos a partir da ponta esquerda (como em paredes3d.ts). */
  u: number;
  /** O quadradinho da rua de onde se entra (e onde se aparece ao sair). */
  rua: [number, number];
  /** O ponto da parede, no mapa (para o botão ENTRAR apontar para a porta certa). */
  ponto: [number, number];
  /** A saída de dentro (o quadradinho da parede do térreo que virou porta) e o chão da frente dela. */
  parede: [number, number];
  dentro: [number, number];
}

/** O mesmo número da sorte de cada prédio que as paredes usam (paredes3d.ts: sementeDe). */
function sementeDe(p: Predio) {
  let h = 7;
  for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h;
}
function sorteio(semente: number) {
  let s = Math.abs(Math.floor(semente)) % 233280 || 7;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

/**
 * A porta sorteada de uma parede (o mesmo sorteio de antes: a dos fundos em quase toda casa, a portinha do lado
 * às vezes), já encaixada num quadradinho inteiro (para casar com o chão da rua). Nada: essa parede não tem porta.
 */
export function portaSorteada(p: Predio, lado: LadoDaPorta): number | null {
  const larg = lado === 'fundo' ? p.w : p.h;
  const s = sorteio(sementeDe(p) * 7 + ['frente', 'fundo', 'leste', 'oeste'].indexOf(lado) * 131);
  let u: number | null = null;
  if (lado === 'fundo' && larg >= 3) u = Math.round(larg * (0.2 + s() * 0.5) - 0.5);
  else if (lado !== 'fundo' && larg >= 6 && s() < 0.3) u = Math.round(larg * (0.3 + s() * 0.3));
  if (u === null) return null;
  return Math.max(1, Math.min(larg - 2, u));
}

/** O centro da porta no mapa (na linha da parede) e o quadradinho da rua na frente dela. */
function ondeNaRua(p: Predio, lado: LadoDaPorta, u: number): { ponto: [number, number]; rua: [number, number]; frac: number } {
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  if (lado === 'fundo') {
    // a parede dos fundos vai de x1 (esquerda de quem olha de fora) até x0
    const cx = x1 - (u + 0.5);
    return { ponto: [cx, z0 + 0.1], rua: [Math.floor(cx), z0 - 1], frac: (cx - x0) / p.w };
  }
  if (lado === 'leste') {
    const cz = z1 - (u + 0.5);
    return { ponto: [x1 - 0.1, cz], rua: [x1, Math.floor(cz)], frac: (cz - z0) / p.h };
  }
  const cz = z0 + u + 0.5;
  return { ponto: [x0 + 0.1, cz], rua: [x0 - 1, Math.floor(cz)], frac: (cz - z0) / p.h };
}

const anda = (v: number | undefined) => v === SALA.PISO || v === SALA.TAPETE;

/** Algum móvel ocupa o chão da frente (cx, cy) (o pendurado mora ali, com a parede px, py atrás) ou a própria parede? */
function perto(sala: SalaRoma, px: number, py: number, cx: number, cy: number): boolean {
  return sala.moveis.some((m) => {
    const w = (m as { w?: number }).w ?? 1;
    const h = (m as { h?: number }).h ?? 1;
    const dentro = (x: number, y: number) => x >= m.x && x < m.x + w && y >= m.y && y < m.y + h;
    return dentro(cx, cy) || dentro(px, py);
  });
}

/**
 * A parede do térreo que fica atrás daquela porta: a da parede de cima (fundos), da direita (leste) ou da
 * esquerda (oeste) do mapa da casa, na mesma altura da porta (o mais perto que der), com chão livre na frente e
 * parede dos dois lados (uma porta de verdade, não uma quina).
 */
function paredeDeDentro(sala: SalaRoma, lado: LadoDaPorta, frac: number): { parede: [number, number]; dentro: [number, number] } | null {
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? undefined : sala.grade[y * sala.w + x]);
  const comprido = lado === 'fundo' ? sala.w : sala.h;
  const alvo = Math.max(1, Math.min(comprido - 2, Math.floor(frac * comprido)));
  // a fileira mais perto da porta primeiro, depois as vizinhas (no máximo 3 para cada lado)
  for (let d = 0; d <= 3; d++)
    for (const k of d ? [alvo - d, alvo + d] : [alvo]) {
      if (k < 1 || k > comprido - 2) continue;
      // anda de fora para dentro até a primeira coisa que não é nada
      for (let i = 0; i < (lado === 'fundo' ? sala.h : sala.w) - 1; i++) {
        const [x, y] = lado === 'fundo' ? [k, i] : lado === 'leste' ? [sala.w - 1 - i, k] : [i, k];
        const v = t(x, y);
        if (v === SALA.NADA) continue;
        if (v !== SALA.PAREDE) break;
        const [dx, dy] = lado === 'fundo' ? [0, 1] : lado === 'leste' ? [-1, 0] : [1, 0];
        const [lx, ly] = lado === 'fundo' ? [1, 0] : [0, 1];
        if (!anda(t(x + dx, y + dy))) break;
        // (20/12) nada de móvel no chão da frente nem encostado nesta parede (o quadro, a prateleira, o véu
        // pendurado precisam da parede atrás deles; e quem entra não pode chegar dentro de um móvel)
        if (perto(sala, x, y, x + dx, y + dy)) break;
        if (t(x + lx, y + ly) !== SALA.PAREDE || t(x - lx, y - ly) !== SALA.PAREDE) break;
        // fora da casa (o outro lado da parede) não pode ser chão: seria uma parede de dentro
        if (anda(t(x - dx, y - dy))) break;
        return { parede: [x, y], dentro: [x + dx, y + dy] };
      }
    }
  return null;
}

/**
 * Os prédios de parede reta pintada (casa, loja, ínsula, termas, a Cúria, a base do farol: paredes3d.ts). Os
 * redondos, os templos, a basílica, o Tabulário, o Observatório e as torres têm o desenho deles, sem porta de trás
 * (o mesmo que predios3d.ts formaDe; o teste confere que os dois combinam).
 */
export function temParedePintada(p: Predio): boolean {
  const j = p.jeito;
  if (j === 'coliseu' || j === 'vesta' || j === 'panteao' || j === 'basilica' || j === 'tabulario' || j === 'observatorio' || j === 'concordia') return false;
  if (j.startsWith('templo')) return false;
  if (p.id === 'templo-apolo' || p.id === 'biblioteca') return false; // as torres da história
  return true;
}

/** As portas de trás e do lado que funcionam, de um prédio (nenhuma: as paredes ficam sem porta). */
export function portasDeForaDo(ro: Roma, p: Predio, salas: Record<string, SalaRoma> = ro.salas): PortaDeFora[] {
  if (p.tipo !== 'grande' || !p.sala || p.porta === undefined || !temParedePintada(p)) return [];
  const sala = salas[p.sala];
  if (!sala || sala.estilo !== 'casa' || sala.embaixo) return [];
  const res: PortaDeFora[] = [];
  for (const lado of ['fundo', 'leste', 'oeste'] as const) {
    const u = portaSorteada(p, lado);
    if (u === null) continue;
    const { ponto, rua, frac } = ondeNaRua(p, lado, u);
    // do lado de fora: chão de rua de verdade, fora de qualquer prédio
    if (!livreRoma(ro, 'rua', rua[0] + 0.5, rua[1] + 0.8)) continue;
    // (20/12) nem em cima da grama: o número dela na rua é o mesmo da SAÍDA das salas, e a caça aos bugs
    // (tests/romaCacaAosBugs.test.ts) confere que ninguém chega em cima de uma saída
    if (ro.grades.rua[rua[1] * LARGURA + rua[0]] === RUA.GRAMA) continue;
    if (ro.predios.some((q) => rua[0] >= q.x && rua[0] < q.x + q.w && rua[1] >= q.y && rua[1] < baseDe(q))) continue;
    const dentro = paredeDeDentro(sala, lado, frac);
    if (!dentro) continue;
    res.push({ lado, u, rua, ponto, ...dentro });
  }
  return res;
}

/**
 * Liga as portas de fora de todos os prédios: a parede de dentro vira a saída dos fundos (que leva para a rua de
 * trás) e o prédio guarda as portas dele (o desenho só põe porta onde ela funciona).
 */
export function ligarPortasDeFora(ro: Roma): Roma {
  const salas = { ...ro.salas };
  const predios = ro.predios.map((p) => {
    const portas = portasDeForaDo(ro, p, salas);
    if (!portas.length) return p.portasDeFora ? { ...p, portasDeFora: [] } : p;
    const velha = salas[p.sala!]!;
    const grade = velha.grade.slice();
    const novas: NonNullable<SalaRoma['portas']> = [];
    for (const q of portas) {
      grade[q.parede[1] * velha.w + q.parede[0]] = SALA.SAIDA;
      novas.push({ x: q.parede[0], y: q.parede[1], para: { andar: 'rua', x: q.rua[0], y: q.rua[1] }, dir: q.lado === 'fundo' ? 'cima' : q.lado === 'leste' ? 'dir' : 'esq' });
    }
    salas[p.sala!] = { ...velha, grade, portas: [...(velha.portas ?? []), ...novas] };
    return { ...p, portasDeFora: portas };
  });
  return { ...ro, predios, salas };
}

/** A porta de fora de uma parede do prédio (para o desenho): nada se aquela parede não tem porta que funcione. */
export function portaDaParede(p: Predio, lado: 'frente' | LadoDaPorta): PortaDeFora | undefined {
  if (lado === 'frente') return undefined;
  return p.portasDeFora?.find((q) => q.lado === lado);
}

/** A porta de fora de que o gladiador está na frente (na rua, pertinho do quadradinho de entrar). */
export function portaDeForaPerto(p: Predio, x: number, y: number): PortaDeFora | undefined {
  return p.portasDeFora?.find((q) => Math.hypot(q.rua[0] + 0.5 - x, q.rua[1] + 0.8 - y) < 1.3);
}
