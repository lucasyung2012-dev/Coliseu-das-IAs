import { LARGURA, RUA, SALA, baseDe, criarGrade, type CoisaRoma, type Descanso, type Elevador, type Guardado, type LadoDaEscada, type Passagem, type Predio, type Roma, type SalaRoma, type TipoMovel } from './romaNova';
import type { IdMirante } from './lunetas';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar, pegadaNoComodo, tipoDeGuardado, type Frente } from './tamanhoMovel';
import { guardadoDaCasa } from './guardadosDaCasa';
import { bauDoMovel } from './bauDoQuarto';
import type { Livro } from './livrosDaEstante';

/**
 * AS PLANTAS DE DENTRO (07/12/2026, o Lucas: "quando você entra numa casa, você não olha o que tá lá fora.
 * Você só olha o que tá dentro. Aí cada casa tem uma planta diferente. Tem detalhes diferentes, móveis
 * interativos, camas, tem cozinha... E nos prédios tem elevador ou escada, recepção, e cada andar tem").
 *
 * Um prédio com planta vira um prédio de porta: entrando, a cidade some e fica só o lado de dentro, bem
 * maior que o prédio parece por fora. Cada andar é uma sala com cômodos (cada um com o seu chão e os seus
 * móveis), as portas entre os cômodos abrem sozinhas onde dois cômodos encostam, e a escada liga os andares.
 * As falas são RASCUNHO para o Lucas reescrever.
 */

export type TipoPiso = 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha' | 'grama' | 'caminho';
export interface Comodo {
  nome: string;
  /** O retângulo do chão do cômodo (inclusive), contado na sala. */
  r: [number, number, number, number];
  piso: { tipo: TipoPiso; cor: string; cor2: string };
  /**
   * Os móveis (na sala inteira, não no cômodo): [x, y, tipo] ou [x, y, tipo, frente]. (x, y) é o canto de
   * cima à esquerda da pegada (ver tamanhoMovel.ts: a cama ocupa 1 × 2, a estante 2 × 1...). Sem a frente,
   * o móvel fica de costas para a parede em que encosta.
   */
  moveis?: MovelDaPlanta[];
  /** 09/12: a parede própria do cômodo (a cor e o jeito); sem isso, a do andar. */
  parede?: string;
  paredeEstilo?: SalaRoma['paredeEstilo'];
  /** 09/12: pedaços do chão com outro piso (o caminho de pedra e a terra da horta no meio da grama). */
  trechos?: { r: [number, number, number, number]; piso: { tipo: TipoPiso; cor: string; cor2: string } }[];
  /**
   * 09/12 (o Lucas: "isso não é jardim, só pintou o chão de verde"): o cômodo ao ar livre (o jardim do fundo).
   * O muro em volta dele fica baixo, e atrás dele aparece o céu da hora.
   */
  aoArLivre?: boolean;
}
export type MovelDaPlanta = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];
export interface AndarDaPlanta {
  nome: string;
  w: number;
  h: number;
  comodos: Comodo[];
  /** A parede deste andar (sem nada, a da planta). */
  parede?: string;
  paredeEstilo?: SalaRoma['paredeEstilo'];
  /** Pares de cômodos que encostam mas NÃO têm porta entre eles. */
  semPorta?: [number, number][];
  /**
   * 09/12/2026 (o Lucas: "os corredores e as passagens são estreitos demais"): a largura das portas entre os
   * cômodos (sem isso, 1). `portasPrincipais`: as portas que encostam nestes cômodos (o átrio, o corredor)
   * ficam com `larguraPrincipal`.
   */
  larguraDasPortas?: number;
  portasPrincipais?: number[];
  larguraPrincipal?: number;
  /** Quem mora neste andar (aparece no painel do elevador embaixo do nome do andar). RASCUNHO. */
  moradores?: string[];
  /**
   * A altura de verdade do andar (09/12/2026, a casa da Lívia com porão E sótão): 0 o térreo, 1 o de cima,
   * -1 o de baixo. Sem isso, a ordem da lista (ou a dela ao contrário, na adega `paraBaixo`).
   */
  nivel?: number;
}
export interface Planta {
  andares: AndarDaPlanta[];
  /** A coluna da porta da rua (na parede de baixo do térreo). */
  porta: number;
  /** As escadas: o móvel fica em (x, y) em todos os andares que ela liga; sobe-se e desce-se pisando embaixo dela. */
  escadas?: Escada[];
  /**
   * O elevador (08/12/2026; só nas ínsulas, os prédios altos de apartamento): o poço na parede de cima de um cômodo, com 2 de largura ((x, y) e (x + 1, y)),
   * no mesmo lugar em todos os andares; os dois quadradinhos embaixo são os de embarcar e ficam livres.
   * `foraDeServico`: quebrado, tocar só lê a placa.
   */
  elevador?: { x: number; y: number; foraDeServico?: string };
  /** O que olhar (em cada andar). `escondida`: um easter egg, só um brilho fraco de perto. */
  olhar?: { andar: number; x: number; y: number; texto: string; escondida?: boolean; abrir?: Guardado; mirante?: IdMirante }[];
  /**
   * As estantes da história (10/12/2026): os livros escritos à mão de uma estante da planta (o canto de cima
   * à esquerda dela), prateleira por prateleira, de cima para baixo. As outras estantes ganham livros
   * sorteados pelo cômodo (livrosDaEstante.ts).
   */
  estantes?: { andar: number; x: number; y: number; titulo?: string; livros: Livro[][] }[];
  /** As camas (deitar) e os assentos (sentar e esperar a hora passar). */
  camas?: { andar: number; x: number; y: number }[];
  sentar?: { andar: number; x: number; y: number }[];
  /** Onde fica cada coisa da história que já morava dentro do prédio (o id dela). Sem isso, vai para um canto livre do térreo. */
  mover?: Record<string, { andar: number; x: number; y: number }>;
  /** A cor da parede de dentro (sem nada, a parede de fora do prédio) e o jeito dela. */
  parede?: string;
  paredeEstilo?: SalaRoma['paredeEstilo'];
  /** Os andares de cima da lista ficam EMBAIXO do térreo (a adega): a escada desce. */
  paraBaixo?: boolean;
  /**
   * AS ALAS DA HISTÓRIA (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios"): a sala feita à mão que os
   * atos usam (a Cúria, a arena, as celas, a forja, o cofre) continua igualzinha, com o mesmo id, as mesmas
   * pessoas e as mesmas coisas; o prédio ganha a planta inteira em volta dela. (x, y) é um quadradinho da
   * parede de um cômodo do andar `andar` que vira a porta de dentro: pisando nele, entra na sala; saindo
   * pela porta de baixo da sala, volta para a frente desta porta. `rotulo`: o nome no botão do mapa.
   */
  alas?: { sala: string; andar: number; x: number; y: number; rotulo: string }[];
}

