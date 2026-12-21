import { portasDoAndar, escadaNoAndar, type AndarDaPlanta, type Comodo, type Escada, type MovelDaPlanta, type Planta } from './plantas';
import type { Guardado, TipoMovel } from './romaNova';
import { ehDeParede, ehDePisar, pegada, type Frente } from './tamanhoMovel';

/**
 * AS CASAS NOVAS DA BEIRA DO RIO E DO MAR (14/12/2026, o Lucas: "Todos têm que ficar com 10"). O Pesqueiro
 * virou vila de pescador, a Margem Velha ganhou as ruas tortas da Roma de antes e Óstia ganhou o armazém do
 * porto e as casas da beira da praia. Cada casa abre da rua, com a sua planta, nas mesmas regras das casas
 * dos recantos (tests/margensNovas.test.ts): corredor com 3 de largura, portas de 2 (3 no corredor e no
 * cômodo da frente), nenhum cômodo com menos de 6 de chão, todo chão se alcança da porta, nenhum móvel
 * encostado no outro só pela quina, um baú e um tapete por cômodo, de 15% a 45% do chão coberto.
 *
 * O montador é o mesmo dos recantos (plantasRecantos.ts). Para não escrever cada parede à mão, as casas são
 * montadas por `casa()`: a fileira da frente (o ofício), o corredor e a fileira do fundo (a casa de quem mora),
 * com as larguras e os móveis de cada uma; algumas têm sótão ou porão. Os nomes, as falas e o que tem dentro
 * dos móveis são RASCUNHO para o Lucas reescrever.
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
export const ERROS_MARGENS_NOVAS: string[] = [];

const em = (r: R, dx: number, dy: number): [number, number] => [dx < 0 ? r[2] + 1 + dx : r[0] + dx, dy < 0 ? r[3] + 1 + dy : r[1] + dy];

/** Monta um andar: as portas, os móveis de cada parede e os do meio, conferindo tudo. */
function andar(id: string, k: number, a: ASpec, porta: number | null, escadas: Escada[]): AndarDaPlanta {
  const err = (t: string) => ERROS_MARGENS_NOVAS.push(`${id} (${a.nome}): ${t}`);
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
function montar(p: PSpec) {
  const andares = p.andares.map((a, k) => andar(p.id, k, a, k === 0 ? p.porta : null, p.escadas));
  /** O canto de cima à esquerda do n-ésimo móvel `tipo` do cômodo (no andar k), mais (dx, dy). */
  const achar = (k: number, comodo: string, tipo: TipoMovel, n = 0, dx = 0, dy = 0) => {
    const c = andares[k]?.comodos.find((q) => q.nome === comodo);
    const m = c?.moveis?.filter((q) => q[2] === tipo)[n];
    if (!m) {
      ERROS_MARGENS_NOVAS.push(`${p.id}: não achei ${tipo} em ${comodo} (andar ${k})`);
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
    ERROS_MARGENS_NOVAS.push(`${p.id}: não achei onde sentar num ${tipo} em ${comodo} (andar ${k})`);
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
const TABUA_BARCO = { tipo: 'tabuas' as const, cor: '#7a6a54', cor2: '#5a4c3a' };
const TABUA_AZUL = { tipo: 'tabuas' as const, cor: '#6a7a84', cor2: '#4a5a64' };
const TABUA_MEL = { tipo: 'tabuas' as const, cor: '#b88a58', cor2: '#8a6238' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const TERRA_AREIA = { tipo: 'terra' as const, cor: '#9a8460', cor2: '#c8a870' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_RIO = { tipo: 'pedra' as const, cor: '#7a7e74', cor2: '#5c6058' };
const PEDRA_MAR = { tipo: 'pedra' as const, cor: '#9a9a90', cor2: '#6e7068' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#7a9a6a', cor2: '#d8dcc0' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_AGUA = { tipo: 'mosaico' as const, cor: '#e4e0d4', cor2: '#3a7a9a' };
const MOSAICO_OSTIA = { tipo: 'mosaico' as const, cor: '#e8e4dc', cor2: '#2a2a2a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const XADREZ_PEIXE = { tipo: 'xadrez' as const, cor: '#e8e4d8', cor2: '#3a6a8a' };
const XADREZ_VINHO = { tipo: 'xadrez' as const, cor: '#ece0c8', cor2: '#7a3a3a' };
const TIJOLO_CHAO = { tipo: 'ladrilho' as const, cor: '#a85a3a', cor2: '#8a4428' };
const PALHA = { tipo: 'palha' as const, cor: '#e0c880', cor2: '#b49448' };

type Montada = ReturnType<typeof montar>;
/** A planta pronta: a cama, o assento e as falas (o resto vem do montador). */
const pronta = (M: Montada, cama: [number, string, TipoMovel], sentar: [number, string, TipoMovel], olhar: Olhar[]): Planta => ({
  ...M.base,
  camas: [M.sentarEm(cama[0], cama[1], cama[2])],
  sentar: [M.sentarEm(sentar[0], sentar[1], sentar[2])],
  olhar,
});

// ================================================================ o jeito de montar uma casa
/** Um cômodo com a largura dele (a fundura é a da fileira). */
type Sala = Omit<CSpec, 'r'> & { w: number };
interface CasaSpec {
  id: string;
  nome: string;
  /** A largura da casa (sem ela, a soma da fileira da frente). */
  W?: number;
  parede: string;
  paredeEstilo: NonNullable<Planta['paredeEstilo']>;
  /** A fundura da fileira da frente (o ofício) e da do fundo (a casa). */
  dFrente: number;
  dFundo: number;
  frente: Sala[];
  fundo: Sala[];
  corredor?: { piso?: Piso; n?: Seq; m?: Meio[] };
  /** Portas a mais (além de cada cômodo com o corredor e os dois primeiros de cada fileira entre si). */
  liga?: [string, string][];
  /** Tira a porta entre os dois primeiros de uma fileira. */
  semVizinho?: ('frente' | 'fundo')[];
  /** O andar de cima (sótão) ou de baixo (porão): o corredor de cima e uma fileira de cômodos. */
  outro?: { nome: string; nivel: number; d: number; comodos: Sala[]; escadaEm: string; dx: number; tipo?: TipoMovel; corredor?: Piso };
}

/** Põe os cômodos de uma fileira lado a lado (a parede de 1 entre eles), de x = 1 até a largura da casa. As
 * larguras são o peso de cada um: a fileira sempre enche a casa de ponta a ponta. */
function fileira(salas: Sala[], y0: number, y1: number, W: number): CSpec[] {
  const soma = salas.reduce((n, s) => n + s.w, 0);
  const cabe = W - 2 - (salas.length - 1);
  const ws = salas.map((s) => Math.max(6, Math.round((s.w * cabe) / soma)));
  // o que sobrou (ou faltou) vai para o maior
  for (let falta = cabe - ws.reduce((n, w) => n + w, 0); falta !== 0; falta += falta > 0 ? -1 : 1) {
    const i = ws.indexOf(Math.max(...ws));
    ws[i]! += falta > 0 ? 1 : -1;
  }
  let x = 1;
  return salas.map((s, i) => {
    const { w: _w, ...resto } = s;
    const c: CSpec = { ...resto, r: [x, y0, x + ws[i]! - 1, y1] };
    x += ws[i]! + 1;
    return c;
  });
}

// ================================================================ OS JEITOS DE CASA (20/12/2026)
/**
 * AS PLANTAS DIFERENTES (20/12/2026, o Lucas: "as plantas de todas as casas tem que ser diferente... tá tudo
 * igual: tem a sala principal, aí no meio tem um corredor, na direita no final tem uma escadinha pra subir pro
 * sótão"). As casas da beira do rio eram todas a mesma: a fileira do fundo, o corredor comprido e a fileira da
 * frente. Agora cada casa escolhe, pelo id (sempre a mesma para a mesma casa), um dos jeitos:
 *
 * - `atrio`: a casa romana de verdade. Entra-se no átrio (com o tanque da chuva no meio e as colunas), e os
 *   quartos abrem dos dois lados dele.
 * - `espinha`: o corredor sobe no meio da casa, de pé, com os cômodos dos dois lados (a escada no fim dele).
 * - `ele`: a casa em L. A frente pega a largura toda; atrás, só uma ala comprida, com o corredor na beirada.
 * - `enfiada`: sem corredor nos fundos: um cômodo abre para o outro, em fila (como nas casas velhas).
 * - `corredor`: o jeito de antes (fica para poucas).
 *
 * Metade delas sai espelhada (o que era da esquerda vai para a direita, a escada junto). Se o jeito escolhido
 * não couber (um móvel que não entra, um cômodo que fica sem porta), a casa tenta o próximo, e no fim o de
 * antes: o montador confere tudo e nenhuma casa fica quebrada.
 */
export type JeitoDeCasa = 'atrio' | 'espinha' | 'ele' | 'enfiada' | 'corredor';
const JEITOS: JeitoDeCasa[] = ['atrio', 'espinha', 'ele', 'enfiada', 'corredor'];
/** O jeito que cada casa ganhou (para os testes e para conferir). */
export const JEITO_DAS_CASAS: Record<string, { jeito: JeitoDeCasa; espelho: boolean }> = {};

/** O térreo de toda casa tem pelo menos isto de chão (largura × fundura), como as de antes. */
const TERREO_MINIMO = 780;
/** Os desenhos de térreo já usados (duas casas nunca saem iguais). */
const DESENHOS_USADOS = new Set<string>();

/** Um número fixo para o id (a mesma casa sempre cai no mesmo jeito). */
function sementeDoId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** O quanto de parede uma sequência pede. */
const tamanhoDaSeq = (seq: Seq | undefined, f: Frente) =>
  (seq ?? []).reduce<number>((n, it) => n + (typeof it === 'number' ? it : f === 'sul' || f === 'norte' ? pegada(0, 0, it, f).w : pegada(0, 0, it, f).h), 0);
/** A menor largura e a menor fundura que o cômodo pede (pelo que encosta nas paredes e pelo que fica no meio). */
function menorLargura(s: Sala): number {
  let w = Math.max(6, tamanhoDaSeq(s.n, 'sul'), tamanhoDaSeq(s.s, 'norte'));
  for (const [dx, , t, f] of s.m ?? []) w = Math.max(w, dx >= 0 ? dx + pegada(0, 0, t, f ?? 'sul').w + 1 : 1 - dx);
  return w;
}
function menorFundura(s: Sala): number {
  let h = Math.max(6, tamanhoDaSeq(s.o, 'leste'), tamanhoDaSeq(s.l, 'oeste'));
  for (const [, dy, t, f] of s.m ?? []) h = Math.max(h, dy >= 0 ? dy + pegada(0, 0, t, f ?? 'sul').h + 1 : 1 - dy);
  return h;
}
/** Reparte `total` entre os cômodos: cada um com o seu mínimo, o resto pelo peso. */
function repartir(pesos: number[], minimos: number[], total: number): number[] | null {
  const base = minimos.reduce((n, m) => n + m, 0);
  if (base > total) return null;
  const soma = pesos.reduce((n, p) => n + p, 0) || 1;
  const r = minimos.map((m, i) => m + Math.floor(((total - base) * pesos[i]!) / soma));
  for (let i = 0, falta = total - r.reduce((n, v) => n + v, 0); falta > 0; i = (i + 1) % r.length, falta--) r[i]! += 1;
  return r;
}
/** Quanto dois cômodos encostam (pela parede de 1 que fica entre eles); 0 se não encostam. */
function encosto(a: R, b: R): number {
  if (a[2] + 2 === b[0] || b[2] + 2 === a[0]) return Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + 1);
  if (a[3] + 2 === b[1] || b[3] + 2 === a[1]) return Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + 1);
  return 0;
}
const semR = (s: Sala): Omit<CSpec, 'r'> => {
  const { w: _w, ...resto } = s;
  return resto;
};
/** Empilha os cômodos de cima para baixo, entre x0 e x1, de y0 em diante, com as funduras dadas. */
function pilha(salas: Sala[], x0: number, x1: number, y0: number, hs: number[]): CSpec[] {
  let y = y0;
  return salas.map((s, i) => {
    const c: CSpec = { ...semR(s), r: [x0, y, x1, y + hs[i]! - 1] };
    y += hs[i]! + 1;
    return c;
  });
}
/** Põe os cômodos lado a lado, da esquerda para a direita, de x0 em diante, com as larguras dadas. */
function lado(salas: Sala[], x0: number, y0: number, y1: number, ws: number[]): CSpec[] {
  let x = x0;
  return salas.map((s, i) => {
    const c: CSpec = { ...semR(s), r: [x, y0, x + ws[i]! - 1, y1] };
    x += ws[i]! + 1;
    return c;
  });
}

interface Desenho {
  W: number;
  H: number;
  comodos: CSpec[];
  liga: [string, string][];
  /** Onde fica a escada do outro andar (sempre na fileira de cima, y = 1). */
  escada?: number;
}

/** A fileira da frente na largura W, com o cômodo da porta onde ele encostar no `alvo` (x0..x1) pelo menos 3. */
function frenteQueEncosta(c: CasaSpec, W: number, y0: number, alvo: [number, number] | null): CSpec[] | null {
  const ordens = [c.frente, [...c.frente.slice(1), c.frente[0]!], c.frente.length > 2 ? [c.frente[1]!, c.frente[0]!, ...c.frente.slice(2)] : null].filter((o): o is Sala[] => !!o);
  for (const ordem of ordens) {
    const f = fileira(ordem, y0, y0 + c.dFrente - 1, W);
    const f0 = f.find((s) => s.nome === c.frente[0]!.nome)!;
    if (!alvo || Math.min(f0.r[2], alvo[1]) - Math.max(f0.r[0], alvo[0]) + 1 >= 3) return f;
  }
  return null;
}

function desenhoAtrio(c: CasaSpec, W0: number): Desenho | null {
  const nE = Math.ceil(c.fundo.length / 2);
  const esq = c.fundo.slice(0, nE);
  const dir = c.fundo.slice(nE);
  const colE = Math.max(8, ...esq.map(menorLargura));
  const colD = Math.max(8, ...dir.map(menorLargura));
  const wa = Math.max(10, W0 - 2 - colE - colD - 2);
  const W = 2 + colE + colD + wa + 2;
  const hb = Math.max(24 - c.dFrente - 3, Math.ceil(TERREO_MINIMO / W) - c.dFrente - 3, esq.reduce((n, s) => n + menorFundura(s) + 1, -1), dir.reduce((n, s) => n + menorFundura(s) + 1, -1));
  const hsE = repartir(esq.map(() => 1), esq.map(menorFundura), hb - (esq.length - 1));
  const hsD = repartir(dir.map(() => 1), dir.map(menorFundura), hb - (dir.length - 1));
  if (!hsE || !hsD) return null;
  const xa0 = 1 + colE + 1;
  const xa1 = xa0 + wa - 1;
  const ladoE = pilha(esq, 1, colE, 1, hsE);
  const ladoD = pilha(dir, xa1 + 2, xa1 + 1 + colD, 1, hsD);
  const yF = hb + 2;
  const frente = frenteQueEncosta(c, W, yF, [xa0, xa1]);
  if (!frente) return null;
  const cx = Math.floor((xa0 + xa1) / 2);
  const cy = Math.floor((1 + hb) / 2);
  const atrio: CSpec = {
    nome: 'átrio',
    r: [xa0, 1, xa1, hb],
    piso: c.corredor?.piso ?? { tipo: 'mosaico', cor: '#e8dcc4', cor2: '#8a3a2a' },
    principal: true,
    m: [[cx - 1 - xa0, cy - 1 - 1, 'canteiro-flores'], [cx - 1 - xa0, cy - 1, 'canteiro-flores'], [cx - 3 - xa0, cy - 3 - 1, 'coluna-interna'], [cx + 2 - xa0, cy - 3 - 1, 'coluna-interna'], [cx - 3 - xa0, cy + 2 - 1, 'vaso-oliveira'], [cx + 2 - xa0, cy + 2 - 1, 'vaso-oliveira']],
    mais: ['larario', 'vaso-grande', 'banco', 'vaso-girassol', 'estatua-ninfa', 'tocheiro', 'vaso-papiro', 'cadeira', 'banco-marmore'],
  };
  const liga: [string, string][] = [[frente.find((s) => s.nome === c.frente[0]!.nome)!.nome, 'átrio'], ...[...ladoE, ...ladoD].map((s) => [s.nome, 'átrio'] as [string, string])];
  for (let i = 0; i + 1 < frente.length; i++) liga.push([frente[i]!.nome, frente[i + 1]!.nome]);
  return { W, H: yF + c.dFrente + 1, comodos: [...frente, atrio, ...ladoE, ...ladoD], liga, escada: xa0 + 1 };
}

function desenhoEspinha(c: CasaSpec, W0: number): Desenho | null {
  const nE = Math.ceil(c.fundo.length / 2);
  const esq = c.fundo.slice(0, nE);
  const dir = c.fundo.slice(nE);
  const minE = Math.max(9, ...esq.map(menorLargura));
  const minD = Math.max(9, ...dir.map(menorLargura));
  const W = Math.max(W0, 2 + minE + minD + 3 + 2);
  const hb = Math.max(24 - c.dFrente - 3, Math.ceil(TERREO_MINIMO / W) - c.dFrente - 3, esq.reduce((n, s) => n + menorFundura(s) + 1, -1), dir.reduce((n, s) => n + menorFundura(s) + 1, -1));
  const yF = hb + 2;
  // o corredor tem que sair do cômodo da porta: tenta as ordens da frente e as posições do corredor
  const ordens = [c.frente, [...c.frente.slice(1), c.frente[0]!]];
  for (const ordem of ordens) {
    const frente = fileira(ordem, yF, yF + c.dFrente - 1, W);
    const f0 = frente.find((s) => s.nome === c.frente[0]!.nome)!;
    const meio = Math.floor(W / 2) - 1;
    const xs = Array.from({ length: f0.r[2] - f0.r[0] - 1 }, (_, i) => f0.r[0] + i).sort((a, b) => Math.abs(a - meio) - Math.abs(b - meio));
    for (const xc of xs) {
      const colE = xc - 2;
      const colD = W - 2 - (xc + 3) - 1 + 1;
      if (colE < minE || colD < minD) continue;
      const hsE = repartir(esq.map(() => 1), esq.map(menorFundura), hb - (esq.length - 1));
      const hsD = repartir(dir.map(() => 1), dir.map(menorFundura), hb - (dir.length - 1));
      if (!hsE || !hsD) return null;
      const ladoE = pilha(esq, 1, colE, 1, hsE);
      const ladoD = pilha(dir, xc + 4, W - 2, 1, hsD);
      const corredor: CSpec = { nome: 'corredor', r: [xc, 1, xc + 2, hb], piso: c.corredor?.piso ?? TABUA, principal: true, m: [[0, 0, 'vaso-grande'], [2, 0, 'vaso-girassol'], [1, Math.max(3, Math.floor(hb / 2) - 2), 'passadeira', 'leste']] };
      const liga: [string, string][] = [[f0.nome, 'corredor'], ...[...ladoE, ...ladoD].map((s) => [s.nome, 'corredor'] as [string, string])];
      for (let i = 0; i + 1 < frente.length; i++) liga.push([frente[i]!.nome, frente[i + 1]!.nome]);
      return { W, H: yF + c.dFrente + 1, comodos: [...frente, corredor, ...ladoE, ...ladoD], liga, escada: xc + 1 };
    }
  }
  return null;
}

function desenhoEle(c: CasaSpec, W0: number): Desenho | null {
  const col = Math.max(10, ...c.fundo.map(menorLargura));
  const W = Math.max(W0, 1 + 3 + 1 + col + 1 + 8);
  const hs = c.fundo.map(menorFundura);
  const hb = Math.max(24 - c.dFrente - 3, Math.ceil(TERREO_MINIMO / W) - c.dFrente - 3, hs.reduce((n, h) => n + h + 1, -1));
  const hsR = repartir(c.fundo.map(() => 1), hs, hb - (c.fundo.length - 1));
  if (!hsR) return null;
  const ala = pilha(c.fundo, 5, 4 + col, 1, hsR);
  const yF = hb + 2;
  const frente = frenteQueEncosta(c, W, yF, [1, 3]);
  if (!frente) return null;
  const f0 = frente.find((s) => s.nome === c.frente[0]!.nome)!;
  const corredor: CSpec = { nome: 'corredor', r: [1, 1, 3, hb], piso: c.corredor?.piso ?? TABUA, principal: true, m: [[0, 0, 'vaso-grande'], [2, 0, 'vaso-girassol'], [1, Math.max(3, Math.floor(hb / 2) - 2), 'passadeira', 'leste']] };
  const liga: [string, string][] = [[f0.nome, 'corredor'], ...ala.map((s) => [s.nome, 'corredor'] as [string, string])];
  for (let i = 0; i + 1 < frente.length; i++) liga.push([frente[i]!.nome, frente[i + 1]!.nome]);
  return { W, H: yF + c.dFrente + 1, comodos: [...frente, corredor, ...ala], liga, escada: 2 };
}

function desenhoEnfiada(c: CasaSpec, W0: number): Desenho | null {
  const ws = c.fundo.map(menorLargura);
  const W = Math.max(W0, 1 + 3 + 1 + ws.reduce((n, w) => n + w + 1, 0));
  const hb = Math.max(24 - c.dFrente - 3, Math.ceil(TERREO_MINIMO / W) - c.dFrente - 3, c.dFundo, ...c.fundo.map(menorFundura));
  const wsR = repartir(c.fundo.map((s) => s.w), ws, W - 5 - c.fundo.length);
  if (!wsR) return null;
  const fila = lado(c.fundo, 5, 1, hb, wsR);
  const yF = hb + 2;
  const frente = frenteQueEncosta(c, W, yF, [1, 3]);
  if (!frente) return null;
  const f0 = frente.find((s) => s.nome === c.frente[0]!.nome)!;
  const corredor: CSpec = { nome: 'corredor', r: [1, 1, 3, hb], piso: c.corredor?.piso ?? TABUA, principal: true, m: [[0, 0, 'vaso-grande'], [2, 0, 'vaso-girassol'], [1, Math.max(3, Math.floor(hb / 2) - 2), 'passadeira', 'leste']] };
  const liga: [string, string][] = [[f0.nome, 'corredor'], [fila[0]!.nome, 'corredor']];
  for (let i = 0; i + 1 < fila.length; i++) liga.push([fila[i]!.nome, fila[i + 1]!.nome]);
  for (let i = 0; i + 1 < frente.length; i++) liga.push([frente[i]!.nome, frente[i + 1]!.nome]);
  return { W, H: yF + c.dFrente + 1, comodos: [...frente, corredor, ...fila], liga, escada: 2 };
}

/** O jeito de antes: a fileira do fundo, o corredor comprido e a fileira da frente. */
function desenhoCorredor(c: CasaSpec, W: number): Desenho {
  const yCor = c.dFundo + 2;
  const yFr = c.dFundo + 6;
  const fundo = fileira(c.fundo, 1, c.dFundo, W);
  const corredor: CSpec = { nome: 'corredor', r: [1, yCor, W - 2, yCor + 2], piso: c.corredor?.piso ?? TABUA, principal: true, n: c.corredor?.n ?? [3, 'lamparina-pendurada', Math.max(2, Math.floor(W / 2) - 5), 'afresco'], m: c.corredor?.m ?? [[Math.floor(W / 2) - 2, 1, 'passadeira']] };
  const frente = fileira(c.frente, yFr, yFr + c.dFrente - 1, W);
  const liga: [string, string][] = [...frente.map((s) => [s.nome, 'corredor'] as [string, string]), ...fundo.map((s) => [s.nome, 'corredor'] as [string, string])];
  if (frente.length > 1 && !c.semVizinho?.includes('frente')) liga.push([frente[0]!.nome, frente[1]!.nome]);
  if (fundo.length > 1 && !c.semVizinho?.includes('fundo')) liga.push([fundo[0]!.nome, fundo[1]!.nome]);
  const esc = c.outro ? fundo.find((s) => s.nome === c.outro!.escadaEm) : undefined;
  return { W, H: yFr + c.dFrente + 1, comodos: [frente[0]!, corredor, ...frente.slice(1), ...fundo], liga, ...(esc ? { escada: esc.r[0] + c.outro!.dx } : {}) };
}

/** Monta a casa num jeito (ou null se não couber, sem deixar erro para trás). */
/** As paredes compridas deitadas de um andar: as linhas sem chão em 60% da largura ou mais. */
function paredesDeitadas(w: number, h: number, rs: R[]): number[] {
  const ys: number[] = [];
  for (let y = 2; y < h - 2; y++) {
    let n = 0;
    for (let x = 1; x < w - 1; x++) if (!rs.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])) n++;
    if (n >= 0.6 * (w - 2)) ys.push(y);
  }
  return ys;
}

function montarNoJeito(c: CasaSpec, jeito: JeitoDeCasa, espelho: boolean): Montada | null {
  const W0 = c.W ?? 2 + c.frente.reduce((n, s) => n + s.w, 0) + c.frente.length - 1;
  const d = jeito === 'atrio' ? desenhoAtrio(c, W0) : jeito === 'espinha' ? desenhoEspinha(c, W0) : jeito === 'ele' ? desenhoEle(c, W0) : jeito === 'enfiada' ? desenhoEnfiada(c, W0) : desenhoCorredor(c, W0);
  if (!d) return null;
  // o cômodo da porta é o primeiro da lista e é o principal; as portas a mais da planta, só se encostam
  const i0 = d.comodos.findIndex((s) => s.nome === c.frente[0]!.nome);
  const comodos = [{ ...d.comodos[i0]!, principal: true }, ...d.comodos.filter((_, i) => i !== i0)];
  const rDe = new Map(comodos.map((s) => [s.nome, s.r]));
  const liga = [...d.liga];
  for (const [p, q] of c.liga ?? []) if (rDe.has(p) && rDe.has(q) && encosto(rDe.get(p)!, rDe.get(q)!) >= 2) liga.push([p, q]);
  const porta = Math.floor((comodos[0]!.r[0] + comodos[0]!.r[2]) / 2);
  const andares: ASpec[] = [{ nome: c.nome, w: d.W, h: d.H, comodos, liga }];
  const escadas: Escada[] = [];
  if (c.outro) {
    const o = c.outro;
    if (d.escada === undefined) return null;
    const ex = d.escada;
    escadas.push({ x: ex, y: 1, de: 0, ate: 1, ...(o.tipo ? { tipo: o.tipo } : {}) });
    const cima = fileira(o.comodos, 5, 4 + o.d, d.W);
    const corCima: CSpec = { nome: o.nivel < 0 ? 'corredor de baixo' : 'corredor de cima', r: [1, 1, d.W - 2, 3], piso: o.corredor ?? TABUA_VELHA, principal: true, n: [ex + 2 < d.W - 6 ? ex + 2 : 1, 'lamparina-pendurada'] };
    andares.push({ nome: o.nome, nivel: o.nivel, w: d.W, h: o.d + 6, comodos: [corCima, ...cima], liga: cima.map((s) => [s.nome, corCima.nome] as [string, string]) });
  }
  if (espelho) {
    const vira = (r: R, W: number): R => [W - 1 - r[2], r[1], W - 1 - r[0], r[3]];
    for (const a of andares) a.comodos = a.comodos.map((s) => ({ ...s, r: vira(s.r, a.w) }));
    for (const e of escadas) e.x = d.W - 1 - e.x;
  }
  const portaFinal = espelho ? d.W - 1 - porta : porta;
  // dois andares não podem ter a parede comprida deitada na mesma altura (o Lucas: "a mesma planta nos andares")
  const deitadas = andares.map((a) => paredesDeitadas(a.w, a.h, a.comodos.map((s) => s.r)));
  for (let i = 0; i < deitadas.length; i++)
    for (let j = i + 1; j < deitadas.length; j++) if (deitadas[i]!.some((y) => deitadas[j]!.some((z) => Math.abs(y - z) <= 1))) return null;
  const antes = ERROS_MARGENS_NOVAS.length;
  const m = montar({ id: c.id, porta: portaFinal, parede: c.parede, paredeEstilo: c.paredeEstilo, escadas, andares });
  // e cada cama e cada assento de cada cômodo com um chão livre na frente (a planta pronta pede um deles)
  if (ERROS_MARGENS_NOVAS.length === antes)
    m.base.andares.forEach((a, k) => {
      for (const cm of a.comodos) for (const t of new Set((cm.moveis ?? []).filter((q) => q[1] + pegada(0, 0, q[2], q[3] ?? 'sul').h - 1 < cm.r[3]).map((q) => q[2]).filter((t) => /^(banco|cadeira|cama|rede-cama)/.test(t)))) m.sentarEm(k, cm.nome, t);
    });
  if (ERROS_MARGENS_NOVAS.length > antes) {
    ERROS_MARGENS_NOVAS.splice(antes);
    return null;
  }
  return m;
}

function casa(c: CasaSpec): Montada {
  const h = sementeDoId(c.id);
  const primeiro = h % JEITOS.length;
  const espelho = ((h >>> 7) & 1) === 1;
  for (let k = 0; k < JEITOS.length; k++) {
    const jeito = JEITOS[(primeiro + k) % JEITOS.length]!;
    for (const esp of [espelho, !espelho]) {
      const m = montarNoJeito(c, jeito, esp);
      const desenho = m?.base.andares[0]!.comodos.map((q) => q.r.join(',')).join('|');
      if (m && desenho && !DESENHOS_USADOS.has(desenho)) {
        DESENHOS_USADOS.add(desenho);
        JEITO_DAS_CASAS[c.id] = { jeito, espelho: esp };
        return m;
      }
    }
  }
  // (nunca devia chegar aqui: o jeito de antes sempre coube) — monta assim mesmo, para o erro aparecer no teste
  JEITO_DAS_CASAS[c.id] = { jeito: 'corredor', espelho: false };
  const d = desenhoCorredor(c, c.W ?? 2 + c.frente.reduce((n, s) => n + s.w, 0) + c.frente.length - 1);
  const porta = Math.floor((d.comodos[0]!.r[0] + d.comodos[0]!.r[2]) / 2);
  return montar({ id: c.id, porta, parede: c.parede, paredeEstilo: c.paredeEstilo, escadas: [], andares: [{ nome: c.nome, w: d.W, h: d.H, comodos: [{ ...d.comodos[0]!, principal: true }, ...d.comodos.slice(1)], liga: d.liga }] });
}

// os cômodos de sempre (cada casa troca o piso e um ou outro móvel)
const quarto = (nome: string, w: number, piso: Piso, cama: TipoMovel = 'cama', bau: TipoMovel = 'bau-remendado', mais: Partial<Sala> = {}): Sala => ({
  nome, w, piso, n: [1, cama, 'comoda', 1, 'castical'], s: [bau, 'cesto-roupa'], m: [[Math.floor(w / 2), 3, 'braseiro']], ...mais,
});
const cozinha = (w: number, piso: Piso = LADRILHO, mais: Partial<Sala> = {}): Sala => ({
  nome: 'cozinha', w, piso, n: ['fogao', 'panelas-penduradas', 'balcao-potes'], m: [[2, 4, 'mesa-familia'], [2, 5, 'cadeira', 'norte']], mais: ['armario-comida'], ...mais,
});
const latrina = (w: number, piso: Piso = LADRILHO_AZUL): Sala => ({ nome: 'latrina', w, piso, n: ['latrina', 'pilha-toalhas'], m: [[2, 3, 'banco-banho']] });
const sala = (w: number, piso: Piso, mais: Partial<Sala> = {}): Sala => ({
  nome: 'sala', w, piso, n: ['janela-arco', 'vaso-grande', 2, 'larario'], m: [[2, 3, 'mesa'], [2, 4, 'banco', 'norte'], [2, 2, 'tapete']], ...mais,
});

const bau = (M: Montada, k: number, comodo: string, tipo: TipoMovel, titulo: string, cima: [string, string, string], fundo: [string, string, string]) =>
  M.abre(M.achar(k, comodo, tipo), { titulo, tipo: 'bau', partes: [
    { nome: 'em cima', itens: [{ nome: cima[0], icone: cima[1], texto: cima[2] }] },
    { nome: 'no fundo', itens: [{ nome: fundo[0], icone: fundo[1], texto: fundo[2] }] },
  ] });

// ================================================================ O PESQUEIRO (a vila dos pescadores)

// ---- a remendeira (a Marta): a sala das redes na frente, a casa atrás
const MARTA = casa({
  id: 'pesq-remendeira', nome: 'a casa da remendeira', parede: '#d8ccb0', paredeEstilo: 'madeira', W: 31, dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala das redes', w: 14, piso: TABUA_BARCO, mais: ['cesto-redes', 'boias', 'rolos-corda', 'boia-cortica'], n: ['redes-na-parede', 'redes-na-parede', 2, 'boias', 'lamparina-pendurada', 2, 'redes-na-parede'], s: ['cesto-redes', 6, 'rolos-corda'], m: [[3, 3, 'bastidor-rede'], [3, 4, 'banco', 'norte'], [9, 3, 'bastidor-rede']] },
    { nome: 'depósito das boias', w: 9, piso: TERRA_AREIA, n: ['boias', 'rolos-corda', 'cesto-redes'], m: [[3, 3, 'barril']] },
  ],
  fundo: [cozinha(8, LADRILHO), sala(8, MOSAICO_AGUA), quarto('quarto da Marta', 8, TABUA), latrina(8)],
});
const CASA_MARTA = pronta(MARTA, [0, 'quarto da Marta', 'cama'], [0, 'sala das redes', 'banco'], [
  MARTA.olhe(MARTA.achar(0, 'sala das redes', 'bastidor-rede'), 'A rede no bastidor tem um buraco do tamanho de um barco. A Marta diz que foi um peixe. O Lino diz que foi a Marta, dormindo em cima.'),
  MARTA.olhe(MARTA.achar(0, 'depósito das boias', 'barril'), 'Boias de cortiça, cada uma com uma cor. Pela cor, a Marta sabe de quem é cada rede no rio, mesmo de longe.'),
  MARTA.olhe(MARTA.achar(0, 'sala', 'mesa'), 'Na mesa da Marta, a agulha de osso e um novelo de linha grossa. Ela remenda rede de dia e meia de neto de noite.'),
  bau(MARTA, 0, 'quarto da Marta', 'bau-remendado', 'O baú da Marta', ['Agulha do pai', 'chave', 'A agulha de remendar do pai dela, de osso de baleia. Ninguém no Pesqueiro sabe de onde veio a baleia.'], ['Nó de marinheiro', 'corda', 'Um nó tão bonito que ela nunca teve coragem de desmanchar. O marido fez antes de ir para o mar.']),
]);

// ---- o das iscas (o Bruno): a loja das iscas e a sala das minhocas
const BRUNO = casa({
  id: 'pesq-iscas', nome: 'a casa das iscas', parede: '#c8b890', paredeEstilo: 'madeira', W: 30, dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'loja das iscas', w: 12, piso: PEDRA_RIO, mais: ['caixa-iscas', 'balde-agua', 'cesto-peixe', 'barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['caixa-iscas', 'anzois-na-parede', 'balde-agua', 2, 'placa-precos'], s: ['banco-espera', 4, 'caixa-iscas'], m: [[4, 2, 'balcao']] },
    { nome: 'sala das minhocas', w: 10, piso: TERRA_ESCURA, mais: ['balde-agua', 'caixa-iscas', 'cesto-cogumelos', 'barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['caixa-iscas', 'caixa-iscas', 2, 'balde-agua'], m: [[3, 2, 'mesa-oficina'], [3, 3, 'banco', 'norte']] },
  ],
  fundo: [quarto('quarto do Bruno', 7, TABUA_ESCURA, 'cama', 'bau-viajante'), cozinha(8, LADRILHO_CLARO), latrina(7), sala(7, MOSAICO)],
});
const CASA_BRUNO = pronta(BRUNO, [0, 'quarto do Bruno', 'cama'], [0, 'sala das minhocas', 'banco'], [
  BRUNO.olhe(BRUNO.achar(0, 'loja das iscas', 'balcao'), 'Minhoca, camarão e pão molhado. Uma plaquinha: "ISCA BOA PEGA PEIXE. ISCA RUIM PEGA O LINO". O Lino jura que nunca mordeu isca nenhuma.'),
  BRUNO.olhe(BRUNO.achar(0, 'sala das minhocas', 'mesa-oficina'), 'Caixas de terra molhada, cheias de minhoca. O Bruno dá nome para as maiores. A mais velha se chama Senadora.'),
  BRUNO.olhe(BRUNO.achar(0, 'cozinha', 'mesa-familia'), 'Na cozinha do Bruno, ninguém come camarão. Ele diz que é falta de respeito com os colegas de trabalho.'),
  bau(BRUNO, 0, 'quarto do Bruno', 'bau-viajante', 'O baú do Bruno', ['Anzol de ouro', 'moeda', 'Um anzol dourado, pequeno, que nunca pegou nada. Ele diz que é para o dia do peixe certo.'], ['Bilhete torto', 'pagina', '"Bruno, a Lei proibiu pescar perguntando. Pode pescar calado." Ele pesca cantando.']),
]);

// ---- a cabana do Lino: a sala dos anzóis, a casa e o sótão com o que o rio traz
const LINO = casa({
  id: 'pesq-lino', nome: 'a cabana do Lino', parede: '#b8ac90', paredeEstilo: 'madeira', W: 31, dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala dos anzóis', w: 13, piso: TABUA_VELHA, mais: ['cesto-peixe', 'rolos-corda', 'balde-agua', 'caixa-iscas', 'barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['anzois-na-parede', 'remos-na-parede', 2, 'peixe-seco-na-parede', 'lamparina-pendurada'], s: ['cesto-peixe', 5, 'balde-agua'], m: [[3, 3, 'mesa-oficina'], [3, 4, 'banco', 'norte'], [9, 3, 'cesto-redes']] },
    { nome: 'sala do barco', w: 9, piso: TERRA_AREIA, n: ['remos-na-parede', 'rolos-corda'], m: [[2, 3, 'barco-quebrado']] },
  ],
  fundo: [sala(8, TABUA_AZUL), cozinha(7, LADRILHO), quarto('quarto do Lino', 7, TABUA_ESCURA, 'cama-pescador'), latrina(8)],
  outro: { nome: 'o sótão do que o rio traz', nivel: 1, d: 7, escadaEm: 'sala', dx: 6, comodos: [{ nome: 'sótão das páginas', w: 12, piso: TABUA_VELHA, n: ['varal-roupa', 'caixas-velhas', 2, 'balde-goteira'], m: [[4, 3, 'mesa'], [4, 4, 'banco', 'norte']] }, { nome: 'sótão das coisas do rio', w: 9, piso: TABUA_VELHA, m: [[3, 3, 'caixas-velhas']] }] },
});
const CASA_LINO = pronta(LINO, [0, 'quarto do Lino', 'cama-pescador'], [0, 'sala dos anzóis', 'banco'], [
  LINO.olhe(LINO.achar(0, 'sala dos anzóis', 'mesa-oficina'), 'Os anzóis do Lino, do menor ao maior. O maior é do tamanho de uma mão. Ele diz que é para o peixe que comeu a âncora do Nereu.'),
  LINO.olhe(LINO.achar(0, 'sala do barco', 'barco-quebrado'), 'Um barquinho velho, de casco furado, com um nome quase apagado na proa. Dá para ler só a primeira letra: H.'),
  LINO.olhe(LINO.achar(1, 'sótão das páginas', 'mesa'), 'No varal do sótão, páginas de livro secando, presas com pregador de roupa. O rio traz, o Lino seca, e a Nona leva para alguém que sabe ler bem.'),
  LINO.olhe(LINO.achar(0, 'quarto do Lino', 'braseiro'), 'Do lado da cama, uma tábua velha com riscos: um risco por peixe grande. São tantos que o Lino começou a riscar a parede também.'),
  bau(LINO, 0, 'quarto do Lino', 'bau-remendado', 'O baú do Lino', ['Chapéu de palha', 'capa', 'O chapéu de festa do Lino. É igual ao de todo dia, só que sem furo.'], ['Concha do mar', 'pedra', 'Uma concha grande, de Óstia. Ele nunca foi ao mar. A filha mandou, numa caixa, junto com um peixe salgado.']),
]);

// ---- o abrigo dos barqueiros: quem desce e sobe o rio dorme aqui
const BARQUEIROS = casa({
  id: 'pesq-barqueiros', nome: 'o abrigo dos barqueiros', parede: '#cfc2a4', paredeEstilo: 'madeira', W: 32, dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala dos remos', w: 12, piso: TABUA_BARCO, mais: ['rolos-corda', 'boia-cortica', 'barril', 'barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['remos-na-parede', 'remos-na-parede', 2, 'mapa-mar', 'lamparina-pendurada'], s: ['banco-espera', 4, 'barril'], m: [[4, 3, 'mesa-barqueiro'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte']] },
    { nome: 'sala das cordas', w: 10, piso: TERRA, mais: ['barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['rolos-corda', 'rolos-corda', 'boias'], m: [[3, 3, 'barril']] },
  ],
  fundo: [{ nome: 'quarto dos barqueiros', w: 12, piso: TABUA, n: ['cama-palha', 1, 'cama-palha', 1, 'cama-palha'], s: ['bau-viajante', 'cesto-roupa'], m: [[5, 4, 'mesa']] }, cozinha(7, LADRILHO_CLARO), latrina(8), sala(9, PEDRA_RIO, { mais: ['mesa-xadrez'] })],
});
const CASA_BARQUEIROS = pronta(BARQUEIROS, [0, 'quarto dos barqueiros', 'cama-palha'], [0, 'sala dos remos', 'banco'], [
  BARQUEIROS.olhe(BARQUEIROS.achar(0, 'sala dos remos', 'mesa-barqueiro'), 'Na mesa, o mapa do Caminho dos Barqueiros: do Pesqueiro até Óstia, com cada pedra do rio marcada. Uma pedra tem um nome: "A QUE COME BARCO".'),
  BARQUEIROS.olhe(BARQUEIROS.achar(0, 'quarto dos barqueiros', 'mesa'), 'Três camas de palha. Quem chega tarde dorme na do meio, que range. Quem chega cedo escolhe.'),
  BARQUEIROS.olhe(BARQUEIROS.achar(0, 'sala das cordas', 'barril'), 'Um barril de água doce com uma concha pendurada. Riscado na tampa: "BEBE E DEIXA CHEIO PARA O PRÓXIMO".'),
  bau(BARQUEIROS, 0, 'quarto dos barqueiros', 'bau-viajante', 'O baú dos barqueiros', ['Lanterna de barco', 'lanterna', 'A lanterna que vai na proa de noite. Quem leva, devolve. Está escrito em três línguas.'], ['Caderno dos recados', 'livro', 'Recados de barqueiro para barqueiro: "pedra nova depois da ilha", "o guarda da ponte dorme de tarde", "obrigado pelo pão".']),
]);

// ---- o defumadouro da Cássia: a sala da fumaça e o depósito do peixe seco
const CASSIA = casa({
  id: 'pesq-defumadouro', nome: 'o defumadouro', parede: '#8a7a68', paredeEstilo: 'pedra', W: 32, dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala da fumaça', w: 15, piso: TERRA_ESCURA, mais: ['pilha-lenha', 'cesto-peixe', 'balde-agua', 'barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['peixes-pendurados', 'peixes-pendurados', 2, 'pilha-lenha', 'peixe-seco-na-parede'], s: ['pilha-lenha', 6, 'cesto-peixe'], m: [[4, 4, 'forno-pedra'], [10, 4, 'mesa-peixe']] },
    { nome: 'depósito do peixe seco', w: 10, piso: PEDRA, mais: ['cesto-peixe', 'barril', 'sacos-grao'], n: ['peixes-pendurados', 'cesto-peixe', 'barril'], m: [[3, 4, 'barril']] },
  ],
  fundo: [quarto('quarto da Cássia', 8, TABUA_MEL, 'cama-grande'), cozinha(9, LADRILHO), sala(7, XADREZ_PEIXE), latrina(8, LADRILHO_VERDE)],
});
const CASA_CASSIA = pronta(CASSIA, [0, 'quarto da Cássia', 'cama-grande'], [0, 'sala', 'banco'], [
  CASSIA.olhe(CASSIA.achar(0, 'sala da fumaça', 'forno-pedra'), 'O forno da fumaça nunca apaga. A Cássia queima lenha de oliveira, devagar, e o peixe fica dourado em três dias. Ela diz que pressa estraga peixe e gente.'),
  CASSIA.olhe(CASSIA.achar(0, 'depósito do peixe seco', 'barril'), 'Peixe seco em pilhas, amarrado com palha. Vai de barco para Óstia e de lá para o mar inteiro. Cada pacote leva um nó diferente: é a assinatura da Cássia.'),
  CASSIA.olhe(CASSIA.achar(0, 'cozinha', 'mesa-familia'), 'Na cozinha, a única coisa que não cheira a fumaça é o pote de mel. A Cássia esconde atrás das panelas. Todo mundo sabe onde fica.'),
  bau(CASSIA, 0, 'quarto da Cássia', 'bau-remendado', 'O baú da Cássia', ['Avental de festa', 'capa', 'Um avental bordado com peixinhos. Ela usou uma vez, no casamento da filha. Ficou cheirando a fumaça do mesmo jeito.'], ['Receita escondida', 'pagina', 'A receita do peixe da avó, escrita por cima de uma página da Lei. "A Lei serve para alguma coisa", diz a Cássia.']),
]);

// ---- a salga: o peixe vira conserva (a banca na frente e os potes de garum atrás)
const SALGA = casa({
  id: 'pesq-salga', nome: 'a salga do peixe', parede: '#d8d0bc', paredeEstilo: 'reboco', W: 30, dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'banca da salga', w: 11, piso: XADREZ_PEIXE, mais: ['cesto-peixe', 'balde-agua', 'sacos-grao'], n: ['balcao-peixe', 1, 'peixes-pendurados', 1, 'balcao-peixe'], s: ['banco-espera', 7, 'cesto-peixe'], m: [[3, 3, 'mesa-peixe']] },
    { nome: 'sala do sal', w: 11, piso: PEDRA_MAR, mais: ['sacos-grao', 'anforas-garum', 'barril', 'barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['sacos-grao', 'sacos-grao', 2, 'anforas-garum', 'anforas-garum'], m: [[4, 3, 'tanque-agua']] },
  ],
  fundo: [cozinha(8, LADRILHO_CLARO), quarto('quarto do salgador', 8, TABUA), latrina(8), sala(7, TABUA_CLARA)],
});
const CASA_SALGA = pronta(SALGA, [0, 'quarto do salgador', 'cama'], [0, 'sala', 'banco'], [
  SALGA.olhe(SALGA.achar(0, 'banca da salga', 'mesa-peixe'), 'Sardinha no sal, em camadas: uma de peixe, uma de sal, uma de peixe. O salgador conta em voz alta. Se alguém fala junto, ele perde a conta e começa de novo.'),
  SALGA.olhe(SALGA.achar(0, 'sala do sal', 'tanque-agua'), 'O tanque da salmoura. Tão salgado que um ovo boia. O salgador mostra para as crianças, e as crianças trazem ovos de casa escondido.'),
  SALGA.olhe(SALGA.achar(0, 'cozinha', 'mesa-familia'), 'Os potes de garum, o molho de peixe que vai para Roma inteira. Até o Palatino come. Só não sabe que vem daqui.'),
  bau(SALGA, 0, 'quarto do salgador', 'bau-remendado', 'O baú do salgador', ['Concha de medir', 'pedra', 'A concha de medir o sal. Uma concha cheia por cesto, nem mais, nem menos.'], ['Moeda de sal', 'moeda', 'Antigamente pagavam o soldado com sal. O avô do salgador guardou o último pagamento. É um saquinho de sal, duro como pedra.']),
]);

// ---- a família Cardo: a casa de uma família de pescadores (o pai no rio, a mãe na banca, três filhos)
const CARDO = casa({
  id: 'pesq-cardo', nome: 'a casa dos Cardo', parede: '#d4c4a0', paredeEstilo: 'reboco', W: 31, dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala de entrada', w: 10, piso: TABUA_CLARA, mais: ['cesto-redes', 'remos-na-parede', 'vaso-grande', 'barril', 'rolos-corda', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco'], n: ['remos-na-parede', 'cesto-redes', 2, 'lamparina-pendurada'], s: ['banco-espera', 3, 'vaso-grande'], m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte']] },
    { nome: 'sala de jantar', w: 12, piso: MOSAICO_VERDE, n: ['larario', 2, 'janela-arco'], m: [[4, 3, 'mesa-comprida'], [4, 2, 'banco-comprido', 'sul'], [4, 4, 'banco-comprido', 'norte']] },
  ],
  fundo: [quarto('quarto dos pais', 9, TABUA_MEL, 'cama-grande'), { nome: 'quarto das crianças', w: 9, piso: TABUA, n: ['cama-crianca', 1, 'cama-crianca', 1, 'cama-crianca'], s: ['bau-viajante', 'cesto-brinquedos'], m: [[4, 4, 'cavalinho-pau']] }, cozinha(7, LADRILHO), latrina(8)],
});
const CASA_CARDO = pronta(CARDO, [0, 'quarto dos pais', 'cama-grande'], [0, 'sala de entrada', 'banco'], [
  CARDO.olhe(CARDO.achar(0, 'sala de jantar', 'mesa-comprida'), 'A mesa dos Cardo tem cinco lugares e seis banquinhos. O sexto é para quem chegar. Sempre chega alguém.'),
  CARDO.olhe(CARDO.achar(0, 'quarto das crianças', 'cavalinho-pau'), 'Três camas pequenas e um cavalinho de pau sem rabo. O rabo virou isca. Ninguém confessa quem foi.'),
  CARDO.olhe(CARDO.achar(0, 'sala de entrada', 'mesa'), 'Na parede, a altura de cada filho riscada com carvão, todo ano. O mais novo fica na ponta do pé para passar o irmão.'),
  bau(CARDO, 0, 'quarto das crianças', 'bau-viajante', 'O baú das crianças', ['Barquinho de casca', 'barco', 'Um barquinho feito de casca de pinheiro, com vela de folha. Já desceu o rio até a ilha e voltou no bolso de um barqueiro.'], ['Pedrinhas do rio', 'pedra', 'Dez pedrinhas lisas. Cada uma pula na água um número de vezes. A campeã pula sete.']),
]);

/** O que ainda cabe nas salas de ofício, encostado (para não ficar sala vazia). */
/** O que ainda cabe nas salas de morar. */
const MAIS_CASA: TipoMovel[] = ['cadeira', 'banco', 'caixas-velhas', 'vaso-oliveira', 'cesto-flores', 'cadeira'];
const MAIS_OFICIO: TipoMovel[] = ['barril', 'caixas-velhas', 'sacos-grao', 'tabuas-empilhadas', 'banco', 'rolos-corda'];

// ================================================================ A MARGEM VELHA (as ruas tortas da Roma de antes)

// ---- as lavadeiras (a Gésia e a Fábia, duas irmãs): as tinas na frente, a sala de passar do lado
const LAVA = casa({
  id: 'mv-lavadeiras', nome: 'a casa das lavadeiras', W: 31, parede: '#e4dccc', paredeEstilo: 'reboco', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala das tinas', w: 15, piso: PEDRA_RIO, mais: ['balde-agua', 'cesto-roupa', 'sabao-cinza', ...MAIS_OFICIO], n: ['tanque-lavar', 1, 'tanque-lavar', 2, 'varal-roupa'], m: [[4, 4, 'tina-azul'], [9, 4, 'tina-azul']] },
    { nome: 'sala de passar', w: 12, piso: TABUA_CLARA, mais: ['cesto-roupa', 'pilha-toalhas', ...MAIS_OFICIO], n: ['prensa-roupa', 2, 'panos-secando'], m: [[3, 3, 'mesa-costura'], [3, 4, 'banco', 'norte']] },
  ],
  fundo: [quarto('quarto da Gésia', 8, TABUA), quarto('quarto da Fábia', 8, TABUA_MEL, 'cama', 'bau-viajante'), cozinha(8, LADRILHO), latrina(7)],
});
const CASA_LAVA = pronta(LAVA, [0, 'quarto da Gésia', 'cama'], [0, 'sala de passar', 'banco'], [
  LAVA.olhe(LAVA.achar(0, 'sala das tinas', 'tanque-lavar'), 'Dois tanques de pedra, um para a roupa clara e outro para a escura. A Gésia diz que misturar é coisa de quem nunca lavou nada.'),
  LAVA.olhe(LAVA.achar(0, 'sala de passar', 'prensa-roupa'), 'A prensa de alisar roupa: põe o pano, gira o parafuso, espera. Sai liso como lajota. A Fábia usa para alisar carta também.'),
  LAVA.olhe(LAVA.achar(0, 'sala das tinas', 'tina-azul'), 'Na tina, uma túnica de senador de molho. Tem uma mancha de vinho que já resistiu a três lavagens e a um pedido de desculpas.'),
  bau(LAVA, 0, 'quarto da Fábia', 'bau-viajante', 'O baú da Fábia', ['Botões achados', 'moeda', 'Botões que ficaram nos bolsos dos outros. Ela devolve quando o dono pergunta. Ninguém nunca pergunta.'], ['Fita azul', 'capa', 'A fita do cabelo da mãe. A Gésia acha que está perdida. A Fábia não conta.']),
]);

// ---- o contador de histórias (o velho Opímio): a sala das histórias e a dos mapas velhos
const OPIMIO = casa({
  id: 'mv-contador', nome: 'a casa do contador de histórias', W: 30, parede: '#d8c8a8', paredeEstilo: 'reboco', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala das histórias', w: 15, piso: MOSAICO, mais: ['pilha-almofadas', 'castical', 'vaso-grande', ...MAIS_OFICIO], n: ['afresco', 2, 'larario', 2, 'janela-arco'], m: [[3, 2, 'banco-comprido', 'sul'], [3, 5, 'banco-comprido', 'norte'], [10, 3, 'cadeira-balanco']] },
    { nome: 'sala dos mapas velhos', w: 11, piso: TABUA_ESCURA, mais: ['livros-chao', 'caixote-livros', ...MAIS_OFICIO], n: ['estante', 2, 'pilha-mapas'], m: [[3, 3, 'mesa-mapa']] },
  ],
  fundo: [quarto('quarto do Opímio', 8, TABUA_VELHA, 'cama', 'caixa-lembrancas'), cozinha(8, LADRILHO_CLARO), sala(7, TABUA_MEL, { mais: ['mesa-xadrez'] }), latrina(7)],
});
const CASA_OPIMIO = pronta(OPIMIO, [0, 'quarto do Opímio', 'cama'], [0, 'sala das histórias', 'banco-comprido'], [
  OPIMIO.olhe(OPIMIO.achar(0, 'sala das histórias', 'cadeira-balanco'), 'A cadeira do Opímio. De noite, as crianças da Margem sentam nos bancos e ele conta da Roma de antes, quando todo mundo podia perguntar o que quisesse.'),
  OPIMIO.olhe(OPIMIO.achar(0, 'sala dos mapas velhos', 'mesa-mapa'), 'Um mapa da cidade de antes das torres. A Margem Velha está igualzinha. O resto da cidade, o Opímio não reconhece mais.'),
  OPIMIO.olhe(OPIMIO.achar(0, 'sala dos mapas velhos', 'estante'), 'Rolos com histórias que ele mesmo escreveu. Uma se chama "O peixe que perguntava". A Lei mandou recolher. Ele fez outra cópia.'),
  bau(OPIMIO, 0, 'quarto do Opímio', 'caixa-lembrancas', 'A caixa de lembranças do Opímio', ['Coroa de louro', 'coroa', 'Uma coroa seca de louro, de um concurso de contar histórias. Ele ganhou. O outro contador era o próprio irmão.'], ['Pergunta guardada', 'pagina', 'Um papelzinho dobrado: "Por que o rio corre para o mar e não o contrário?". Ele diz que a resposta ainda não chegou.']),
]);

