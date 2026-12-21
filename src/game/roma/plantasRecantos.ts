import { portasDoAndar, escadaNoAndar, type AndarDaPlanta, type Comodo, type Escada, type MovelDaPlanta, type Planta } from './plantas';
import type { Guardado, TipoMovel } from './romaNova';
import { ehDeParede, ehDePisar, pegada, type Frente } from './tamanhoMovel';

/**
 * AS CASAS DOS RECANTOS (10/12/2026, no jeito da casa da Lívia e dos prédios grandes do rio). As 25 casinhas
 * que nasceram com os recantos (recantos.ts) eram só de fora: a porta dizia por que estava fechada. Agora
 * cada uma abre, com a sua planta: as oficinas da Rua dos Ofícios (o cesteiro, a cordoeira, o tanoeiro, a
 * lanterneira, o vidreiro, a dos pentes, o sineiro, a do colchão, a das tintas, a vó Tércia e o relojoeiro
 * do sol), as lojinhas do Beco das Bancas (o azeite, o sal, as cestas e as chaves), as casas da Escadinha do
 * Porto e a casinha do hortelão, as casas do Jardim do Lago (o poeta, a jardineira, o flautista, o pintor e
 * a viúva) e a casa do pomareiro.
 *
 * São casas mais simples que as grandes do rio: o ofício na frente (quando tem um) e a casa atrás (a sala,
 * de um a três quartos, a cozinha, a latrina ou a despensa), às vezes com porão ou sótão. Mesmo assim
 * grandes por dentro (o Lucas: "grande e detalhada"), cada uma diferente e com a cara de quem mora nela.
 * Os de perto do Jardim do Lago têm o jardim de verdade lá fora: dentro de casa, nada de jardim.
 *
 * As regras do Lucas valem em todas (tests/casasRecantos.test.ts): corredor com 3 de largura, portas de 2 (3
 * no corredor e no cômodo da frente), nenhum cômodo com menos de 6 de chão de um lado ao outro, todo chão
 * que parece de andar se anda e se alcança da porta da rua, nenhum móvel encostado no outro só pela quina, um
 * baú e um tapete por cômodo, de 15% a 45% do chão coberto, nada de jardim dentro de casa e escada.
 *
 * O jeito de escrever é o dos prédios grandes do rio (plantasGrandesRio.ts): cada cômodo diz o que encosta
 * em cada parede (`n`, `s`, `o`, `l`, com números para pular), o que fica no meio (`m`, contado do canto do
 * cômodo) e o que mais cabe (`mais`); `liga` diz quais cômodos têm porta entre si. Os nomes, as falas e o que
 * tem dentro dos móveis são RASCUNHO para o Lucas reescrever.
 */

type R = [number, number, number, number];
type Piso = Comodo['piso'];
/** O que encosta numa parede: o móvel, ou um número (quantos quadradinhos pular). */
type Seq = (TipoMovel | number)[];
type Meio = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];
interface CSpec {
  nome: string;
  r: R;
  piso: Piso;
  n?: Seq;
  s?: Seq;
  o?: Seq;
  l?: Seq;
  m?: Meio[];
  /** O que mais cabe encostado nas paredes (na ordem), até o cômodo ficar com `alvo` do chão coberto (25%). */
  mais?: TipoMovel[];
  alvo?: number;
  /** O corredor ou o salão da frente: as portas dele têm 3. */
  principal?: boolean;
  extra?: Partial<Comodo>;
}
interface ASpec {
  nome: string;
  w: number;
  h: number;
  nivel?: number;
  parede?: string;
  paredeEstilo?: AndarDaPlanta['paredeEstilo'];
  comodos: CSpec[];
  /** As portas: os pares de cômodos (pelo nome) que se abrem um para o outro. */
  liga: [string, string][];
}

// o que mais cabe nos cômodos de sempre (quando a planta não diz)
const M_COZINHA: TipoMovel[] = ['cesto-legumes', 'pilha-lenha', 'barril', 'anforas-vinho', 'sacos-farinha', 'balde-agua', 'jarra-oleo', 'caldeirao', 'cesto-peixe'];
const M_DESPENSA: TipoMovel[] = ['sacos-grao', 'sacos-farinha', 'barril', 'anforas-vinho', 'cesto-legumes', 'jarra-oleo', 'anforas-garum', 'caixas-velhas'];
const M_QUARTO: TipoMovel[] = ['vaso-girassol', 'cesto-roupa', 'castical', 'braseiro', 'pilha-almofadas', 'banco', 'janela-arco', 'afresco'];
const M_LAVATORIO: TipoMovel[] = ['balde-agua', 'pilha-toalhas', 'cesto-roupa', 'jarros-perfume', 'vaso-grande', 'bacia-barbeiro', 'ganchos-toalha'];
const M_SALA: TipoMovel[] = ['vaso-grande', 'vaso-girassol', 'pilha-almofadas', 'castical', 'braseiro', 'cadeira', 'afresco', 'janela-arco'];
const M_SOTAO: TipoMovel[] = ['caixas-velhas', 'balde-goteira', 'cesto-roupa', 'tabuas-empilhadas', 'barril', 'malas-viajantes', 'louca-velha', 'cesto-esquecidos', 'lamparina-pendurada'];
const M_PORAO: TipoMovel[] = ['barril', 'caixas-velhas', 'balde-goteira', 'anforas-vinho', 'sacos-grao', 'tabuas-empilhadas', 'rolos-corda', 'lamparina-pendurada'];
const M_RIO: TipoMovel[] = ['rolos-corda', 'boias', 'cesto-redes', 'caixa-iscas', 'balde-agua', 'boia-cortica', 'barril', 'cesto-peixe', 'redes-na-parede'];
const M_TEMPLO: TipoMovel[] = ['tocheiro', 'vaso-grande', 'incensario', 'castical', 'cesto-oferendas', 'lamparina-votiva', 'vaso-oliveira', 'lampada-bronze'];
const M_OFICINA: TipoMovel[] = ['caixas-velhas', 'barril', 'balde-agua', 'pilha-lenha', 'tabuas-empilhadas', 'rolos-corda', 'ferramentas-parede', 'lamparina-pendurada', 'banco'];
const maisDe = (nome: string): TipoMovel[] =>
  /cozinha/.test(nome) ? M_COZINHA : /despensa/.test(nome) ? M_DESPENSA : /quarto|alojamento/.test(nome) ? M_QUARTO : /lavatório|latrina/.test(nome) ? M_LAVATORIO : /^sala( de jantar| de estar| d[ao] [A-ZÁÉÍÓÚ].*| da dona)?$/.test(nome) ? M_SALA : /sótão|secadouro|celeiro|de cima/.test(nome) ? M_SOTAO : /porão|adega|cripta|cisterna|depósito/.test(nome) ? M_PORAO : /oficina|serraria|cordoaria|galeria|piche/.test(nome) ? M_OFICINA : /nave|pórtico/.test(nome) ? M_TEMPLO : /redes|barco|âncoras/.test(nome) ? M_RIO : [];

/** O que pode aparecer mais de duas vezes no mesmo cômodo (os lugares de sentar e as coisas do ofício em fila). */
const REPETE = /^(banco|cadeira|banco-comprido|banco-banho|cama-palha|cama-crianca|sacos-grao|barris-vinho|caixas-velhas|varal-roupa|rolos-corda|barril|feixes-vime|cestos-empilhados|colchoes-empilhados|cesto-uvas|vasos-mudas|jarros-oleo|anforas-pontudas|sinos-bronze|tabuas-empilhadas|feno|sacos-farinha|caixote-livros|vasos-secando|relogio-de-sol|cavalete-pintor)$/;

/** O que o montador achou de errado (o teste confere que fica vazio). */
export const ERROS_RECANTOS: string[] = [];

const em = (r: R, dx: number, dy: number): [number, number] => [dx < 0 ? r[2] + 1 + dx : r[0] + dx, dy < 0 ? r[3] + 1 + dy : r[1] + dy];

/** Monta um andar: as portas, os móveis de cada parede e os do meio, conferindo tudo. */
function andar(id: string, k: number, a: ASpec, porta: number | null, escadas: Escada[]): AndarDaPlanta {
  const err = (t: string) => ERROS_RECANTOS.push(`${id} (${a.nome}): ${t}`);
  const idx = new Map(a.comodos.map((c, i) => [c.nome, i]));
  if (idx.size !== a.comodos.length) err('dois cômodos com o mesmo nome');
  const quer = new Set(
    a.liga.map(([p, q]) => {
      const i = idx.get(p);
      const j = idx.get(q);
      if (i === undefined || j === undefined) err(`liga ${p} / ${q}: cômodo que não existe`);
      return `${Math.min(i ?? -1, j ?? -1)}-${Math.max(i ?? -1, j ?? -1)}`;
    }),
  );
  const principais = a.comodos.flatMap((c, i) => (c.principal ? [i] : []));
  const base: AndarDaPlanta = { nome: a.nome, w: a.w, h: a.h, comodos: a.comodos.map((c) => ({ nome: c.nome, r: c.r, piso: c.piso })), larguraDasPortas: 2, ...(principais.length ? { portasPrincipais: principais, larguraPrincipal: 3 } : {}) };
  // as portas só onde a planta quer
  const todas = portasDoAndar(base);
  const semPorta: [number, number][] = [];
  const pares = new Set(todas.map((p) => `${Math.min(p.de, p.para)}-${Math.max(p.de, p.para)}`));
  for (const pr of pares) if (!quer.has(pr)) semPorta.push(pr.split('-').map(Number) as [number, number]);
  for (const pr of quer) if (!pares.has(pr)) err(`a porta ${pr} não encosta`);
  base.semPorta = semPorta;
  const portas = portasDoAndar(base);
  const larg = new Map<string, number>();
  for (const p of portas) larg.set(`${p.de}-${p.para}`, (larg.get(`${p.de}-${p.para}`) ?? 0) + 1);
  for (const [pr, n] of larg) {
    const [i, j] = pr.split('-').map(Number) as [number, number];
    const ci = a.comodos[i]!;
    const cj = a.comodos[j]!;
    const precisa = ci.principal || cj.principal || /corredor/.test(ci.nome + cj.nome) ? 3 : 2;
    if (n < precisa) err(`a porta ${ci.nome} / ${cj.nome} tem ${n}`);
  }
  for (const c of a.comodos) {
    const menor = Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1;
    if (menor < (/corredor/.test(c.nome) ? 3 : 6)) err(`${c.nome} estreito (${menor})`);
    if (c.r[0] < 1 || c.r[1] < 1 || c.r[2] > a.w - 2 || c.r[3] > a.h - 2) err(`${c.nome} fora do andar`);
  }
  // a grade: 0 parede, 1 chão; o que está ocupado e o que não pode ter móvel
  const W = a.w;
  const chao = new Uint8Array(a.w * a.h);
  const comodoDe = new Int16Array(a.w * a.h).fill(-1);
  a.comodos.forEach((c, i) => {
    for (let y = c.r[1]; y <= c.r[3]; y++)
      for (let x = c.r[0]; x <= c.r[2]; x++) {
        if (chao[y * W + x]) err(`${c.nome} encavala em outro cômodo (${x},${y})`);
        chao[y * W + x] = 1;
        comodoDe[y * W + x] = i;
      }
  });
  for (const p of portas) chao[p.y * W + p.x] = 1;
  if (porta !== null) chao[(a.h - 1) * W + porta] = 1;
  const ocupado = new Uint8Array(a.w * a.h); // 1 móvel de chão, 2 pendurado
  const bloqueado = new Uint8Array(a.w * a.h);
  const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < a.w && y < a.h;
  const ehPorta = (x: number, y: number) => portas.some((p) => p.x === x && p.y === y) || (porta !== null && x === porta && y === a.h - 1);
  for (const p of portas) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dentro(p.x + dx!, p.y + dy!) && comodoDe[(p.y + dy!) * W + p.x + dx!]! >= 0) bloqueado[(p.y + dy!) * W + p.x + dx!] = 1;
  if (porta !== null) bloqueado[(a.h - 2) * W + porta] = 1;
  const minhas = escadas.filter((e) => escadaNoAndar(e, k));
  for (const e of minhas) {
    if (comodoDe[e.y * W + e.x]! < 0) err(`a escada em ${e.x},${e.y} fora de cômodo`);
    ocupado[e.y * W + e.x] = 1;
    bloqueado[(e.y + 1) * W + e.x] = 1;
  }
  const fechado = (x: number, y: number) => !dentro(x, y) || !chao[y * W + x] || ocupado[y * W + x] === 1;
  /** Cabe aqui? (dentro do cômodo, livre, e sem encostar só pela quina) */
  const cabe = (ci: number, x: number, y: number, w: number, h: number, parede: boolean, atras: [number, number][] | null) => {
    const r = a.comodos[ci]!.r;
    if (x < r[0] || y < r[1] || x + w - 1 > r[2] || y + h - 1 > r[3]) return false;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (ocupado[yy * W + xx] || (!parede && bloqueado[yy * W + xx])) return false;
    if (parede) return (atras ?? []).every(([ax, ay]) => !chao[ay * W + ax] && !ehPorta(ax, ay));
    const meu = (xx: number, yy: number) => xx >= x && xx < x + w && yy >= y && yy < y + h;
    const fech = (xx: number, yy: number) => meu(xx, yy) || fechado(xx, yy);
    for (let yy = y; yy < y + h; yy++)
      for (let xx = x; xx < x + w; xx++)
        for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
          const qx = xx + dx;
          const qy = yy + dy;
          if (meu(qx, qy) || !fechado(qx, qy)) continue;
          if (!fech(qx, yy) && !fech(xx, qy)) return false;
        }
    // e ninguém fica sem um chão do lado para chegar (nem ele, nem os que encostam nele)
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) ocupado[yy * W + xx] = 1;
    const vizinhos = new Set<number>();
    for (let yy = y - 1; yy <= y + h; yy++)
      for (let xx = x - 1; xx <= x + w; xx++) if (dentro(xx, yy) && !meu(xx, yy) && (xx >= x && xx < x + w || yy >= y && yy < y + h) && idDe[yy * W + xx]! >= 0) vizinhos.add(idDe[yy * W + xx]!);
    const ok = temAcesso(x, y, w, h) && [...vizinhos].every((i) => temAcesso(...itens[i]!));
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) ocupado[yy * W + xx] = 0;
    return ok;
  };
  const itens: [number, number, number, number][] = [];
  const idDe = new Int32Array(a.w * a.h).fill(-1);
  /** Tem um chão livre (de cômodo ou de porta) encostado no lado? */
  function temAcesso(x: number, y: number, w: number, h: number) {
    for (let yy = y - 1; yy <= y + h; yy++)
      for (let xx = x - 1; xx <= x + w; xx++) {
        const lado = (xx >= x && xx < x + w) !== (yy >= y && yy < y + h);
        if (lado && dentro(xx, yy) && chao[yy * W + xx] && ocupado[yy * W + xx] !== 1) return true;
      }
    return false;
  }
  for (const e of minhas) {
    idDe[e.y * W + e.x] = itens.length;
    itens.push([e.x, e.y, 1, 1]);
  }
  const moveis: MovelDaPlanta[][] = a.comodos.map(() => []);
  const por = (ci: number, x: number, y: number, t: TipoMovel, f: Frente) => {
    const pg = pegada(x, y, t, f);
    if (!ehDePisar(t)) for (let yy = y; yy < y + pg.h; yy++) for (let xx = x; xx < x + pg.w; xx++) ocupado[yy * W + xx] = ehDeParede(t) ? 2 : 1;
    if (!ehDePisar(t) && !ehDeParede(t)) {
      for (let yy = y; yy < y + pg.h; yy++) for (let xx = x; xx < x + pg.w; xx++) idDe[yy * W + xx] = itens.length;
      itens.push([x, y, pg.w, pg.h]);
    }
    moveis[ci]!.push([x, y, t, f]);
  };
  const tirar = (ci: number) => {
    const m = moveis[ci]!.pop()!;
    const pg = pegada(m[0], m[1], m[2], m[3] ?? 'sul');
    for (let yy = pg.y; yy < pg.y + pg.h; yy++) for (let xx = pg.x; xx < pg.x + pg.w; xx++) {
      ocupado[yy * W + xx] = 0;
      if (idDe[yy * W + xx] === itens.length - 1) idDe[yy * W + xx] = -1;
    }
    if (!ehDeParede(m[2]) && !ehDePisar(m[2])) itens.pop();
  };
  a.comodos.forEach((c, ci) => {
    const [x0, y0, x1, y1] = c.r;
    const lados: [Seq | undefined, Frente][] = [[c.n, 'sul'], [c.s, 'norte'], [c.o, 'leste'], [c.l, 'oeste']];
    for (const [seq, f] of lados) {
      if (!seq) continue;
      let cur = f === 'sul' || f === 'norte' ? x0 : y0;
      for (const it of seq) {
        if (typeof it === 'number') {
          cur += it;
          continue;
        }
        const pr = ehDeParede(it);
        let feito = false;
        const fim = f === 'sul' || f === 'norte' ? x1 : y1;
        for (let p = cur; p <= fim && !feito; p++) {
          const pg = pegada(0, 0, it, f);
          let x: number;
          let y: number;
          let atras: [number, number][];
          if (f === 'sul') [x, y, atras] = [p, y0, Array.from({ length: pg.w }, (_, i) => [p + i, y0 - 1] as [number, number])];
          else if (f === 'norte') [x, y, atras] = [p, y1 - pg.h + 1, Array.from({ length: pg.w }, (_, i) => [p + i, y1 + 1] as [number, number])];
          else if (f === 'leste') [x, y, atras] = [x0, p, Array.from({ length: pg.h }, (_, i) => [x0 - 1, p + i] as [number, number])];
          else [x, y, atras] = [x1 - pg.w + 1, p, Array.from({ length: pg.h }, (_, i) => [x1 + 1, p + i] as [number, number])];
          if (!cabe(ci, x, y, pg.w, pg.h, pr, atras)) continue;
          por(ci, x, y, it, f);
          cur = p + (f === 'sul' || f === 'norte' ? pg.w : pg.h);
          feito = true;
        }
        if (!feito) err(`${c.nome}: não coube ${it} na parede ${f}`);
      }
    }
    for (const [dx, dy, t, f] of c.m ?? []) {
      const [x, y] = em(c.r, dx, dy);
      const fr = f ?? 'sul';
      const pg = pegada(x, y, t, fr);
      if (!ehDePisar(t) && !cabe(ci, x, y, pg.w, pg.h, false, null)) err(`${c.nome}: ${t} em ${x},${y} não cabe`);
      por(ci, x, y, t, fr);
    }
  });
  const ini: [number, number] | undefined = porta !== null ? [porta, a.h - 2] : minhas[0] ? [minhas[0].x, minhas[0].y + 1] : undefined;
  const livre = (x: number, y: number) => dentro(x, y) && chao[y * W + x] === 1 && ocupado[y * W + x] !== 1;
  /** Quantos quadradinhos livres se alcançam da entrada. */
  // (21/12/2026, a cidade demorava para abrir) a conta é a mesma, numa pilha de números (sem criar listas a cada passo)
  const vistoAlc = new Uint8Array(a.w * a.h);
  const pilhaAlc = new Int32Array(a.w * a.h * 8 + 2);
  const alcancados = () => {
    vistoAlc.fill(0);
    let topo = 0;
    if (ini) {
      pilhaAlc[topo++] = ini[0];
      pilhaAlc[topo++] = ini[1];
    }
    let n = 0;
    while (topo > 0) {
      const y = pilhaAlc[--topo]!;
      const x = pilhaAlc[--topo]!;
      if (!livre(x, y) || vistoAlc[y * W + x]) continue;
      vistoAlc[y * W + x] = 1;
      n++;
      pilhaAlc[topo++] = x + 1;
      pilhaAlc[topo++] = y;
      pilhaAlc[topo++] = x - 1;
      pilhaAlc[topo++] = y;
      pilhaAlc[topo++] = x;
      pilhaAlc[topo++] = y + 1;
      pilhaAlc[topo++] = x;
      pilhaAlc[topo++] = y - 1;
    }
    return n;
  };
  // quantos se alcançam agora (guardado: só muda quando um móvel entra ou sai; -1 = contar de novo)
  let alcAgora = -1;
  const cobertura = (ci: number) => {
    const r = a.comodos[ci]!.r;
    const area = (r[2] - r[0] + 1) * (r[3] - r[1] + 1);
    const esc = minhas.filter((e) => e.x >= r[0] && e.x <= r[2] && e.y >= r[1] && e.y <= r[3]).length;
    return (moveis[ci]!.filter((m) => !ehDePisar(m[2])).reduce((n, m) => {
      const pg = pegada(m[0], m[1], m[2], m[3] ?? 'sul');
      return n + pg.w * pg.h;
    }, 0) + esc) / area;
  };
  // o que ainda cabe (`mais`): encostado nas paredes, até o cômodo ficar com uns 25% do chão coberto, sem
  // fechar nenhum pedaço de chão
  a.comodos.forEach((c, ci) => {
    const [x0, y0, x1, y1] = c.r;
    // umas voltas pela lista, enquanto ainda couber alguma coisa
    const lista = [...(c.mais ?? []), ...maisDe(c.nome)];
    for (const it of Array.from({ length: 10 }, () => lista).flat()) {
      if (cobertura(ci) >= (c.alvo ?? 0.25)) break;
      const pr = ehDeParede(it);
      // nada repetido à toa: o que vem do `mais` entra no máximo duas vezes no cômodo (três, se é coisa de
      // fila do ofício), para o cômodo não virar uma parede de caixas iguais
      if (moveis[ci]!.filter((m) => m[2] === it).length >= (REPETE.test(it) ? 3 : 2)) continue;
      let feito = false;
      for (const f of ['sul', 'oeste', 'norte', 'leste'] as Frente[]) {
        const pg = pegada(0, 0, it, f);
        const fim = f === 'sul' || f === 'norte' ? x1 : y1;
        for (let p = f === 'sul' || f === 'norte' ? x0 : y0; p <= fim && !feito; p++) {
          let x: number;
          let y: number;
          let atras: [number, number][];
          if (f === 'sul') [x, y, atras] = [p, y0, Array.from({ length: pg.w }, (_, i) => [p + i, y0 - 1] as [number, number])];
          else if (f === 'norte') [x, y, atras] = [p, y1 - pg.h + 1, Array.from({ length: pg.w }, (_, i) => [p + i, y1 + 1] as [number, number])];
          else if (f === 'leste') [x, y, atras] = [x0, p, Array.from({ length: pg.h }, (_, i) => [x0 - 1, p + i] as [number, number])];
          else [x, y, atras] = [x1 - pg.w + 1, p, Array.from({ length: pg.h }, (_, i) => [x1 + 1, p + i] as [number, number])];
          if (!cabe(ci, x, y, pg.w, pg.h, pr, atras)) continue;
          const antes = alcAgora >= 0 ? alcAgora : (alcAgora = alcancados());
          por(ci, x, y, it, f);
          if (pr) alcAgora = -1;
          else {
            const depois = alcancados();
            if (depois !== antes - pg.w * pg.h) {
              tirar(ci);
              continue;
            }
            alcAgora = depois;
          }
          feito = true;
        }
        if (feito) break;
      }
    }
  });
  // todo chão livre se alcança da entrada do andar
  const visto = new Uint8Array(a.w * a.h);
  const fila: [number, number][] = ini ? [ini] : [];
  while (fila.length) {
    const [x, y] = fila.pop()!;
    if (!livre(x, y) || visto[y * W + x]) continue;
    visto[y * W + x] = 1;
    fila.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  a.comodos.forEach((c) => {
    const presos: string[] = [];
    for (let y = c.r[1]; y <= c.r[3]; y++) for (let x = c.r[0]; x <= c.r[2]; x++) if (livre(x, y) && !visto[y * W + x]) presos.push(`${x},${y}`);
    if (presos.length) err(`${c.nome}: chão preso ${presos.slice(0, 6).join(' ')}`);
  });
  // nem vazio nem entulhado, e alguma coisa no meio dos grandes
  a.comodos.forEach((c, ci) => {
    const [x0, y0, x1, y1] = c.r;
    const area = (x1 - x0 + 1) * (y1 - y0 + 1);
    const ms = moveis[ci]!.filter((m) => !ehDePisar(m[2]));
    const esc = minhas.filter((e) => e.x >= x0 && e.x <= x1 && e.y >= y0 && e.y <= y1).length;
    const cob = (ms.reduce((n, m) => {
      const pg = pegada(m[0], m[1], m[2], m[3] ?? 'sul');
      return n + pg.w * pg.h;
    }, 0) + esc) / area;
    if (/corredor/.test(c.nome)) {
      if (cob > 0.3) err(`${c.nome}: corredor entulhado ${Math.round(cob * 100)}%`);
    } else {
      if (cob < 0.15 || cob > 0.45) err(`${c.nome}: ${Math.round(cob * 100)}% coberto`);
      if (area >= 30 && !ms.some((m) => {
        const pg = pegada(m[0], m[1], m[2], m[3] ?? 'sul');
        return pg.x > x0 && pg.x + pg.w - 1 < x1 && pg.y > y0 && pg.y + pg.h - 1 < y1;
      })) err(`${c.nome}: nada no meio`);
    }
    if (ms.length + esc < 2) err(`${c.nome}: quase vazio`);
    if (moveis[ci]!.filter((m) => ehDePisar(m[2])).length > 1) err(`${c.nome}: dois tapetes`);
    if (ms.filter((m) => /^bau/.test(m[2])).length > 1) err(`${c.nome}: dois baús`);
    const conta = new Map<string, number>();
    for (const m of ms) if (!ehDeParede(m[2])) conta.set(m[2], (conta.get(m[2]) ?? 0) + 1);
    for (const [t, n] of conta) if (n > 2 && !REPETE.test(t)) err(`${c.nome}: ${n} ${t}`);
  });
  const feito: AndarDaPlanta = {
    ...base,
    ...(a.nivel !== undefined ? { nivel: a.nivel } : {}),
    ...(a.parede ? { parede: a.parede } : {}),
    ...(a.paredeEstilo ? { paredeEstilo: a.paredeEstilo } : {}),
    comodos: a.comodos.map((c, i) => ({ nome: c.nome, r: c.r, piso: c.piso, moveis: moveis[i]!, ...(c.extra ?? {}) })),
  };
  LIVRE.set(feito, (x, y) => livre(x, y));
  return feito;
}
/** O chão livre de cada andar montado (para pôr as falas do lado de onde se chega). */
const LIVRE = new WeakMap<AndarDaPlanta, (x: number, y: number) => boolean>();