/**
 * Uma escada: o móvel fica em (x, y) em todos os andares de `de` até `ate` (na ordem da lista) e liga cada um
 * ao seguinte. `direta`: liga só o andar `de` ao `ate`, pulando os do meio (o porão e o sótão da casa da
 * Lívia saem os dois do térreo).
 */
export interface Escada { x: number; y: number; de: number; ate: number; tipo?: TipoMovel; direta?: boolean }
/** Os andares (da lista) onde a escada aparece. */
export const andaresDaEscada = (e: Escada): number[] => (e.direta ? [e.de, e.ate] : Array.from({ length: e.ate - e.de + 1 }, (_, i) => e.de + i));
/** A escada aparece no andar k? */
export const escadaNoAndar = (e: Escada, k: number) => andaresDaEscada(e).includes(k);
/** Os pares de andares que a escada liga (cada lance). */
export const lancesDaEscada = (e: Escada): [number, number][] => (e.direta ? [[e.de, e.ate]] : Array.from({ length: e.ate - e.de }, (_, i) => [e.de + i, e.de + i + 1] as [number, number]));
/** A altura de verdade do andar k (0 o térreo; negativo embaixo da terra). */
export const nivelDoAndar = (pl: Planta, k: number) => pl.andares[k]?.nivel ?? (pl.paraBaixo ? -k : k);

export { DE_PISAR } from './tamanhoMovel';
/** A mesa com o tabuleiro de xadrez (dá para jogar: Xadrez.tsx). */
export const ehDeJogo = (tipo: string) => tipo === 'mesa-xadrez';
/** A largura do elevador (o poço na parede). */
export const LARGURA_DO_ELEVADOR = 2;

const idDoAndar = (p: Predio, k: number) => (k === 0 ? `casa-${p.id}` : `casa-${p.id}-${k}`);

const SOLIDO_DA_SALA = new Set<number>([SALA.NADA, SALA.PAREDE, SALA.MOVEL]);
/** A pessoa anda em linha reta de a até b (os pés em y + 0.8) sem passar por parede nem por móvel? */
export function linhaLivreNaSala(s: Pick<SalaRoma, 'w' | 'h' | 'grade'>, a: [number, number], b: [number, number]): boolean {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4);
  for (let k = 0; k <= n; k++) {
    const t = k / Math.max(1, n);
    const x = a[0] + 0.5 + (b[0] - a[0]) * t;
    const y = Math.floor(a[1] + 0.7 + (b[1] - a[1]) * t);
    for (const dx of [-0.25, 0, 0.25]) {
      const xi = Math.floor(x + dx);
      if (xi < 0 || y < 0 || xi >= s.w || y >= s.h || SOLIDO_DA_SALA.has(s.grade[y * s.w + xi]!)) return false;
    }
  }
  return true;
}
/**
 * O VAI E VEM DE QUEM MORA NA CASA (10/12/2026, caça aos bugs): antes ia do primeiro chão livre do cômodo até
 * o último, em linha reta, e atravessava a mesa ou a parede do meio. Agora escolhe os dois pontos mais
 * longe um do outro que se ligam em linha reta sem nada no caminho.
 */