// ---- a fiandeira (a Rufina): o tear na frente, a lã do lado
const RUFINA = casa({
  id: 'mv-fiandeira', nome: 'a casa da fiandeira', W: 31, parede: '#cfc0a0', paredeEstilo: 'madeira', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala do tear', w: 15, piso: TABUA_MEL, mais: ['novelos', 'rolos-fio', 'cesto-roupa', ...MAIS_OFICIO], n: ['tecidos-coloridos', 2, 'panos-na-parede', 2, 'janela-arco'], m: [[3, 3, 'tear'], [10, 3, 'roca'], [10, 4, 'banco', 'norte']] },
    { nome: 'sala da lã', w: 11, piso: PALHA, mais: ['novelos', 'cesto-roupa', ...MAIS_OFICIO], n: ['rolos-fio', 'novelos', 2, 'tecidos-coloridos'], m: [[3, 3, 'mesa-costura']] },
  ],
  fundo: [quarto('quarto da Rufina', 8, TABUA), cozinha(8, LADRILHO_VERDE), sala(7, MOSAICO_VERDE), latrina(7)],
});
const CASA_RUFINA = pronta(RUFINA, [0, 'quarto da Rufina', 'cama'], [0, 'sala do tear', 'banco'], [
  RUFINA.olhe(RUFINA.achar(0, 'sala do tear', 'tear'), 'No tear, um pano comprido com o desenho do rio: cada barco que passa na janela, a Rufina tece um barquinho. Já são quarenta e dois.'),
  RUFINA.olhe(RUFINA.achar(0, 'sala do tear', 'roca'), 'A roca gira e o fio sai fino como cabelo. A Rufina fia de olho fechado. Diz que a mão sabe mais que o olho.'),
  RUFINA.olhe(RUFINA.achar(0, 'sala da lã', 'mesa-costura'), 'Lã tingida de cores que não têm nome. A Rufina deu nome a todas: "azul de segunda-feira", "verde de chuva", "vermelho de briga".'),
  bau(RUFINA, 0, 'quarto da Rufina', 'bau-remendado', 'O baú da Rufina', ['Fuso de criança', 'peca', 'O primeiro fuso dela, pequenininho. A avó deu quando ela tinha cinco anos. Ainda gira.'], ['Pano de casamento', 'capa', 'Um pano bordado que ela está fazendo há doze anos. Para o casamento de quem? Ela sorri e não responde.']),
]);