type Olhar = NonNullable<Planta['olhar']>[number];
interface PSpec {
  id: string;
  porta: number;
  parede?: string;
  paredeEstilo?: Planta['paredeEstilo'];
  escadas: Escada[];
  andares: ASpec[];
}
/** A planta montada, com o jeito de achar onde ficou cada móvel (para as falas, a cama e o assento). */
export function montar(p: PSpec) {
  const andares = p.andares.map((a, k) => andar(p.id, k, a, k === 0 ? p.porta : null, p.escadas));
  /** O canto de cima à esquerda do n-ésimo móvel `tipo` do cômodo (no andar k), mais (dx, dy). */
  const achar = (k: number, comodo: string, tipo: TipoMovel, n = 0, dx = 0, dy = 0) => {
    const c = andares[k]?.comodos.find((q) => q.nome === comodo);
    const m = c?.moveis?.filter((q) => q[2] === tipo)[n];
    if (!m) {
      ERROS_RECANTOS.push(`${p.id}: não achei ${tipo} em ${comodo} (andar ${k})`);
      return { andar: k, x: 1, y: 1 };
    }
    if (dx || dy) return { andar: k, x: m[0] + dx, y: m[1] + dy };
    // o quadradinho do móvel que tem um chão livre do lado (o da frente primeiro)
    const pg = pegada(m[0], m[1], m[2], m[3] ?? 'sul');
    const livre = LIVRE.get(andares[k]!)!;
    const cel: [number, number][] = [];
    for (let y = pg.y; y < pg.y + pg.h; y++) for (let x = pg.x; x < pg.x + pg.w; x++) cel.push([x, y]);
    const f = m[3] ?? 'sul';
    cel.sort((u, v) => (f === 'sul' ? v[1] - u[1] : f === 'norte' ? u[1] - v[1] : f === 'leste' ? v[0] - u[0] : u[0] - v[0]));
    // (o de baixo livre primeiro: é de onde se senta e se deita)
    const bom = cel.find(([x, y]) => livre(x, y + 1)) ?? cel.find(([x, y]) => [[1, 0], [-1, 0], [0, -1]].some(([ex, ey]) => livre(x + ex!, y + ey!)));
    return { andar: k, x: (bom ?? cel[0]!)[0], y: (bom ?? cel[0]!)[1] };
  };
  /** Onde sentar num `tipo` do cômodo: o primeiro quadradinho de um deles que tem o chão de baixo livre. */
  const sentarEm = (k: number, comodo: string, tipo: TipoMovel) => {
    const c = andares[k]?.comodos.find((q) => q.nome === comodo);
    const livre = LIVRE.get(andares[k]!)!;
    for (const m of c?.moveis?.filter((q) => q[2] === tipo) ?? []) {
      const pg = pegada(m[0], m[1], m[2], m[3] ?? 'sul');
      for (let y = pg.y; y < pg.y + pg.h; y++) for (let x = pg.x; x < pg.x + pg.w; x++) if (livre(x, y + 1)) return { andar: k, x, y };
    }
    ERROS_RECANTOS.push(`${p.id}: não achei onde sentar num ${tipo} em ${comodo} (andar ${k})`);
    return { andar: k, x: 1, y: 1 };
  };
  /** Um quadradinho do cômodo contado do canto. */
  const ponto = (k: number, comodo: string, dx: number, dy: number) => {
    const c = p.andares[k]!.comodos.find((q) => q.nome === comodo)!;
    const [x, y] = em(c.r, dx, dy);
    return { andar: k, x, y };
  };
  const olhe = (o: { andar: number; x: number; y: number }, texto: string, mais: Partial<Olhar> = {}): Olhar => ({ ...o, texto, ...mais });
  const abre = (o: { andar: number; x: number; y: number }, abrir: Guardado): Olhar => ({ ...o, texto: '', abrir });
  const base: Planta = { porta: p.porta, escadas: p.escadas, andares, ...(p.parede ? { parede: p.parede } : {}), ...(p.paredeEstilo ? { paredeEstilo: p.paredeEstilo } : {}) };
  return { base, achar, sentarEm, ponto, olhe, abre };
}