function idaEVolta(s: SalaRoma, livres: [number, number][]): [number, number][] {
  let melhor: [[number, number], [number, number]] | null = null;
  let d = -1;
  for (let i = 0; i < livres.length; i++)
    for (let j = i + 1; j < livres.length; j++) {
      const a = livres[i]!;
      const b = livres[j]!;
      const dd = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (dd > d && linhaLivreNaSala(s, a, b)) {
        d = dd;
        melhor = [a, b];
      }
    }
  return melhor ?? [livres[0]!, livres[livres.length - 1]!];
}

/** O nome do andar na tela (08/12/2026, o Lucas: "não tem sinalização de andar"): TÉRREO, 1º ANDAR, SUBSOLO. */
export function placaDoAndar(pl: Planta, k: number): string {
  const n = nivelDoAndar(pl, k);
  const qual = n === 0 ? 'TÉRREO' : n < 0 ? (n === -1 ? 'SUBSOLO' : `${-n}º SUBSOLO`) : `${n}º ANDAR`;
  return `${qual} - ${pl.andares[k]!.nome.toUpperCase()}`;
}

/**
 * Para onde vai a escada do quadradinho (x, y) no andar k: 'sobe' (só tem andar em cima), 'desce' (só
 * embaixo: o buraco no chão) ou 'ambos'. Na adega (paraBaixo), o andar 1 fica embaixo do térreo.
 */
export function ladoDaEscada(pl: Planta, k: number, x: number, y: number): LadoDaEscada {
  // os andares que esta escada liga ao andar k, e se ficam em cima ou embaixo dele
  const outros = (pl.escadas ?? []).filter((e) => e.x === x && e.y === y).flatMap((e) => lancesDaEscada(e).filter((l) => l.includes(k)).map(([a, b]) => (a === k ? b : a)));
  const acima = outros.some((j) => nivelDoAndar(pl, j) > nivelDoAndar(pl, k));
  const abaixo = outros.some((j) => nivelDoAndar(pl, j) < nivelDoAndar(pl, k));
  return acima && abaixo ? 'ambos' : acima ? 'sobe' : 'desce';
}

/**
 * As portas entre os cômodos de um andar: onde dois encostam (uma parede de 1 no meio), uma passagem no meio
 * do encosto, com a largura do andar (cada quadradinho da porta é um item da lista; `n` é a largura da porta).
 */
export function portasDoAndar(a: AndarDaPlanta): { x: number; y: number; de: number; para: number; n: number }[] {
  const sem = new Set((a.semPorta ?? []).map(([i, j]) => `${Math.min(i, j)}-${Math.max(i, j)}`));
  const principais = new Set(a.portasPrincipais ?? []);
  const portas: { x: number; y: number; de: number; para: number; n: number }[] = [];
  a.comodos.forEach((ca, i) =>
    a.comodos.forEach((cb, j) => {
      if (j <= i || sem.has(`${i}-${j}`)) return;
      const [ax0, ay0, ax1, ay1] = ca.r;
      const [bx0, by0, bx1, by1] = cb.r;
      const oy0 = Math.max(ay0, by0);
      const oy1 = Math.min(ay1, by1);
      const ox0 = Math.max(ax0, bx0);
      const ox1 = Math.min(ax1, bx1);
      const quer = principais.has(i) || principais.has(j) ? (a.larguraPrincipal ?? a.larguraDasPortas ?? 1) : (a.larguraDasPortas ?? 1);
      // a porta de largura n, centrada no encosto [o0, o1] (sem passar dele)
      const vao = (o0: number, o1: number) => {
        const n = Math.max(1, Math.min(quer, o1 - o0 + 1));
        const ini = Math.max(o0, Math.min(o1 - n + 1, Math.floor((o0 + o1) / 2) - Math.floor((n - 1) / 2)));
        return { ini, n };
      };
      if (oy1 >= oy0 && (ax1 + 2 === bx0 || bx1 + 2 === ax0)) {
        const px = ax1 + 2 === bx0 ? ax1 + 1 : bx1 + 1;
        const { ini, n } = vao(oy0, oy1);
        for (let k = 0; k < n; k++) portas.push({ x: px, y: ini + k, de: i, para: j, n });
      } else if (ox1 >= ox0 && (ay1 + 2 === by0 || by1 + 2 === ay0)) {
        const py = ay1 + 2 === by0 ? ay1 + 1 : by1 + 1;
        const { ini, n } = vao(ox0, ox1);
        for (let k = 0; k < n; k++) portas.push({ x: ini + k, y: py, de: i, para: j, n });
      }
    }),
  );
  return portas;
}