// ---- a aguadeira (a Clódia): os jarros na frente, as cordas do poço do lado
const CLODIA = casa({
  id: 'mv-aguadeiro', nome: 'a casa da aguadeira', W: 31, parede: '#d0d8d4', paredeEstilo: 'reboco', dFrente: 8, dFundo: 12,
  frente: [
    { nome: 'sala dos jarros', w: 14, piso: LADRILHO_AZUL, mais: ['balde-agua', 'jarros-agua-flor', 'vaso-grande', ...MAIS_OFICIO], n: ['ferramentas-aguadeiro', 2, 'jarros-agua-flor', 'balde-agua'], m: [[4, 3, 'tanque-agua'], [10, 3, 'medidor-agua']] },
    { nome: 'depósito das cordas do poço', w: 12, piso: TERRA, mais: ['rolos-corda', 'balde-agua', ...MAIS_OFICIO], n: ['rolos-corda', 'rolos-corda', 2, 'balde-goteira'], m: [[3, 3, 'barril']] },
  ],
  fundo: [quarto('quarto da Clódia', 8, TABUA_CLARA), cozinha(8, LADRILHO), sala(7, MOSAICO_AGUA), latrina(7)],
});
const CASA_CLODIA = pronta(CLODIA, [0, 'quarto da Clódia', 'cama'], [0, 'sala', 'banco'], [
  CLODIA.olhe(CLODIA.achar(0, 'sala dos jarros', 'tanque-agua'), 'Água do poço do largo, limpinha. A Clódia leva de porta em porta para quem não pode buscar: a Avó Prisca, a parteira, o Opímio.'),
  CLODIA.olhe(CLODIA.achar(0, 'sala dos jarros', 'medidor-agua'), 'Um medidor de água com riscos. A Clódia sabe quanto cada casa da Margem bebe por dia. A taberna bebe pouca água. Muito pouca.'),
  CLODIA.olhe(CLODIA.achar(0, 'depósito das cordas do poço', 'barril'), 'Cordas de poço, todas com nó na ponta. Quando uma corda arrebenta, a Clódia guarda o pedaço. Diz que corda velha ainda amarra muita coisa.'),
  bau(CLODIA, 0, 'quarto da Clódia', 'bau-remendado', 'O baú da Clódia', ['Balde de criança', 'gota', 'Um baldinho de madeira. Foi com ele que ela começou a carregar água, aos sete anos.'], ['Moeda do fundo do poço', 'moeda', 'Uma moeda muito velha que subiu no balde. Alguém jogou para fazer um pedido. A Clódia guarda, para o pedido não se perder.']),
]);