// ---------------------------------------------------------------- os pisos
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#6e5a44', cor2: '#9a6a3a' };
const TABUA_CINZA = { tipo: 'tabuas' as const, cor: '#8a8070', cor2: '#5a5448' };
const TABUA_BARCO = { tipo: 'tabuas' as const, cor: '#7a6a54', cor2: '#5a4c3a' };
const TABUA_AZUL = { tipo: 'tabuas' as const, cor: '#6a7a84', cor2: '#4a5a64' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const TERRA_AREIA = { tipo: 'terra' as const, cor: '#9a8460', cor2: '#c8a870' };
const TERRA_ERVA = { tipo: 'terra' as const, cor: '#8a7a5a', cor2: '#5a7a3a' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_RIO = { tipo: 'pedra' as const, cor: '#7a7e74', cor2: '#5c6058' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_FORNO = { tipo: 'ladrilho' as const, cor: '#c8784a', cor2: '#9a5432' };
const LADRILHO_TABERNA = { tipo: 'ladrilho' as const, cor: '#b05a3a', cor2: '#8a4028' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_AGUA = { tipo: 'mosaico' as const, cor: '#e4e0d4', cor2: '#3a7a9a' };
const MOSAICO_PORTO = { tipo: 'mosaico' as const, cor: '#e8e0cc', cor2: '#2e5a7a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const MOSAICO_OSTIA = { tipo: 'mosaico' as const, cor: '#e8e4dc', cor2: '#2a2a2a' };
const XADREZ_CURA = { tipo: 'xadrez' as const, cor: '#f0ece0', cor2: '#6a9a7a' };
const XADREZ_PEIXE = { tipo: 'xadrez' as const, cor: '#e8e4d8', cor2: '#3a6a8a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#e4dcc8', cor2: '#b8a888' };
const MARMORE_BRANCO = { tipo: 'marmore' as const, cor: '#f0ece4', cor2: '#d0c8b8' };
const PALHA = { tipo: 'palha' as const, cor: '#e0c880', cor2: '#b49448' };
const PALHA_BOI = { tipo: 'palha' as const, cor: '#d8c47a', cor2: '#a88c4a' };

const TABUA_MEL = { tipo: 'tabuas' as const, cor: '#b88a58', cor2: '#8a6238' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#7a9a6a', cor2: '#d8dcc0' };
const XADREZ_VINHO = { tipo: 'xadrez' as const, cor: '#ece0c8', cor2: '#7a3a3a' };
const MOSAICO_OURO = { tipo: 'mosaico' as const, cor: '#ece2c8', cor2: '#b8862a' };
const MOSAICO_ROSA = { tipo: 'mosaico' as const, cor: '#f0e4dc', cor2: '#a85a6a' };

/** A planta pronta: a cama, o assento e as falas (o resto vem do montador). */
type Montada = ReturnType<typeof montar>;
export const pronta = (M: Montada, cama: [number, string, TipoMovel], sentar: [number, string, TipoMovel], olhar: Olhar[]): Planta => ({
  ...M.base,
  camas: [M.achar(cama[0], cama[1], cama[2], 0, 0, 1)],
  sentar: [M.sentarEm(sentar[0], sentar[1], sentar[2])],
  olhar,
});

// ================================================================ A RUA DOS OFÍCIOS (atrás do Fórum)

// ---------------------------------------------------------------- o cesteiro (o Sérvio)
// Na frente a loja das cestas, a oficina do vime e a sala de molhar o vime; um corredor comprido atravessa a
// casa; atrás, a cozinha, a sala, o quarto do Sérvio e a latrina. Uma casa de um andar só, cheirando a vime.
const SERVIO = montar({
  id: 'recanto-oficios-cesteiro',
  porta: 6,
  parede: '#e8d8b8',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa do cesteiro',
      w: 36,
      h: 26,
      comodos: [
        { nome: 'loja das cestas', r: [1, 17, 12, 24], piso: TABUA_CLARA, principal: true, mais: ['cesto-legumes', 'cesto-roupa', 'cesto-trigo', 'vaso-grande'],
          n: ['cestos-empilhados', 'cesto-flores', 2, 'cesto-paes', 'lamparina-pendurada', 'cestos-empilhados'],
          s: ['cestos-empilhados', 'banco-espera', 5, 'placa-precos'],
          m: [[4, 3, 'balcao']] },
        { nome: 'oficina do vime', r: [14, 17, 27, 24], piso: TERRA, mais: ['cestos-empilhados', 'feixes-vime', 'balde-agua', 'caixas-velhas'],
          n: ['feixes-vime', 'feixes-vime', 2, 'ferramentas-parede', 'tabuas-empilhadas', 2, 'feixes-vime'],
          s: ['balde-agua', 'cestos-empilhados', 3, 'pilha-lenha'],
          m: [[3, 3, 'bancada-vime'], [3, 4, 'banco', 'norte'], [9, 3, 'bancada-vime'], [9, 4, 'banco', 'norte']] },
        { nome: 'sala de molhar o vime', r: [29, 17, 34, 24], piso: PEDRA, mais: ['balde-agua', 'feixes-vime', 'cesto-roupa'],
          n: ['tanque-agua', 'balde-agua'],
          l: [3, 'feixes-vime'],
          m: [[2, 4, 'tanque-lavar']] },
        { nome: 'corredor', r: [1, 13, 34, 15], piso: TABUA, principal: true,
          n: [4, 'lamparina-pendurada', 12, 'afresco', 8, 'lamparina-pendurada'],
          m: [[14, 1, 'passadeira']] },
        { nome: 'cozinha', r: [1, 1, 9, 11], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          o: [3, 'pilha-lenha', 'cesto-legumes'],
          m: [[3, 5, 'mesa-familia'], [3, 4, 'cadeira', 'sul'], [4, 6, 'cadeira', 'norte']] },
        { nome: 'sala', r: [11, 1, 20, 11], piso: MOSAICO,
          n: ['janela-arco', 'vaso-grande', 2, 'larario', 'castical'],
          l: [3, 'estante'],
          m: [[3, 4, 'sofa'], [4, 6, 'mesa'], [3, 5, 'tapete']] },
        { nome: 'quarto do Sérvio', r: [22, 1, 27, 11], piso: TABUA,
          n: ['cama', 'comoda', 1, 'vaso-girassol'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[2, 5, 'braseiro'], [1, 4, 'esteira']] },
        { nome: 'latrina', r: [29, 1, 34, 11], piso: LADRILHO_AZUL,
          n: ['latrina', 'bacia-barbeiro', 'pilha-toalhas'],
          l: [4, 'tanque-agua'],
          m: [[2, 6, 'banco-banho']] },
      ],
      liga: [['loja das cestas', 'oficina do vime'], ['oficina do vime', 'sala de molhar o vime'], ['loja das cestas', 'corredor'], ['oficina do vime', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['corredor', 'quarto do Sérvio'], ['corredor', 'latrina'], ['cozinha', 'sala']],
    },
  ],
});
const CASA_CESTEIRO = pronta(SERVIO, [0, 'quarto do Sérvio', 'cama'], [0, 'oficina do vime', 'banco'], [
  SERVIO.olhe(SERVIO.achar(0, 'oficina do vime', 'bancada-vime'), 'A bancada do Sérvio: um cesto pela metade e as varas de vime esperando a vez. Ele diz que cesto bom aguenta um menino sentado dentro. Já testou. Com ele mesmo.'),
  SERVIO.olhe(SERVIO.achar(0, 'sala de molhar o vime', 'tanque-lavar'), 'O tanque de molhar o vime. Vime seco quebra, vime molhado dobra. O Sérvio diz que com gente é igual.'),
  SERVIO.olhe(SERVIO.achar(0, 'loja das cestas', 'balcao'), 'Cestas de todo tamanho: de pão, de peixe, de roupa, de bebê dormir. Preso no balcão, um bilhete: "A DO BECO COPIA AS MINHAS". A do beco é a irmã dele.'),
  SERVIO.olhe(SERVIO.achar(0, 'quarto do Sérvio', 'braseiro'), 'Do lado da cama, um cestinho minúsculo, do tamanho de uma noz. O primeiro que o Sérvio fez, com sete anos. A irmã fez um igual no mesmo dia. Os dois juram que o deles foi primeiro.'),
  SERVIO.abre(SERVIO.achar(0, 'quarto do Sérvio', 'bau-remendado'), { titulo: 'O baú do Sérvio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Faca de vime', icone: 'chave', texto: 'A faca curta de rachar o vime, com o cabo enrolado em barbante. A lâmina é do pai, o cabo já é o quarto.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Carta da irmã', icone: 'pagina', texto: 'Uma carta da Quieta, a irmã do beco: "Vamos fazer as pazes?". Embaixo, com a letra dele: "Depois da feira".' }] },
  ] }),
]);

// ---------------------------------------------------------------- a cordoeira (a Restituta)
// No fundo da casa inteira, a cordoaria comprida, onde a corda é torcida andando de costas; na frente, a
// loja das cordas e o depósito do cânhamo; o corredor sobe no meio; do lado, a sala, a cozinha, o quarto da
// Restituta, a latrina e o quarto dos aprendizes.
const RESTITUTA = montar({
  id: 'recanto-oficios-cordoeiro',
  porta: 8,
  parede: '#e4c8a0',
  paredeEstilo: 'tijolo',
  escadas: [],
  andares: [
    {
      nome: 'a casa da cordoeira',
      w: 44,
      h: 28,
      comodos: [
        { nome: 'loja das cordas', r: [1, 20, 15, 26], piso: TABUA_VELHA, principal: true, mais: ['rolos-corda', 'cesto-roupa', 'barril', 'vaso-grande'],
          n: ['rolos-corda', 'rolos-corda', 3, 'lamparina-pendurada', 'rolos-corda'],
          s: ['banco-espera', 4, 'placa-precos', 'rolos-corda'],
          m: [[5, 3, 'balcao'], [9, 3, 'balanca-lei']] },
        { nome: 'corredor', r: [17, 9, 19, 26], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada', 8, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'cordoaria comprida', r: [1, 1, 42, 7], piso: TERRA, mais: ['rolos-corda', 'caixas-velhas', 'balde-agua', 'barril', 'tabuas-empilhadas', 'feno', 'sacos-grao', 'cesto-roupa', 'pilha-lenha', 'banco'],
          n: ['roda-cordoeiro', 'rolos-corda', 4, 'ferramentas-parede', 6, 'rolos-corda', 'lamparina-pendurada', 8, 'rolos-corda', 'barril'],
          s: ['rolos-corda', 'balde-agua', 6, 'caixas-velhas', 12, 'rolos-corda'],
          m: [[8, 3, 'varal-roupa'], [14, 3, 'varal-roupa'], [20, 3, 'varal-roupa'], [26, 3, 'varal-roupa'], [32, 3, 'varal-roupa'], [4, 3, 'banco'], [37, 3, 'mesa-oficina']] },
        { nome: 'depósito do cânhamo', r: [1, 9, 15, 18], piso: PEDRA, mais: ['sacos-grao', 'feno', 'caixas-velhas', 'rolos-corda', 'balde-agua'],
          n: ['feno', 'sacos-grao', 'sacos-grao', 3, 'feno'],
          o: [2, 'caixas-velhas', 'sacos-grao'],
          m: [[5, 4, 'mesa-oficina'], [5, 5, 'banco', 'norte'], [10, 4, 'feno']] },
        { nome: 'sala', r: [21, 9, 30, 16], piso: MOSAICO_ROSA,
          n: ['janela-arco', 'larario', 2, 'vaso-grande'],
          l: [2, 'cadeira-balanco'],
          m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'], [2, 2, 'tapete']] },
        { nome: 'cozinha', r: [32, 9, 42, 16], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas', 'balcao-potes', 2, 'despensa'],
          l: [3, 'tanque-agua'],
          m: [[4, 3, 'mesa-familia'], [4, 4, 'cadeira', 'norte'], [5, 4, 'cadeira', 'norte']] },
        { nome: 'quarto da Restituta', r: [21, 18, 28, 26], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda', 1, 'castical'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[3, 4, 'mesa'], [3, 5, 'banco', 'norte'], [2, 3, 'esteira']] },
        { nome: 'latrina', r: [30, 18, 35, 26], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [3, 'tanque-agua'],
          m: [[3, 5, 'banco-banho']] },
        { nome: 'quarto dos aprendizes', r: [37, 18, 42, 26], piso: TABUA,
          n: ['cama-palha', 2, 'cama-palha'],
          s: ['bau-viajante', 'cesto-roupa'],
          l: [4, 'lamparina-pendurada'],
          m: [[2, 4, 'banco']] },
      ],
      liga: [['loja das cordas', 'corredor'], ['loja das cordas', 'depósito do cânhamo'], ['depósito do cânhamo', 'cordoaria comprida'], ['corredor', 'cordoaria comprida'], ['corredor', 'sala'], ['corredor', 'quarto da Restituta'], ['sala', 'cozinha'], ['cozinha', 'latrina'], ['cozinha', 'quarto dos aprendizes']],
    },
  ],
});
const CASA_CORDOEIRA = pronta(RESTITUTA, [0, 'quarto da Restituta', 'cama-grande'], [0, 'sala', 'banco'], [
  RESTITUTA.olhe(RESTITUTA.achar(0, 'cordoaria comprida', 'roda-cordoeiro'), 'A roda da cordoaria. Um aprendiz gira, a Restituta anda de costas soltando o cânhamo, e a corda nasce no meio. Ela já andou de costas até o Tibre. Duas vezes.'),
  RESTITUTA.olhe(RESTITUTA.achar(0, 'loja das cordas', 'balcao'), 'Cordas de amarrar barco, de poço, de varal e de sino. Uma plaquinha: CORDA PARA ESCALAR MURO NÃO SE VENDE. Embaixo, menor: "pergunte de novo amanhã".'),
  RESTITUTA.olhe(RESTITUTA.achar(0, 'depósito do cânhamo', 'mesa-oficina'), 'O cânhamo chega do campo em fardos que pinicam. A Restituta penteia, torce, e conta histórias para o tempo passar. Os aprendizes dizem que as histórias são mais compridas que as cordas.'),
  RESTITUTA.olhe(RESTITUTA.achar(0, 'quarto dos aprendizes', 'banco'), 'O quarto dos dois aprendizes. Cada um amarrou o seu nome com nó na cabeceira. Um nó é bonito; o outro desmancha se alguém respira perto.'),
  RESTITUTA.abre(RESTITUTA.achar(0, 'quarto da Restituta', 'bau-remendado'), { titulo: 'O baú da Restituta', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Corda de ouro', icone: 'corda', texto: 'Uma cordinha fina, trançada com fio de ouro. Encomenda de alguém do Palatino que nunca veio buscar.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Livro dos nós', icone: 'livro', texto: 'Um caderno com cem nós desenhados. O último não tem nome. Do lado, escrito: "esse desata sozinho quando a pessoa certa puxar".' }] },
  ] }),
]);

// ---------------------------------------------------------------- o tanoeiro (o Fúlvio)
// Na frente a oficina dos barris, larga, com a sala do fogo das aduelas do lado (onde a madeira entorta no
// calor). O corredor sobe pela esquerda: a cozinha e a sala de um lado; os quartos, o lavatório e o depósito
// das aduelas do outro. No depósito, a escada desce para a adega dos barris, onde eles esperam o vinho.
const FULVIO = montar({
  id: 'recanto-oficios-tanoeiro',
  porta: 12,
  parede: '#d8c0a0',
  paredeEstilo: 'pedra',
  escadas: [{ x: 30, y: 10, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa do tanoeiro',
      w: 38,
      h: 28,
      comodos: [
        { nome: 'oficina dos barris', r: [1, 20, 24, 26], piso: TERRA, principal: true, mais: ['barril', 'tabuas-empilhadas', 'balde-agua', 'pilha-lenha', 'caixas-velhas'],
          n: ['barril', 'barril', 'aros-na-parede', 'tabuas-curvas', 3, 'ferramentas-parede', 'aros-na-parede', 2, 'tabuas-empilhadas', 'barris-vinho'],
          s: ['barril', 'tabuas-empilhadas', 3, 'balde-agua', 5, 'barril'],
          m: [[4, 3, 'bancada-serra'], [10, 3, 'barril'], [16, 3, 'mesa-oficina'], [16, 4, 'banco', 'norte']] },
        { nome: 'sala do fogo das aduelas', r: [26, 20, 36, 26], piso: PEDRA_ESCURA, mais: ['pilha-lenha', 'balde-agua', 'tabuas-curvas', 'barril'],
          n: ['pilha-lenha', 'balde-tempera', 2, 'tabuas-curvas'],
          l: [2, 'pilha-lenha'],
          m: [[3, 3, 'braseiro-pedras'], [6, 3, 'tabuas-curvas'], [3, 4, 'banco', 'norte']] },
        { nome: 'corredor', r: [11, 1, 13, 18], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada'],
          l: [12, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [1, 1, 9, 8], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'despensa', 'caldeirao'],
          o: [2, 'pilha-lenha'],
          m: [[3, 4, 'mesa-familia'], [3, 3, 'cadeira', 'sul'], [4, 5, 'cadeira', 'norte']] },
        { nome: 'sala', r: [1, 10, 9, 18], piso: TABUA_ESCURA,
          n: ['afresco', 'larario', 2, 'vaso-grande'],
          o: [2, 'cadeira'],
          m: [[3, 4, 'mesa-comprida'], [3, 3, 'banco-comprido', 'sul'], [3, 5, 'banco-comprido', 'norte'], [2, 3, 'tapete-grande']] },
        { nome: 'quarto do Fúlvio', r: [15, 1, 23, 8], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda', 2, 'castical'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[4, 4, 'braseiro'], [3, 3, 'esteira']] },
        { nome: 'quarto dos filhos', r: [25, 1, 36, 8], piso: TABUA,
          n: ['cama-crianca', 2, 'cama-crianca', 2, 'cama-crianca', 'cesto-brinquedos'],
          s: ['bau-viajante', 'cavalinho-pau', 4, 'comoda'],
          m: [[5, 4, 'mesa'], [5, 5, 'banco', 'norte'], [4, 3, 'tapete-azul']] },
        { nome: 'lavatório', r: [15, 10, 22, 18], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'bacia-barbeiro', 'pilha-toalhas'],
          o: [3, 'ganchos-toalha'],
          m: [[3, 4, 'banco-banho']] },
        { nome: 'depósito das aduelas', r: [24, 10, 36, 18], piso: TABUA_VELHA, mais: ['tabuas-empilhadas', 'barril', 'caixas-velhas', 'tabuas-curvas'],
          n: ['tabuas-empilhadas', 'tabuas-empilhadas', 3, 'aros-na-parede', 3, 'barril'],
          s: ['tabuas-curvas', 'barril', 3, 'caixas-velhas'],
          m: [[4, 4, 'tabuas-empilhadas']] },
      ],
      liga: [['oficina dos barris', 'sala do fogo das aduelas'], ['oficina dos barris', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['cozinha', 'sala'], ['corredor', 'quarto do Fúlvio'], ['corredor', 'lavatório'], ['quarto do Fúlvio', 'quarto dos filhos'], ['sala do fogo das aduelas', 'depósito das aduelas']],
    },
    {
      nome: 'adega dos barris',
      nivel: -1,
      w: 38,
      h: 14,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'adega dos barris novos', r: [1, 1, 20, 12], piso: PEDRA_ESCURA, mais: ['barril', 'barris-vinho', 'anforas-vinho', 'caixas-velhas'],
          n: ['barris-vinho', 'barris-vinho', 2, 'barril', 'barril', 2, 'lamparina-pendurada', 'barris-vinho'],
          s: ['barris-vinho', 'barril', 4, 'anforas-vinho', 3, 'barris-vinho'],
          m: [[5, 5, 'barril'], [9, 5, 'mesa-tacas'], [14, 5, 'barril']] },
        { nome: 'adega dos barris de prova', r: [22, 1, 36, 12], piso: TERRA_ESCURA, mais: ['barril', 'anforas-vinho', 'balde-goteira', 'caixas-velhas'],
          n: ['barril', 'barril', 3, 'lamparina-pendurada'],
          s: ['anforas-vinho', 'barris-vinho', 3, 'balde-goteira'],
          m: [[4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte']] },
      ],
      liga: [['adega dos barris novos', 'adega dos barris de prova']],
    },
  ],
});
const CASA_TANOEIRO = pronta(FULVIO, [0, 'quarto do Fúlvio', 'cama-grande'], [0, 'oficina dos barris', 'banco'], [
  FULVIO.olhe(FULVIO.achar(0, 'oficina dos barris', 'bancada-serra'), 'A oficina do Fúlvio: tum, tum, tum, o dia inteiro. Um barril bom não deixa sair nem uma gota. O Fúlvio testa enchendo de água e sentando em cima.'),
  FULVIO.olhe(FULVIO.achar(0, 'sala do fogo das aduelas', 'braseiro-pedras'), 'As aduelas ficam em cima do fogo até a madeira dobrar sem quebrar. O cheiro de madeira quente sai pela rua e chega no Fórum.'),
  FULVIO.olhe(FULVIO.achar(0, 'quarto dos filhos', 'cesto-brinquedos'), 'Os três filhos do Fúlvio brincam de rolar dentro de barril pela Rua dos Ofícios. A mãe proibiu. Eles rolam devagar.'),
  FULVIO.olhe(FULVIO.achar(1, 'adega dos barris de prova', 'mesa-oficina'), 'Os barris de prova, cada um com um nome riscado: VÊNUS, NETUNO, TIA PRÍSCILA. O Fúlvio diz que cada barril tem a cara de alguém.'),
  FULVIO.abre(FULVIO.achar(0, 'quarto do Fúlvio', 'bau-remendado'), { titulo: 'O baú do Fúlvio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Martelo de aros', icone: 'chave', texto: 'O martelo de bater os aros, com o cabo gasto no formato da mão dele.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Barrilzinho', icone: 'presente', texto: 'Um barril do tamanho de uma mão, perfeito, sem uma fresta. Dentro, chacoalhando, uma coisa pequena. Ele nunca abriu.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a lanterneira (a Lucila)
// Na frente a loja das lanternas e a oficina do bronze fino; atrás, a sala grande (onde todo mundo passa), a
// cozinha, o quarto da Lucila, o quarto da mãe dela, a latrina e a despensa. Da sala, a escada sobe para o
// sótão das lanternas velhas e o do pavio.
const LUCILA = montar({
  id: 'recanto-oficios-lanterneiro',
  porta: 9,
  parede: '#f0e4cc',
  paredeEstilo: 'madeira',
  escadas: [{ x: 9, y: 14, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa da lanterneira',
      w: 37,
      h: 30,
      comodos: [
        { nome: 'loja das lanternas', r: [1, 23, 18, 28], piso: TABUA_CLARA, principal: true, mais: ['lampadas-barro', 'castical', 'vaso-grande', 'cesto-pavios'],
          n: ['lampadas-barro', 'lamparina-pendurada', 'castical', 2, 'lamparina-pendurada', 'prateleira-velas', 2, 'castical'],
          s: ['banco-espera', 5, 'placa-precos', 'lampadas-barro'],
          m: [[5, 3, 'balcao'], [11, 3, 'mesa-pavio']] },
        { nome: 'oficina do bronze fino', r: [20, 23, 35, 28], piso: PEDRA_ESCURA, mais: ['molde-lamparina', 'caixas-velhas', 'balde-agua', 'carvao-bronze'],
          n: ['fogareiro', 'molde-lamparina', 'ferramentas-parede', 2, 'bigorna', 3, 'balde-tempera'],
          s: ['carvao-bronze', 'caixas-velhas', 4, 'lingotes'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [10, 3, 'mesa-oficina'], [10, 4, 'banco', 'norte']] },
        { nome: 'sala', r: [1, 14, 18, 21], piso: MOSAICO_OURO,
          n: ['janela-arco', 'vaso-grande', 'castical', 2, 'larario', 2, 'afresco'],
          o: [2, 'cadeira-balanco'],
          m: [[5, 3, 'sofa'], [6, 5, 'mesa'], [5, 4, 'tapete-grande'], [12, 4, 'mesa-pavio']] },
        { nome: 'cozinha', r: [20, 14, 35, 21], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'caldeirao', 3, 'tanque-agua'],
          s: ['cesto-legumes', 'jarra-oleo', 3, 'pilha-lenha'],
          m: [[5, 3, 'mesa-familia'], [5, 2, 'cadeira', 'sul'], [6, 4, 'cadeira', 'norte'], [11, 3, 'mesa-massa']] },
        { nome: 'quarto da Lucila', r: [1, 1, 10, 12], piso: TABUA,
          n: ['cama', 'lamparina-pendurada', 'comoda', 2, 'castical'],
          s: ['bau-remendado', 'cesto-roupa', 3, 'vaso-girassol'],
          m: [[4, 5, 'escrivaninha'], [4, 6, 'banco', 'norte'], [3, 4, 'tapete']] },
        { nome: 'quarto da mãe', r: [12, 1, 21, 12], piso: TABUA_MEL,
          n: ['cama-grande', 'janela-arco', 'comoda', 1, 'roca'],
          s: ['cadeira-balanco', 2, 'cesto-roupa', 'novelos'],
          m: [[4, 6, 'mesa'], [4, 7, 'banco', 'norte'], [3, 5, 'esteira']] },
        { nome: 'latrina', r: [23, 1, 28, 12], piso: LADRILHO_AZUL,
          n: ['latrina', 'bacia-barbeiro', 'pilha-toalhas'],
          o: [4, 'ganchos-toalha'],
          m: [[2, 6, 'banco-banho']] },
        { nome: 'despensa', r: [30, 1, 35, 12], piso: PEDRA,
          n: ['sacos-farinha', 'anforas-vinho', 'jarra-oleo'],
          l: [2, 'despensa', 2, 'barril'],
          m: [[2, 6, 'cesto-legumes']] },
      ],
      liga: [['loja das lanternas', 'sala'], ['loja das lanternas', 'oficina do bronze fino'], ['sala', 'cozinha'], ['sala', 'quarto da Lucila'], ['sala', 'quarto da mãe'], ['cozinha', 'latrina'], ['cozinha', 'despensa']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 37,
      h: 18,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão das lanternas velhas', r: [1, 8, 17, 16], piso: TABUA_VELHA, mais: ['caixas-velhas', 'lampadas-barro', 'balde-goteira', 'cesto-pavios'],
          n: ['lampadas-barro', 'caixas-velhas', 2, 'lamparina-pendurada', 2, 'janela-arco', 'caixas-velhas'],
          s: ['caixas-velhas', 'balde-goteira', 3, 'lampadas-barro', 2, 'cesto-esquecidos'],
          o: [2, 'balde-goteira'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [11, 4, 'caixas-velhas']] },
        { nome: 'sótão do pavio', r: [19, 8, 35, 16], piso: TABUA_CINZA, mais: ['cesto-pavios', 'caixas-velhas', 'varal-roupa', 'balde-goteira'],
          n: ['varal-roupa', 2, 'varal-roupa', 2, 'cesto-pavios', 'lamparina-pendurada'],
          s: ['cesto-pavios', 'caixas-velhas', 3, 'balde-goteira'],
          m: [[4, 3, 'mesa-pavio'], [4, 4, 'banco', 'norte'], [10, 4, 'varal-roupa']] },
      ],
      liga: [['sótão das lanternas velhas', 'sótão do pavio']],
    },
  ],
});
const CASA_LANTERNEIRA = pronta(LUCILA, [0, 'quarto da Lucila', 'cama'], [0, 'oficina do bronze fino', 'banco'], [
  LUCILA.olhe(LUCILA.achar(0, 'loja das lanternas', 'balcao'), 'A loja da Lucila acende inteira quando escurece: cada lanterna da prateleira com uma chama, para o freguês escolher a luz. Ela diz que luz também tem voz.'),
  LUCILA.olhe(LUCILA.achar(0, 'oficina do bronze fino', 'bigorna'), 'Na bigorna, uma lanterna de bronze furadinha. Acesa, ela desenha estrelas na parede. A Lucila faz uma diferente para cada criança da rua.'),
  LUCILA.olhe(LUCILA.achar(0, 'quarto da mãe', 'roca'), 'A mãe da Lucila não enxerga mais. Fia os pavios de memória, na roca, e diz que conhece cada lanterna da loja pelo cheiro do óleo.'),
  LUCILA.olhe(LUCILA.achar(1, 'sótão das lanternas velhas', 'mesa-oficina'), 'Uma lanterna com o vidro rachado e um nome gravado: AQUILA. A primeira que a Lucila consertou. O dono nunca voltou para buscar.'),
  LUCILA.abre(LUCILA.achar(0, 'quarto da Lucila', 'bau-remendado'), { titulo: 'O baú da Lucila', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pavio comprido', icone: 'corda', texto: 'Um rolo de pavio que, desenrolado, dá a volta na casa. A mãe dela fez num inverno inteiro.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Desenho da lanterna', icone: 'pagina', texto: 'O desenho de uma lanterna que acende sozinha quando escurece. Embaixo: "um dia".' }] },
  ] }),
]);

// ---------------------------------------------------------------- o vidreiro (o Ciro de Sídon)
// No meio da casa, a oficina do forno, quente o ano inteiro, com os dois fornos de cúpula; na frente, a loja
// dos vidros e a sala de esfriar (onde o vidro descansa um dia inteiro antes de ir para a prateleira). Em
// cima, a sala e o quarto do aprendiz; um corredor desce do lado direito até a cozinha, o quarto do Ciro e a
// latrina.
const CIRO = montar({
  id: 'recanto-oficios-vidreiro',
  porta: 19,
  parede: '#e6d0b0',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa do vidreiro',
      w: 40,
      h: 30,
      comodos: [
        { nome: 'loja dos vidros', r: [12, 23, 26, 28], piso: MOSAICO_AGUA, principal: true, mais: ['frascos-cores', 'vaso-grande', 'jarros-perfume'],
          n: ['prateleira-vidrinhos', 2, 'prateleira-frascos', 'lamparina-pendurada', 2, 'prateleira-vidrinhos'],
          s: ['vaso-grande', 4, 'placa-precos'],
          m: [[3, 2, 'balcao'], [10, 2, 'mesa-tacas']] },
        { nome: 'oficina do forno', r: [1, 12, 26, 21], piso: PEDRA_ESCURA, mais: ['cadinho', 'barril', 'sacos-grao', 'balde-agua', 'caixas-velhas', 'lingotes'],
          n: ['pilha-lenha', 'pilha-lenha', 3, 'ferramentas-parede', 2, 'balde-agua', 4, 'caixas-velhas'],
          m: [[6, 4, 'forno-vidro'], [12, 4, 'forno-vidro'], [18, 3, 'mesa-oficina'], [18, 4, 'banco', 'norte'], [7, 7, 'balde-tempera']] },
        { nome: 'sala de esfriar', r: [1, 23, 10, 28], piso: PEDRA, mais: ['caixas-velhas', 'feno', 'frascos-cores'],
          n: ['prateleira-vidrinhos', 'caixas-velhas'],
          m: [[3, 2, 'mesa-oficina'], [3, 3, 'banco', 'norte']] },
        { nome: 'corredor', r: [28, 1, 30, 28], piso: TABUA, principal: true,
          l: [5, 'lamparina-pendurada', 12, 'lamparina-pendurada'],
          m: [[1, 10, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [32, 1, 38, 8], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes'],
          m: [[2, 4, 'mesa-familia'], [2, 5, 'cadeira', 'norte']] },
        { nome: 'quarto do Ciro', r: [32, 10, 38, 18], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda'],
          l: [2, 'mapa-mar'],
          s: ['bau-viajante', 'cesto-roupa'],
          m: [[3, 5, 'braseiro']] },
        { nome: 'latrina', r: [32, 20, 38, 28], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas', 'bacia-barbeiro'],
          m: [[2, 5, 'banco-banho']] },
        { nome: 'sala', r: [1, 1, 14, 10], piso: MOSAICO_PORTO,
          n: ['janela-arco', 'afresco', 2, 'larario', 2, 'vaso-grande'],
          o: [2, 'cadeira-balanco'],
          m: [[4, 4, 'sofa'], [5, 6, 'mesa'], [4, 5, 'tapete-grande'], [10, 4, 'mesa-tacas']] },
        { nome: 'quarto do aprendiz', r: [16, 1, 26, 10], piso: TABUA,
          n: ['cama-palha', 2, 'comoda', 2, 'cama-palha'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[4, 5, 'mesa'], [4, 6, 'banco', 'norte']] },
      ],
      liga: [['loja dos vidros', 'oficina do forno'], ['loja dos vidros', 'sala de esfriar'], ['loja dos vidros', 'corredor'], ['oficina do forno', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'quarto do Ciro'], ['corredor', 'latrina'], ['corredor', 'quarto do aprendiz'], ['sala', 'oficina do forno']],
    },
  ],
});
const CASA_VIDREIRO = pronta(CIRO, [0, 'quarto do Ciro', 'cama-grande'], [0, 'oficina do forno', 'banco'], [
  CIRO.olhe(CIRO.achar(0, 'oficina do forno', 'forno-vidro'), 'O forno do Ciro nunca apaga. Ele sopra pela cana e a bolha de vidro cresce, laranja, como um sol pequeno. Quem olha muito de perto sai com a franja torrada.'),
  CIRO.olhe(CIRO.achar(0, 'loja dos vidros', 'mesa-tacas'), 'Copos, garrafas, contas azuis de colar. O Ciro veio de Sídon, do outro lado do mar, e diz que lá até as janelas são de vidro. Ninguém da rua acredita.'),
  CIRO.olhe(CIRO.achar(0, 'sala de esfriar', 'mesa-oficina'), 'A sala de esfriar. Vidro que esfria depressa estala; aqui ele descansa um dia inteiro, coberto de palha. O Ciro fala baixinho com eles, "para não assustar".'),
  CIRO.olhe(CIRO.achar(0, 'quarto do Ciro', 'braseiro'), 'Na parede, o mapa do mar com um risco de Sídon até Roma. Do lado do risco, pequeno: "volto um dia, mãe".'),
  CIRO.abre(CIRO.achar(0, 'quarto do Ciro', 'bau-viajante'), { titulo: 'O baú do Ciro', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Conta azul', icone: 'pedra', texto: 'Uma conta de vidro azul, do tamanho de um olho. Dentro dela tem uma bolhinha de ar que nunca sai.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Receita do vidro', icone: 'pagina', texto: 'A receita do vidro azul de Sídon, numa língua que só ele lê. Na última linha, um desenho de uma estrela.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a dos pentes (a Petrônia)
// Na frente a loja dos pentes (com a cadeira de experimentar) e a oficina do osso e do buxo; o corredor
// atravessa; atrás, a sala grande, a cozinha, a latrina e o quarto da Petrônia. Da sala, a escada sobe para o
// quarto das sobrinhas e o sótão dos chifres.
const PETRONIA = montar({
  id: 'recanto-oficios-pentes',
  porta: 7,
  parede: '#dcc4a4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 3, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa da Petrônia',
      w: 32,
      h: 26,
      comodos: [
        { nome: 'loja dos pentes', r: [1, 19, 14, 24], piso: XADREZ_VINHO, principal: true, mais: ['vaso-grande', 'cesto-flores', 'jarros-perfume'],
          n: ['pentes-na-parede', 'espelho-bronze', 2, 'pentes-na-parede', 'lamparina-pendurada', 2, 'pentes-na-parede'],
          s: ['banco-espera', 4, 'placa-precos'],
          m: [[4, 2, 'balcao'], [10, 2, 'cadeira-barbeiro']] },
        { nome: 'oficina do osso e do buxo', r: [16, 19, 30, 24], piso: TERRA, mais: ['caixas-velhas', 'balde-agua', 'tabuas-empilhadas'],
          n: ['tabuas-empilhadas', 'ferramentas-parede', 'bancada-serra', 2, 'caixas-velhas', 2, 'serrotes-na-parede'],
          s: ['balde-agua', 'caixas-velhas', 3, 'pilha-lenha'],
          m: [[4, 2, 'mesa-oficina'], [4, 3, 'banco', 'norte'], [10, 2, 'mesa-oficina'], [10, 3, 'banco', 'norte']] },
        { nome: 'corredor', r: [1, 15, 30, 17], piso: TABUA, principal: true,
          n: [6, 'lamparina-pendurada', 14, 'afresco'],
          m: [[12, 1, 'passadeira']] },
        { nome: 'sala', r: [1, 1, 12, 13], piso: MOSAICO_ROSA,
          n: [3, 'janela-arco', 'vaso-grande', 2, 'larario'],
          o: [3, 'cadeira-balanco', 2, 'pilha-almofadas'],
          l: [2, 'estante'],
          m: [[4, 6, 'sofa'], [5, 8, 'mesa'], [4, 7, 'tapete']] },
        { nome: 'cozinha', r: [14, 1, 21, 6], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          m: [[3, 3, 'mesa-familia']] },
        { nome: 'latrina', r: [14, 8, 21, 13], piso: LADRILHO_AZUL,
          n: ['latrina', 'bacia-barbeiro', 'pilha-toalhas'],
          m: [[3, 3, 'banco-banho']] },
        { nome: 'quarto da Petrônia', r: [23, 1, 30, 13], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'espelho-bronze'],
          s: ['bau-remendado', 2, 'cesto-roupa'],
          m: [[3, 6, 'mesa'], [3, 7, 'banco', 'norte'], [2, 5, 'tapete-azul']] },
      ],
      liga: [['loja dos pentes', 'corredor'], ['loja dos pentes', 'oficina do osso e do buxo'], ['oficina do osso e do buxo', 'corredor'], ['corredor', 'sala'], ['corredor', 'latrina'], ['corredor', 'quarto da Petrônia'], ['cozinha', 'sala']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 32,
      h: 10,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'quarto das sobrinhas', r: [1, 1, 14, 8], piso: TABUA_MEL,
          n: [3, 'cama-crianca', 2, 'cama-crianca', 2, 'cesto-brinquedos'],
          s: ['bau-viajante', 'boneca-pano', 3, 'comoda'],
          m: [[6, 4, 'mesa'], [6, 5, 'banco', 'norte'], [5, 3, 'tapete']] },
        { nome: 'sótão dos chifres', r: [16, 1, 30, 8], piso: TABUA_VELHA, mais: ['caixas-velhas', 'balde-goteira', 'cesto-roupa', 'tabuas-empilhadas'],
          n: ['caixas-velhas', 'caixas-velhas', 3, 'lamparina-pendurada'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte']] },
      ],
      liga: [['quarto das sobrinhas', 'sótão dos chifres']],
    },
  ],
});
const CASA_PENTES = pronta(PETRONIA, [0, 'quarto da Petrônia', 'cama'], [0, 'oficina do osso e do buxo', 'banco'], [
  PETRONIA.olhe(PETRONIA.achar(0, 'loja dos pentes', 'cadeira-barbeiro'), 'A cadeira de experimentar. A Petrônia penteia o freguês com cada pente da loja até achar o certo. Ela diz que cabelo tem opinião.'),
  PETRONIA.olhe(PETRONIA.achar(0, 'oficina do osso e do buxo', 'mesa-oficina'), 'Pentes de osso, de buxo e de chifre, com os dentes cortados um por um. O mais fino tem sessenta dentes. O mais grosso é para cavalo.'),
  PETRONIA.olhe(PETRONIA.achar(1, 'quarto das sobrinhas', 'cesto-brinquedos'), 'As duas sobrinhas da Petrônia têm um pente cada uma, com o nome gravado. Elas trocam de pente quando brigam e destrocam quando fazem as pazes.'),
  PETRONIA.olhe(PETRONIA.achar(1, 'sótão dos chifres', 'mesa-oficina'), 'Um monte de chifres esperando virar pente. Num canto, um chifre enorme, torto, que ninguém sabe de que bicho é. A Petrônia diz que é de dragão, para as sobrinhas.'),
  PETRONIA.abre(PETRONIA.achar(0, 'quarto da Petrônia', 'bau-remendado'), { titulo: 'O baú da Petrônia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pente de marfim', icone: 'etiqueta', texto: 'Um pente de marfim com flores entalhadas. Encomenda de uma senhora do Palatino. Ficou bonito demais para entregar.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Mecha de cabelo', icone: 'corda', texto: 'Uma mecha de cabelo grisalho amarrada com fita. Do lado, escrito: "a primeira cliente, a minha mãe".' }] },
  ] }),
]);

// ---------------------------------------------------------------- o sineiro (o Tintino)
// A fundição dos sinos ocupa metade da casa, alta, com a fornalha e o cadinho; na frente, a loja dos
// sininhos. O corredor passa atrás da loja; do outro lado, a sala comprida, a cozinha e o quarto do Tintino.
// Em cima da fundição, o quarto da filha e a latrina dos ajudantes.
const TINTINO = montar({
  id: 'recanto-oficios-sineiro',
  porta: 8,
  parede: '#ecd4b4',
  paredeEstilo: 'pedra',
  escadas: [],
  andares: [
    {
      nome: 'a casa do sineiro',
      w: 36,
      h: 28,
      comodos: [
        { nome: 'loja dos sininhos', r: [1, 21, 16, 26], piso: TABUA_CLARA, principal: true, mais: ['vaso-grande', 'caixas-velhas'],
          n: ['sinos-bronze', 'sinos-bronze', 3, 'lamparina-pendurada', 2, 'sinos-bronze'],
          s: ['banco-espera', 5, 'placa-precos'],
          m: [[5, 2, 'balcao'], [11, 2, 'mesa']] },
        { nome: 'fundição dos sinos', r: [18, 8, 27, 26], piso: PEDRA_ESCURA, mais: ['moldes-areia', 'balde-agua', 'caixas-velhas', 'barras-bronze', 'pilha-lenha', 'lingotes', 'carvao-bronze', 'sacos-grao', 'barril'],
          n: ['pilha-lenha', 'carvao-bronze', 2, 'ferramentas-parede', 2, 'lingotes'],
          o: [5, 'moldes-areia', 2, 'balde-agua'],
          s: ['balde-tempera', 3, 'sinos-bronze'],
          m: [[3, 3, 'fornalha-bronze'], [7, 3, 'cadinho-bronze'], [3, 9, 'sino-leilao'], [6, 9, 'sinos-bronze'], [3, 14, 'mesa-oficina'], [3, 15, 'banco', 'norte']] },
        { nome: 'depósito do bronze', r: [29, 8, 34, 26], piso: PEDRA, mais: ['caixas-velhas', 'barras-bronze', 'lingotes', 'moldes-areia', 'barril', 'sacos-grao'],
          n: ['barras-bronze', 'lingotes', 1, 'lamparina-pendurada'],
          l: [3, 'caixas-velhas', 'caixas-velhas', 4, 'moldes-areia'],
          m: [[2, 7, 'sinos-bronze'], [2, 12, 'mesa-oficina']] },
        { nome: 'corredor', r: [1, 17, 16, 19], piso: TABUA, principal: true,
          n: [3, 'lamparina-pendurada', 9, 'afresco'],
          m: [[6, 1, 'passadeira']] },
        { nome: 'sala', r: [1, 1, 8, 15], piso: MOSAICO_OURO,
          n: ['janela-arco', 'vaso-grande', 1, 'larario'],
          o: [3, 'cadeira-balanco', 3, 'pilha-almofadas'],
          l: [5, 'estante'],
          m: [[2, 6, 'mesa'], [2, 7, 'banco', 'norte'], [3, 7, 'banco', 'norte'], [2, 5, 'tapete']] },
        { nome: 'cozinha', r: [10, 1, 16, 7], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes'],
          m: [[2, 3, 'mesa-familia'], [2, 4, 'cadeira', 'norte']] },
        { nome: 'quarto do Tintino', r: [10, 9, 16, 15], piso: TABUA_MEL,
          n: ['cama', 'comoda', 1, 'castical'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[3, 3, 'braseiro']] },
        { nome: 'quarto da filha', r: [18, 1, 25, 6], piso: TABUA,
          n: ['cama', 'comoda', 1, 'boneca-pano'],
          s: ['cesto-roupa'],
          m: [[3, 3, 'mesa']] },
        { nome: 'latrina', r: [27, 1, 34, 6], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas', 'balde-agua'],
          m: [[3, 3, 'banco-banho']] },
      ],
      liga: [['loja dos sininhos', 'fundição dos sinos'], ['loja dos sininhos', 'corredor'], ['corredor', 'fundição dos sinos'], ['corredor', 'sala'], ['corredor', 'quarto do Tintino'], ['sala', 'cozinha'], ['cozinha', 'quarto da filha'], ['fundição dos sinos', 'depósito do bronze'], ['latrina', 'depósito do bronze']],
    },
  ],
});
const CASA_SINEIRO = pronta(TINTINO, [0, 'quarto do Tintino', 'cama'], [0, 'fundição dos sinos', 'banco'], [
  TINTINO.olhe(TINTINO.achar(0, 'loja dos sininhos', 'balcao'), 'Sininhos de porta, de cabra, de pulso de criança e de templo. Quando o vento entra pela porta, a loja inteira responde. O Tintino diz que é a loja dando bom dia.'),
  TINTINO.olhe(TINTINO.achar(0, 'fundição dos sinos', 'sino-leilao'), 'Um sino grande, recém-saído do molde, ainda sem badalo. O Tintino bate nele com o nó do dedo e escuta de olho fechado. Se a nota estiver errada, derrete e começa de novo.'),
  TINTINO.olhe(TINTINO.achar(0, 'fundição dos sinos', 'fornalha-bronze'), 'A fornalha do bronze. Quando o metal derrete, o Tintino canta uma música só dele. Diz que o sino aprende a cantar ali.'),
  TINTINO.olhe(TINTINO.achar(0, 'quarto da filha', 'mesa'), 'A filha do Tintino não gosta de barulho. No quarto dela, nenhum sino. Só um, pequenininho, de pano, que não toca.'),
  TINTINO.abre(TINTINO.achar(0, 'quarto do Tintino', 'bau-remendado'), { titulo: 'O baú do Tintino', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Sininho rachado', icone: 'sino', texto: 'O primeiro sino que ele fundiu. Rachado, faz um som de gato com soluço. Ele não tem coragem de derreter.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Lista das notas', icone: 'pagina', texto: 'A lista de todos os sinos da cidade e a nota de cada um. O sino do Coliseu está riscado: "desafinado desde sempre".' }] },
  ] }),
]);

// ---------------------------------------------------------------- a do colchão (a Plácida)
// Na frente a loja dos colchões (com camas de experimentar, e a Plácida experimenta todas) e a sala de
// encher; atrás, a sala grande, a cozinha e a despensa; o corredor leva ao quarto da Plácida, à latrina e ao
// quarto dos netos. Do quarto dela, a escada sobe para o sótão da palha e o sótão da lã.
const PLACIDA = montar({
  id: 'recanto-oficios-colchoeiro',
  porta: 10,
  parede: '#e0b898',
  paredeEstilo: 'reboco',
  escadas: [{ x: 30, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa da Plácida',
      w: 40,
      h: 26,
      comodos: [
        { nome: 'loja dos colchões', r: [1, 18, 20, 24], piso: TABUA_CLARA, principal: true, mais: ['pilha-almofadas', 'vaso-grande', 'cesto-roupa'],
          n: ['colchoes-empilhados', 2, 'colchoes-empilhados', 3, 'lamparina-pendurada', 3, 'pilha-almofadas'],
          s: ['banco-espera', 5, 'placa-precos', 4, 'pilha-almofadas'],
          m: [[4, 3, 'cama-palha'], [8, 3, 'cama'], [12, 3, 'cama-palha'], [16, 3, 'balcao']] },
        { nome: 'sala de encher', r: [22, 18, 38, 24], piso: TERRA, mais: ['feno', 'sacos-grao', 'cesto-roupa', 'novelos'],
          n: ['feno', 'feno', 2, 'sacos-grao', 'novelos', 2, 'tecidos-coloridos'],
          s: ['feno', 3, 'agulhas-almofada'],
          m: [[4, 3, 'mesa-costura'], [4, 4, 'banco', 'norte'], [10, 3, 'colchoes-empilhados']] },
        { nome: 'corredor', r: [22, 1, 24, 16], piso: TABUA, principal: true,
          l: [3, 'lamparina-pendurada', 8, 'afresco'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'sala', r: [1, 9, 20, 16], piso: MOSAICO,
          n: ['janela-arco', 'vaso-grande', 3, 'larario', 3, 'afresco', 2, 'pilha-almofadas'],
          m: [[5, 3, 'sofa'], [6, 5, 'mesa'], [5, 4, 'tapete-grande'], [13, 3, 'cadeira-balanco']] },
        { nome: 'cozinha', r: [1, 1, 10, 7], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'caldeirao', 'balcao-potes'],
          m: [[4, 3, 'mesa-familia'], [4, 4, 'cadeira', 'norte']] },
        { nome: 'despensa', r: [12, 1, 20, 7], piso: PEDRA,
          n: ['sacos-farinha', 'anforas-vinho', 2, 'despensa'],
          m: [[4, 3, 'cesto-legumes']] },
        { nome: 'quarto da Plácida', r: [26, 1, 38, 7], piso: TABUA_MEL,
          n: ['cama-grande', 2, 'comoda', 3, 'castical'],
          s: ['bau-remendado', 'cesto-roupa', 3, 'colchoes-empilhados'],
          m: [[6, 3, 'mesa'], [6, 4, 'banco', 'norte']] },
        { nome: 'latrina', r: [26, 9, 31, 16], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto dos netos', r: [33, 9, 38, 16], piso: TABUA,
          n: ['cama-crianca', 1, 'cama-crianca'],
          s: ['bau-viajante', 'cesto-brinquedos'],
          m: [[2, 4, 'banco']] },
      ],
      liga: [['loja dos colchões', 'sala de encher'], ['loja dos colchões', 'sala'], ['sala de encher', 'corredor'], ['corredor', 'sala'], ['sala', 'cozinha'], ['cozinha', 'despensa'], ['corredor', 'quarto da Plácida'], ['corredor', 'latrina'], ['quarto da Plácida', 'quarto dos netos']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 40,
      h: 10,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão da palha', r: [1, 1, 20, 8], piso: PALHA,
          n: ['feno', 'feno', 3, 'sacos-grao', 2, 'lamparina-pendurada'],
          s: ['feno', 'caixas-velhas', 3, 'balde-goteira'],
          m: [[5, 3, 'colchoes-empilhados'], [12, 3, 'mesa-costura'], [12, 4, 'banco', 'norte']] },
        { nome: 'sótão da lã', r: [22, 1, 38, 8], piso: TABUA_VELHA, mais: ['novelos', 'caixas-velhas', 'cesto-roupa', 'balde-goteira'],
          n: [2, 'novelos', 'cesto-roupa'],
          m: [[4, 4, 'roca'], [10, 4, 'varal-roupa']] },
      ],
      liga: [['sótão da palha', 'sótão da lã']],
    },
  ],
});
const CASA_COLCHOEIRA = pronta(PLACIDA, [0, 'quarto da Plácida', 'cama-grande'], [0, 'sala de encher', 'banco'], [
  PLACIDA.olhe(PLACIDA.achar(0, 'loja dos colchões', 'cama'), 'As camas de experimentar. A Plácida diz que colchão se escolhe dormindo. Ela mesma experimenta um por dia, depois do almoço. Às vezes dois.'),
  PLACIDA.olhe(PLACIDA.achar(0, 'sala de encher', 'mesa-costura'), 'Palha para o colchão barato, lã para o bom, pena de ganso para o de senador. A agulha da Plácida é do tamanho de um dedo.'),
  PLACIDA.olhe(PLACIDA.achar(0, 'quarto dos netos', 'banco'), 'Os netos da Plácida pulam nos colchões da loja quando ela cochila. Ela sabe. Ela finge que não sabe.'),
  PLACIDA.olhe(PLACIDA.achar(1, 'sótão da lã', 'roca'), 'A lã que sobra vira novelo, o novelo vira meia, a meia vai para quem dorme no Pórtico sem cobertor. A Plácida não conta isso para ninguém.'),
  PLACIDA.abre(PLACIDA.achar(0, 'quarto da Plácida', 'bau-remendado'), { titulo: 'O baú da Plácida', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Travesseiro de pena', icone: 'capa', texto: 'O travesseiro mais macio de Roma. A Plácida não vende por dinheiro nenhum. Ela dorme nele há trinta anos.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Bilhete costurado', icone: 'pagina', texto: 'Um bilhete achado dentro de um colchão velho, para conserto: "se achar isso, durma bem". Ela costura um igual em cada colchão novo.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a das tintas (a Fausta)
// Na frente a loja das tintas e a sala dos pigmentos (os pilões, as tinas e os baldes de cal); um corredor
// comprido; atrás, a sala, a cozinha, o quarto da Fausta, o quarto dos filhos, a latrina e a despensa das
// terras, de onde a escada desce para o porão do ocre e o das conchas.
const FAUSTA = montar({
  id: 'recanto-oficios-tintas',
  porta: 7,
  parede: '#f2e0c0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 33, y: 10, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa das tintas',
      w: 38,
      h: 28,
      comodos: [
        { nome: 'loja das tintas', r: [1, 21, 14, 26], piso: LADRILHO_CLARO, principal: true, mais: ['jarros-fuligem', 'vaso-grande', 'frascos-cores'],
          n: ['potes-tinta', 'frascos-cores', 2, 'prateleira-frascos', 2, 'potes-tinta'],
          s: ['banco-espera', 4, 'placa-precos'],
          m: [[4, 2, 'balcao'], [10, 2, 'mesa']] },
        { nome: 'sala dos pigmentos', r: [16, 21, 36, 26], piso: PEDRA, mais: ['potes-tinta', 'balde-agua', 'sacos-grao', 'caixas-velhas'],
          n: ['pilao-fuligem', 'caldeirao-tinta', 2, 'tina-vermelha', 'tina-azul', 'tina-amarela', 3, 'ferramentas-parede', 2, 'baldes-cal'],
          s: ['balde-agua', 'jarros-fuligem', 4, 'sacos-grao'],
          m: [[5, 2, 'mesa-oficina'], [5, 3, 'banco', 'norte'], [12, 2, 'mesa-oficina'], [12, 3, 'banco', 'norte']] },
        { nome: 'corredor', r: [1, 17, 36, 19], piso: TABUA, principal: true,
          n: [5, 'lamparina-pendurada', 10, 'afresco', 10, 'lamparina-pendurada'],
          m: [[15, 1, 'passadeira']] },
        { nome: 'sala', r: [1, 1, 12, 8], piso: MOSAICO_VERDE,
          n: ['janela-arco', 'afresco', 2, 'vaso-grande'],
          o: [2, 'cadeira-balanco'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete']] },
        { nome: 'cozinha', r: [1, 10, 12, 15], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'caldeirao'],
          m: [[4, 2, 'mesa-familia'], [4, 3, 'cadeira', 'norte']] },
        { nome: 'quarto da Fausta', r: [14, 1, 21, 15], piso: TABUA_MEL,
          n: ['cama-grande', 2, 'comoda'],
          s: ['bau-remendado', 'cesto-roupa'],
          o: [5, 'castical'],
          m: [[3, 8, 'mesa'], [3, 9, 'banco', 'norte'], [2, 7, 'tapete-azul']] },
        { nome: 'quarto dos filhos', r: [23, 1, 36, 8], piso: TABUA,
          n: ['cama-crianca', 2, 'cama-crianca', 3, 'cesto-brinquedos', 2, 'comoda'],
          s: [4, 'bau-viajante', 'cavalinho-pau'],
          m: [[6, 3, 'mesa'], [6, 4, 'banco', 'norte']] },
        { nome: 'latrina', r: [23, 10, 28, 15], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 3, 'banco-banho']] },
        { nome: 'despensa das terras', r: [30, 10, 36, 15], piso: PEDRA_ESCURA,
          n: ['sacos-grao', 'sacos-grao', 2, 'jarros-fuligem'],
          l: [2, 'barril'],
          m: [[2, 3, 'mesa-oficina']] },
      ],
      liga: [['loja das tintas', 'corredor'], ['loja das tintas', 'sala dos pigmentos'], ['corredor', 'cozinha'], ['corredor', 'quarto da Fausta'], ['corredor', 'latrina'], ['corredor', 'despensa das terras'], ['cozinha', 'sala'], ['sala', 'quarto da Fausta'], ['quarto dos filhos', 'latrina']],
    },
    {
      nome: 'porão',
      nivel: -1,
      w: 38,
      h: 14,
      parede: '#7a6a5a',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão do ocre', r: [1, 5, 18, 12], piso: TERRA_ESCURA,
          n: ['sacos-grao', 'sacos-grao', 3, 'lamparina-pendurada', 2, 'barril'],
          s: ['sacos-grao', 3, 'caixas-velhas'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [11, 3, 'pilao-fuligem']] },
        { nome: 'porão das conchas', r: [20, 5, 36, 12], piso: PEDRA_ESCURA, mais: ['caixas-velhas', 'balde-goteira', 'barril'],
          n: ['caixas-velhas', 2, 'jarros-fuligem'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['porão do ocre', 'porão das conchas']],
    },
  ],
});
const CASA_TINTAS = pronta(FAUSTA, [0, 'quarto da Fausta', 'cama-grande'], [0, 'sala dos pigmentos', 'banco'], [
  FAUSTA.olhe(FAUSTA.achar(0, 'sala dos pigmentos', 'pilao-fuligem'), 'O pilão da Fausta: terra amarela vira ocre, terra vermelha vira cinábrio, fuligem vira preto. As mãos dela são de todas as cores, e nenhuma é a dela.'),
  FAUSTA.olhe(FAUSTA.achar(0, 'loja das tintas', 'balcao'), 'Quem pinta as paredes das casas ricas compra aqui. A Fausta sabe de cor a cor de cada sala do Palatino. Ela diz que o vermelho do Imperador é igual ao da casa do padeiro, só que mais caro.'),
  FAUSTA.olhe(FAUSTA.achar(0, 'quarto dos filhos', 'cesto-brinquedos'), 'As paredes do quarto dos filhos estão cheias de desenhos com as tintas que sobram: barcos, cavalos, um gladiador com o capacete maior que a cabeça.'),
  FAUSTA.olhe(FAUSTA.achar(1, 'porão das conchas', 'mesa-oficina'), 'Conchas do mar, guardadas em cesto. Delas sai um roxo tão caro que a Fausta só usa uma vez por ano. Ela não diz para quem.'),
  FAUSTA.abre(FAUSTA.achar(0, 'quarto da Fausta', 'bau-remendado'), { titulo: 'O baú da Fausta', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pincel do avô', icone: 'etiqueta', texto: 'Um pincel de pelo de texugo, careca de tanto uso. Pintou metade das colunas do Fórum.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Tabela das cores', icone: 'pagina', texto: 'Uma tábua com quarenta quadradinhos de cor e o nome de cada um. O último quadradinho está vazio: "a cor do céu às seis".' }] },
  ] }),
]);

// ---------------------------------------------------------------- a vó Tércia
// Sem ofício: na frente, a sala da roca, onde a vizinhança inteira passa para conversar, e a sala de jantar
// (sempre cabe mais um); o corredor sobe no meio; de um lado, a cozinha e o quarto da vó; do outro, o quarto
// dos netos, o quarto da filha e a latrina.
const TERCIA = montar({
  id: 'recanto-oficios-avo',
  porta: 9,
  parede: '#d4b894',
  paredeEstilo: 'tijolo',
  escadas: [],
  andares: [
    {
      nome: 'a casa da vó Tércia',
      w: 34,
      h: 28,
      comodos: [
        { nome: 'sala da roca', r: [1, 20, 17, 26], piso: TABUA_MEL, principal: true, mais: ['novelos', 'cesto-roupa', 'vaso-girassol', 'pilha-almofadas'],
          n: ['roca', 'novelos', 2, 'cesto-roupa', 2, 'lamparina-pendurada', 'vaso-grande'],
          s: ['banco-espera', 4, 'cadeira-balanco'],
          m: [[4, 3, 'tear'], [4, 4, 'banco', 'norte'], [11, 3, 'mesa'], [11, 4, 'banco', 'norte'], [10, 2, 'tapete']] },
        { nome: 'sala de jantar', r: [19, 20, 32, 26], piso: XADREZ_VINHO,
          n: ['larario', 'afresco', 2, 'vaso-grande', 2, 'anforas-vinho'],
          m: [[4, 3, 'mesa-comprida'], [4, 2, 'banco-comprido', 'sul'], [4, 4, 'banco-comprido', 'norte'], [3, 2, 'tapete-grande']] },
        { nome: 'corredor', r: [14, 1, 16, 18], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada'],
          l: [12, 'lamparina-pendurada'],
          m: [[1, 5, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [1, 12, 12, 18], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'caldeirao', 'balcao-potes', 2, 'despensa'],
          m: [[3, 3, 'mesa-familia'], [3, 2, 'cadeira', 'sul'], [4, 4, 'cadeira', 'norte'], [8, 3, 'mesa-massa']] },
        { nome: 'quarto da vó', r: [1, 1, 12, 10], piso: TABUA_CLARA,
          n: ['cama-grande', 'comoda', 2, 'larario'],
          s: ['bau-remendado', 'cesto-roupa', 2, 'castical'],
          m: [[5, 5, 'mesa'], [5, 6, 'banco', 'norte'], [4, 4, 'tapete']] },
        { nome: 'quarto dos netos', r: [18, 1, 32, 8], piso: TABUA,
          n: ['cama-crianca', 1, 'cama-crianca', 1, 'cama-crianca', 2, 'cesto-brinquedos', 'prateleira-brinquedos'],
          s: [3, 'bau-viajante', 'cavalinho-pau', 3, 'boneca-pano'],
          m: [[6, 3, 'mesa'], [6, 4, 'banco', 'norte'], [7, 4, 'banco', 'norte'], [5, 2, 'tapete-azul']] },
        { nome: 'quarto da filha', r: [18, 10, 25, 18], piso: TABUA_MEL,
          n: ['cama', 'comoda', 1, 'vaso-girassol'],
          s: ['cesto-roupa'],
          m: [[3, 5, 'mesa'], [3, 6, 'banco', 'norte']] },
        { nome: 'latrina', r: [27, 10, 32, 18], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [3, 'tanque-agua'],
          m: [[2, 4, 'banco-banho']] },
      ],
      liga: [['sala da roca', 'corredor'], ['sala da roca', 'sala de jantar'], ['sala da roca', 'cozinha'], ['corredor', 'cozinha'], ['corredor', 'quarto da vó'], ['corredor', 'quarto dos netos'], ['corredor', 'quarto da filha'], ['latrina', 'sala de jantar']],
    },
  ],
});
const CASA_AVO = pronta(TERCIA, [0, 'quarto da vó', 'cama-grande'], [0, 'sala da roca', 'banco'], [
  TERCIA.olhe(TERCIA.achar(0, 'sala da roca', 'tear'), 'A vó Tércia fia e conversa ao mesmo tempo. A rua inteira vem contar as novidades para ela. Ela sabe de tudo antes do pregoeiro, e conta melhor.'),
  TERCIA.olhe(TERCIA.achar(0, 'sala de jantar', 'mesa-comprida'), 'Na mesa da vó sempre cabe mais um. Hoje tem doze pratos e ela tem só sete netos. Os outros cinco ela "adotou na rua".'),
  TERCIA.olhe(TERCIA.achar(0, 'quarto dos netos', 'cesto-brinquedos'), 'Sete netos, três camas. Eles dormem de atravessado, os pés de um no nariz do outro. A vó diz que assim ninguém sente frio.'),
  TERCIA.olhe(TERCIA.achar(0, 'cozinha', 'mesa-massa'), 'O pão de mel da vó Tércia. A receita é segredo. A vizinha jura que é só mel e farinha. A vó responde: "e paciência".'),
  TERCIA.abre(TERCIA.achar(0, 'quarto da vó', 'bau-remendado'), { titulo: 'O baú da vó Tércia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Xale de casamento', icone: 'capa', texto: 'Um xale vermelho, desbotado nas dobras. Ela casou com ele, e a filha também. A neta mais velha já pediu.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Fio de cada neto', icone: 'corda', texto: 'Sete fios de lã, cada um de uma cor, cada um com um nome. Ela fia um pedacinho a mais em cada aniversário.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o relojoeiro do sol (o Aurélio)
// Na frente a loja dos relógios (os de sol, em fila, de pedra), o depósito das pedras e a latrina; atrás, a
// oficina da pedra e a sala dos cálculos (os mapas do céu, as contas da sombra); no fundo, a cozinha, a sala
// e o quarto do Aurélio. Da sala dos cálculos, a escada sobe para o sótão dos relógios quebrados e o da
// luneta.
const AURELIO = montar({
  id: 'recanto-oficios-relojoeiro-sol',
  porta: 17,
  parede: '#e8ccb0',
  paredeEstilo: 'madeira',
  escadas: [{ x: 33, y: 13, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do relojoeiro do sol',
      w: 36,
      h: 30,
      comodos: [
        { nome: 'loja dos relógios', r: [8, 23, 27, 28], piso: MARMORE, principal: true, mais: ['vaso-grande', 'vaso-oliveira', 'caixas-velhas'],
          n: ['relogio-de-sol', 2, 'relogio-de-sol', 4, 'mapa-estrelas', 3, 'relogio-de-sol'],
          s: ['banco-espera', 5, 'placa-precos'],
          m: [[4, 2, 'balcao'], [13, 2, 'mesa']] },
        { nome: 'oficina da pedra', r: [1, 13, 15, 21], piso: PEDRA, mais: ['caixas-velhas', 'balde-agua', 'sacos-grao'],
          n: ['tabuas-empilhadas', 'ferramentas-parede', 2, 'cinzel-parede', 'caixas-velhas'],
          o: [2, 'balde-agua'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [10, 3, 'relogio-de-sol'], [4, 6, 'bancada-serra']] },
        { nome: 'sala dos cálculos', r: [17, 13, 34, 21], piso: TABUA_ESCURA, mais: ['pilha-mapas', 'rolos-pergaminho', 'caixote-livros', 'castical', 'vaso-grande', 'cadeira', 'braseiro', 'caixas-velhas'],
          n: ['mapa-estrelas', 2, 'estante', 3, 'globo-celeste'],
          o: [2, 'compassos'],
          m: [[4, 3, 'mesa-calculos'], [4, 4, 'banco', 'norte'], [10, 3, 'mesa-desenho-ceu'], [10, 4, 'banco', 'norte'], [14, 5, 'relogio-agua']] },
        { nome: 'depósito das pedras', r: [1, 23, 6, 28], piso: TERRA,
          n: ['caixas-velhas', 'caixas-velhas'],
          m: [[2, 3, 'tabuas-empilhadas']] },
        { nome: 'latrina', r: [29, 23, 34, 28], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 3, 'banco-banho']] },
        { nome: 'cozinha', r: [1, 1, 9, 11], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          m: [[3, 5, 'mesa-familia'], [3, 6, 'cadeira', 'norte']] },
        { nome: 'sala', r: [11, 1, 22, 11], piso: MOSAICO_OURO,
          n: ['janela-arco', 'vaso-grande', 2, 'larario'],
          l: [2, 'cadeira-balanco'],
          m: [[4, 4, 'sofa'], [5, 6, 'mesa'], [4, 5, 'tapete']] },
        { nome: 'quarto do Aurélio', r: [24, 1, 34, 11], piso: TABUA_CLARA,
          n: ['cama-grande', 'comoda', 2, 'castical'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[5, 5, 'escrivaninha'], [5, 6, 'banco', 'norte']] },
      ],
      liga: [['loja dos relógios', 'oficina da pedra'], ['loja dos relógios', 'sala dos cálculos'], ['loja dos relógios', 'depósito das pedras'], ['sala dos cálculos', 'latrina'], ['sala dos cálculos', 'sala'], ['sala', 'cozinha'], ['sala', 'quarto do Aurélio']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 36,
      h: 16,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão dos relógios quebrados', r: [1, 7, 16, 14], piso: TABUA_VELHA, mais: ['caixas-velhas', 'balde-goteira', 'relogio-de-sol'],
          n: ['caixas-velhas', 2, 'relogio-de-sol', 3, 'lamparina-pendurada'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [11, 3, 'relogio-de-sol']] },
        { nome: 'sótão da luneta', r: [18, 7, 34, 14], piso: TABUA_CINZA,
          n: ['janela-arco', 'telescopio-pequeno', 3, 'mapa-estrelas'],
          m: [[5, 3, 'mesa-calculos'], [5, 4, 'banco', 'norte'], [10, 3, 'telescopio-pequeno']] },
      ],
      liga: [['sótão dos relógios quebrados', 'sótão da luneta']],
    },
  ],
});
const CASA_RELOJOEIRO = pronta(AURELIO, [0, 'quarto do Aurélio', 'cama-grande'], [0, 'sala dos cálculos', 'banco'], [
  AURELIO.olhe(AURELIO.achar(0, 'loja dos relógios', 'balcao'), 'Relógios de sol de todo tamanho. Uma plaquinha: "FUNCIONAM DE DIA. DE NOITE, DURMA". Outra, menor: "em dia nublado, adivinhe".'),
  AURELIO.olhe(AURELIO.achar(0, 'sala dos cálculos', 'mesa-calculos'), 'As contas do Aurélio: a sombra de cada mês, de cada morro, de cada rua. Um relógio de sol do Aventino não serve no Palatino. Ele diz que até a sombra tem sotaque.'),
  AURELIO.olhe(AURELIO.achar(0, 'oficina da pedra', 'relogio-de-sol'), 'Um relógio de sol pela metade, para o Jardim do Lago. O de lá marca uma hora que ninguém confia. O Aurélio diz que o dele vai acertar. Faz dois anos que diz.'),
  AURELIO.olhe(AURELIO.achar(1, 'sótão da luneta', 'telescopio-pequeno'), 'Pela janela do sótão, o Aurélio olha a sombra da torre do Fórum toda manhã e anota. No caderno, uma linha por dia, há vinte anos.'),
  AURELIO.abre(AURELIO.achar(0, 'quarto do Aurélio', 'bau-remendado'), { titulo: 'O baú do Aurélio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Relógio de bolso', icone: 'relogio', texto: 'Um relógio de sol do tamanho de uma moeda, com um fio de seda de ponteiro. Para viajar. Ele nunca viajou.' }] },
    { nome: 'no fundo', itens: [{ nome: 'A hora certa', icone: 'pagina', texto: 'Uma folha com uma conta enorme. No fim, sublinhado três vezes: "a hora do meio-dia em Roma". Embaixo: "mais ou menos".' }] },
  ] }),
]);