/** Os móveis de um andar, cada um com a pegada (x, y, w, h), a frente e o cômodo onde fica. */
export function moveisDoAndar(a: AndarDaPlanta) {
  return a.comodos.flatMap((c, i) => (c.moveis ?? []).map((m) => ({ tipo: m[2], comodo: i, ...pegadaNoComodo(m, c.r) })));
}

/** Monta as salas de um prédio com planta. */
export function salasDaPlanta(p: Predio, pl: Planta): SalaRoma[] {
  return pl.andares.map((a, k) => {
    const g = criarGrade(a.w, a.h, SALA.PAREDE);
    for (const c of a.comodos) for (let y = c.r[1]; y <= c.r[3]; y++) for (let x = c.r[0]; x <= c.r[2]; x++) g[y * a.w + x] = SALA.PISO;
    // os trechos primeiro (o primeiro piso que cobre o quadradinho é o que vale)
    const pisos: NonNullable<SalaRoma['pisos']> = [
      ...a.comodos.flatMap((c) => (c.trechos ?? []).map((t) => ({ x0: t.r[0], y0: t.r[1], x1: t.r[2], y1: t.r[3], ...t.piso }))),
      ...a.comodos.map((c) => ({ x0: c.r[0], y0: c.r[1], x1: c.r[2], y1: c.r[3], ...c.piso })),
    ];
    for (const pt of portasDoAndar(a)) {
      g[pt.y * a.w + pt.x] = SALA.PISO;
      pisos.push({ x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y, ...a.comodos[pt.de]!.piso });
    }
    // os tapetes primeiro (ficam embaixo da mesa), depois o resto
    const daPlanta = moveisDoAndar(a).sort((m, n) => Number(ehDePisar(n.tipo)) - Number(ehDePisar(m.tipo)));
    const moveis: SalaRoma['moveis'] = daPlanta.map((m) => ({ x: m.x, y: m.y, tipo: m.tipo, w: m.w, h: m.h, frente: NUM_FRENTE[m.frente] }));
    for (const e of pl.escadas ?? []) if (escadaNoAndar(e, k)) moveis.push({ x: e.x, y: e.y, tipo: e.tipo ?? 'escada-interna', escada: ladoDaEscada(pl, k, e.x, e.y) });
    if (pl.elevador) moveis.push({ x: pl.elevador.x, y: pl.elevador.y, tipo: pl.elevador.foraDeServico ? 'elevador-quebrado' : 'elevador', w: LARGURA_DO_ELEVADOR, h: 1, frente: 0 });
    // a pegada inteira de cada móvel não deixa passar (os do chão e os pendurados na parede deixam)
    for (const m of moveis) {
      if (deixaPassar(m.tipo)) continue;
      for (let y = m.y; y < m.y + (m.h ?? 1); y++) for (let x = m.x; x < m.x + (m.w ?? 1); x++) g[y * a.w + x] = SALA.MOVEL;
    }
    if (k === 0) g[(a.h - 1) * a.w + pl.porta] = SALA.SAIDA;
    return {
      id: idDoAndar(p, k),
      nome: `${p.nome}${pl.andares.length > 1 ? `: ${a.nome}` : ''}`,
      estilo: 'casa' as const,
      nivel: nivelDoAndar(pl, k),
      ...(pl.andares.length > 1 ? { placaDoAndar: placaDoAndar(pl, k) } : {}),
      w: a.w,
      h: a.h,
      grade: g,
      entrada: k === 0 ? [pl.porta, a.h - 2] : [pl.escadas?.find((e) => escadaNoAndar(e, k))?.x ?? 1, (pl.escadas?.find((e) => escadaNoAndar(e, k))?.y ?? 1) + 1],
      moveis,
      pisos,
      comodos: a.comodos.map((c) => ({ nome: c.nome, x0: c.r[0], y0: c.r[1], x1: c.r[2], y1: c.r[3] })),
      parede: a.parede ?? pl.parede ?? p.parede,
      paredeEstilo: a.paredeEstilo ?? pl.paredeEstilo ?? 'reboco',
      ...(a.comodos.some((c) => c.aoArLivre) ? { aoArLivre: a.comodos.filter((c) => c.aoArLivre).map((c) => ({ x0: c.r[0], y0: c.r[1], x1: c.r[2], y1: c.r[3] })) } : {}),
      ...(a.comodos.some((c) => c.parede || c.paredeEstilo)
        ? {
            paredesDosComodos: a.comodos
              .filter((c) => c.parede || c.paredeEstilo)
              .map((c) => ({ x0: c.r[0], y0: c.r[1], x1: c.r[2], y1: c.r[3], cor: c.parede ?? a.parede ?? pl.parede ?? p.parede, estilo: c.paredeEstilo ?? a.paredeEstilo ?? pl.paredeEstilo ?? 'reboco' })),
          }
        : {}),
    };
  });
}