// ---- o hortelão (o Silvano): as sementes na frente, os legumes do lado
const SILVANO = casa({
  id: 'mv-hortelao', nome: 'a casa do hortelão', W: 30, parede: '#c8c09c', paredeEstilo: 'madeira', dFrente: 9, dFundo: 11,
  frente: [
    { nome: 'sala das sementes', w: 14, piso: TERRA, mais: ['vasos-mudas', 'regador-mudas', 'cesto-legumes', ...MAIS_OFICIO], n: ['ferramentas-jardim', 2, 'sementes-saquinhos', 'ramos-secando'], m: [[3, 3, 'mesa-oficina'], [3, 4, 'banco', 'norte'], [9, 4, 'vasos-mudas']] },
    { nome: 'depósito dos legumes', w: 12, piso: TERRA_ESCURA, mais: ['cesto-legumes', 'sacos-grao', ...MAIS_OFICIO], n: ['cesto-legumes', 'cesto-legumes', 2, 'raizes-penduradas'], m: [[3, 3, 'barril']] },
  ],
  fundo: [quarto('quarto do Silvano', 8, TABUA_ESCURA, 'cama-palha'), cozinha(8, LADRILHO_VERDE), sala(7, PEDRA), latrina(7)],
});
const CASA_SILVANO = pronta(SILVANO, [0, 'quarto do Silvano', 'cama-palha'], [0, 'sala das sementes', 'banco'], [
  SILVANO.olhe(SILVANO.achar(0, 'sala das sementes', 'mesa-oficina'), 'Saquinhos de semente, cada um com o nome de quem deu. A horta da Margem morreu num verão seco. O Silvano está plantando de novo, canteiro por canteiro.'),
  SILVANO.olhe(SILVANO.achar(0, 'depósito dos legumes', 'barril'), 'Nabo, alho, couve. Pouca coisa ainda. O Silvano diz que a primeira couve da horta nova vai para o Lino, que deu a água do rio.'),
  SILVANO.olhe(SILVANO.achar(0, 'sala das sementes', 'vasos-mudas'), 'Mudas de figueira em vasinhos. Quando crescerem, vão para a beira do rio, para dar sombra às lavadeiras.'),
  bau(SILVANO, 0, 'quarto do Silvano', 'bau-remendado', 'O baú do Silvano', ['Semente de oliveira', 'folha', 'Um caroço de azeitona da oliveira mais velha de Roma. Ele está esperando o lugar certo para plantar.'], ['Chapéu de sol', 'capa', 'Um chapéu de palha enorme. Na horta, ele parece um cogumelo andando.']),
]);