// ================================================================ O BECO DAS BANCAS (entre o Argileto e o Coliseu)

// ---------------------------------------------------------------- a do azeite (a Olívia)
// Na frente, a loja do azeite, comprida como o beco, com as talhas de cada família; o corredor sobe no meio;
// de um lado a sala e a cozinha (com a escada da adega); do outro, o quarto da Olívia, o do neto e a latrina.
// Embaixo, a adega das talhas e a sala da prensa velha.
const OLIVIA = montar({
  id: 'recanto-beco-azeite',
  porta: 15,
  parede: '#e4d4b4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 2, y: 11, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa do azeite',
      w: 32,
      h: 26,
      comodos: [
        { nome: 'loja do azeite', r: [1, 19, 30, 24], piso: LADRILHO_VERDE, principal: true, mais: ['jarros-oleo', 'anforas-pontudas', 'jarra-oleo', 'vaso-grande', 'cesto-flores', 'barril'],
          n: ['anforas-pontudas', 'anforas-pontudas', 'jarros-oleo', 2, 'lamparina-pendurada', 4, 'jarros-oleo', 'anforas-pontudas', 3, 'prateleira-vasos'],
          s: ['banco-espera', 3, 'placa-precos', 5, 'vaso-oliveira'],
          m: [[5, 2, 'balcao'], [11, 2, 'balanca-lei'], [18, 2, 'mesa-tacas'], [24, 2, 'barril']] },
        { nome: 'corredor', r: [13, 1, 15, 17], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada'],
          l: [10, 'afresco'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'sala', r: [1, 1, 11, 9], piso: MOSAICO_VERDE,
          n: ['janela-arco', 'vaso-oliveira', 2, 'larario'],
          l: [2, 'cadeira-balanco'],
          m: [[3, 3, 'sofa'], [4, 5, 'mesa'], [3, 4, 'tapete']] },
        { nome: 'cozinha', r: [1, 11, 11, 17], piso: LADRILHO,
          n: [2, 'fogao', 'panelas-penduradas', 'balcao-potes', 'caldeirao'],
          m: [[5, 3, 'mesa-familia'], [5, 4, 'cadeira', 'norte']] },
        { nome: 'quarto da Olívia', r: [17, 1, 30, 7], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda', 2, 'castical', 2, 'vaso-girassol'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[7, 3, 'mesa'], [7, 4, 'banco', 'norte']] },
        { nome: 'quarto do neto', r: [17, 9, 23, 17], piso: TABUA,
          n: ['cama-crianca', 'cesto-brinquedos', 1, 'comoda'],
          m: [[3, 5, 'mesa'], [3, 6, 'banco', 'norte']] },
        { nome: 'latrina', r: [25, 9, 30, 17], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 5, 'banco-banho']] },
      ],
      liga: [['loja do azeite', 'corredor'], ['corredor', 'sala'], ['corredor', 'cozinha'], ['sala', 'cozinha'], ['corredor', 'quarto da Olívia'], ['corredor', 'quarto do neto'], ['quarto da Olívia', 'latrina']],
    },
    {
      nome: 'adega',
      nivel: -1,
      w: 32,
      h: 14,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'adega das talhas', r: [1, 5, 18, 12], piso: PEDRA_ESCURA, mais: ['anforas-pontudas', 'jarros-oleo', 'barril', 'caixas-velhas', 'balde-goteira'],
          n: [2, 'anforas-pontudas', 'anforas-pontudas', 2, 'lamparina-pendurada', 'jarros-oleo'],
          s: [2, 'jarros-oleo', 'anforas-pontudas', 3, 'barril'],
          m: [[6, 3, 'prensa-uva'], [12, 3, 'mesa-oficina'], [12, 4, 'banco', 'norte']] },
        { nome: 'sala da prensa velha', r: [20, 5, 30, 12], piso: TERRA_ESCURA, mais: ['caixas-velhas', 'barril', 'jarros-oleo', 'balde-goteira', 'tabuas-empilhadas', 'sacos-grao'],
          n: ['caixas-velhas', 'barril', 2, 'lamparina-pendurada'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['adega das talhas', 'sala da prensa velha']],
    },
  ],
});
const CASA_AZEITE = pronta(OLIVIA, [0, 'quarto da Olívia', 'cama-grande'], [0, 'sala', 'cadeira-balanco'], [
  OLIVIA.olhe(OLIVIA.achar(0, 'loja do azeite', 'balcao'), 'As talhas de azeite em fila, cada uma com o nome de uma família da Baixada pintado na barriga. A Olívia enche a da família e anota num caderninho. Quem não pode pagar, paga depois. Ou nunca.'),
  OLIVIA.olhe(OLIVIA.achar(0, 'loja do azeite', 'balanca-lei'), 'A balança da Olívia. Ela põe sempre um pouquinho a mais e diz que é para a balança não ficar triste.'),
  OLIVIA.olhe(OLIVIA.achar(0, 'quarto do neto', 'cesto-brinquedos'), 'O neto da Olívia escorrega pelo beco inteiro de meia, depois de passar no chão da loja. A avó diz que é o único jeito de encerar o chão.'),
  OLIVIA.olhe(OLIVIA.achar(1, 'adega das talhas', 'prensa-uva'), 'A prensa velha das azeitonas, de quando o azeite ainda era feito aqui. A Olívia diz que o avô dela espremeu azeitona até ficar com a mão cheirando a salada.'),
  OLIVIA.abre(OLIVIA.achar(0, 'quarto da Olívia', 'bau-remendado'), { titulo: 'O baú da Olívia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Caderninho das dívidas', icone: 'livro', texto: 'Cada família, cada talha, cada dívida. Metade dos nomes tem um risco por cima e um "perdoado" do lado.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Caroço de ouro', icone: 'pedra', texto: 'Um caroço de azeitona banhado em ouro. Presente de casamento. Ela diz que é o único caroço que não se joga fora.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o do sal (o Salústio)
// Na frente, a loja do sal, larga, com os sacos e os balcões; um corredor estreito desce pela esquerda da casa
// inteira; atrás da loja, a sala de pesar e o depósito do sal; no fundo, a cozinha, a sala, o quarto do
// Salústio e a latrina.
const SALUSTIO = montar({
  id: 'recanto-beco-sal',
  porta: 18,
  parede: '#f0ece0',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa do sal',
      w: 38,
      h: 26,
      comodos: [
        { nome: 'loja do sal', r: [5, 19, 36, 24], piso: MARMORE_BRANCO, principal: true, mais: ['sacos-grao', 'modius', 'cesto-roupa', 'vaso-grande', 'barril', 'caixas-velhas'],
          n: ['sacos-grao', 'sacos-grao', 2, 'balanca-sacos', 4, 'lamparina-pendurada', 4, 'sacos-grao', 'modius'],
          s: ['banco-espera', 4, 'placa-precos', 6, 'cesto-trigo'],
          m: [[5, 2, 'balcao'], [12, 2, 'balanca-lei'], [20, 2, 'balcao'], [26, 2, 'modius']] },
        { nome: 'corredor', r: [1, 1, 3, 24], piso: TABUA, principal: true,
          o: [4, 'lamparina-pendurada', 10, 'lamparina-pendurada'],
          m: [[1, 8, 'passadeira', 'leste']] },
        { nome: 'sala de pesar', r: [5, 11, 17, 17], piso: TABUA_CLARA, mais: ['sacos-grao', 'modius', 'caixas-velhas', 'balde-agua', 'cesto-trigo'],
          n: ['balanca-sacos', 2, 'arquivo-gaveteiro'],
          m: [[4, 3, 'mesa-escrivao'], [4, 4, 'banco', 'norte'], [9, 3, 'balanca-lei']] },
        { nome: 'depósito do sal', r: [19, 11, 36, 17], piso: PEDRA, mais: ['sacos-grao', 'barril', 'caixas-velhas', 'balde-agua', 'tabuas-empilhadas'],
          n: ['sacos-grao', 'sacos-grao', 'sacos-grao', 2, 'barril'],
          m: [[4, 3, 'modius'], [8, 3, 'mesa-oficina'], [8, 4, 'banco', 'norte'], [13, 3, 'barril']] },
        { nome: 'cozinha', r: [5, 1, 12, 9], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          m: [[3, 4, 'mesa-familia'], [3, 5, 'cadeira', 'norte']] },
        { nome: 'sala', r: [14, 1, 22, 9], piso: XADREZ_PEIXE,
          n: ['janela-arco', 'vaso-grande', 1, 'larario'],
          m: [[3, 3, 'sofa'], [3, 5, 'mesa'], [2, 4, 'tapete']] },
        { nome: 'quarto do Salústio', r: [24, 1, 29, 9], piso: TABUA_MEL,
          n: ['cama', 'comoda'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[2, 4, 'braseiro']] },
        { nome: 'latrina', r: [31, 1, 36, 9], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
      ],
      liga: [['loja do sal', 'corredor'], ['corredor', 'sala de pesar'], ['corredor', 'cozinha'], ['loja do sal', 'sala de pesar'], ['loja do sal', 'depósito do sal'], ['cozinha', 'sala'], ['sala', 'quarto do Salústio'], ['quarto do Salústio', 'latrina']],
    },
  ],
});
const CASA_SAL = pronta(SALUSTIO, [0, 'quarto do Salústio', 'cama'], [0, 'sala de pesar', 'banco'], [
  SALUSTIO.olhe(SALUSTIO.achar(0, 'loja do sal', 'balanca-lei'), 'O sal do Salústio vem das salinas de Óstia, pela Via Salária, de carroça. Ele diz que o soldado de antigamente recebia o pagamento em sal e que por isso se chama salário. Ele conta isso para todo freguês. Todo.'),
  SALUSTIO.olhe(SALUSTIO.achar(0, 'sala de pesar', 'mesa-escrivao'), 'O livro do sal: quanto entrou, quanto saiu, quanto o rato comeu. A coluna do rato é a maior.'),
  SALUSTIO.olhe(SALUSTIO.achar(0, 'depósito do sal', 'mesa-oficina'), 'O sal fica em sacos empilhados até o teto. Quando chove, a casa inteira fica com gosto de mar.'),
  SALUSTIO.abre(SALUSTIO.achar(0, 'quarto do Salústio', 'bau-remendado'), { titulo: 'O baú do Salústio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pedra de sal rosa', icone: 'pedra', texto: 'Uma pedra de sal cor-de-rosa, de muito longe. Ele lambe uma vez por ano, no aniversário.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Recibo do avô', icone: 'pagina', texto: 'Um recibo velhíssimo: o avô do Salústio pagou um soldado com um saco de sal. O soldado assinou com um X.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a das cestas (a Quieta, irmã do cesteiro)
// Na frente, a loja das cestas e das esteiras, de ponta a ponta; atrás, a sala no meio, com a cozinha de um
// lado e o quarto da Quieta do outro; no fundo, a despensa das palhas, a latrina e o quarto do filho. Da sala,
// a escada sobe para o sótão das palhas e o sótão do vime velho.
const QUIETA = montar({
  id: 'recanto-beco-cestos',
  porta: 15,
  parede: '#dcc8a0',
  paredeEstilo: 'madeira',
  escadas: [{ x: 10, y: 11, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa das cestas',
      w: 32,
      h: 28,
      comodos: [
        { nome: 'loja das cestas e esteiras', r: [1, 21, 30, 26], piso: PALHA, principal: true, mais: ['cesto-legumes', 'cesto-roupa', 'cesto-ervas', 'cesto-penas', 'vaso-grande', 'cestos-empilhados'],
          n: ['cestos-empilhados', 'cesto-flores', 'cesto-paes', 2, 'lamparina-pendurada', 6, 'cestos-empilhados', 'cesto-trigo', 'cesto-uvas'],
          s: ['banco-espera', 4, 'placa-precos', 6, 'cestos-empilhados'],
          m: [[4, 2, 'balcao'], [20, 2, 'mesa'], [24, 2, 'feixes-vime']] },
        { nome: 'sala', r: [9, 11, 22, 19], piso: MOSAICO,
          n: [2, 'janela-arco', 'vaso-grande', 3, 'larario'],
          o: [3, 'cadeira-balanco'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete-grande']] },
        { nome: 'cozinha', r: [1, 11, 7, 19], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes'],
          m: [[2, 4, 'mesa-familia'], [2, 5, 'cadeira', 'norte']] },
        { nome: 'quarto da Quieta', r: [24, 11, 30, 19], piso: TABUA_MEL,
          n: ['cama', 'castical', 3, 'comoda'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[3, 4, 'mesa']] },
        { nome: 'despensa das palhas', r: [1, 1, 10, 9], piso: PEDRA, mais: ['feno', 'sacos-grao', 'cesto-legumes', 'feixes-vime', 'caixas-velhas'],
          n: ['feno', 'sacos-grao', 2, 'despensa'],
          m: [[4, 4, 'feixes-vime']] },
        { nome: 'latrina', r: [12, 1, 17, 9], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto do filho', r: [19, 1, 30, 9], piso: TABUA,
          n: ['cama', 'comoda', 3, 'cesto-brinquedos'],
          s: ['bau-viajante', 2, 'cavalinho-pau'],
          m: [[5, 4, 'mesa'], [5, 5, 'banco', 'norte']] },
      ],
      liga: [['loja das cestas e esteiras', 'sala'], ['sala', 'cozinha'], ['sala', 'quarto da Quieta'], ['sala', 'latrina'], ['cozinha', 'despensa das palhas'], ['quarto da Quieta', 'quarto do filho']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 32,
      h: 14,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão das palhas', r: [1, 5, 15, 12], piso: PALHA, mais: ['feno', 'cestos-empilhados', 'feixes-vime', 'balde-goteira', 'caixas-velhas'],
          n: ['feno', 'feno', 3, 'lamparina-pendurada'],
          m: [[4, 2, 'mesa-oficina'], [4, 3, 'banco', 'norte']] },
        { nome: 'sótão do vime velho', r: [17, 5, 30, 12], piso: TABUA_VELHA, mais: ['feixes-vime', 'cestos-empilhados', 'caixas-velhas', 'balde-goteira', 'cesto-roupa'],
          m: [[5, 3, 'bancada-vime'], [5, 4, 'banco', 'norte']] },
      ],
      liga: [['sótão das palhas', 'sótão do vime velho']],
    },
  ],
});
const CASA_CESTOS = pronta(QUIETA, [0, 'quarto da Quieta', 'cama'], [0, 'quarto do filho', 'banco'], [
  QUIETA.olhe(QUIETA.achar(0, 'loja das cestas e esteiras', 'balcao'), 'A Quieta vende cestas e esteiras de todo canto: de junco do Egito, de palha da Campânia, de vime do Tibre. No balcão, um bilhete: "AS DA RUA DOS OFÍCIOS SÃO CÓPIA DAS MINHAS". Assinado: Quieta.'),
  QUIETA.olhe(QUIETA.achar(0, 'sala', 'sofa'), 'A Quieta não é nada quieta. O nome foi ideia do pai, que tinha esperança.'),
  QUIETA.olhe(QUIETA.achar(1, 'sótão do vime velho', 'bancada-vime'), 'Escondido no sótão, um cesto pela metade, igualzinho aos do irmão, o Sérvio. Ela tenta aprender o ponto dele há dez anos. Ele tenta aprender o dela.'),
  QUIETA.abre(QUIETA.achar(0, 'quarto da Quieta', 'bau-remendado'), { titulo: 'O baú da Quieta', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Cestinho de noz', icone: 'presente', texto: 'Um cestinho do tamanho de uma noz. O primeiro que ela fez, com sete anos, no mesmo dia que o irmão fez o dele.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Resposta', icone: 'pagina', texto: 'Uma carta para o irmão, nunca mandada: "Paz. Mas o meu foi primeiro".' }] },
  ] }),
]);

// ---------------------------------------------------------------- o das chaves (o Clávio)
// Na frente, a loja das chaves; atrás dela, um corredor curto; do lado, a oficina das fechaduras, grande, que
// vai até o fundo. No fundo, a cozinha, a sala e o quarto do Clávio; e, num canto, a sala das chaves perdidas
// (as que ninguém veio buscar) e a latrina.
const CLAVIO = montar({
  id: 'recanto-beco-chaves',
  porta: 6,
  parede: '#d8d0c0',
  paredeEstilo: 'pedra',
  escadas: [],
  andares: [
    {
      nome: 'a casa das chaves',
      w: 36,
      h: 26,
      comodos: [
        { nome: 'loja das chaves', r: [1, 19, 13, 24], piso: XADREZ_PEIXE, principal: true, mais: ['caixas-velhas', 'vaso-grande', 'caixa-parafusos', 'cesto-roupa'],
          n: ['chaves-quartos', 'chave-na-parede', 2, 'lamparina-pendurada'],
          s: ['banco-espera', 3, 'placa-precos'],
          m: [[3, 2, 'balcao'], [9, 2, 'caixa-parafusos']] },
        { nome: 'corredor', r: [1, 15, 13, 17], piso: TABUA, principal: true,
          n: [3, 'lamparina-pendurada', 4, 'afresco'],
          m: [[5, 1, 'passadeira']] },
        { nome: 'oficina das fechaduras', r: [15, 15, 34, 24], piso: PEDRA_ESCURA, mais: ['caixas-velhas', 'caixa-parafusos', 'balde-agua', 'pilha-sucata', 'lingotes', 'barril', 'carvao-ferraria'],
          n: ['ferramentas-parede', 'bigorna', 2, 'fogareiro', 4, 'serrotes-na-parede'],
          l: [2, 'caixas-velhas', 'caixa-parafusos', 2, 'balde-tempera'],
          s: ['pilha-sucata', 'caixas-velhas', 3, 'balde-agua'],
          m: [[3, 3, 'mesa-oficina'], [3, 4, 'banco', 'norte'], [9, 3, 'mesa-oficina'], [9, 4, 'banco', 'norte'], [14, 3, 'torno-pe'], [6, 7, 'bigorna']] },
        { nome: 'cozinha', r: [1, 1, 7, 13], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes'],
          o: [3, 'pilha-lenha', 'cesto-legumes'],
          m: [[2, 6, 'mesa-familia'], [2, 7, 'cadeira', 'norte']] },
        { nome: 'sala', r: [9, 1, 18, 13], piso: MOSAICO,
          n: ['janela-arco', 'vaso-grande', 2, 'larario'],
          l: [3, 'cadeira-balanco'],
          m: [[3, 5, 'sofa'], [4, 7, 'mesa'], [3, 6, 'tapete']] },
        { nome: 'quarto do Clávio', r: [20, 1, 26, 13], piso: TABUA_MEL,
          n: ['cama', 'comoda', 1, 'castical'],
          s: ['bau-remendado'],
          m: [[3, 6, 'escrivaninha'], [3, 7, 'banco', 'norte']] },
        { nome: 'latrina', r: [28, 1, 34, 6], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 3, 'banco-banho']] },
        { nome: 'sala das chaves perdidas', r: [28, 8, 34, 13], piso: TABUA_ESCURA, mais: ['caixas-velhas', 'caixa-parafusos', 'cesto-esquecidos'],
          o: [1, 'nichos-cartas'],
          l: [1, 'chaves-quartos'],
          m: [[1, 2, 'mesa'], [1, 3, 'banco', 'norte']] },
      ],
      liga: [['loja das chaves', 'corredor'], ['loja das chaves', 'oficina das fechaduras'], ['corredor', 'oficina das fechaduras'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['cozinha', 'sala'], ['oficina das fechaduras', 'quarto do Clávio'], ['oficina das fechaduras', 'sala das chaves perdidas'], ['latrina', 'sala das chaves perdidas']],
    },
  ],
});
const CASA_CHAVES = pronta(CLAVIO, [0, 'quarto do Clávio', 'cama'], [0, 'oficina das fechaduras', 'banco'], [
  CLAVIO.olhe(CLAVIO.achar(0, 'loja das chaves', 'balcao'), 'FAZEM-SE CHAVES, diz a placa. Embaixo, menor: "menos a da Lei". O Clávio diz que a fechadura da Lei não tem buraco. Ninguém sabe se é piada.'),
  CLAVIO.olhe(CLAVIO.achar(0, 'oficina das fechaduras', 'torno-pe'), 'O Clávio abre qualquer fechadura de Roma com um grampo e um assobio. Ele jura que só abre a porta de quem perdeu a chave. E de quem esqueceu o pão no forno.'),
  CLAVIO.olhe(CLAVIO.achar(0, 'sala das chaves perdidas', 'mesa'), 'As chaves que ninguém veio buscar, cada uma com uma etiqueta: "porta azul do Aventino", "baú de uma senhora que chorou", "não sei". A do "não sei" é a mais bonita.'),
  CLAVIO.olhe(CLAVIO.achar(0, 'quarto do Clávio', 'escrivaninha'), 'Na escrivaninha, o desenho de uma fechadura sem buraco nenhum. Do lado, escrito: "como abrir o que não tem por onde abrir?". E embaixo: "perguntando".'),
  CLAVIO.abre(CLAVIO.achar(0, 'quarto do Clávio', 'bau-remendado'), { titulo: 'O baú do Clávio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Grampo de prata', icone: 'chave', texto: 'O grampo de abrir fechadura, de prata, dentro de um estojo de couro. Presente do mestre dele.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Chave sem porta', icone: 'chave', texto: 'Uma chave pequena, com três estrelas no cabo. O Clávio não sabe que porta ela abre. Ele procura há vinte anos.' }] },
  ] }),
]);

// ================================================================ A ESCADINHA DO PORTO E A HORTA DAS VESTAIS

// ---------------------------------------------------------------- a barqueira (a Nerina)
// Na frente, a sala dos remos (onde a Nerina conserta o que o rio quebrou) e o depósito do barco; o corredor
// sobe pela esquerda, com a latrina e a cozinha de um lado e a sala grande e o quarto da Nerina do outro; o
// quarto do filho pescador abre para a sala. Da sala, a escada desce para o porão das redes molhadas e o da
// maré (quando o rio sobe, a água entra lá; a Nerina guarda tudo em cima de tábua).
const NERINA = montar({
  id: 'recanto-escadinha-barqueira',
  porta: 9,
  parede: '#e0d8c4',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 29, y: 11, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa da barqueira',
      w: 32,
      h: 28,
      comodos: [
        { nome: 'sala dos remos', r: [1, 21, 18, 26], piso: TABUA_BARCO, principal: true, mais: ['rolos-corda', 'boias', 'cesto-redes', 'boia-cortica', 'balde-agua', 'barril', 'redes-na-parede'],
          n: ['remos-na-parede', 'rolos-corda', 'boias', 4, 'remos-na-parede', 'cesto-redes', 'balde-agua'],
          s: ['banco-espera', 4, 'placa-precos'],
          m: [[4, 2, 'mesa-barqueiro'], [4, 3, 'banco', 'norte'], [12, 2, 'barril']] },
        { nome: 'depósito do barco', r: [20, 21, 30, 26], piso: TABUA_VELHA, mais: ['rolos-corda', 'balde-piche', 'tabuas-empilhadas', 'remos-na-parede', 'caixas-velhas'],
          n: ['remos-na-parede', 'balde-piche', 2, 'tabuas-curvas'],
          m: [[3, 2, 'casco-barco']] },
        { nome: 'corredor', r: [8, 1, 10, 19], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada'],
          l: [8, 'mapa-mar'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'latrina', r: [1, 1, 6, 9], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'cozinha', r: [1, 11, 6, 19], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes'],
          m: [[2, 4, 'mesa']] },
        { nome: 'sala', r: [12, 11, 30, 19], piso: MOSAICO_PORTO,
          n: ['janela-arco', 'vaso-grande', 3, 'larario', 4, 'mapa-mar'],
          s: ['cadeira-balanco', 4, 'pilha-almofadas'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete-grande'], [11, 4, 'mesa-familia'], [11, 5, 'cadeira', 'norte']] },
        { nome: 'quarto da Nerina', r: [12, 1, 20, 9], piso: TABUA_CLARA,
          n: ['rede-cama', 2, 'comoda', 1, 'remos-na-parede'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[4, 4, 'braseiro']] },
        { nome: 'quarto do filho', r: [22, 1, 30, 9], piso: TABUA,
          n: ['cama-pescador', 'comoda', 2, 'lampiao-pescador'],
          s: ['bau-viajante', 'cesto-peixe'],
          m: [[4, 4, 'mesa']] },
      ],
      liga: [['sala dos remos', 'corredor'], ['sala dos remos', 'depósito do barco'], ['corredor', 'cozinha'], ['corredor', 'latrina'], ['corredor', 'sala'], ['corredor', 'quarto da Nerina'], ['sala', 'quarto do filho']],
    },
    {
      nome: 'porão',
      nivel: -1,
      w: 32,
      h: 14,
      parede: '#5a6058',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão das redes molhadas', r: [1, 5, 16, 12], piso: PEDRA_RIO, mais: ['rolos-corda', 'barril', 'balde-goteira', 'cesto-redes', 'boias', 'caixas-velhas'],
          n: ['redes-na-parede', 'barril', 2, 'rolos-corda', 'cesto-redes'],
          m: [[4, 3, 'bastidor-rede'], [4, 4, 'banco', 'norte'], [10, 3, 'varal-roupa']] },
        { nome: 'porão da maré', r: [18, 5, 30, 12], piso: PEDRA_ESCURA, mais: ['barril', 'caixas-velhas', 'balde-goteira', 'rolos-corda', 'tabuas-empilhadas'],
          n: ['balde-goteira', 'barril'],
          m: [[3, 3, 'barco-quebrado'], [6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte']] },
      ],
      liga: [['porão das redes molhadas', 'porão da maré']],
    },
  ],
});
const CASA_BARQUEIRA = pronta(NERINA, [0, 'quarto da Nerina', 'rede-cama'], [0, 'sala dos remos', 'banco'], [
  NERINA.olhe(NERINA.achar(0, 'sala dos remos', 'mesa-barqueiro'), 'A Nerina leva gente e peixe do Largo do Porto até a outra margem. Na mesa, a tabela da maré do rio escrita a giz. Embaixo: "volto quando a maré deixar".'),
  NERINA.olhe(NERINA.achar(0, 'depósito do barco', 'casco-barco'), 'O barquinho reserva, de cabeça para baixo. Chama-se TEIMOSO. Já afundou duas vezes e voltou para a superfície sozinho, as duas.'),
  NERINA.olhe(NERINA.achar(0, 'quarto do filho', 'lampiao-pescador'), 'O filho da Nerina sai para pescar antes do sol. Deixa o lampião aceso na janela para a mãe saber que ele voltou. Quando apaga, ela dorme.'),
  NERINA.olhe(NERINA.achar(1, 'porão da maré', 'barco-quebrado'), 'No porão da maré, a marca da água na parede, riscada com a data de cada enchente. A mais alta passa da cabeça de um adulto.'),
  NERINA.abre(NERINA.achar(0, 'quarto da Nerina', 'bau-remendado'), { titulo: 'O baú da Nerina', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Remo pequeno', icone: 'etiqueta', texto: 'Um remo de brinquedo, do tamanho de uma colher. O primeiro do filho. Ainda tem os dentinhos dele marcados.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Moeda do rio', icone: 'moeda', texto: 'Uma moeda achada no fundo do Tibre, verde de tão velha. De um lado, uma cara que ninguém conhece. Do outro, um barco.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o contador de degraus (o Numério)
// O Numério conta tudo: os degraus da Escadinha (são 112, diz ele; ninguém concorda), as telhas da rua, as
// estrelas de uma noite só. Na frente, a sala de contar, comprida; o corredor sobe no meio; de um lado a sala
// e a cozinha (com a escada do sótão); do outro, o quarto dele, a latrina e o quarto da Severa, a mulher.
const NUMERIO = montar({
  id: 'recanto-escadinha-meio',
  porta: 14,
  parede: '#ecdcc0',
  paredeEstilo: 'madeira',
  escadas: [{ x: 2, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do Numério',
      w: 30,
      h: 30,
      comodos: [
        { nome: 'sala de contar', r: [1, 23, 28, 28], piso: TABUA_ESCURA, principal: true, mais: ['caixas-velhas', 'cesto-esquecidos', 'vaso-grande', 'pilha-rolos', 'caixote-livros', 'arquivo-gaveteiro'],
          n: ['arquivo-gaveteiro', 'lousa-lino', 2, 'abaco', 4, 'lamparina-pendurada', 3, 'pilha-rolos'],
          s: ['banco-espera', 4, 'placa-precos', 6, 'vaso-grande'],
          m: [[4, 2, 'mesa-escrivao'], [4, 3, 'banco', 'norte'], [18, 2, 'mesa-calculos'], [18, 3, 'banco', 'norte'], [23, 2, 'abaco']] },
        { nome: 'corredor', r: [13, 1, 15, 21], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada', 10, 'afresco'],
          m: [[1, 8, 'passadeira', 'leste']] },
        { nome: 'sala', r: [1, 13, 11, 21], piso: MOSAICO_OURO,
          n: ['janela-arco', 'vaso-grande', 3, 'larario'],
          o: [2, 'cadeira-balanco'],
          m: [[3, 4, 'sofa'], [4, 6, 'mesa'], [3, 5, 'tapete']] },
        { nome: 'cozinha', r: [1, 1, 11, 11], piso: LADRILHO,
          n: [2, 'fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          m: [[4, 5, 'mesa-familia'], [4, 4, 'cadeira', 'sul'], [5, 6, 'cadeira', 'norte']] },
        { nome: 'quarto do Numério', r: [17, 15, 28, 21], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda', 3, 'castical'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[6, 3, 'escrivaninha'], [6, 4, 'banco', 'norte']] },
        { nome: 'latrina', r: [17, 8, 28, 13], piso: LADRILHO_AZUL,
          n: ['latrina', 'bacia-barbeiro', 'pilha-toalhas'],
          m: [[4, 3, 'banco-banho'], [8, 2, 'tanque-agua']] },
        { nome: 'quarto da Severa', r: [17, 1, 28, 6], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 2, 'roca'],
          s: ['cesto-roupa', 2, 'novelos'],
          m: [[6, 3, 'mesa']] },
      ],
      liga: [['sala de contar', 'corredor'], ['corredor', 'sala'], ['corredor', 'cozinha'], ['corredor', 'quarto do Numério'], ['corredor', 'latrina'], ['corredor', 'quarto da Severa'], ['sala', 'cozinha']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 30,
      h: 10,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão dos degraus contados', r: [1, 1, 13, 8], piso: TABUA_VELHA,
          n: [2, 'caixas-velhas', 2, 'lamparina-pendurada'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte']] },
        { nome: 'sótão das pedrinhas', r: [15, 1, 28, 8], piso: TABUA_CINZA,
          m: [[4, 3, 'caixote-livros'], [8, 3, 'mesa-leitura'], [8, 4, 'banco', 'norte']] },
      ],
      liga: [['sótão dos degraus contados', 'sótão das pedrinhas']],
    },
  ],
});
const CASA_NUMERIO = pronta(NUMERIO, [0, 'quarto do Numério', 'cama-grande'], [0, 'sala de contar', 'banco'], [
  NUMERIO.olhe(NUMERIO.achar(0, 'sala de contar', 'abaco', 0), 'O ábaco do Numério. Ele contou os degraus da Escadinha mil vezes: deu cento e doze em 998 delas. Nas outras duas ele estava com sono.'),
  NUMERIO.olhe(NUMERIO.achar(0, 'sala de contar', 'mesa-escrivao'), 'O Numério trabalhava contando impostos para a Lei. Um dia contou o que a Lei guardava e o que a Lei dizia que guardava. Pediu para sair no mesmo dia.'),
  NUMERIO.olhe(NUMERIO.achar(0, 'quarto da Severa', 'roca'), 'A Severa, a mulher do Numério, não conta nada. Ela diz que alguém na casa tem que perder a conta, senão a vida fica sem graça.'),
  NUMERIO.olhe(NUMERIO.achar(1, 'sótão das pedrinhas', 'mesa-leitura'), 'Um pote de pedrinhas para cada coisa contada: degraus, telhas, gatos da rua. O pote dos gatos sempre dá um número diferente.'),
  NUMERIO.abre(NUMERIO.achar(0, 'quarto do Numério', 'bau-remendado'), { titulo: 'O baú do Numério', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Lista das estrelas', icone: 'estrela', texto: 'As estrelas de uma noite só, contadas no telhado. Parou em 3.017 porque amanheceu.' }] },
    { nome: 'no fundo', itens: [{ nome: 'A conta da Lei', icone: 'pagina', texto: 'Uma folha com duas colunas que não batem. No pé da página, só: "eu vi".' }] },
  ] }),
]);

// ---------------------------------------------------------------- a peixeira (a Piscila)
// Embaixo da Escadinha, a casa de quem sobe e desce com o cesto de peixe na cabeça. Na frente, a banca de
// peixe e a sala de limpar o peixe; atrás, a sala grande no meio (onde se come), a cozinha e a despensa do sal;
// no fundo, o quarto da Piscila, o dos gêmeos e a latrina.
const PISCILA = montar({
  id: 'recanto-escadinha-baixo',
  porta: 10,
  parede: '#d8ccb0',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa da peixeira',
      w: 34,
      h: 26,
      comodos: [
        { nome: 'banca de peixe', r: [1, 19, 20, 24], piso: PEDRA_RIO, principal: true, mais: ['cesto-peixe', 'balde-agua', 'caixa-iscas', 'barril', 'cesto-redes'],
          n: ['cesto-peixe', 'peixes-pendurados', 'balde-agua', 3, 'anzois-na-parede', 4, 'cesto-peixe', 'barril'],
          s: ['banco-espera', 4, 'placa-precos', 5, 'cesto-redes'],
          m: [[3, 2, 'mesa-peixe'], [14, 2, 'mesa-peixe']] },
        { nome: 'sala de limpar o peixe', r: [22, 19, 32, 24], piso: LADRILHO_AZUL, mais: ['balde-agua', 'cesto-peixe', 'sacos-grao', 'anforas-garum', 'barril'],
          n: ['tanque-agua', 'balde-agua', 2, 'peixe-seco-na-parede'],
          m: [[3, 2, 'mesa-oficina'], [3, 3, 'banco', 'norte']] },
        { nome: 'sala', r: [8, 9, 24, 17], piso: XADREZ_PEIXE,
          n: ['vaso-grande', 3, 'janela-arco', 2, 'larario', 4, 'afresco'],
          m: [[4, 3, 'mesa-comprida'], [4, 2, 'banco-comprido', 'sul'], [4, 4, 'banco-comprido', 'norte'], [3, 2, 'tapete-grande'], [11, 4, 'cadeira-balanco']] },
        { nome: 'cozinha', r: [1, 9, 6, 17], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes'],
          m: [[2, 4, 'mesa']] },
        { nome: 'despensa do sal', r: [26, 9, 32, 17], piso: PEDRA,
          n: ['sacos-grao', 'anforas-garum', 2, 'despensa'],
          m: [[3, 4, 'barril']] },
        { nome: 'quarto da Piscila', r: [1, 1, 12, 7], piso: TABUA_MEL,
          n: ['cama-grande', 'comoda', 2, 'castical'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[6, 3, 'mesa'], [6, 4, 'banco', 'norte']] },
        { nome: 'quarto dos gêmeos', r: [14, 1, 24, 7], piso: TABUA,
          n: ['cama-crianca', 1, 'cama-crianca', 2, 'cesto-brinquedos', 'comoda'],
          s: ['bau-viajante', 'cavalinho-pau'],
          m: [[5, 3, 'mesa']] },
        { nome: 'latrina', r: [26, 1, 32, 7], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[3, 3, 'banco-banho']] },
      ],
      liga: [['banca de peixe', 'sala'], ['banca de peixe', 'sala de limpar o peixe'], ['sala', 'cozinha'], ['sala', 'quarto da Piscila'], ['sala', 'quarto dos gêmeos'], ['quarto dos gêmeos', 'latrina'], ['despensa do sal', 'sala de limpar o peixe']],
    },
  ],
});
const CASA_PEIXEIRA = pronta(PISCILA, [0, 'quarto da Piscila', 'cama-grande'], [0, 'sala de limpar o peixe', 'banco'], [
  PISCILA.olhe(PISCILA.achar(0, 'banca de peixe', 'mesa-peixe'), 'A Piscila sobe a Escadinha com o cesto de peixe na cabeça e não derruba nem uma sardinha. Ela diz que o segredo é não olhar para os degraus. O Numério, do meio, discorda.'),
  PISCILA.olhe(PISCILA.achar(0, 'sala', 'mesa-comprida'), 'Na mesa da Piscila só tem peixe: de manhã, de tarde e de noite. Os gêmeos sonham com uma coisa chamada "carne", que viram uma vez numa festa.'),
  PISCILA.olhe(PISCILA.achar(0, 'quarto dos gêmeos', 'cesto-brinquedos'), 'Os gêmeos da Piscila trocam de nome quando querem enganar a mãe. A mãe sempre sabe. Ela diz que é pelo cheiro.'),
  PISCILA.abre(PISCILA.achar(0, 'quarto da Piscila', 'bau-remendado'), { titulo: 'O baú da Piscila', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Rodilha', icone: 'capa', texto: 'A rodilha de pano que ela põe na cabeça para o cesto não machucar. Esta é a de festa: bordada.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Escama dourada', icone: 'moeda', texto: 'Uma escama enorme e dourada, de um peixe que ninguém acreditou que ela pescou. Ela guarda como prova.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o hortelão (o Fábio, da Horta das Vestais)
// A casinha que guardava as ferramentas da horta virou a casa do Fábio, que cuida dos canteiros das vestais
// (a horta mesmo fica lá fora). Na frente, a sala das ferramentas e a sala das sementes; atrás, a cozinha
// (com a escada do porão) e a sala; no fundo, o quarto do Fábio, a latrina e o quarto de hóspedes (quem vem
// do campo para a feira dorme aqui). Embaixo, o porão das raízes e o das abóboras.
const FABIO = montar({
  id: 'recanto-horta-casinha',
  porta: 7,
  parede: '#e4d8bc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 2, y: 10, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa do hortelão',
      w: 30,
      h: 26,
      comodos: [
        { nome: 'sala das ferramentas', r: [1, 19, 14, 24], piso: TERRA, principal: true, mais: ['cesto-legumes', 'balde-agua', 'sementes-saquinhos', 'vasos-mudas', 'cesto-ervas'],
          n: ['ferramentas-jardim', 'carrinho-terra', 'regador-mudas', 2, 'ferramentas-parede', 'balde-agua'],
          s: ['banco-espera', 3, 'cesto-legumes'],
          m: [[3, 2, 'mesa-oficina'], [3, 3, 'banco', 'norte'], [9, 2, 'carrinho-terra']] },
        { nome: 'sala das sementes', r: [16, 19, 28, 24], piso: TABUA_VELHA, mais: ['vasos-mudas', 'sementes-saquinhos', 'cesto-ervas', 'regador-mudas', 'sacos-grao', 'potes-ervas'],
          n: ['sementes-saquinhos', 'vasos-mudas', 'vasos-mudas', 2, 'ervas-penduradas'],
          m: [[4, 2, 'mesa-flores'], [4, 3, 'banco', 'norte']] },
        { nome: 'cozinha', r: [1, 10, 10, 17], piso: LADRILHO,
          n: [2, 'fogao', 'panelas-penduradas', 'balcao-potes', 'caldeirao'],
          m: [[4, 4, 'mesa-familia'], [4, 5, 'cadeira', 'norte']] },
        { nome: 'sala', r: [12, 10, 28, 17], piso: MOSAICO_VERDE,
          n: ['janela-arco', 'vaso-grande', 4, 'larario', 3, 'afresco'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete'], [11, 4, 'cadeira-balanco']] },
        { nome: 'quarto do Fábio', r: [1, 1, 9, 8], piso: TABUA_MEL,
          n: ['cama', 'comoda', 2, 'vaso-girassol'],
          s: ['bau-remendado'],
          m: [[3, 3, 'mesa']] },
        { nome: 'latrina', r: [11, 1, 16, 8], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto de hóspedes', r: [18, 1, 28, 8], piso: TABUA,
          n: ['cama-palha', 2, 'cama-palha', 2, 'comoda'],
          s: ['bau-viajante'],
          m: [[4, 3, 'mesa'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['sala das ferramentas', 'sala das sementes'], ['sala das ferramentas', 'sala'], ['sala das sementes', 'sala'], ['sala', 'cozinha'], ['cozinha', 'quarto do Fábio'], ['sala', 'latrina'], ['sala', 'quarto de hóspedes']],
    },
    {
      nome: 'porão',
      nivel: -1,
      w: 30,
      h: 14,
      parede: '#6a5a4a',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão das raízes', r: [1, 5, 14, 12], piso: TERRA_ESCURA, mais: ['cesto-legumes', 'cesto-cogumelos', 'sacos-grao', 'barril', 'caixas-velhas', 'balde-goteira'],
          n: [2, 'cesto-legumes', 'cesto-cogumelos', 3, 'lamparina-pendurada'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte']] },
        { nome: 'porão das abóboras', r: [16, 5, 28, 12], piso: TERRA, mais: ['cesto-legumes', 'sacos-grao', 'barril', 'caixas-velhas', 'anforas-vinho', 'balde-goteira'],
          m: [[4, 3, 'cesto-legumes'], [8, 3, 'sacos-grao']] },
      ],
      liga: [['porão das raízes', 'porão das abóboras']],
    },
  ],
});
const CASA_HORTELAO = pronta(FABIO, [0, 'quarto do Fábio', 'cama'], [0, 'sala das ferramentas', 'banco'], [
  FABIO.olhe(FABIO.achar(0, 'sala das ferramentas', 'carrinho-terra', 1), 'O carrinho de terra do Fábio. Ele rega a horta das vestais antes do sol, como elas mandam. Um espantalho com capacete de gladiador cuida da horta quando ele dorme.'),
  FABIO.olhe(FABIO.achar(0, 'sala das sementes', 'mesa-flores'), 'Saquinhos de semente com o nome escrito: fava, couve, alho, manjericão. Um saquinho não tem nome. O Fábio diz que é surpresa. Nem ele sabe.'),
  FABIO.olhe(FABIO.achar(0, 'quarto de hóspedes', 'mesa'), 'Quem vem do campo vender na feira dorme aqui de graça. A única regra, escrita na parede: "quem dorme, rega".'),
  FABIO.olhe(FABIO.achar(1, 'porão das abóboras', 'cesto-legumes'), 'Uma abóbora do tamanho de uma criança, guardada para a festa. O Fábio fala com ela todo dia, para crescer mais. Ela já parou de crescer. Ele continua falando.'),
  FABIO.abre(FABIO.achar(0, 'quarto do Fábio', 'bau-remendado'), { titulo: 'O baú do Fábio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Fava da sorte', icone: 'folha', texto: 'Uma fava seca, com sete manchinhas. Fábio, de fava: o nome dele veio daí. Ele diz que a família inteira veio daí.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Recado da vestal', icone: 'pagina', texto: 'Um bilhete de uma vestal: "o manjericão está perfeito". O Fábio guarda como se fosse um prêmio. Para ele, é.' }] },
  ] }),
]);

// ================================================================ O JARDIM DO LAGO E O POMAR
// (os jardins de verdade ficam lá fora, no recanto; aqui dentro é só casa)

// ---------------------------------------------------------------- o poeta (o Versílio)
// Na frente, a sala dos versos (onde ele escreve, de costas para a rua) e a sala de recitar, com bancos para
// quem vem ouvir; o corredor sobe no meio. À esquerda, a cozinha e o quarto do Versílio; à direita, a latrina,
// o quarto de hóspedes (dos poetas de passagem) e a sala, com a escada do sótão no canto.
const VERSILIO = montar({
  id: 'recanto-jardim-poeta',
  porta: 10,
  parede: '#efe4cc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 32, y: 11, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do poeta',
      w: 34,
      h: 28,
      comodos: [
        { nome: 'sala dos versos', r: [1, 21, 20, 26], piso: TABUA_ESCURA, principal: true, mais: ['pilha-rolos', 'vaso-grande', 'caixote-livros', 'castical', 'cesto-esquecidos'],
          n: ['estante', 'pilha-rolos', 2, 'lamparina-pendurada', 3, 'afresco', 2, 'estante'],
          s: ['vaso-grande', 5, 'castical'],
          m: [[4, 2, 'mesa-escrivao'], [4, 3, 'banco', 'norte'], [12, 3, 'mesa-leitura'], [12, 4, 'banco', 'norte']] },
        { nome: 'sala de recitar', r: [22, 21, 32, 26], piso: MOSAICO_ROSA, mais: ['vaso-grande', 'pilha-almofadas', 'castical'],
          n: ['lira-dourada', 2, 'afresco'],
          m: [[2, 2, 'banco-comprido', 'leste'], [2, 4, 'banco-comprido', 'leste'], [7, 3, 'mesa']] },
        { nome: 'corredor', r: [15, 1, 17, 19], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada'],
          l: [6, 'afresco'],
          m: [[1, 7, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [1, 11, 13, 19], piso: LADRILHO,
          n: [2, 'fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          m: [[5, 4, 'mesa-familia'], [5, 5, 'cadeira', 'norte']] },
        { nome: 'quarto do Versílio', r: [1, 1, 13, 9], piso: TABUA_MEL,
          n: ['cama', 'comoda', 2, 'castical', 2, 'estante'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[7, 4, 'escrivaninha'], [7, 5, 'banco', 'norte']] },
        { nome: 'latrina', r: [19, 1, 24, 9], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto de hóspedes', r: [26, 1, 32, 9], piso: TABUA_CLARA,
          n: ['cama-palha', 'comoda'],
          s: ['bau-viajante'],
          m: [[3, 4, 'mesa']] },
        { nome: 'sala', r: [19, 11, 32, 19], piso: MOSAICO_OURO,
          n: ['janela-arco', 'larario', 3, 'vaso-grande'],
          s: ['cadeira-balanco', 4, 'pilha-almofadas'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete']] },
      ],
      liga: [['sala dos versos', 'corredor'], ['sala dos versos', 'sala de recitar'], ['corredor', 'cozinha'], ['corredor', 'quarto do Versílio'], ['corredor', 'latrina'], ['corredor', 'sala'], ['sala', 'quarto de hóspedes']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 34,
      h: 14,
      parede: '#a07e58',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão dos versos rasgados', r: [1, 5, 16, 12], piso: TABUA_VELHA, mais: ['caixas-velhas', 'cesto-esquecidos', 'pilha-rolos', 'caixote-livros'],
          n: ['pilha-rolos', 2, 'lamparina-pendurada', 2, 'caixote-livros'],
          m: [[5, 3, 'mesa-leitura'], [5, 4, 'banco', 'norte']] },
        { nome: 'sótão das cartas', r: [18, 5, 32, 12], piso: TABUA_CINZA, mais: ['caixas-velhas', 'cesto-esquecidos', 'pilha-rolos'],
          m: [[4, 3, 'escrivaninha'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['sótão dos versos rasgados', 'sótão das cartas']],
    },
  ],
});
const CASA_POETA = pronta(VERSILIO, [0, 'quarto do Versílio', 'cama'], [0, 'sala dos versos', 'banco'], [
  VERSILIO.olhe(VERSILIO.achar(0, 'sala dos versos', 'mesa-escrivao'), 'O Versílio escreve um verso por dia, de manhã, olhando o lago. Já são onze mil. Ele diz que só três prestam, e não conta quais.'),
  VERSILIO.olhe(VERSILIO.achar(0, 'sala de recitar', 'lira-dourada'), 'Toda lua cheia o Versílio recita aqui. Vêm a jardineira, o flautista e a viúva. O pintor também vem, mas dorme no segundo poema.'),
  VERSILIO.olhe(VERSILIO.achar(0, 'quarto de hóspedes', 'cama-palha'), 'A cama dos poetas de passagem. Cada um deixa um verso escrito embaixo do colchão. Já tem tantos que a cama ficou torta.'),
  VERSILIO.olhe(VERSILIO.achar(1, 'sótão dos versos rasgados', 'mesa-leitura'), 'Os versos que ele rasgou, guardados assim mesmo. "Um dia eu entendo o que eu quis dizer", diz ele.'),
  VERSILIO.abre(VERSILIO.achar(0, 'quarto do Versílio', 'bau-remendado'), { titulo: 'O baú do Versílio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'O melhor verso', icone: 'pagina', texto: 'Um verso só, numa folha dobrada em oito: "o lago guarda o céu para ninguém roubar". Embaixo, riscado: "talvez".' }] },
    { nome: 'no fundo', itens: [{ nome: 'Pena de cisne', icone: 'folha', texto: 'A pena com que ele escreveu o primeiro verso, quando era menino. Está careca de tanto escrever.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a jardineira (a Rosália)
// A Rosália cuida dos canteiros em volta do lago. Na frente, a sala das mudas (as que vão para fora) e a das
// flores secas (coroas para festa, ervas para chá); no meio, a sala grande e a cozinha; no fundo, o quarto
// dela, a latrina e o quarto da Flora, a filha, que quer ser vestal.
const ROSALIA = montar({
  id: 'recanto-jardim-jardineira',
  porta: 11,
  parede: '#f0e0cc',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa da jardineira',
      w: 34,
      h: 26,
      comodos: [
        { nome: 'sala das mudas', r: [1, 19, 22, 24], piso: TERRA_ERVA, principal: true, mais: ['vasos-mudas', 'regador-mudas', 'cesto-flores', 'sementes-saquinhos', 'balde-agua', 'vaso-girassol'],
          n: ['prateleira-vasos', 'vasos-mudas', 'vasos-mudas', 3, 'ferramentas-jardim', 'regador-mudas', 4, 'vaso-girassol'],
          s: ['banco-espera', 5, 'cesto-flores'],
          m: [[4, 2, 'mesa-flores'], [4, 3, 'banco', 'norte'], [14, 2, 'mesa-flores']] },
        { nome: 'sala das flores secas', r: [24, 19, 32, 24], piso: TABUA_VELHA, mais: ['potes-ervas', 'cesto-ervas', 'cesto-petalas', 'vasos-secando'],
          n: ['ervas-penduradas', 'coroas-flores', 2, 'potes-ervas'],
          m: [[3, 2, 'mesa-oficina'], [3, 3, 'banco', 'norte']] },
        { nome: 'sala', r: [1, 9, 22, 17], piso: MOSAICO_VERDE, mais: ['comoda', 'vaso-grande', 'cesto-flores', 'castical', 'pilha-almofadas', 'cesto-roupa'],
          n: ['janela-arco', 'vaso-grande', 4, 'larario', 4, 'afresco'],
          s: [3, 'cadeira-balanco', 8, 'pilha-almofadas'],
          m: [[5, 3, 'sofa'], [6, 5, 'mesa'], [5, 4, 'tapete-grande'], [15, 4, 'mesa-familia'], [15, 3, 'cadeira', 'sul'], [15, 5, 'cadeira', 'norte']] },
        { nome: 'cozinha', r: [24, 9, 32, 17], piso: LADRILHO_VERDE,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          m: [[4, 4, 'mesa']] },
        { nome: 'quarto da Rosália', r: [1, 1, 10, 7], piso: TABUA_MEL,
          n: ['cama-florida', 'comoda', 2, 'vaso-girassol'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[6, 3, 'mesa']] },
        { nome: 'latrina', r: [12, 1, 17, 7], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto da Flora', r: [19, 1, 32, 7], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 3, 'castical', 2, 'vaso-grande'],
          s: ['bau-viajante', 3, 'cesto-flores'],
          m: [[8, 3, 'escrivaninha'], [8, 4, 'banco', 'norte']] },
      ],
      liga: [['sala das mudas', 'sala'], ['sala das mudas', 'sala das flores secas'], ['sala', 'cozinha'], ['sala', 'quarto da Rosália'], ['sala', 'latrina'], ['sala', 'quarto da Flora']],
    },
  ],
});
const CASA_JARDINEIRA = pronta(ROSALIA, [0, 'quarto da Rosália', 'cama-florida'], [0, 'sala das mudas', 'banco'], [
  ROSALIA.olhe(ROSALIA.achar(0, 'sala das mudas', 'mesa-flores', 0), 'Mudas de rosa, de violeta e de alecrim, cada uma num vaso com o nome de quem vai cuidar. A Rosália não vende muda: empresta. Quem matar, devolve o vaso e ouve um sermão.'),
  ROSALIA.olhe(ROSALIA.achar(0, 'sala das flores secas', 'coroas-flores'), 'As coroas de flores secas para as festas. A Rosália sabe quantas flores cabem na cabeça de cada vizinho. A do Numério tem 112, claro.'),
  ROSALIA.olhe(ROSALIA.achar(0, 'quarto da Flora', 'escrivaninha'), 'A Flora quer ser vestal e cuidar do fogo sagrado. Treina acendendo o fogão da mãe. A mãe diz que o fogo sagrado nunca queimou tanto pão.'),
  ROSALIA.abre(ROSALIA.achar(0, 'quarto da Rosália', 'bau-remendado'), { titulo: 'O baú da Rosália', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Semente de lótus', icone: 'folha', texto: 'Uma semente de lótus que veio do Egito, presa num paninho. A Rosália está esperando o lago ficar quente o bastante para plantar.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Coroa de casamento', icone: 'coroa', texto: 'A coroa de flores do casamento dela, seca há vinte anos. Ainda tem cheiro de alguma coisa. Ela diz que é de felicidade.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o flautista (o Aulo)
// Na frente, a sala de música (com bancos para os alunos) e a oficina das flautas, onde o Aulo corta os caniços
// do lago; no meio, a sala e a cozinha grande (com a escada do sótão); no fundo, o quarto do Aulo, a latrina
// e o quarto do pai dele, o velho Tibúrcio, que não escuta mais nada e por isso é o único que dorme bem.
const AULO = montar({
  id: 'recanto-jardim-flautista',
  porta: 11,
  parede: '#e8dcc8',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 34, y: 11, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do flautista',
      w: 36,
      h: 28,
      comodos: [
        { nome: 'sala de música', r: [1, 21, 22, 26], piso: TABUA_ESCURA, principal: true, mais: ['pilha-almofadas', 'vaso-grande', 'castical', 'caixa-musica', 'banco', 'comoda', 'cesto-esquecidos'],
          n: ['flautas-na-parede', 'harpa', 3, 'tambores-musica', 3, 'flautas-na-parede', 2, 'lira-dourada'],
          s: ['vaso-grande', 6, 'castical'],
          m: [[4, 3, 'banco-comprido', 'norte'], [10, 3, 'banco-comprido', 'norte'], [16, 2, 'cadeira', 'sul'], [19, 3, 'mesa']] },
        { nome: 'oficina das flautas', r: [24, 21, 34, 26], piso: TABUA_VELHA, mais: ['feixes-vime', 'caixas-velhas', 'balde-agua'],
          n: ['flautas-na-parede', 'feixes-vime', 2, 'ferramentas-parede'],
          m: [[3, 2, 'bancada-vime'], [3, 3, 'banco', 'norte']] },
        { nome: 'sala', r: [1, 11, 16, 19], piso: XADREZ_VINHO,
          n: ['janela-arco', 'larario', 3, 'afresco', 2, 'vaso-grande'],
          s: [2, 'cadeira-balanco'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete'], [11, 4, 'cadeira-balanco']] },
        { nome: 'cozinha', r: [18, 11, 34, 19], piso: LADRILHO_TABERNA,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'despensa', 3, 'caldeirao'],
          m: [[5, 4, 'mesa-familia'], [5, 3, 'cadeira', 'sul'], [5, 5, 'cadeira', 'norte'], [11, 4, 'barril']] },
        { nome: 'quarto do Aulo', r: [1, 1, 11, 9], piso: TABUA_MEL,
          n: ['cama', 'comoda', 2, 'flautas-na-parede'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[6, 4, 'mesa'], [6, 5, 'banco', 'norte']] },
        { nome: 'latrina', r: [13, 1, 18, 9], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto do Tibúrcio', r: [20, 1, 34, 9], piso: TABUA_CLARA,
          n: ['cama-grande', 'comoda', 3, 'castical'],
          s: ['bau-viajante', 4, 'cadeira-balanco'],
          m: [[9, 3, 'mesa']] },
      ],
      liga: [['sala de música', 'sala'], ['sala de música', 'oficina das flautas'], ['sala', 'cozinha'], ['sala', 'quarto do Aulo'], ['sala', 'latrina'], ['cozinha', 'quarto do Tibúrcio']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 36,
      h: 14,
      parede: '#987854',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão dos caniços', r: [1, 5, 17, 12], piso: TABUA_VELHA, mais: ['feixes-vime', 'caixas-velhas', 'cesto-esquecidos'],
          n: ['feixes-vime', 2, 'varal-roupa', 2, 'lamparina-pendurada'],
          m: [[6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte']] },
        { nome: 'sótão do eco', r: [19, 5, 34, 12], piso: TABUA_CINZA, mais: ['caixas-velhas', 'cesto-esquecidos', 'tambores-musica'],
          m: [[5, 3, 'tambores-musica'], [9, 3, 'banco', 'norte']] },
      ],
      liga: [['sótão dos caniços', 'sótão do eco']],
    },
  ],
});
const CASA_FLAUTISTA = pronta(AULO, [0, 'quarto do Aulo', 'cama'], [0, 'oficina das flautas', 'banco'], [
  AULO.olhe(AULO.achar(0, 'sala de música', 'harpa'), 'Os alunos do Aulo tocam todos juntos às quintas. Os patos do lago vêm ouvir. Ou vêm reclamar, ninguém sabe ao certo.'),
  AULO.olhe(AULO.achar(0, 'oficina das flautas', 'bancada-vime'), 'Os caniços do lago secam um inverno inteiro antes de virar flauta. O Aulo sopra cada um antes de cortar: se assobia, serve.'),
  AULO.olhe(AULO.achar(0, 'quarto do Tibúrcio', 'cadeira-balanco'), 'O velho Tibúrcio não escuta mais nada. Mas, quando o filho toca, ele bate o pé no tempo certo. Sempre no tempo certo.'),
  AULO.olhe(AULO.achar(1, 'sótão do eco', 'tambores-musica'), 'No sótão tem um eco que responde. O Aulo toca uma nota e o sótão devolve outra, um pouco mais grave. Ele compõe com o telhado.'),
  AULO.abre(AULO.achar(0, 'quarto do Aulo', 'bau-remendado'), { titulo: 'O baú do Aulo', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Flauta quebrada', icone: 'mao', texto: 'A primeira flauta que ele fez, rachada no meio. Só toca uma nota. É a nota preferida dele.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Canção sem fim', icone: 'pagina', texto: 'Uma canção escrita em nove folhas, ainda sem final. O Aulo diz que o final vai chegar quando ele ouvir um pato cantar afinado.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o pintor (o Ápelo)
// Na frente, o ateliê, comprido, com os cavaletes virados para a luz da porta, e a sala dos quadros prontos
// (que ninguém comprou); o corredor sobe no meio. À esquerda, a cozinha e o quarto do Ápelo; à direita, a
// latrina, o quarto da Cíntia (a irmã, que vende os quadros) e a sala.
const APELO = montar({
  id: 'recanto-jardim-pintor',
  porta: 12,
  parede: '#f2e6d0',
  paredeEstilo: 'reboco',
  escadas: [],
  andares: [
    {
      nome: 'a casa do pintor',
      w: 38,
      h: 28,
      comodos: [
        { nome: 'ateliê', r: [1, 20, 24, 26], piso: TABUA_CINZA, principal: true, mais: ['potes-tinta', 'balde-tempera', 'caixas-velhas', 'vaso-grande', 'mesa-oficina', 'vasos-secando', 'tabuas-empilhadas', 'cesto-esquecidos'],
          n: ['cavalete-pintor', 2, 'cavalete-pintor', 3, 'potes-tinta', 'balde-tempera', 4, 'afresco'],
          s: ['vaso-grande', 6, 'potes-tinta'],
          m: [[4, 3, 'mesa-pintura'], [4, 4, 'banco', 'norte'], [14, 3, 'cavalete-pintor'], [14, 4, 'banco', 'norte'], [20, 3, 'mesa-pintura'], [20, 4, 'banco', 'norte']] },
        { nome: 'sala dos quadros prontos', r: [26, 20, 36, 26], piso: TABUA_ESCURA, mais: ['vaso-grande', 'castical', 'pilha-almofadas', 'caixas-velhas', 'cadeira'],
          n: ['afresco', 2, 'afresco', 2, 'afresco'],
          m: [[3, 3, 'banco-comprido', 'norte'], [7, 3, 'mesa']] },
        { nome: 'corredor', r: [17, 1, 19, 18], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada'],
          l: [5, 'afresco'],
          m: [[1, 7, 'passadeira', 'leste']] },
        { nome: 'cozinha', r: [1, 10, 15, 18], piso: LADRILHO_FORNO,
          n: [2, 'fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          m: [[5, 4, 'mesa-familia'], [5, 5, 'cadeira', 'norte']] },
        { nome: 'quarto do Ápelo', r: [1, 1, 15, 8], piso: TABUA_MEL,
          n: ['cama', 'comoda', 3, 'afresco'],
          s: ['bau-remendado', 3, 'cavalete-pintor'],
          m: [[9, 3, 'mesa']] },
        { nome: 'latrina', r: [21, 1, 26, 8], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto da Cíntia', r: [28, 1, 36, 8], piso: TABUA_CLARA,
          n: ['cama', 'comoda'],
          s: ['bau-viajante', 'cesto-roupa'],
          m: [[4, 3, 'mesa']] },
        { nome: 'sala', r: [21, 10, 36, 18], piso: MOSAICO_OSTIA,
          n: ['janela-arco', 'larario', 3, 'afresco', 2, 'vaso-grande'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete'], [12, 4, 'cadeira-balanco']] },
      ],
      liga: [['ateliê', 'corredor'], ['ateliê', 'sala dos quadros prontos'], ['corredor', 'cozinha'], ['corredor', 'quarto do Ápelo'], ['corredor', 'latrina'], ['corredor', 'sala'], ['sala', 'quarto da Cíntia']],
    },
  ],
});
const CASA_PINTOR = pronta(APELO, [0, 'quarto do Ápelo', 'cama'], [0, 'ateliê', 'banco'], [
  APELO.olhe(APELO.achar(0, 'ateliê', 'mesa-pintura'), 'O Ápelo pinta o lago todo dia, da mesma janela. Nenhum quadro sai igual. Ele diz que o lago é que muda, não ele.'),
  APELO.olhe(APELO.achar(0, 'sala dos quadros prontos', 'banco-comprido'), 'Os quadros prontos, todos do lago. A irmã dele, a Cíntia, tenta vender na feira. Até hoje vendeu dois: um para a Rosália e outro para a Rosália de novo.'),
  APELO.olhe(APELO.achar(0, 'cozinha', 'mesa-familia'), 'Na cozinha do pintor tudo tem respingo de tinta: a mesa, as panelas, o gato. A Cíntia desistiu de limpar e agora chama de "estilo".'),
  APELO.abre(APELO.achar(0, 'quarto do Ápelo', 'bau-remendado'), { titulo: 'O baú do Ápelo', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Pincel de pelo de gato', icone: 'mao', texto: 'O pincel mais fino da casa. O gato não foi consultado.' }] },
    { nome: 'no fundo', itens: [{ nome: 'Retrato escondido', icone: 'quadro', texto: 'O único quadro que não é do lago: a Cíntia rindo. Ele nunca mostrou para ela. Diz que ainda não ficou bom.' }] },
  ] }),
]);

// ---------------------------------------------------------------- a viúva (a Hortênsia)
// Uma casa arrumada demais, com um corredor que atravessa de lado a lado. Na frente, a sala de visitas (com a
// mesa de dados e a cadeira vazia, que é do marido) e a sala de costura. Depois do corredor, a cozinha (com a
// escada do porão), a sala e a latrina; no fundo, o quarto da Hortênsia e o quarto do Druso, o filho que foi
// servir na legião e escreve uma carta por mês.
const CORNELIA = montar({
  id: 'recanto-jardim-viuva',
  porta: 10,
  parede: '#e6dccc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 1, y: 9, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa da viúva',
      w: 34,
      h: 28,
      comodos: [
        { nome: 'sala de visitas', r: [1, 21, 20, 26], piso: XADREZ_CURA, principal: true, mais: ['vaso-grande', 'castical', 'pilha-almofadas', 'cesto-flores', 'comoda', 'cadeira', 'banco'],
          n: ['larario', 3, 'afresco', 3, 'vaso-grande', 2, 'castical'],
          s: ['cesto-flores', 5, 'vaso-grande'],
          m: [[5, 2, 'mesa-dados'], [5, 1, 'cadeira', 'sul'], [5, 3, 'cadeira', 'norte'], [13, 3, 'sofa'], [13, 2, 'tapete']] },
        { nome: 'sala de costura', r: [22, 21, 32, 26], piso: TABUA_MEL, mais: ['cesto-roupa', 'novelos', 'rolos-fio', 'cesto-esquecidos'],
          n: ['tear', 2, 'roca', 'novelos'],
          m: [[4, 3, 'mesa-costura'], [4, 4, 'cadeira', 'norte']] },
        { nome: 'corredor', r: [1, 17, 32, 19], piso: TABUA, principal: true,
          n: [3, 'lamparina-pendurada', 12, 'lamparina-pendurada'],
          m: [[12, 1, 'passadeira']] },
        { nome: 'cozinha', r: [1, 9, 10, 15], piso: LADRILHO,
          n: [2, 'fogao', 'panelas-penduradas'],
          l: ['balcao-potes', 'despensa'],
          m: [[5, 3, 'mesa'], [5, 4, 'cadeira', 'norte']] },
        { nome: 'sala', r: [12, 9, 24, 15], piso: MOSAICO_ROSA,
          n: ['janela-arco', 2, 'vaso-grande', 3, 'afresco'],
          m: [[3, 3, 'sofa'], [4, 5, 'mesa'], [8, 4, 'cadeira-balanco']] },
        { nome: 'latrina', r: [26, 9, 32, 15], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas', 'bacia-barbeiro'],
          m: [[3, 3, 'banco-banho']] },
        { nome: 'quarto da Hortênsia', r: [1, 1, 14, 7], piso: TABUA_CLARA,
          n: ['cama-grande', 'comoda', 3, 'castical', 2, 'espelho-bronze'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[9, 3, 'mesa']] },
        { nome: 'quarto do Druso', r: [16, 1, 32, 7], piso: TABUA,
          n: ['cama', 'comoda', 4, 'afresco'],
          s: ['bau-viajante', 6, 'vaso-grande'],
          m: [[9, 3, 'escrivaninha'], [9, 4, 'banco', 'norte']] },
      ],
      liga: [['sala de visitas', 'corredor'], ['sala de costura', 'corredor'], ['corredor', 'cozinha'], ['corredor', 'sala'], ['corredor', 'latrina'], ['cozinha', 'quarto da Hortênsia'], ['sala', 'quarto do Druso']],
    },
    {
      nome: 'porão',
      nivel: -1,
      w: 34,
      h: 14,
      parede: '#5e5850',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão das conservas', r: [1, 5, 14, 12], piso: PEDRA_ESCURA, mais: ['anforas-vinho', 'barril', 'sacos-grao', 'caixas-velhas', 'potes-ervas'],
          n: [2, 'despensa', 'anforas-vinho', 2, 'lamparina-pendurada'],
          m: [[6, 3, 'mesa-oficina']] },
        { nome: 'porão das coisas do marido', r: [16, 5, 32, 12], piso: PEDRA, mais: ['caixas-velhas', 'cesto-esquecidos', 'barril', 'ferramentas-parede'],
          n: ['ferramentas-parede', 3, 'caixas-velhas'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte']] },
      ],
      liga: [['porão das conservas', 'porão das coisas do marido']],
    },
  ],
});
const CASA_VIUVA = pronta(CORNELIA, [0, 'quarto da Hortênsia', 'cama-grande'], [0, 'sala de costura', 'cadeira'], [
  CORNELIA.olhe(CORNELIA.achar(0, 'sala de visitas', 'mesa-dados'), 'A mesa de dados do marido da Hortênsia. Ela joga toda noite contra a cadeira vazia e deixa a cadeira ganhar uma vez por semana. "Ele detestava perder", explica.'),
  CORNELIA.olhe(CORNELIA.achar(0, 'quarto do Druso', 'escrivaninha'), 'O quarto do Druso fica pronto todo dia, cama feita, como se ele voltasse amanhã. Ele está na legião, longe. Escreve uma carta por mês. Nunca atrasou.'),
  CORNELIA.olhe(CORNELIA.achar(0, 'sala de costura', 'tear'), 'A Hortênsia tece uma capa vermelha para o Druso. Ela desmancha um pouco toda noite, para a capa ficar pronta só quando ele voltar.'),
  CORNELIA.olhe(CORNELIA.achar(1, 'porão das coisas do marido', 'mesa-oficina'), 'As ferramentas do marido, penduradas do jeito que ele deixou. A Hortênsia limpa todas uma vez por ano e não muda nenhuma de lugar.'),
  CORNELIA.abre(CORNELIA.achar(0, 'quarto da Hortênsia', 'bau-remendado'), { titulo: 'O baú da Hortênsia', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'As cartas do Druso', icone: 'pagina', texto: 'Trinta e uma cartas, amarradas com fita. Todas começam igual: "Mãe, estou bem, come direito".' }] },
    { nome: 'no fundo', itens: [{ nome: 'O dado da sorte', icone: 'pedra', texto: 'O dado preferido do marido, gasto num canto. Sempre cai no seis. A Hortênsia acha que ele roubava. Ela sorri quando lembra.' }] },
  ] }),
]);

// ---------------------------------------------------------------- o pomareiro (o Pomônio)
// O Pomônio cuida do pomar do recanto. Na frente, a sala das frutas (com o cesto da porta: "pega um, deixa uma
// pergunta") e a sala das geleias; no meio, a cozinha e a sala (com a escada do sótão, onde as maçãs dormem o
// inverno); no fundo, o quarto dele, a latrina e o quarto dos netos, que vêm no verão.
const POMONIO = montar({
  id: 'recanto-pomar-pomareiro',
  porta: 10,
  parede: '#ead8b8',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 32, y: 11, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do pomareiro',
      w: 34,
      h: 28,
      comodos: [
        { nome: 'sala das frutas', r: [1, 20, 22, 26], piso: TERRA_AREIA, principal: true, mais: ['cesto-uvas', 'cesto-legumes', 'sacos-grao', 'balde-agua', 'caixas-velhas', 'cesto-trigo', 'mesa-oficina', 'cesto-ervas'],
          n: ['cesto-uvas', 'cesto-legumes', 2, 'barril', 3, 'ferramentas-jardim', 3, 'cesto-uvas'],
          s: ['cesto-legumes', 5, 'banco-espera'],
          m: [[4, 3, 'mesa-flores'], [4, 4, 'banco', 'norte'], [14, 3, 'mesa-flores'], [9, 3, 'sacos-grao'], [18, 3, 'mesa'], [18, 4, 'banco', 'norte']] },
        { nome: 'sala das geleias', r: [24, 20, 32, 26], piso: LADRILHO_VERDE, mais: ['potes-ervas', 'anforas-vinho', 'balcao-potes'],
          n: ['caldeirao', 'balcao-potes', 2, 'potes-ervas'],
          m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte']] },
        { nome: 'cozinha', r: [1, 11, 12, 18], piso: LADRILHO,
          n: [2, 'fogao', 'panelas-penduradas', 'despensa'],
          m: [[5, 4, 'mesa-familia'], [5, 5, 'cadeira', 'norte']] },
        { nome: 'sala', r: [14, 11, 32, 18], piso: PALHA_BOI,
          n: ['janela-arco', 'larario', 3, 'vaso-oliveira', 3, 'afresco'],
          s: [3, 'cadeira-balanco'],
          m: [[4, 3, 'sofa'], [5, 5, 'mesa'], [4, 4, 'tapete-grande'], [12, 4, 'mesa-familia'], [12, 5, 'banco', 'norte']] },
        { nome: 'quarto do Pomônio', r: [1, 1, 12, 9], piso: TABUA_MEL,
          n: ['cama', 'comoda', 2, 'vaso-oliveira'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[6, 4, 'mesa']] },
        { nome: 'latrina', r: [14, 1, 19, 9], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 4, 'banco-banho']] },
        { nome: 'quarto dos netos', r: [21, 1, 32, 9], piso: TABUA_AZUL,
          n: ['cama-crianca', 1, 'cama-crianca', 1, 'cama-crianca', 1, 'cesto-brinquedos'],
          s: ['bau-viajante', 3, 'cavalinho-pau'],
          m: [[6, 4, 'mesa']] },
      ],
      liga: [['sala das frutas', 'sala'], ['sala das frutas', 'sala das geleias'], ['sala das frutas', 'cozinha'], ['sala', 'cozinha'], ['sala', 'latrina'], ['sala', 'quarto dos netos'], ['cozinha', 'quarto do Pomônio']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 34,
      h: 16,
      parede: '#9c7c56',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão das maçãs', r: [1, 7, 20, 14], piso: TABUA_VELHA, mais: ['cesto-legumes', 'caixas-velhas', 'sacos-grao', 'cesto-uvas'],
          n: ['cesto-legumes', 2, 'caixas-velhas', 3, 'lamparina-pendurada'],
          m: [[5, 3, 'mesa-oficina'], [11, 3, 'cesto-legumes']] },
        { nome: 'sótão das perguntas', r: [22, 7, 32, 14], piso: TABUA_CINZA, mais: ['caixas-velhas', 'cesto-esquecidos'],
          m: [[4, 3, 'escrivaninha'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['sótão das maçãs', 'sótão das perguntas']],
    },
  ],
});
const CASA_POMAREIRO = pronta(POMONIO, [0, 'quarto do Pomônio', 'cama'], [0, 'sala das frutas', 'banco'], [
  POMONIO.olhe(POMONIO.achar(0, 'sala das frutas', 'mesa-flores', 0), 'O cesto da porta do Pomônio: "pega um, deixa uma pergunta". Hoje tem figo, maçã e três perguntas. Uma delas: "por que a maçã cai e a lua não?".'),
  POMONIO.olhe(POMONIO.achar(0, 'sala das geleias', 'caldeirao'), 'Geleia de figo, de pera e de marmelo. A de marmelo é para os netos, mas quem come é o Pomônio, de madrugada, com colher.'),
  POMONIO.olhe(POMONIO.achar(0, 'quarto dos netos', 'cesto-brinquedos'), 'Três camas para os três netos, que chegam no verão e sobem em todas as árvores do pomar. O Pomônio conta as frutas antes e depois. Sempre falta.'),
  POMONIO.olhe(POMONIO.achar(1, 'sótão das perguntas', 'escrivaninha'), 'Todas as perguntas que deixaram no cesto, guardadas. O Pomônio responde uma por noite, por escrito, e pendura na árvore. Algumas ele ainda não sabe.'),
  POMONIO.abre(POMONIO.achar(0, 'quarto do Pomônio', 'bau-remendado'), { titulo: 'O baú do Pomônio', tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: 'Caroço do primeiro figo', icone: 'pedra', texto: 'O caroço do primeiro figo da figueira mais velha do pomar, que o avô dele plantou. Ele vai plantar outro quando a velha cansar.' }] },
    { nome: 'no fundo', itens: [{ nome: 'A pergunta sem resposta', icone: 'pagina', texto: '"Onde as árvores guardam o tempo?" Ninguém assinou. O Pomônio corta um galho por ano para procurar. Ainda não achou, mas achou anéis.' }] },
  ] }),
]);

export const PLANTAS_RECANTOS: Record<string, Planta> = {
  'recanto-oficios-cesteiro': CASA_CESTEIRO,
  'recanto-oficios-cordoeiro': CASA_CORDOEIRA,
  'recanto-oficios-tanoeiro': CASA_TANOEIRO,
  'recanto-oficios-lanterneiro': CASA_LANTERNEIRA,
  'recanto-oficios-vidreiro': CASA_VIDREIRO,
  'recanto-oficios-pentes': CASA_PENTES,
  'recanto-oficios-sineiro': CASA_SINEIRO,
  'recanto-oficios-colchoeiro': CASA_COLCHOEIRA,
  'recanto-oficios-tintas': CASA_TINTAS,
  'recanto-oficios-avo': CASA_AVO,
  'recanto-oficios-relojoeiro-sol': CASA_RELOJOEIRO,
  'recanto-beco-azeite': CASA_AZEITE,
  'recanto-beco-sal': CASA_SAL,
  'recanto-beco-cestos': CASA_CESTOS,
  'recanto-beco-chaves': CASA_CHAVES,
  'recanto-escadinha-barqueira': CASA_BARQUEIRA,
  'recanto-escadinha-meio': CASA_NUMERIO,
  'recanto-escadinha-baixo': CASA_PEIXEIRA,
  'recanto-horta-casinha': CASA_HORTELAO,
  'recanto-jardim-poeta': CASA_POETA,
  'recanto-jardim-jardineira': CASA_JARDINEIRA,
  'recanto-jardim-flautista': CASA_FLAUTISTA,
  'recanto-jardim-pintor': CASA_PINTOR,
  'recanto-jardim-viuva': CASA_VIUVA,
  'recanto-pomar-pomareiro': CASA_POMAREIRO,
};

/** (14/12/2026) O montador e alguns pisos, para as casas novas da Ilha e do Cais dos Armazéns (plantasBairrosD.ts). */
export { TABUA, TABUA_BARCO, TABUA_VELHA, TABUA_CLARA, TERRA, TERRA_ERVA, PEDRA, PEDRA_RIO, LADRILHO, LADRILHO_AZUL, XADREZ_CURA, MOSAICO_VERDE, MOSAICO_PORTO, MARMORE_BRANCO };