/**
 * O texto da história que mora em cima de um móvel de guardar: na estante de livros, é o bilhete que se lê
 * ao abrir (10/12/2026: sem virar um papel no meio dos livros); nos outros, o papel de cima ("De perto").
 */
function comBilhete(g: Guardado, texto: string): Guardado {
  if (g.tipo === 'estante' && g.partes.some((pt) => pt.livros?.length)) return { ...g, bilhete: texto };
  return { ...g, partes: g.partes.map((pt, i) => (i === 0 ? { ...pt, itens: [{ nome: 'De perto', icone: 'pagina', texto }, ...pt.itens] } : pt)) };
}

/**
 * TODO MÓVEL DE GUARDAR ABRE (08/12/2026, o Lucas: os baús que não abriam). Baú, cômoda, despensa, armário,
 * gaveteiro e estante: o que a planta já diz o que tem dentro (o `abrir` de um olhar em cima dele) fica como
 * está; os outros ganham o que se guarda naquele cômodo (guardadosDaCasa.ts), sempre o mesmo para o mesmo
 * móvel. A coisa fica num quadradinho da frente do móvel, onde o gladiador chega.
 */
function guardadosDosMoveis(p: Predio, pl: Planta, salas: Record<string, SalaRoma>, coisas: CoisaRoma[], descansos: Descanso[], daCidade: CoisaRoma[]): CoisaRoma[] {
  const novas: CoisaRoma[] = [];
  pl.andares.forEach((a, k) => {
    const andar = `sala:${idDoAndar(p, k)}` as const;
    const sala = salas[idDoAndar(p, k)]!;
    const chao = (x: number, y: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => sala.grade[(y + dy!) * sala.w + x + dx!] === SALA.PISO);
    const aqui = [...coisas, ...descansos].filter((c) => c.andar === andar);
    // 10/12: as coisas da história que já moram nesta sala com o que tem dentro (a estante e o baú da Lívia, na
    // Biblioteca: quartoDaLivia.ts) já são o móvel de abrir: nada de um segundo em cima
    const jaAbrem = daCidade.filter((c) => c.andar === andar && c.guardado);
    // 20/12/2026: a mesa com o tabuleiro de xadrez: um lugar do lado dela (de onde se joga) com o JOGAR
    for (const m of moveisDoAndar(a)) {
      if (!ehDeJogo(m.tipo)) continue;
      const lados: [number, number][] = [];
      for (let x = m.x; x < m.x + m.w; x++) lados.push([x, m.y + m.h], [x, m.y - 1]);
      for (let y = m.y; y < m.y + m.h; y++) lados.push([m.x - 1, y], [m.x + m.w, y]);
      const livre = lados.find(([x, y]) => sala.grade[y * sala.w + x] === SALA.PISO && ![...aqui, ...novas].some((c) => c.andar === andar && c.x === x && c.y === y));
      if (livre) novas.push({ id: `jogo-${p.id}-${k}-${m.x}-${m.y}`, andar, x: livre[0], y: livre[1], falas: [{ quem: 'narrador', texto: 'Um tabuleiro de xadrez, com as peças arrumadas. Dá para jogar uma partida.' }], jogo: 'xadrez' });
    }
    for (const m of moveisDoAndar(a)) {
      const tipo = tipoDeGuardado(m.tipo);
      if (!tipo) continue;
      const dentro = (c: { x: number; y: number }) => c.x >= m.x && c.x < m.x + m.w && c.y >= m.y && c.y < m.y + m.h;
      if (jaAbrem.some(dentro)) continue;
      const emCima = aqui.filter(dentro);
      if (emCima.some((c) => 'guardado' in c && c.guardado)) continue;
      // um quadradinho da pegada do lado da frente (o do meio primeiro) que não tenha outra coisa em cima
      const fila: [number, number][] = [];
      for (let y = m.y; y < m.y + m.h; y++) for (let x = m.x; x < m.x + m.w; x++) fila.push([x, y]);
      const frenteDe = ([x, y]: [number, number]) =>
        m.frente === 'sul' ? -y : m.frente === 'norte' ? y : m.frente === 'leste' ? -x : x;
      fila.sort((u, v) => frenteDe(u) - frenteDe(v));
      const livre = fila.find(([x, y]) => chao(x, y) && !emCima.some((c) => c.x === x && c.y === y));
      const comodo = a.comodos[m.comodo]!;
      const sorteado = guardadoDaCasa(p.nome, comodo.nome, m.tipo, tipo, `${p.id}|${k}|${m.x}|${m.y}`);
      // a estante que a planta escreveu: os livros dela no lugar dos sorteados (o resto continua)
      const escrita = tipo === 'estante' ? pl.estantes?.find((e) => e.andar === k && e.x === m.x && e.y === m.y) : undefined;
      const g = escrita ? { ...sorteado, ...(escrita.titulo ? { titulo: escrita.titulo } : {}), partes: sorteado.partes.map((pt, i) => ({ ...pt, livros: escrita.livros[i] ?? [] })) } : sorteado;
      // 16/12: o baú de cada gladiador, no quarto dele (bau.ts), abre a tela do baú
      const bau = bauDoMovel(p.id, k, m.tipo);
      const deQuem = bau ? { bauDe: bau } : {};
      if (livre) {
        novas.push({ id: `guardado-${p.id}-${k}-${m.x}-${m.y}`, andar, x: livre[0], y: livre[1], falas: [{ quem: 'narrador', texto: g.titulo }], guardado: g, ...deQuem });
        continue;
      }
      // o móvel pequeno com um texto de olhar em cima: o texto vira o bilhete de cima do que tem dentro
      const c = emCima.find((q): q is CoisaRoma => 'falas' in q && !q.escondida);
      // (com um segredo escondido em cima: a coisa de abrir fica no chão da frente dele)
      const frente = m.frente === 'sul' ? [m.x, m.y + 1] : m.frente === 'norte' ? [m.x, m.y - 1] : m.frente === 'leste' ? [m.x + 1, m.y] : [m.x - 1, m.y];
      if (!c && sala.grade[frente[1]! * sala.w + frente[0]!] === SALA.PISO && !aqui.some((q) => q.x === frente[0] && q.y === frente[1])) {
        novas.push({ id: `guardado-${p.id}-${k}-${m.x}-${m.y}`, andar, x: frente[0]!, y: frente[1]!, falas: [{ quem: 'narrador', texto: g.titulo }], guardado: g, ...deQuem });
        continue;
      }
      if (c) {
        c.guardado = comBilhete(g, c.falas.map((f) => f.texto).join(' '));
        if (bau) c.bauDe = bau;
      }
    }
  });
  return novas;
}