// ---- a parteira (a Plácida): as ervas na frente, o quarto do parto do lado
const PLACIDA = casa({
  id: 'mv-parteira', nome: 'a casa da parteira', W: 31, parede: '#e0d4c0', paredeEstilo: 'reboco', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala das ervas', w: 14, piso: LADRILHO_CLARO, mais: ['cesto-ervas', 'frascos-remedio', 'potes-ervas', ...MAIS_OFICIO], n: ['ervas-penduradas', 2, 'prateleira-unguentos', 'ervas-secas'], m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [9, 3, 'pilao-ervas']] },
    { nome: 'quarto do parto', w: 13, piso: TABUA_CLARA, mais: ['pilha-toalhas', 'balde-agua', 'castical', ...MAIS_OFICIO], n: ['leito-cura', 2, 'bercinho'], m: [[4, 4, 'bacia-curas']] },
  ],
  fundo: [quarto('quarto da Plácida', 8, TABUA_MEL), cozinha(8, LADRILHO), sala(7, MOSAICO_VERDE), latrina(7)],
});
const CASA_PLACIDA = pronta(PLACIDA, [0, 'quarto da Plácida', 'cama'], [0, 'sala das ervas', 'banco'], [
  PLACIDA.olhe(PLACIDA.achar(0, 'sala das ervas', 'pilao-ervas'), 'Camomila, hortelã, arruda. A Plácida mói as ervas e cheira antes de usar. Diz que erva boa tem cheiro de manhã.'),
  PLACIDA.olhe(PLACIDA.achar(0, 'quarto do parto', 'bercinho'), 'Um bercinho de vime, sempre pronto. Metade das crianças da Margem dormiu a primeira noite nele. A Plácida lembra o nome de todas.'),
  PLACIDA.olhe(PLACIDA.achar(0, 'sala das ervas', 'mesa'), 'Uma tabuinha com riscos: um para cada bebê que ela ajudou a nascer. Os riscos já dão a volta na tabuinha duas vezes.'),
  bau(PLACIDA, 0, 'quarto da Plácida', 'bau-remendado', 'O baú da Plácida', ['Sininho de prata', 'sino', 'Um sininho que ela toca quando o bebê nasce. Na Margem, todo mundo para e escuta.'], ['Carta de uma mãe', 'pagina', '"Plácida, o menino já anda. Fala seu nome antes do meu." Sem assinatura. Ela sabe de quem é.']),
]);

// ---- a carpintaria (o Aulo): a oficina na frente, o depósito das tábuas do lado
const AULO = casa({
  id: 'mv-carpintaria', nome: 'a carpintaria', W: 32, parede: '#b8a080', paredeEstilo: 'madeira', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'oficina do carpinteiro', w: 16, piso: TABUA_VELHA, mais: ['tabuas-empilhadas', 'caixa-parafusos', ...MAIS_OFICIO], n: ['serrotes-na-parede', 2, 'ferramentas-parede', 2, 'lamparina-pendurada'], m: [[3, 3, 'bancada-serra'], [10, 3, 'mesa-oficina'], [10, 4, 'banco', 'norte']] },
    { nome: 'depósito das tábuas', w: 12, piso: TERRA, mais: ['tabuas-empilhadas', ...MAIS_OFICIO], n: ['tabuas-curvas', 2, 'tabuas-empilhadas'], m: [[3, 3, 'escora-viga']] },
  ],
  fundo: [quarto('quarto do Aulo', 8, TABUA_ESCURA), cozinha(8, LADRILHO), sala(7, TABUA), latrina(7)],
});
const CASA_AULO = pronta(AULO, [0, 'quarto do Aulo', 'cama'], [0, 'oficina do carpinteiro', 'banco'], [
  AULO.olhe(AULO.achar(0, 'oficina do carpinteiro', 'bancada-serra'), 'Na bancada, a pá nova da roda do moinho, ainda sem lixar. O Aulo faz uma por mês: o rio come uma pá por mês.'),
  AULO.olhe(AULO.achar(0, 'depósito das tábuas', 'escora-viga'), 'Tábuas de carvalho do estaleiro velho, de barcos que não navegam mais. O Aulo diz que madeira de barco nunca esquece o rio: vira mesa, mas balança.'),
  AULO.olhe(AULO.achar(0, 'oficina do carpinteiro', 'mesa-oficina'), 'Um banquinho pela metade, pequeno. É para o Dino, o menino da rua de baixo, que vive sentando na pilha de tábuas.'),
  bau(AULO, 0, 'quarto do Aulo', 'bau-remendado', 'O baú do Aulo', ['Plaina do avô', 'engrenagem', 'Uma plaina de ferro, gasta de tanto uso. O cabo tem a marca dos dedos de três carpinteiros.'], ['Barquinho entalhado', 'barco', 'Um barquinho de madeira com uma vela de pano. O Aulo faz um por ano e solta no rio. Diz que um dia um chega ao mar.']),
]);

// ---- a família Vário (os pais, a avó do lado, cinco filhos): a casa maior da Margem
const VARIO = casa({
  id: 'mv-familia', nome: 'a casa dos Vário', W: 34, parede: '#d8c4a4', paredeEstilo: 'reboco', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala de jantar', w: 17, piso: MOSAICO, n: ['larario', 2, 'afresco', 2, 'janela-arco'], m: [[3, 3, 'mesa-comprida'], [3, 2, 'banco-comprido', 'sul'], [3, 4, 'banco-comprido', 'norte'], [12, 3, 'vaso-grande']] },
    { nome: 'sala das crianças', w: 13, piso: TABUA_CLARA, mais: ['cesto-brinquedos', 'boneca-pano', 'pilha-almofadas', 'banco', ...MAIS_CASA], n: ['prateleira-brinquedos', 2, 'quadrinhos-coliseu'], m: [[3, 3, 'cavalinho-pau']] },
  ],
  fundo: [quarto('quarto dos pais', 8, TABUA_MEL, 'cama-grande'), { nome: 'quarto dos meninos', w: 8, piso: TABUA, n: ['cama-crianca', 1, 'cama-crianca'], s: ['bau-viajante', 'cesto-roupa'], m: [[3, 4, 'boneco-corda']] }, { nome: 'quarto das meninas', w: 8, piso: TABUA_CLARA, n: ['cama-crianca', 1, 'cama-crianca', 1, 'cama-crianca'], s: ['bau-remendado', 'cesto-roupa'], m: [[3, 4, 'boneca-pano']] }, cozinha(7, LADRILHO)],
  liga: [['quarto das meninas', 'cozinha']],
  outro: { nome: 'o sótão dos Vário', nivel: 1, d: 7, escadaEm: 'quarto dos pais', dx: 6, comodos: [{ nome: 'sótão das roupas', w: 16, piso: TABUA_VELHA, mais: ['cesto-roupa', 'caixas-velhas', 'malas-viajantes'], n: ['varal-roupa', 2, 'varal-roupa'], m: [[5, 3, 'cesto-esquecidos']] }, { nome: 'latrina', w: 14, piso: LADRILHO_AZUL, n: ['latrina', 'pilha-toalhas'], m: [[2, 3, 'banco-banho']] }] },
});
const CASA_VARIO = pronta(VARIO, [0, 'quarto dos pais', 'cama-grande'], [0, 'sala de jantar', 'banco-comprido'], [
  VARIO.olhe(VARIO.achar(0, 'sala de jantar', 'mesa-comprida'), 'A mesa dos Vário tem nove lugares, e mesmo assim alguém come de pé. Hoje tem lentilha. Ontem também. Amanhã, dizem, peixe.'),
  VARIO.olhe(VARIO.achar(0, 'sala das crianças', 'cavalinho-pau'), 'O cavalinho de pau passou por cinco irmãos. Cada um pintou uma parte. Ele tem uma perna azul, uma verde e uma de cada cor.'),
  VARIO.olhe(VARIO.achar(0, 'quarto das meninas', 'boneca-pano'), 'Uma boneca de pano com um nome bordado: Pergunta. A menor dos Vário diz que ela pergunta de noite, baixinho, para a Lei não ouvir.'),
  VARIO.olhe(VARIO.achar(1, 'sótão das roupas', 'cesto-esquecidos'), 'No sótão, roupa que passou do maior para o menor. Uma túnica já foi de quatro irmãos. Está mais remendo do que túnica.'),
  bau(VARIO, 0, 'quarto dos meninos', 'bau-viajante', 'O baú dos meninos', ['Pião de madeira', 'peca', 'Um pião feito pelo Aulo, o carpinteiro. Roda tanto que o Dino diz que ele é mágico.'], ['Mapa do tesouro', 'mapa', 'Um mapa desenhado a carvão: um X embaixo da roda do moinho. Os meninos procuram há dois verões.']),
]);

// ---- o moinho do rio (o Ceto, o moleiro): a mó na frente, a farinha do lado
const CETO = casa({
  id: 'mv-moinho', nome: 'o moinho do rio', W: 32, parede: '#c8b898', paredeEstilo: 'pedra', dFrente: 9, dFundo: 11,
  frente: [
    { nome: 'sala da mó', w: 17, piso: PEDRA, mais: ['sacos-moinho', 'sacos-farinha', 'funil-trigo', ...MAIS_OFICIO], n: ['engrenagens-na-parede', 2, 'lamparina-pendurada'], m: [[4, 3, 'mo-grande'], [12, 3, 'peneira-grande']] },
    { nome: 'depósito da farinha', w: 11, piso: TABUA_CLARA, mais: ['sacos-farinha', 'sacos-grao', ...MAIS_OFICIO], n: ['sacos-farinha', 'sacos-farinha', 2, 'sacos-moinho'], m: [[3, 4, 'balanca-sacos']] },
  ],
  fundo: [quarto('quarto do Ceto', 8, TABUA_CLARA, 'cama', 'bau-remendado'), cozinha(8, LADRILHO_CLARO), sala(7, TABUA), latrina(7)],
});
const CASA_CETO = pronta(CETO, [0, 'quarto do Ceto', 'cama'], [0, 'sala', 'banco'], [
  CETO.olhe(CETO.achar(0, 'sala da mó', 'mo-grande'), 'A mó grande gira com a roda do rio. Quando a roda para, o Ceto sabe na hora: o silêncio no moinho faz mais barulho que a mó.'),
  CETO.olhe(CETO.achar(0, 'sala da mó', 'peneira-grande'), 'A peneira separa a farinha fina da grossa. A fina vai para a Túlia, no forno da Margem. A grossa vai para os porcos e para o Ceto.'),
  CETO.olhe(CETO.achar(0, 'depósito da farinha', 'balanca-sacos'), 'A balança dos sacos. Um saco de trigo vira quase um saco de farinha. O "quase" é o que o Ceto ganha.'),
  bau(CETO, 0, 'quarto do Ceto', 'bau-remendado', 'O baú do Ceto', ['Pá de roda velha', 'engrenagem', 'A primeira pá da roda, de quando o avô fez o moinho. Está gasta como um seixo de rio.'], ['Saquinho de farinha branca', 'saco', 'Farinha do trigo mais fino, guardada para o pão do casamento da filha. Ela tem quatro anos.']),
]);