/**
 * Liga a sala feita à mão (a ala) ao andar da planta: a parede vira a porta de dentro (um quadradinho de saída
 * que leva para a entrada da ala), e as saídas da ala levam de volta para a frente dessa porta.
 */
function ligarAla(p: Predio, pl: Planta, ala: NonNullable<Planta['alas']>[number], salas: Record<string, SalaRoma>) {
  const sid = idDoAndar(p, ala.andar);
  const casa = salas[sid]!;
  const velha = salas[ala.sala];
  if (!velha) return;
  const lados = [[0, 1, 'baixo'], [0, -1, 'cima'], [1, 0, 'dir'], [-1, 0, 'esq']] as const;
  const dentro = lados.find(([dx, dy]) => casa.grade[(ala.y + dy) * casa.w + ala.x + dx] === SALA.PISO);
  if (!dentro) return;
  casa.grade[ala.y * casa.w + ala.x] = SALA.SAIDA;
  casa.portas = [...(casa.portas ?? []), { x: ala.x, y: ala.y, para: { andar: `sala:${velha.id}`, x: velha.entrada[0], y: velha.entrada[1] }, dir: 'cima' }];
  const voltas: NonNullable<SalaRoma['portas']> = [];
  for (let y = 0; y < velha.h; y++)
    for (let x = 0; x < velha.w; x++) if (velha.grade[y * velha.w + x] === SALA.SAIDA) voltas.push({ x, y, para: { andar: `sala:${sid}`, x: ala.x + dentro[0], y: ala.y + dentro[1] }, dir: dentro[2] });
  salas[ala.sala] = { ...velha, portas: voltas, daCasa: idDoAndar(p, 0), nivel: nivelDoAndar(pl, ala.andar), rotuloNoMapa: ala.rotulo };
}