// ---- o oleiro (o Fusco): a roda do barro na frente, o forno do lado
const FUSCO = casa({
  id: 'mv-oleiro', nome: 'a casa do oleiro', W: 32, parede: '#c89070', paredeEstilo: 'tijolo', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'oficina do barro', w: 15, piso: TERRA_AREIA, mais: ['vasos-secando', 'balde-agua', 'monte-argila', ...MAIS_OFICIO], n: ['prateleira-vasos', 2, 'vasos-secando', 'vasos-secando'], m: [[3, 3, 'roda-oleiro'], [10, 3, 'mesa-barro']] },
    { nome: 'sala do forno', w: 12, piso: TIJOLO_CHAO, mais: ['pilha-lenha', 'pratos-barro', ...MAIS_OFICIO], n: ['pratos-barro', 2, 'prateleira-vasos'], m: [[3, 3, 'forno-pequeno-barro']] },
  ],
  fundo: [quarto('quarto do Fusco', 8, TABUA), cozinha(8, LADRILHO), sala(7, LADRILHO_CLARO), latrina(7)],
});
const CASA_FUSCO = pronta(FUSCO, [0, 'quarto do Fusco', 'cama'], [0, 'sala', 'banco'], [
  FUSCO.olhe(FUSCO.achar(0, 'oficina do barro', 'roda-oleiro'), 'Na roda, um pote pela metade. O Fusco gira com o pé e alisa com a mão molhada. O barro vem da beira do rio, onde as lavadeiras não lavam.'),
  FUSCO.olhe(FUSCO.achar(0, 'sala do forno', 'forno-pequeno-barro'), 'O forno do barro. Um pote em cada dez racha no fogo. O Fusco cola os cacos e dá para as crianças usarem de barquinho.'),
  FUSCO.olhe(FUSCO.achar(0, 'oficina do barro', 'mesa-barro'), 'Cada pote do Fusco tem um peixinho riscado no fundo. É a marca dele. Tem pote dele até em Óstia, no armazém do porto.'),
  bau(FUSCO, 0, 'quarto do Fusco', 'bau-remendado', 'O baú do Fusco', ['Pote torto', 'barril', 'O primeiro pote que ele fez, todo torto. A mãe usou a vida inteira para guardar sal.'], ['Pegada de barro', 'mao', 'Uma plaquinha de barro com a mão de um bebê. A filha dele, que hoje mora em Óstia.']),
]);

// ---- a cesteira (a Víbia): o vime na frente, a loja dos cestos do lado
const VIBIA = casa({
  id: 'mv-cesteira', nome: 'a casa da cesteira', W: 32, parede: '#d4c494', paredeEstilo: 'madeira', dFrente: 9, dFundo: 11,
  frente: [
    { nome: 'sala do vime', w: 14, piso: PALHA, mais: ['feixes-vime', 'cestos-empilhados', 'balde-agua', ...MAIS_OFICIO], n: ['feixes-vime', 'feixes-vime', 2, 'cestos-empilhados'], m: [[3, 3, 'bancada-vime'], [3, 4, 'banco', 'norte']] },
    { nome: 'loja dos cestos', w: 12, piso: TABUA_CLARA, mais: ['cestos-empilhados', 'cesto-roupa', 'cesto-paes', ...MAIS_OFICIO], n: ['cestos-empilhados', 2, 'placa-precos'], m: [[3, 3, 'balcao']] },
  ],
  fundo: [quarto('quarto da Víbia', 8, TABUA_MEL), cozinha(8, LADRILHO_CLARO), sala(7, PALHA), latrina(7)],
});
const CASA_VIBIA = pronta(VIBIA, [0, 'quarto da Víbia', 'cama'], [0, 'sala do vime', 'banco'], [
  VIBIA.olhe(VIBIA.achar(0, 'sala do vime', 'bancada-vime'), 'O vime de molho fica mole como fita. A Víbia trança rápido, cantando. Cada música dá um cesto: as longas dão cesto de roupa, as curtas dão cesto de pão.'),
  VIBIA.olhe(VIBIA.achar(0, 'loja dos cestos', 'balcao'), 'Os cestos da Víbia vão para o Pesqueiro, para o peixe, e para o forno da Túlia, para o pão. Um cesto dela dura mais que o dono.'),
  VIBIA.olhe(VIBIA.achar(0, 'sala', 'mesa'), 'Um cesto com tampa e cadeado de vime. A Víbia diz que é para guardar segredo. Dentro, só tem mais vime.'),
  bau(VIBIA, 0, 'quarto da Víbia', 'bau-remendado', 'O baú da Víbia', ['Cestinho de noiva', 'presente', 'Um cestinho trançado com fita vermelha. Ela fez para o próprio casamento. Usou para levar flores e trazer pão.'], ['Faca de vime', 'chave', 'A faca curvada de cortar vime, presente de um cesteiro da Baixada, que aprendeu com ela.']),
]);

// ---- a Avó Prisca (a mais velha da Margem): a sala da avó e a dos netos que vêm de visita
const PRISCA = casa({
  id: 'mv-avo-prisca', nome: 'a casa da Avó Prisca', W: 31, parede: '#e0c8b0', paredeEstilo: 'reboco', dFrente: 9, dFundo: 11,
  frente: [
    { nome: 'sala da avó', w: 15, piso: MOSAICO_AGUA, mais: ['pilha-almofadas', 'vaso-girassol', 'castical', 'banco', ...MAIS_CASA], n: ['retrato-livia', 2, 'larario', 2, 'janela-arco'], m: [[3, 3, 'cadeira-balanco'], [9, 3, 'mesa-chas'], [9, 4, 'banco', 'norte']] },
    { nome: 'sala dos netos', w: 12, piso: TABUA_CLARA, mais: ['cesto-brinquedos', 'pilha-almofadas', 'banco', ...MAIS_CASA], n: ['prateleira-brinquedos', 2, 'quadrinhos-coliseu'], m: [[3, 4, 'boneca-pano']] },
  ],
  fundo: [quarto('quarto da Prisca', 8, TABUA_MEL, 'cama-florida'), cozinha(8, LADRILHO), sala(7, MOSAICO), latrina(7)],
});
const CASA_PRISCA = pronta(PRISCA, [0, 'quarto da Prisca', 'cama-florida'], [0, 'sala da avó', 'banco'], [
  PRISCA.olhe(PRISCA.achar(0, 'sala da avó', 'cadeira-balanco'), 'A cadeira de balanço da Avó Prisca. Ela tem noventa e quatro anos e lembra de quando o Coliseu era só um buraco cheio de água.'),
  PRISCA.olhe(PRISCA.achar(0, 'sala da avó', 'retrato-livia'), 'O retrato de uma moça que se parece muito com a Lívia, a bibliotecária. A Avó Prisca diz que é a avó da Lívia, com quem brincava de esconder no Tibre.'),
  PRISCA.olhe(PRISCA.achar(0, 'sala da avó', 'mesa-chas'), 'Chá de casca de laranja, sempre quente. Quem entra ganha uma xícara e uma pergunta: "E você, já perguntou alguma coisa hoje?".'),
  bau(PRISCA, 0, 'quarto da Prisca', 'bau-remendado', 'O baú da Avó Prisca', ['Primeiro dente', 'pedra', 'Um dentinho de leite numa caixinha. Ela não lembra de quem é. São tantos netos e bisnetos.'], ['Livro sem capa', 'livro', 'Um livrinho sem capa, cheio de perguntas de criança, escritas por letras diferentes. A última é de ontem.']),
]);

// ---- o sapateiro (o Crispo): a oficina das sandálias e a loja
const CRISPO = casa({
  id: 'mv-sapateiro', nome: 'a casa do sapateiro', W: 30, parede: '#c4ac8c', paredeEstilo: 'reboco', dFrente: 8, dFundo: 12,
  frente: [
    { nome: 'oficina das sandálias', w: 14, piso: TABUA_ESCURA, mais: ['couro-rolos', 'cola-couro', 'caixa-parafusos', ...MAIS_OFICIO], n: ['sandalias-na-parede', 2, 'ferramentas-parede', 'couro-rolos'], m: [[3, 3, 'banco-sapateiro'], [9, 3, 'forma-sandalias']] },
    { nome: 'loja das sandálias', w: 12, piso: XADREZ_VINHO, mais: ['sandalias-fila', 'banco-espera', ...MAIS_OFICIO], n: ['sandalias-na-parede', 2, 'espelho-bronze'], m: [[3, 3, 'balcao']] },
  ],
  fundo: [quarto('quarto do Crispo', 8, TABUA), cozinha(8, LADRILHO), sala(7, TABUA_MEL), latrina(7)],
});
const CASA_CRISPO = pronta(CRISPO, [0, 'quarto do Crispo', 'cama'], [0, 'sala', 'banco'], [
  CRISPO.olhe(CRISPO.achar(0, 'oficina das sandálias', 'banco-sapateiro'), 'Uma sandália de soldado, toda furada. O Crispo diz que dá para saber por onde a pessoa anda pelo furo: esse aqui andou muito e fugiu pouco.'),
  CRISPO.olhe(CRISPO.achar(0, 'oficina das sandálias', 'forma-sandalias'), 'Formas de madeira de todos os pés da Margem. Tem a do Opímio, enorme, e a do neném dos Vário, do tamanho de um dedo.'),
  CRISPO.olhe(CRISPO.achar(0, 'loja das sandálias', 'balcao'), 'Sandálias novas, de couro de Óstia. Uma plaquinha: "SANDÁLIA DO CRISPO. ANDA ATÉ O MAR E VOLTA".'),
  bau(CRISPO, 0, 'quarto do Crispo', 'bau-remendado', 'O baú do Crispo', ['Sandália de ouro', 'estrela', 'Uma sandália com fivela dourada, de um senador que nunca voltou para buscar. O Crispo espera há onze anos.'], ['Sola gasta', 'pedra', 'A sola da primeira sandália que ele fez, para o pai. O pai andou com ela até o fim.']),
]);

// ---- o barbeiro (o Tôndio): a sala do barbeiro e a sala de espera (onde se conversa mais do que se corta)
const TONDIO = casa({
  id: 'mv-barbeiro', nome: 'a casa do barbeiro', W: 31, parede: '#dcd0bc', paredeEstilo: 'reboco', dFrente: 9, dFundo: 11,
  frente: [
    { nome: 'sala do barbeiro', w: 14, piso: XADREZ_PEIXE, mais: ['toalhas-barbeiro', 'balde-agua', 'banco', 'pilha-toalhas', ...MAIS_CASA], n: ['pentes-na-parede', 2, 'espelho-bronze', 'tesouras-na-parede'], m: [[3, 3, 'cadeira-barbeiro'], [9, 3, 'bacia-barbeiro']] },
    { nome: 'sala de espera', w: 12, piso: LADRILHO_CLARO, mais: ['banco', 'vaso-grande', 'castical', ...MAIS_CASA], n: ['banco-espera', 2, 'afresco'], m: [[3, 3, 'mesa-jogo-dados'], [3, 4, 'banco', 'norte']] },
  ],
  fundo: [quarto('quarto do Tôndio', 8, TABUA_CLARA), cozinha(8, LADRILHO_AZUL), sala(7, MOSAICO_OSTIA, { mais: ['mesa-xadrez'] }), latrina(7)],
});
const CASA_TONDIO = pronta(TONDIO, [0, 'quarto do Tôndio', 'cama'], [0, 'sala de espera', 'banco'], [
  TONDIO.olhe(TONDIO.achar(0, 'sala do barbeiro', 'cadeira-barbeiro'), 'A cadeira do Tôndio. Quem senta aqui conta tudo: o barbeiro sabe mais da Margem do que o templo de Jano.'),
  TONDIO.olhe(TONDIO.achar(0, 'sala de espera', 'mesa-jogo-dados'), 'Os dados da sala de espera. Tem gente que vem só para jogar e vai embora de cabelo comprido.'),
  TONDIO.olhe(TONDIO.achar(0, 'sala do barbeiro', 'bacia-barbeiro'), 'A bacia de água morna e a navalha. O Tôndio afia a navalha cantando. Quando ele para de cantar, todo mundo prende a respiração.'),
  bau(TONDIO, 0, 'quarto do Tôndio', 'bau-remendado', 'O baú do Tôndio', ['Cacho de cabelo', 'folha', 'Um cacho de cabelo ruivo amarrado com fita. "Do primeiro corte da minha vida", diz o bilhete. Era o cabelo dele.'], ['Lista de fofocas', 'pagina', 'Uma lista riscada: o que é verdade e o que não é. Quase tudo está riscado.']),
]);