/** Põe as plantas na cidade: cada prédio com planta vira prédio de porta, com as salas, as escadas e o que olhar. */
export function comPlantas(ro: Roma, plantas: Record<string, Planta>): Roma {
  const salas = { ...ro.salas };
  const passagens: Passagem[] = [...ro.passagens];
  const coisas: CoisaRoma[] = [];
  const descansos: Descanso[] = [];
  const elevadores: Elevador[] = [];
  const W = LARGURA;
  // 10/12: o prédio que já tinha a sala dele (a Cúria, o Coliseu redondo): a base na rua fica como estava (os
  // cantos de fora do Coliseu continuam sendo rua), e só o que está em cima da base conta como de dentro
  const jaTinhaSala = (p: Predio) => p.sala !== undefined && ro.salas[p.sala] !== undefined;
  const dentroDoPredio = (p: Predio, x: number, y: number) => x >= p.x && x < p.x + p.w && y >= p.y && y < baseDe(p) && (!jaTinhaSala(p) || ro.grades.rua[y * W + x] === RUA.PAREDE);
  const comPlanta = ro.predios.filter((p) => plantas[p.id] && p.porta !== undefined);
  const rua = ro.grades.rua.slice();
  for (const p of comPlanta) {
    const pl = plantas[p.id]!;
    for (const s of salasDaPlanta(p, pl)) salas[s.id] = s;
    // o chão de dentro da casa na rua vira parede de novo (agora se entra pela porta, para a sala)
    if (!jaTinhaSala(p)) for (let y = p.y; y < baseDe(p); y++) for (let x = p.x; x < p.x + p.w; x++) rua[y * W + x] = RUA.PAREDE;
    for (const e of pl.escadas ?? [])
      for (const [k, j] of lancesDaEscada(e))
        passagens.push({ id: e.direta ? `escada-${p.id}-${k}-${j}` : `escada-${p.id}-${k}`, tipo: 'escada', a: { andar: `sala:${idDoAndar(p, k)}`, x: e.x, y: e.y + 1 }, b: { andar: `sala:${idDoAndar(p, j)}`, x: e.x, y: e.y + 1 } });
    if (pl.elevador)
      elevadores.push({
        id: `elevador-${p.id}`,
        predio: p.nome,
        x: pl.elevador.x,
        y: pl.elevador.y,
        w: LARGURA_DO_ELEVADOR,
        andares: pl.andares.map((a, k) => ({ andar: `sala:${idDoAndar(p, k)}` as const, nome: a.nome, ...(a.moradores?.length ? { moradores: a.moradores } : {}) })),
        ...(pl.elevador.foraDeServico ? { foraDeServico: pl.elevador.foraDeServico } : {}),
      });
    (pl.olhar ?? []).forEach((o, i) => coisas.push({ id: `planta-${p.id}-${i}`, andar: `sala:${idDoAndar(p, o.andar)}`, x: o.x, y: o.y, falas: [{ quem: 'narrador', texto: o.texto }], ...(o.escondida ? { escondida: true } : {}), ...(o.abrir ? { guardado: o.abrir } : {}), ...(o.mirante ? { mirante: o.mirante } : {}) }));
    (pl.camas ?? []).forEach((c, i) => descansos.push({ id: `cama-${p.id}-${i}`, andar: `sala:${idDoAndar(p, c.andar)}`, x: c.x, y: c.y, cama: true }));
    (pl.sentar ?? []).forEach((c, i) => descansos.push({ id: `sentar-${p.id}-${i}`, andar: `sala:${idDoAndar(p, c.andar)}`, x: c.x, y: c.y }));
    coisas.push(...guardadosDosMoveis(p, pl, salas, coisas, descansos, ro.coisas));
    for (const ala of pl.alas ?? []) ligarAla(p, pl, ala, salas);
  }
  const foi = (x: number, y: number, andar: string) => andar === 'rua' && comPlanta.some((p) => dentroDoPredio(p, x, y));
  // as coisas da história que moravam dentro do prédio NÃO somem (segredos, missões, caderno): vão para a
  // casa nova, no lugar que a planta disser ou num canto livre do térreo
  const ocupado = new Set([...coisas, ...descansos, ...ro.coisas.filter((c) => c.andar !== 'rua')].map((c) => `${c.andar}|${c.x}|${c.y}`));
  // embaixo do que fica pendurado na parede (o quadro, a janela) não vai coisa da história
  for (const p of comPlanta)
    plantas[p.id]!.andares.forEach((a, k) => {
      for (const m of moveisDoAndar(a)) if (ehDeParede(m.tipo)) ocupado.add(`sala:${idDoAndar(p, k)}|${m.x}|${m.y}`);
    });
  // o quadradinho de embarcar no elevador fica livre
  for (const e of elevadores) for (const a of e.andares) for (let dx = 0; dx < (e.w ?? 1); dx++) ocupado.add(`${a.andar}|${e.x + dx}|${e.y + 1}`);
  const cantoLivre = (p: Predio) => {
    const sala = salas[idDoAndar(p, 0)]!;
    for (let y = 1; y < sala.h - 1; y++)
      for (let x = 1; x < sala.w - 1; x++) {
        const k = `sala:${sala.id}|${x}|${y}`;
        if (sala.grade[y * sala.w + x] !== SALA.PISO || ocupado.has(k) || x === plantas[p.id]!.porta) continue;
        // longe das portas entre cômodos (o vizinho de cima/baixo/lado não pode ser parede dos dois lados)
        const t = (dx: number, dy: number) => sala.grade[(y + dy) * sala.w + x + dx];
        if ((t(-1, 0) === SALA.PAREDE && t(1, 0) === SALA.PAREDE) || (t(0, -1) === SALA.PAREDE && t(0, 1) === SALA.PAREDE)) continue;
        ocupado.add(k);
        return { andar: `sala:${sala.id}` as const, x, y };
      }
    return null;
  };
  // 10/12: a descida que saía de dentro do prédio pequeno (a do Oráculo, no Templo de Apolo) vai junto, para o
  // lugar que a planta disser (`mover` com o id da passagem)
  for (let i = 0; i < passagens.length; i++) {
    const g = passagens[i]!;
    const ponta = (q: Passagem['a']): Passagem['a'] => {
      if (!foi(q.x, q.y, q.andar)) return q;
      const p = comPlanta.find((k) => dentroDoPredio(k, q.x, q.y))!;
      const m = plantas[p.id]!.mover?.[g.id];
      return m ? { andar: `sala:${idDoAndar(p, m.andar)}`, x: m.x, y: m.y } : q;
    };
    passagens[i] = { ...g, a: ponta(g.a), b: ponta(g.b) };
  }
  const mudadas: CoisaRoma[] = [];
  for (const c of ro.coisas) {
    if (!foi(c.x, c.y, c.andar)) continue;
    const p = comPlanta.find((q) => dentroDoPredio(q, c.x, c.y))!;
    const m = plantas[p.id]!.mover?.[c.id];
    const onde = m ? { andar: `sala:${idDoAndar(p, m.andar)}` as const, x: m.x, y: m.y } : cantoLivre(p);
    if (onde) mudadas.push({ ...c, ...onde });
  }
  // a coisa da história que a planta pôs em cima de um móvel de guardar: o texto dela vira o bilhete de cima
  for (const c of mudadas) {
    if (c.guardado || c.escondida) continue;
    const i = coisas.findIndex((q) => q.id.startsWith('guardado-') && q.andar === c.andar && q.x === c.x && q.y === c.y);
    if (i < 0) continue;
    c.guardado = comBilhete(coisas[i]!.guardado!, c.falas.map((f) => f.texto).join(' '));
    coisas.splice(i, 1);
  }
  for (const d of ro.descansos) {
    if (!foi(d.x, d.y, d.andar ?? 'rua')) continue;
    const p = comPlanta.find((q) => dentroDoPredio(q, d.x, d.y))!;
    if ((plantas[p.id]!.camas?.length && d.cama) || (plantas[p.id]!.sentar?.length && !d.cama)) continue;
    const onde = cantoLivre(p);
    if (onde) descansos.push({ ...d, ...onde });
  }
  // quem morava dentro do prédio (na rua) passa para o térreo de dentro, perto da porta
  const pessoas = ro.pessoas.map((pe) => {
    const p = pe.andar === 'rua' ? comPlanta.find((q) => pe.rota.some(([x, y]) => dentroDoPredio(q, x, y))) : undefined;
    if (!p) return pe;
    const sala = salas[idDoAndar(p, 0)]!;
    const c = plantas[p.id]!.andares[0]!.comodos[0]!;
    const livres: [number, number][] = [];
    for (let y = c.r[1]; y <= c.r[3]; y++) for (let x = c.r[0]; x <= c.r[2]; x++) if (sala.grade[y * sala.w + x] === SALA.PISO) livres.push([x, y]);
    return { ...pe, andar: `sala:${sala.id}` as const, rota: idaEVolta(sala, livres) };
  });
  return {
    ...ro,
    grades: { ...ro.grades, rua },
    predios: ro.predios.map((p) => (plantas[p.id] && p.porta !== undefined ? { ...p, tipo: 'grande' as const, sala: idDoAndar(p, 0) } : p)),
    salas,
    passagens,
    elevadores: [...(ro.elevadores ?? []), ...elevadores],
    pessoas,
    coisas: [...ro.coisas.filter((c) => !foi(c.x, c.y, c.andar)), ...mudadas, ...coisas],
    moveis: ro.moveis.filter((m) => !comPlanta.some((p) => dentroDoPredio(p, m.x, m.y))),
    descansos: [...ro.descansos.filter((d) => !foi(d.x, d.y, d.andar ?? 'rua')), ...descansos],
  };
}