// ---- a tintureira (a Ápia): as tinas de cor e o secadouro dos panos
const APIA = casa({
  id: 'mv-tintureira', nome: 'a casa da tintureira', W: 31, parede: '#c8a8b0', paredeEstilo: 'reboco', dFrente: 8, dFundo: 12,
  frente: [
    { nome: 'sala das tinas de cor', w: 15, piso: PEDRA_RIO, mais: ['balde-agua', 'potes-tinta', ...MAIS_OFICIO], n: ['potes-tinta', 2, 'tina-vermelha', 'tina-amarela'], m: [[3, 4, 'tina-azul'], [10, 3, 'caldeirao-tinta']] },
    { nome: 'secadouro dos panos', w: 12, piso: TERRA, mais: ['tecidos-coloridos', 'cesto-roupa', ...MAIS_OFICIO], n: ['panos-secando', 2, 'panos-secando'], m: [[4, 3, 'varal-roupa']] },
  ],
  fundo: [quarto('quarto da Ápia', 8, TABUA_AZUL), cozinha(8, LADRILHO), sala(7, MOSAICO), latrina(7)],
});
const CASA_APIA = pronta(APIA, [0, 'quarto da Ápia', 'cama'], [0, 'sala', 'banco'], [
  APIA.olhe(APIA.achar(0, 'sala das tinas de cor', 'caldeirao-tinta'), 'O caldeirão do roxo. Roxo é a cor mais cara: vem de um caracol do mar. A Ápia só tinge roxo quando o pagamento já está na mesa.'),
  APIA.olhe(APIA.achar(0, 'sala das tinas de cor', 'tina-azul'), 'As mãos da Ápia são azuis até o cotovelo. Ela diz que é a única pessoa de Roma que não precisa de luva no inverno: a mão já é de outra cor.'),
  APIA.olhe(APIA.achar(0, 'secadouro dos panos', 'varal-roupa'), 'Panos de todas as cores secando. Quando venta, a Margem inteira parece festa. As crianças correm entre os panos.'),
  bau(APIA, 0, 'quarto da Ápia', 'bau-remendado', 'O baú da Ápia', ['Pano de cor errada', 'capa', 'Um pano que era para ser vermelho e saiu laranja. Ela não conseguiu vender. Virou a cortina mais bonita da casa.'], ['Receita do verde', 'pagina', 'A receita do verde de folha de urtiga. "Nunca contar para a tintureira da Baixada." Sublinhado duas vezes.']),
]);

// ================================================================ ÓSTIA (o porto)

// ---- o armazém do porto (o Hostílio, o mestre do porto): o salão das ânforas, o escritório e o porão
const HOSTILIO = casa({
  id: 'ost-armazem', nome: 'o armazém do porto', W: 36, parede: '#c8b8a0', paredeEstilo: 'tijolo', dFrente: 9, dFundo: 11,
  frente: [
    { nome: 'salão das ânforas', w: 20, piso: PEDRA_MAR, mais: ['anforas-trigo', 'anforas-pontudas', 'caixas-velhas', ...MAIS_OFICIO], n: ['anforas-pontudas', 'anforas-pontudas', 2, 'anforas-trigo', 'anforas-trigo', 2, 'lamparina-pendurada'], m: [[4, 4, 'balanca-sacos'], [12, 4, 'caixas-velhas'], [15, 4, 'caixas-velhas']] },
    { nome: 'sala do porto', w: 12, piso: MOSAICO_OSTIA, mais: ['estante-contas', 'pilha-rolos', 'castical', ...MAIS_CASA], n: ['mapa-mar', 2, 'estante-contas'], m: [[3, 3, 'mesa-registro'], [3, 4, 'cadeira', 'norte']] },
  ],
  fundo: [{ nome: 'alojamento dos estivadores', w: 12, piso: TABUA, n: ['cama-palha', 1, 'cama-palha', 1, 'cama-palha'], s: ['bau-viajante', 'cesto-roupa'], m: [[5, 4, 'mesa']] }, quarto('quarto do Hostílio', 8, TABUA_MEL, 'cama', 'bau-viajante'), cozinha(8, LADRILHO_CLARO), latrina(7)],
  outro: { nome: 'o porão do armazém', nivel: -1, d: 8, escadaEm: 'alojamento dos estivadores', dx: 8, comodos: [{ nome: 'porão das ânforas de vinho', w: 18, piso: PEDRA, mais: ['anforas-vinho', 'barril'], n: ['barris-vinho', 'barris-vinho', 2, 'anforas-vinho'], m: [[5, 3, 'barril']] }, { nome: 'porão do sal', w: 14, piso: TERRA_AREIA, mais: ['sacos-grao', 'barril'], n: ['sacos-grao', 'sacos-grao', 2, 'balde-goteira'], m: [[4, 3, 'caixas-velhas']] }] },
});
const CASA_HOSTILIO = pronta(HOSTILIO, [0, 'quarto do Hostílio', 'cama'], [0, 'sala do porto', 'cadeira'], [
  HOSTILIO.olhe(HOSTILIO.achar(0, 'salão das ânforas', 'balanca-sacos'), 'A balança do porto. Tudo que chega pelo mar passa por ela: trigo do Egito, azeite da Hispânia, vinho da Grécia. E sai pelo rio, no barco, até Roma.'),
  HOSTILIO.olhe(HOSTILIO.achar(0, 'sala do porto', 'mesa-registro'), 'O livro do porto: cada navio, cada caixa, cada ânfora. O Hostílio anota tudo. Uma linha diz só: "caixa de livros, para a Lívia, não abrir".'),
  HOSTILIO.olhe(HOSTILIO.achar(0, 'alojamento dos estivadores', 'mesa'), 'Os estivadores dormem aqui quando o navio chega de noite. Na mesa, um jogo de pedrinhas que nunca termina: cada turno joga uma rodada.'),
  HOSTILIO.olhe(HOSTILIO.achar(1, 'porão das ânforas de vinho', 'barril'), 'No porão, o vinho espera o barco do rio. Fresco, escuro e cheirando a madeira. O Hostílio conta os barris toda noite. Toda noite falta um gole.'),
  bau(HOSTILIO, 0, 'quarto do Hostílio', 'bau-viajante', 'O baú de ferro do Hostílio', ['Selo do porto', 'etiqueta', 'O selo de bronze do porto de Óstia. Sem ele, nenhuma caixa sobe o rio.'], ['Concha de Creta', 'pedra', 'Uma concha do outro lado do mar, presente de um capitão. Encostando no ouvido, dizem que dá para ouvir grego.']),
]);

// ---- a veleira (a Galla): a sala das velas e o depósito dos panos de barco
const GALLA = casa({
  id: 'ost-veleira', nome: 'a casa da veleira', W: 31, parede: '#e4e0d4', paredeEstilo: 'reboco', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala das velas', w: 16, piso: TABUA_CLARA, mais: ['toldos-enrolados', 'rolos-corda', 'agulhas-almofada', ...MAIS_OFICIO], n: ['panos-na-parede', 2, 'rolos-corda', 2, 'janela-arco'], m: [[3, 3, 'mesa-costura'], [3, 4, 'banco', 'norte'], [11, 3, 'mesa-comprida']] },
    { nome: 'depósito dos panos de barco', w: 11, piso: TERRA_AREIA, mais: ['toldos-enrolados', 'rolos-corda', ...MAIS_OFICIO], n: ['toldos-enrolados', 'rolos-corda', 2, 'boias'], m: [[3, 3, 'barril']] },
  ],
  fundo: [quarto('quarto da Galla', 8, TABUA_AZUL, 'cama', 'bau-viajante'), cozinha(8, LADRILHO_AZUL), sala(7, MOSAICO_AGUA), latrina(7)],
});
const CASA_GALLA = pronta(GALLA, [0, 'quarto da Galla', 'cama'], [0, 'sala das velas', 'banco'], [
  GALLA.olhe(GALLA.achar(0, 'sala das velas', 'mesa-comprida'), 'Uma vela de navio aberta na mesa comprida, com um rasgo do tamanho de uma porta. A Galla costura com agulha de bronze e dedal de couro.'),
  GALLA.olhe(GALLA.achar(0, 'sala das velas', 'mesa-costura'), 'Remendos de todas as cores. A Galla diz que vela remendada é vela que já viu tempestade e voltou. Os capitães pagam mais por elas.'),
  GALLA.olhe(GALLA.achar(0, 'depósito dos panos de barco', 'barril'), 'Lona de linho, grossa, enrolada. Cheira a sal mesmo nova. A Galla diz que o mar entra no pano antes do pano ir para o mar.'),
  bau(GALLA, 0, 'quarto da Galla', 'bau-viajante', 'O baú da Galla', ['Pedaço de vela vermelha', 'capa', 'Um pedaço da vela do navio do pai, que foi até o Egito. Ela costurou uma bolsa com ele.'], ['Dedal de prata', 'moeda', 'Um dedal de prata, gasto de um lado. Foi da avó, que costurava velas para a frota do imperador.']),
]);

// ---- os mergulhadores (o Delfo e os filhos): a sala dos mergulhadores e a sala do que o mar devolve
const DELFO = casa({
  id: 'ost-mergulhadores', nome: 'a casa dos mergulhadores', W: 30, parede: '#b8c8c8', paredeEstilo: 'pedra', dFrente: 8, dFundo: 11,
  frente: [
    { nome: 'sala dos mergulhadores', w: 14, piso: PEDRA_MAR, mais: ['pesos-pedra', 'boias', 'cesto-peixe', ...MAIS_OFICIO], n: ['redes-votivas-na-parede', 2, 'remos-na-parede', 'boias'], m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [9, 4, 'pesos-pedra']] },
    { nome: 'sala do que o mar devolve', w: 12, piso: TERRA_AREIA, mais: ['cesto-esquecidos', 'caixas-velhas', ...MAIS_OFICIO], n: ['prateleira-miniaturas', 2, 'ancora-votiva'], m: [[3, 3, 'cesto-esquecidos']] },
  ],
  fundo: [quarto('quarto do Delfo', 8, TABUA_AZUL, 'cama-pescador'), { nome: 'quarto dos meninos', w: 8, piso: TABUA, n: ['cama-crianca', 1, 'cama-crianca'], s: ['bau-viajante', 'cesto-brinquedos'], m: [[3, 4, 'boneco-corda']] }, cozinha(8, LADRILHO), latrina(7)],
});
const CASA_DELFO = pronta(DELFO, [0, 'quarto do Delfo', 'cama-pescador'], [0, 'sala dos mergulhadores', 'banco'], [
  DELFO.olhe(DELFO.achar(0, 'sala dos mergulhadores', 'pesos-pedra'), 'Pedras de afundar, com um furo para a corda. O mergulhador desce agarrado nela até o fundo do porto e sobe com o que caiu dos navios.'),
  DELFO.olhe(DELFO.achar(0, 'sala do que o mar devolve', 'cesto-esquecidos'), 'O que o Delfo achou no fundo: uma moeda grega, um anel, uma colher, uma cabeça de estátua sem nariz. A cabeça ele chama de "o Senador".'),
  DELFO.olhe(DELFO.achar(0, 'sala dos mergulhadores', 'mesa'), 'O Delfo prende a respiração contando até cem. Os filhos dele, até sessenta. O Pérola, o menor, até doze, e diz que é cem.'),
  bau(DELFO, 0, 'quarto dos meninos', 'bau-viajante', 'O baú dos meninos', ['Dente de tubarão', 'pedra', 'Um dente enorme e serrilhado. O mais velho diz que lutou com o tubarão. O Delfo diz que comprou na feira.'], ['Concha que canta', 'som', 'Uma concha que assobia quando venta. Os meninos usam para chamar o pai quando o barco volta.']),
]);
//@@EXPORT
export const PLANTAS_MARGENS: Record<string, Planta> = {
  'pesq-remendeira': CASA_MARTA, 'pesq-iscas': CASA_BRUNO, 'pesq-lino': CASA_LINO, 'pesq-barqueiros': CASA_BARQUEIROS,
  'pesq-defumadouro': CASA_CASSIA, 'pesq-salga': CASA_SALGA, 'pesq-cardo': CASA_CARDO,
  'mv-lavadeiras': CASA_LAVA, 'mv-contador': CASA_OPIMIO, 'mv-fiandeira': CASA_RUFINA, 'mv-aguadeiro': CASA_CLODIA,
  'mv-hortelao': CASA_SILVANO, 'mv-parteira': CASA_PLACIDA, 'mv-carpintaria': CASA_AULO, 'mv-familia': CASA_VARIO,
  'mv-moinho': CASA_CETO, 'mv-oleiro': CASA_FUSCO, 'mv-cesteira': CASA_VIBIA, 'mv-avo-prisca': CASA_PRISCA,
  'mv-sapateiro': CASA_CRISPO, 'mv-barbeiro': CASA_TONDIO, 'mv-tintureira': CASA_APIA,
  'ost-armazem': CASA_HOSTILIO, 'ost-veleira': CASA_GALLA, 'ost-mergulhadores': CASA_DELFO,
};
