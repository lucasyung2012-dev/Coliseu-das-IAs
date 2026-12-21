import { portasDoAndar, escadaNoAndar, type AndarDaPlanta, type Comodo, type Escada, type MovelDaPlanta, type Planta } from './plantas';
import type { Guardado, TipoMovel } from './romaNova';
import { ehDeParede, ehDePisar, pegada, type Frente } from './tamanhoMovel';

/**
 * OS PRÉDIOS GRANDES DO RIO (10/12/2026, no jeito da casa da Lívia e das casas grandes da Baixada): os do
 * Campo de Marte (as termas de Agripa, os arcos do Cílon e as tintas da Ênia), os do Tibre (o templo de
 * Portuno, a casa do Glauco, o mercado dos bois, o templo de Esculápio, a casa das curas da Hígia, a taberna
 * da Pórcia e a casa do Dorião) e os da Margem Velha e de Óstia (a casa das redes da Nona, o forno da Túlia,
 * o santuário de Jano, o estaleiro do Tito, o hórreo do trigo, a taberna do peixe frito e a casa do
 * faroleiro). Antes eles tinham só o lado de dentro pequeno, de um cômodo, dentro do prédio da rua.
 *
 * As casas-loja: o ofício na frente (onde se entra da rua) e a casa do dono atrás (quartos, cozinha, sala de
 * jantar, latrina, despensa), às vezes com porão ou sótão. Os templos, as termas, o hórreo, o estaleiro e o
 * mercado: grandes no que eles fazem, com os cômodos de quem trabalha lá.
 *
 * As regras do Lucas valem em todos (tests/casasGrandesRio.test.ts): corredor com 3 de largura, portas de 2
 * (3 no corredor e no salão da frente), nenhum cômodo com menos de 6 de chão de um lado ao outro, todo chão
 * que parece de andar se anda e se alcança da porta da rua, nenhum móvel encostado no outro só pela quina, o
 * desenho do móvel do tamanho da pegada, um baú e um tapete por cômodo, de 15% a 45% do chão coberto, nada de
 * jardim dentro de casa e escada (não elevador).
 *
 * O que já morava dentro (a fala de olhar de cada prédio) continua, perto do móvel de que ela fala. As falas
 * novas e o que tem dentro dos móveis novos são RASCUNHO para o Lucas reescrever.
 *
 * COMO ESTÁ ESCRITO: cada cômodo diz o que encosta em cada parede (`n` a de cima, `s` a de baixo, `o` a da
 * esquerda e `l` a da direita), na ordem, com um número para pular quadradinhos; o montador põe cada móvel
 * no primeiro lugar livre dali para a frente, sem tapar porta, pé de escada nem a porta da rua, e sem
 * encostar só pela quina em outro. O que fica no meio (`m`) vai contado do canto do cômodo ([dx, dy, tipo] ou
 * [dx, dy, tipo, frente]; o negativo conta da direita e de baixo). As portas são as de `liga` (os pares de
 * cômodos que se abrem um para o outro); os outros que encostam ficam sem porta.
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
const M_SOTAO: TipoMovel[] = ['caixas-velhas', 'balde-goteira', 'cesto-roupa', 'tabuas-empilhadas', 'barril', 'malas-viajantes', 'louca-velha', 'espelho-coberto', 'lamparina-pendurada'];
const M_PORAO: TipoMovel[] = ['barril', 'caixas-velhas', 'balde-goteira', 'anforas-vinho', 'sacos-grao', 'tabuas-empilhadas', 'rolos-corda', 'lamparina-pendurada'];
const M_RIO: TipoMovel[] = ['rolos-corda', 'boias', 'cesto-redes', 'caixa-iscas', 'balde-agua', 'boia-cortica', 'barril', 'cesto-peixe', 'redes-na-parede'];
const M_TEMPLO: TipoMovel[] = ['tocheiro', 'vaso-grande', 'incensario', 'castical', 'cesto-oferendas', 'lamparina-votiva', 'vaso-oliveira', 'lampada-bronze'];
const M_OFICINA: TipoMovel[] = ['caixas-velhas', 'barril', 'balde-agua', 'pilha-lenha', 'tabuas-empilhadas', 'rolos-corda', 'ferramentas-parede', 'lamparina-pendurada', 'banco'];
const maisDe = (nome: string): TipoMovel[] =>
  /cozinha/.test(nome) ? M_COZINHA : /despensa/.test(nome) ? M_DESPENSA : /quarto|alojamento/.test(nome) ? M_QUARTO : /lavatório|latrina/.test(nome) ? M_LAVATORIO : /^sala( de jantar| de estar| d[ao] [A-ZÁÉÍÓÚ].*| da dona)?$/.test(nome) ? M_SALA : /sótão|secadouro|celeiro|de cima/.test(nome) ? M_SOTAO : /porão|adega|cripta|cisterna|depósito/.test(nome) ? M_PORAO : /oficina|serraria|cordoaria|galeria|piche/.test(nome) ? M_OFICINA : /nave|pórtico/.test(nome) ? M_TEMPLO : /redes|barco|âncoras/.test(nome) ? M_RIO : [];

/** O que pode aparecer mais de duas vezes no mesmo cômodo (os lugares de sentar e as coisas do ofício em fila). */
const REPETE = /^(banco|cadeira|banco-comprido|banco-templo|banco-suor|banco-banho|banco-canto|mesa-taverna|mesa-peixe|leito-cura|catre|cama-palha|beliche|sacos-grao|anforas-trigo|cercado-boi|barris-vinho|barris-taverna|caixas-velhas|caixote-livros|tanque-frio|varal-roupa|coluna-salao|tocheiro|bastidor-rede|casco-barco|cocho-boi|feno-mercado|ancora-votiva|alvo-tiro|baia-mula)$/;

/** O que o montador achou de errado (o teste confere que fica vazio). */
export const ERROS_RIO: string[] = [];

const em = (r: R, dx: number, dy: number): [number, number] => [dx < 0 ? r[2] + 1 + dx : r[0] + dx, dy < 0 ? r[3] + 1 + dy : r[1] + dy];

/** Monta um andar: as portas, os móveis de cada parede e os do meio, conferindo tudo. */
function andar(id: string, k: number, a: ASpec, porta: number | null, escadas: Escada[]): AndarDaPlanta {
  const err = (t: string) => ERROS_RIO.push(`${id} (${a.nome}): ${t}`);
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
      // nada repetido à toa: no máximo dois do mesmo no cômodo (os de pendurar e os de fila podem mais)
      if (!pr && !REPETE.test(it) && moveis[ci]!.filter((m) => m[2] === it).length >= 2) continue;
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
      ERROS_RIO.push(`${p.id}: não achei ${tipo} em ${comodo} (andar ${k})`);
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
    ERROS_RIO.push(`${p.id}: não achei onde sentar num ${tipo} em ${comodo} (andar ${k})`);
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
const PEDRA_MAR = { tipo: 'pedra' as const, cor: '#9a9a90', cor2: '#6e7068' };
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

// ================================================================ A CASA DO GLAUCO, O BARQUEIRO (o cais do porto)
// Na frente a sala dos remos (onde os passageiros esperam o barco para Óstia), a oficina dos barcos de um lado
// e o depósito das cordas do outro; o corredor; atrás a casa do Glauco: a cozinha, a sala de jantar, a sala do
// mapa (a mesa com o mapa do rio), o quarto dele e, no fundo, a despensa (com o alçapão do porão), o
// lavatório, a sala e o quarto de quem perdeu o barco. Embaixo, o porão do cais e o esconderijo dos caixotes.
const GLAUCO = montar({
  id: 'casa-barqueiro',
  porta: 20,
  parede: '#d8ccb4',
  paredeEstilo: 'madeira',
  escadas: [{ x: 5, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa do barqueiro',
      w: 40,
      h: 32,
      comodos: [
        { nome: 'sala dos remos', r: [13, 23, 26, 30], piso: TABUA_BARCO, principal: true,
          n: ['boia-cortica', 'remos-na-parede', 'remos-na-parede', 'rolos-corda', 3, 'remos-na-parede', 'banco'],
          s: ['vaso-grande', 'banco-espera', 'banco-espera', 3, 'placa-precos', 'balde-agua', 'banco', 'vaso-girassol'],
          o: [1, 'lamparina-pendurada', 'mapa-mar'],
          l: [1, 'barril', 'barril'],
          m: [[5, 3, 'mesa-barqueiro'], [5, 4, 'banco', 'norte'], [6, 4, 'banco', 'norte']] },
        { nome: 'corredor', r: [13, 19, 38, 21], piso: TABUA, principal: true,
          n: [2, 'lamparina-pendurada', 12, 'afresco', 6, 'lamparina-pendurada'],
          m: [[8, 1, 'passadeira']] },
        { nome: 'oficina dos barcos', r: [1, 19, 11, 30], piso: TERRA_AREIA, mais: ['rolos-corda', 'caixas-velhas', 'balde-agua', 'serrotes-na-parede', 'tabuas-empilhadas', 'barril'],
          n: ['serrotes-na-parede', 'tabuas-curvas', 'balde-piche', 'pilha-lenha', 'remos-na-parede'],
          o: [1, 'ferramentas-parede', 'tabuas-empilhadas', 1, 'rolos-corda'],
          s: ['barril', 'balde-piche', 4, 'bancada-serra'],
          m: [[4, 4, 'casco-barco'], [4, 7, 'banco', 'norte']] },
        { nome: 'depósito das cordas', r: [28, 23, 38, 30], piso: TABUA_VELHA, mais: ['boias', 'cesto-redes', 'redes-na-parede', 'barril', 'tabuas-empilhadas'],
          n: ['rolos-corda', 'rolos-corda', 4, 'redes-na-parede', 'boias', 'caixa-iscas'],
          s: ['barril', 'caixas-velhas', 'caixas-velhas', 3, 'remos-na-parede', 'bau-remendado'],
          l: [1, 'anforas-vinho', 'boia-cortica'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte']] },
        { nome: 'cozinha', r: [1, 10, 11, 17], piso: LADRILHO,
          n: ['fogao', 'panelas-penduradas', 'balcao-potes', 'despensa'],
          o: [1, 'tanque-agua', 1, 'pilha-lenha'],
          s: ['cesto-peixe', 'barril', 3, 'cesto-legumes', 'anforas-vinho'],
          m: [[4, 3, 'mesa-familia'], [4, 2, 'cadeira', 'sul'], [5, 4, 'cadeira', 'norte']] },
        { nome: 'sala de jantar', r: [13, 10, 22, 17], piso: TABUA_ESCURA,
          n: ['afresco', 'vaso-grande', 4, 'braseiro'],
          o: [1, 'cadeira', 'cadeira'],
          l: [1, 'anforas-vinho', 2, 'lamparina-pendurada'],
          s: ['vaso-grande', 'larario'],
          m: [[3, 3, 'mesa-comprida'], [3, 2, 'banco-comprido', 'sul'], [3, 4, 'banco-comprido', 'norte'], [2, 2, 'tapete-grande']] },
        { nome: 'sala do mapa', r: [24, 10, 31, 17], piso: TABUA_BARCO,
          n: ['mapa-mar', 'remos-na-parede', 'estante', 'lampiao-pescador'],
          l: [1, 'rolos-pergaminho', 'pilha-mapas'],
          s: ['bau-viajante', 'vaso-grande'],
          m: [[2, 3, 'mesa-barqueiro'], [2, 4, 'banco', 'norte'], [3, 4, 'banco', 'norte']] },
        { nome: 'quarto do Glauco', r: [33, 10, 38, 17], piso: TABUA_CLARA,
          n: ['rede-cama', 'remos-na-parede', 'comoda'],
          l: [3, 'boia-cortica', 'lamparina-pendurada'],
          s: ['bau-remendado', 3, 'cesto-roupa'],
          m: [[2, 4, 'braseiro'], [1, 4, 'esteira']] },
        { nome: 'despensa', r: [1, 1, 8, 8], piso: PEDRA,
          n: ['sacos-grao', 'anforas-vinho', 2, 'despensa'],
          o: [1, 'barril', 'barril'],
          s: ['cesto-legumes', 'sacos-farinha', 'peixe-seco-na-parede', 'jarra-oleo'],
          l: [1, 'anforas-garum'],
          m: [[3, 4, 'mesa-massa']] },
        { nome: 'lavatório', r: [10, 1, 17, 8], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'bacia-barbeiro', 'pilha-toalhas'],
          l: [1, 'tanque-agua'],
          o: [2, 'ganchos-toalha'],
          s: ['balde-agua', 3, 'cesto-roupa'],
          m: [[3, 4, 'banco-banho']] },
        { nome: 'sala', r: [19, 1, 30, 8], piso: MOSAICO_PORTO,
          n: ['janela-arco', 'vaso-grande', 'afresco', 'castical', 3, 'janela-arco', 'cadeira-balanco'],
          o: [1, 'pilha-almofadas'],
          l: [1, 'estante'],
          s: ['vaso-girassol', 6, 'braseiro'],
          m: [[3, 3, 'sofa'], [4, 5, 'mesa'], [3, 4, 'tapete']] },
        { nome: 'quarto de hóspedes', r: [32, 1, 38, 8], piso: TABUA,
          n: ['cama-palha', 2, 'cama-palha'],
          l: [3, 'malas-viajantes'],
          s: ['bau-viajante', 'banco', 2, 'cesto-roupa'],
          o: [3, 'lamparina-pendurada'],
          m: [[3, 4, 'mesa'], [3, 5, 'banco', 'norte']] },
      ],
      liga: [['sala dos remos', 'corredor'], ['corredor', 'oficina dos barcos'], ['corredor', 'depósito das cordas'], ['corredor', 'sala de jantar'], ['corredor', 'sala do mapa'], ['corredor', 'quarto do Glauco'], ['cozinha', 'sala de jantar'], ['despensa', 'cozinha'], ['lavatório', 'cozinha'], ['sala', 'sala de jantar'], ['quarto de hóspedes', 'sala']],
    },
    {
      nome: 'porão do cais',
      nivel: -1,
      w: 30,
      h: 10,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão das cordas velhas', r: [1, 1, 12, 8], piso: PEDRA_RIO, mais: ['rolos-corda', 'boia-cortica', 'cesto-redes'],
          n: ['rolos-corda', 2, 'barril', 'barril', 'redes-na-parede', 'boias'],
          o: [2, 'caixas-velhas', 'caixas-velhas'],
          s: ['balde-goteira', 'remos-na-parede', 'tabuas-empilhadas', 'caixas-velhas'],
          m: [[5, 4, 'mesa-oficina']] },
        { nome: 'esconderijo dos caixotes', r: [14, 1, 28, 8], piso: TERRA_ESCURA, mais: ['barril', 'rolos-corda', 'balde-agua', 'tabuas-empilhadas', 'sacos-grao'],
          n: ['caixote-livros', 'caixote-livros', 'caixas-velhas', 3, 'lamparina-pendurada', 'caixas-velhas', 'caixote-livros'],
          s: ['caixas-velhas', 'caixote-livros', 3, 'rolos-corda', 'barril', 'balde-goteira'],
          l: [1, 'remos-na-parede'],
          m: [[5, 3, 'mesa-mapa'], [4, 3, 'banco', 'leste'], [-3, 3, 'caixote-livros']] },
      ],
      liga: [['porão das cordas velhas', 'esconderijo dos caixotes']],
    },
  ],
});
const CASA_BARQUEIRO: Planta = {
  ...GLAUCO.base,
  camas: [GLAUCO.achar(0, 'quarto do Glauco', 'rede-cama', 0, 0, 1)],
  sentar: [GLAUCO.sentarEm(0, 'sala dos remos', 'banco')],
  mover: { 'dentro-casa-barqueiro': GLAUCO.achar(0, 'sala do mapa', 'mesa-barqueiro') },
  olhar: [
    GLAUCO.olhe(GLAUCO.achar(0, 'sala dos remos', 'mesa-barqueiro'), 'A sala dos remos. Quem espera o barco para Óstia senta aqui. Na mesa, um aviso: O RIO NÃO ESPERA, MAS O GLAUCO ESPERA UM POUCO.'),
    GLAUCO.olhe(GLAUCO.achar(0, 'oficina dos barcos', 'casco-barco'), 'Um barco de cabeça para baixo, com o fundo remendado. O Glauco conserta os barcos do cais inteiro. Cobra em peixe.'),
    GLAUCO.olhe(GLAUCO.achar(0, 'quarto do Glauco', 'braseiro'), 'O Glauco dorme numa rede, como no barco. Diz que cama parada dá enjoo.'),
    GLAUCO.olhe(GLAUCO.achar(1, 'esconderijo dos caixotes', 'mesa-mapa'), 'Caixotes com palha, do tamanho certo para descer o rio sem ninguém perguntar o que tem dentro. Num deles, riscadas na madeira, três estrelas.'),
    GLAUCO.abre(GLAUCO.achar(0, 'quarto do Glauco', 'bau-remendado'), { titulo: 'O baú do Glauco', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Chapéu de palha', icone: 'capa', texto: 'O chapéu de reserva, de aba larga. O outro o vento levou para Óstia antes dele.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Lista de passageiros', icone: 'pagina', texto: 'Uma lista de quem desceu o rio. Os nomes estão trocados por desenhos: um peixe, uma lua, um livro.' }] },
    ] }),
  ],
};

// ================================================================ A CASA DO DORIÃO, O PESCADOR (o Trastevere)
// Na frente a banca do peixe, com a sala de salgar de um lado e a sala do barco Esperança do outro. Um corredor
// comprido de pé sobe até o fundo: à esquerda a sala das redes, a cozinha e a despensa; à direita o lavatório,
// a sala de jantar, o quarto do Dorião, a sala e o quarto da neta. Em cima, o secadouro do peixe e o sótão dos
// livros molhados (o que vem na rede, o Dorião seca).
const DORIAO = montar({
  id: 'casa-pescador',
  porta: 22,
  parede: '#cfc4ac',
  paredeEstilo: 'madeira',
  escadas: [{ x: 30, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do pescador',
      w: 42,
      h: 34,
      comodos: [
        { nome: 'banca do peixe', r: [14, 26, 30, 32], piso: PEDRA_RIO, principal: true,
          n: ['cesto-peixe', 'balde-agua', 'anzois-na-parede', 'peixes-pendurados', 'barril', 3, 'peixes-pendurados', 'caixa-iscas', 'cesto-peixe', 'balde-agua', 'anzois-na-parede'],
          s: ['vaso-grande', 'banco-espera', 'placa-precos', 4, 'banco-espera', 'barril', 'cesto-redes'],
          o: [1, 'mapa-mar'],
          m: [[3, 3, 'mesa-peixe'], [3, 2, 'balanca-lei'], [10, 3, 'mesa-peixe'], [11, 2, 'caixa-iscas']] },
        { nome: 'corredor', r: [19, 1, 21, 24], piso: TABUA, principal: true,
          o: [3, 'remos-na-parede', 8, 'lamparina-pendurada'],
          l: [12, 'redes-na-parede', 6, 'lamparina-pendurada'],
          m: [[1, 10, 'passadeira', 'leste']] },
        { nome: 'sala de salgar', r: [1, 24, 12, 32], piso: PEDRA, mais: ['sacos-grao', 'barril', 'cesto-peixe'],
          n: ['barril', 'barril', 'sacos-grao', 2, 'peixe-seco-na-parede', 'anforas-garum', 'balde-agua'],
          o: [2, 'tanque-agua', 1, 'pilha-lenha'],
          s: ['sacos-grao', 'anforas-garum', 3, 'cesto-peixe', 'balde-agua'],
          m: [[4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte'], [8, 3, 'mesa-oficina', 'leste']] },
        { nome: 'sala do barco', r: [32, 18, 40, 32], piso: TABUA_BARCO, mais: ['rolos-corda', 'remos-na-parede', 'barril', 'cesto-redes', 'tabuas-empilhadas', 'balde-agua'],
          n: ['remos-na-parede', 'rolos-corda', 'balde-piche', 'tabuas-curvas', 'remos-na-parede'],
          l: [2, 'redes-na-parede', 'boia-cortica', 'boias', 2, 'lampiao-pescador'],
          s: ['rolos-corda', 'balde-piche', 3, 'caixas-velhas'],
          m: [[3, 5, 'casco-barco'], [3, 8, 'barco-quebrado'], [5, 9, 'banco', 'norte']] },
        { nome: 'sala das redes', r: [1, 15, 17, 22], piso: TABUA_VELHA, mais: ['boia-cortica', 'redes-na-parede', 'caixas-velhas', 'balde-agua', 'barril'],
          n: ['redes-na-parede', 'cesto-redes', 'boias', 2, 'redes-na-parede', 'rolos-corda', 'cesto-redes', 3, 'anzois-na-parede', 'caixa-iscas'],
          o: [1, 'boia-cortica'],
          s: ['bastidor-rede', 2, 'balde-agua', 'rolos-corda', 3, 'banco-espera'],
          m: [[4, 3, 'bastidor-rede'], [4, 4, 'banco', 'norte'], [10, 3, 'bastidor-rede'], [10, 4, 'banco', 'norte']] },
        { nome: 'cozinha', r: [8, 1, 17, 13], piso: LADRILHO,
          n: ['fogao', 'balcao-potes', 'panelas-penduradas', 'grelha', 'caldeirao'],
          l: [2, 'tanque-agua', 2, 'pilha-lenha', 'cesto-peixe'],
          s: ['cesto-legumes', 'anforas-vinho', 3, 'barril'],
          m: [[3, 5, 'mesa-familia'], [3, 4, 'cadeira', 'sul'], [4, 6, 'cadeira', 'norte'], [5, 5, 'cadeira', 'oeste']] },
        { nome: 'despensa', r: [1, 1, 6, 13], piso: PEDRA_ESCURA,
          n: ['sacos-farinha', 'anforas-vinho', 'barril'],
          o: [2, 'despensa', 1, 'sacos-grao', 'barril'],
          s: ['anforas-garum', 'cesto-legumes', 2, 'jarra-oleo'],
          m: [[3, 6, 'cesto-legumes']] },
        { nome: 'lavatório', r: [23, 18, 30, 24], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'bacia-barbeiro', 'pilha-toalhas'],
          l: [1, 'tanque-agua'],
          s: ['balde-agua', 'cesto-roupa', 2, 'ganchos-toalha'],
          m: [[3, 3, 'banco-banho']] },
        { nome: 'sala de jantar', r: [23, 10, 31, 16], piso: TABUA_ESCURA,
          n: ['afresco', 'larario', 3, 'anforas-vinho'],
          l: [1, 'braseiro'],
          s: ['vaso-grande', 2, 'lamparina-pendurada', 'banco-comprido'],
          m: [[2, 3, 'mesa-comprida'], [2, 2, 'banco-comprido', 'sul'], [2, 4, 'banco', 'norte'], [3, 4, 'banco', 'norte'], [1, 2, 'tapete-grande']] },
        { nome: 'quarto do Dorião', r: [33, 10, 40, 16], piso: TABUA_CLARA,
          n: ['cama-pescador', 'lampiao-pescador', 'comoda', 'remos-na-parede'],
          l: [3, 'boia-cortica'],
          s: ['bau-remendado', 'cesto-roupa', 3, 'banco'],
          m: [[3, 3, 'mesa'], [2, 3, 'esteira']] },
        { nome: 'sala', r: [23, 1, 31, 8], piso: MOSAICO_PORTO,
          n: ['janela-arco', 'vaso-grande', 'afresco', 2, 'estante'],
          o: [2, 'pilha-almofadas'],
          s: ['braseiro', 'vaso-girassol', 3, 'cadeira-balanco'],
          m: [[3, 3, 'sofa'], [3, 5, 'mesa'], [2, 3, 'tapete']] },
        { nome: 'quarto da neta', r: [33, 1, 40, 8], piso: TABUA,
          n: ['cama-crianca', 'cesto-brinquedos', 'janela-arco', 'comoda'],
          l: [3, 'boneca-pano'],
          s: ['bau-remendado', 'cavalinho-pau', 3, 'vaso-girassol'],
          m: [[3, 4, 'mesa'], [3, 5, 'banco', 'norte'], [2, 3, 'tapete-azul']] },
      ],
      liga: [['banca do peixe', 'corredor'], ['banca do peixe', 'sala de salgar'], ['banca do peixe', 'sala do barco'], ['corredor', 'sala das redes'], ['corredor', 'cozinha'], ['cozinha', 'despensa'], ['corredor', 'lavatório'], ['corredor', 'sala de jantar'], ['sala de jantar', 'quarto do Dorião'], ['corredor', 'sala'], ['sala', 'quarto da neta']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 42,
      h: 10,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'secadouro do peixe', r: [1, 1, 20, 8], piso: TABUA_VELHA, mais: ['peixe-seco-na-parede', 'cesto-peixe', 'barril', 'caixas-velhas', 'sacos-grao'],
          n: ['peixe-seco-na-parede', 1, 'cesto-peixe', 'peixe-seco-na-parede', 1, 'barril', 'peixe-seco-na-parede', 2, 'balde-goteira', 'peixe-seco-na-parede'],
          s: ['cesto-peixe', 'peixe-seco-na-parede', 1, 'sacos-grao', 'caixas-velhas', 2, 'barril', 'peixe-seco-na-parede', 'balde-goteira'],
          m: [[4, 3, 'varal-roupa'], [9, 3, 'varal-roupa'], [14, 3, 'varal-roupa']] },
        { nome: 'sótão dos livros molhados', r: [22, 1, 40, 8], piso: TABUA_CINZA, mais: ['caixas-velhas', 'cesto-roupa', 'malas-viajantes', 'tabuas-empilhadas'],
          n: ['caixote-livros', 'caixas-velhas', 3, 'lamparina-pendurada', 2, 'janela-arco', 'balde-goteira', 'cesto-roupa'],
          s: ['caixas-velhas', 'caixote-livros', 3, 'varal-roupa', 3, 'banco', 'cesto-esquecidos'],
          l: [2, 'varal-roupa'],
          m: [[3, 3, 'varal-roupa'], [3, 4, 'cesto-esquecidos'], [9, 3, 'mesa-leitura'], [9, 4, 'banco', 'norte'], [14, 3, 'varal-roupa']] },
      ],
      liga: [['secadouro do peixe', 'sótão dos livros molhados']],
    },
  ],
});
const CASA_PESCADOR: Planta = {
  ...DORIAO.base,
  camas: [DORIAO.achar(0, 'quarto do Dorião', 'cama-pescador', 0, 0, 1)],
  sentar: [DORIAO.sentarEm(0, 'sala de jantar', 'banco')],
  mover: { 'dentro-casa-pescador': DORIAO.achar(0, 'sala do barco', 'barco-quebrado') },
  olhar: [
    DORIAO.olhe(DORIAO.achar(0, 'banca do peixe', 'mesa-peixe'), 'A banca do Dorião. Peixe do Tibre de um lado, peixe do mar do outro. O do mar é mais caro: veio de longe, e o Dorião diz que longe custa.'),
    DORIAO.olhe(DORIAO.achar(0, 'sala de salgar', 'mesa-oficina'), 'A mesa de salgar. Peixe aberto, sal grosso, e um pano por cima. Daqui a um mês vira o peixe seco que vai no barco para Óstia.'),
    DORIAO.olhe(DORIAO.achar(0, 'quarto da neta', 'cesto-brinquedos'), 'O cesto da neta do Dorião: pedrinhas lisas, de pular no rio. Cada uma com um número riscado. A de número sete tem um laço.'),
    DORIAO.olhe(DORIAO.achar(1, 'sótão dos livros molhados', 'mesa-leitura'), 'Páginas penduradas no varal, secando, uma do lado da outra. O Dorião não sabe ler. Ele seca assim mesmo, na ordem em que a rede trouxe.'),
    DORIAO.abre(DORIAO.achar(0, 'quarto do Dorião', 'bau-remendado'), { titulo: 'O baú do Dorião', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Rede pequena', icone: 'corda', texto: 'A primeira rede que ele fez, de menino. Não pega peixe nenhum. Ele guarda assim mesmo.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Livro seco', icone: 'livro', texto: 'O livro que veio na rede, seco e ondulado. Na primeira página, uma letra de criança: PARA QUEM ACHAR.' }] },
    ] }),
  ],
};

// ================================================================ A TABERNA DA PÓRCIA (o Trastevere)
// Na frente o salão grande da taberna (o balcão, as mesas e o gato), com a sala dos dados de um lado e a sala
// da cantoria do outro (no Trastevere se canta alto de noite). O corredor atravessa a casa; atrás, a cozinha,
// a sala de jantar, o quarto da Pórcia e o lavatório e, no fundo, a despensa, o depósito dos barris (com a
// escada da adega) e a sala. Embaixo, a adega e a sala dos tonéis.
const PORCIA = montar({
  id: 'taberna-trastevere',
  porta: 21,
  parede: '#e4c89a',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 15, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a taberna',
      w: 44,
      h: 36,
      comodos: [
        { nome: 'salão da taberna', r: [10, 22, 33, 34], piso: LADRILHO_TABERNA, principal: true, mais: ['barril', 'anforas-vinho', 'vaso-grande', 'banco-canto', 'quadro-vinhos', 'barris-taverna', 'cesto-uvas'],
          n: ['barril-pequeno-tras', 'quadro-vinhos', 'anforas-vinho', 'barris-vinho', 3, 'quadro-vinhos', 4, 'barris-vinho', 'anforas-vinho', 'vaso-grande'],
          s: ['vaso-grande', 'banco-canto', 'mesa-taverna', 3, 'gato-taberna', 3, 'mesa-taverna', 'banco-canto', 'cesto-uvas'],
          o: [3, 'lamparina-pendurada'],
          l: [3, 'lamparina-pendurada'],
          m: [[3, 4, 'balcao-trastevere'], [7, 4, 'balcao-trastevere'], [4, 3, 'canecas-azuis'], [8, 3, 'barril-pequeno-tras'],
            [3, 8, 'mesa-taverna'], [3, 9, 'banco', 'norte'], [4, 9, 'banco', 'norte'], [16, 4, 'mesa-taverna'], [16, 5, 'banco', 'norte'], [17, 5, 'banco', 'norte'], [16, 8, 'mesa-taverna'], [16, 9, 'banco', 'norte'], [17, 9, 'banco', 'norte'], [10, 7, 'mesa-taverna'], [10, 8, 'banco', 'norte'], [11, 8, 'banco', 'norte'], [10, 6, 'banco'], [20, 4, 'barris-vinho'], [21, 6, 'barril']] },
        { nome: 'sala dos dados', r: [1, 22, 8, 34], piso: TABUA_ESCURA, mais: ['banco-canto', 'anforas-vinho', 'barril', 'quadro-vinhos'],
          n: ['quadro-vinhos', 'barril', 2, 'anforas-vinho'],
          o: [3, 'banco-canto', 3, 'lamparina-pendurada'],
          s: ['vaso-grande', 'barril-pequeno-tras', 2, 'banco'],
          m: [[3, 3, 'mesa-jogo-dados'], [3, 2, 'banco', 'sul'], [4, 4, 'banco', 'norte'], [3, 8, 'mesa-jogo-dados'], [3, 9, 'banco', 'norte'], [4, 9, 'banco', 'norte']] },
        { nome: 'sala da cantoria', r: [35, 22, 42, 34], piso: TABUA, mais: ['tambores-musica', 'banco-canto', 'vaso-grande', 'pilha-almofadas', 'anforas-vinho', 'lira-dourada'],
          n: ['tambores-musica', 'harpa', 2, 'cimbalos'],
          l: [3, 'banco-canto', 2, 'lamparina-pendurada'],
          s: ['vaso-grande', 'pilha-almofadas', 'banco-comprido'],
          m: [[3, 4, 'mesa-dados'], [2, 4, 'banco', 'leste'], [3, 8, 'banco-comprido'], [2, 3, 'tapete-grande']] },
        { nome: 'corredor', r: [1, 18, 42, 20], piso: TABUA, principal: true,
          n: [5, 'lamparina-pendurada', 12, 'afresco', 10, 'lamparina-pendurada'],
          m: [[18, 1, 'passadeira']] },
        { nome: 'cozinha', r: [1, 8, 12, 16], piso: LADRILHO,
          n: ['fogao', 'balcao-potes', 'panelas-penduradas', 'grelha', 2, 'caldeirao'],
          o: [1, 'tanque-agua', 1, 'pilha-lenha'],
          s: ['cesto-legumes', 'anforas-vinho', 'barril', 3, 'sacos-farinha', 'cesto-peixe'],
          m: [[4, 3, 'mesa-massa'], [4, 4, 'banco', 'norte'], [8, 3, 'mesa'], [8, 4, 'banco', 'norte']] },
        { nome: 'sala de jantar', r: [14, 8, 22, 16], piso: MOSAICO,
          n: ['afresco', 'larario', 3, 'vaso-grande'],
          o: [2, 'leito-mesa'],
          l: [2, 'anforas-vinho', 'lamparina-pendurada'],
          s: ['vaso-girassol', 'braseiro'],
          m: [[3, 3, 'mesa-banquete'], [5, 3, 'cadeira', 'oeste'], [3, 5, 'cadeira', 'norte'], [2, 2, 'tapete-grande']] },
        { nome: 'quarto da Pórcia', r: [24, 8, 31, 16], piso: TABUA_CLARA,
          n: ['cama-grande', 'espelho-bronze', 'comoda'],
          l: [3, 'vaso-girassol'],
          s: ['bau-remendado', 'cesto-roupa', 3, 'gato-taberna'],
          m: [[4, 4, 'mesa'], [4, 5, 'banco', 'norte'], [1, 3, 'tapete']] },
        { nome: 'lavatório', r: [33, 8, 42, 16], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'bacia-barbeiro', 2, 'latrina'],
          l: [1, 'tanque-agua', 1, 'pilha-toalhas'],
          s: ['balde-agua', 'cesto-roupa', 3, 'ganchos-toalha', 'jarros-perfume'],
          m: [[4, 4, 'banco-banho']] },
        { nome: 'despensa', r: [1, 1, 12, 6], piso: PEDRA,
          n: ['sacos-farinha', 'sacos-grao', 'anforas-vinho', 2, 'despensa', 'barril', 'barril'],
          s: ['cesto-legumes', 'anforas-garum', 'jarra-oleo', 3, 'sacos-grao', 'cesto-peixe'],
          m: [[5, 3, 'mesa-massa']] },
        { nome: 'depósito dos barris', r: [14, 1, 22, 6], piso: TABUA_VELHA, mais: ['anforas-vinho', 'barril', 'caixas-velhas', 'anforas-pontudas'],
          n: [2, 'barris-vinho', 'barris-vinho', 'anforas-vinho'],
          s: ['barris-taverna', 'barril', 'anforas-pontudas', 2, 'barril-pequeno-tras'],
          m: [[4, 3, 'barril']] },
        { nome: 'sala', r: [24, 1, 42, 6], piso: MOSAICO,
          n: ['janela-arco', 'vaso-grande', 'afresco', 3, 'estante', 4, 'janela-arco', 'cadeira-balanco'],
          s: ['pilha-almofadas', 'braseiro', 4, 'harpa', 5, 'vaso-girassol', 'cesto-roupa'],
          m: [[4, 2, 'sofa'], [10, 2, 'mesa-dados'], [10, 3, 'banco', 'norte'], [4, 3, 'tapete']] },
      ],
      liga: [['salão da taberna', 'corredor'], ['salão da taberna', 'sala dos dados'], ['salão da taberna', 'sala da cantoria'], ['corredor', 'cozinha'], ['corredor', 'sala de jantar'], ['corredor', 'quarto da Pórcia'], ['corredor', 'lavatório'], ['cozinha', 'despensa'], ['sala de jantar', 'depósito dos barris'], ['quarto da Pórcia', 'sala'], ['cozinha', 'sala de jantar']],
    },
    {
      nome: 'adega',
      nivel: -1,
      w: 44,
      h: 10,
      parede: '#6a5a4a',
      paredeEstilo: 'tijolo',
      comodos: [
        { nome: 'adega da Pórcia', r: [1, 1, 24, 8], piso: TERRA_ESCURA, mais: ['anforas-pontudas', 'barril', 'caixas-velhas'],
          n: ['barris-vinho', 'barris-vinho', 'anforas-pontudas', 4, 'anforas-pontudas', 'barris-vinho', 'barris-vinho', 'lamparina-pendurada'],
          s: ['barris-vinho', 'barris-vinho', 'anforas-vinho', 'anforas-vinho', 3, 'barril', 'barril', 'balde-goteira', 'caixas-velhas'],
          m: [[4, 3, 'mesa-tacas'], [4, 4, 'banco', 'norte'], [12, 3, 'prensa-uva'], [18, 3, 'barris-vinho'], [18, 4, 'caixas-velhas']] },
        { nome: 'sala dos tonéis', r: [26, 1, 42, 8], piso: PEDRA_ESCURA, mais: ['anforas-pontudas', 'cesto-uvas', 'barril', 'caixas-velhas'],
          n: ['barris-taverna', 'barris-taverna', 2, 'cesto-uvas', 'cesto-uvas', 2, 'barris-taverna'],
          s: ['barris-taverna', 'barris-taverna', 3, 'caixas-velhas', 'balde-goteira'],
          l: [2, 'anforas-pontudas'],
          m: [[4, 3, 'barris-vinho'], [10, 3, 'barris-vinho'], [4, 4, 'barris-vinho']] },
      ],
      liga: [['adega da Pórcia', 'sala dos tonéis']],
    },
  ],
});
const TABERNA_TRASTEVERE: Planta = {
  ...PORCIA.base,
  camas: [PORCIA.achar(0, 'quarto da Pórcia', 'cama-grande', 0, 0, 1)],
  sentar: [PORCIA.sentarEm(0, 'sala dos dados', 'banco')],
  mover: { 'dentro-taberna-trastevere': PORCIA.achar(0, 'sala dos dados', 'mesa-jogo-dados') },
  olhar: [
    PORCIA.olhe(PORCIA.achar(0, 'salão da taberna', 'balcao-trastevere'), 'O balcão da Pórcia. Cada caneca tem uma marca: um peixe, uma lira, uma estrela. Cliente fiel tem caneca própria.'),
    PORCIA.olhe(PORCIA.achar(0, 'sala da cantoria', 'harpa'), 'A sala da cantoria. De noite o Trastevere inteiro canta aqui. Se alguém perguntar, é só cantoria. Às vezes é.'),
    PORCIA.olhe(PORCIA.achar(0, 'salão da taberna', 'gato-taberna'), 'O gato da taberna dorme em cima do quadro dos vinhos. Ninguém sabe o nome dele. Cada freguês chama de um jeito, e ele atende todos.'),
    PORCIA.olhe(PORCIA.achar(1, 'adega da Pórcia', 'mesa-tacas'), 'A adega da Pórcia. Um barril tem um X de giz e não tem vinho: bate e soa oco. Dentro, alguém guardou cartas.'),
    PORCIA.abre(PORCIA.achar(0, 'quarto da Pórcia', 'bau-remendado'), { titulo: 'O baú da Pórcia', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Avental bordado', icone: 'capa', texto: 'O avental de festa da Pórcia, com uvas bordadas. Ela só usa no dia em que abriu a taberna.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Dado de reserva', icone: 'pedrinha', texto: 'Um dado igual ao da sorte, com três estrelas. Então são dois. Alguém fez de propósito.' }] },
    ] }),
  ],
};

// ================================================================ A CASA DAS CURAS DA HÍGIA (a ilha do Tibre)
// Na frente a sala das curas (onde a Hígia atende), com a botica de um lado e a enfermaria comprida do outro.
// O corredor atravessa a casa; em cima dele a sala das ervas e a cozinha e, no fundo, o quarto da Hígia, o
// lavatório e a despensa (com a escada do sótão). Atrás da enfermaria, a sala dos pontos: os gladiadores do
// Ludus vêm de noite, escondidos, costurar os cortes. Em cima, o secadouro das ervas e o sótão das raízes.
const HIGIA = montar({
  id: 'casa-curas',
  porta: 18,
  parede: '#e8e0c8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 24, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa das curas',
      w: 38,
      h: 36,
      comodos: [
        { nome: 'sala das curas', r: [12, 26, 25, 34], piso: XADREZ_CURA, principal: true, mais: ['cesto-ervas', 'pilha-toalhas', 'frascos-remedio', 'vaso-girassol', 'potes-ervas', 'jarros-oleo'],
          n: ['frascos-remedio', 'ervas-penduradas', 'potes-ervas', 3, 'ervas-penduradas', 'bacia-curas', 'balde-agua'],
          s: ['vaso-grande', 'banco-espera', 3, 'banco-espera', 'vaso-girassol'],
          o: [2, 'prateleira-vidrinhos'],
          l: [3, 'pilha-toalhas', 'cesto-roupa'],
          m: [[4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [9, 3, 'pilao-ervas'], [9, 4, 'banco', 'norte']] },
        { nome: 'botica', r: [1, 26, 10, 34], piso: TABUA_CLARA, mais: ['alambique', 'jarros-oleo', 'potes-ervas', 'cesto-ervas'],
          n: ['prateleira-unguentos', 'potes-ervas', 'frascos-remedio', 'prateleira-frascos'],
          o: [2, 'prateleira-vidrinhos', 'cesto-ervas', 1, 'jarros-oleo'],
          s: ['potes-ervas', 'cesto-ervas', 3, 'alambique'],
          m: [[4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte']] },
        { nome: 'enfermaria', r: [27, 13, 36, 34], piso: XADREZ_CURA, mais: ['pilha-toalhas', 'bacia-curas', 'frascos-remedio', 'cesto-roupa', 'balde-agua', 'braseiro', 'vaso-girassol'],
          n: ['catre', 'bacia-curas', 'catre', 'ervas-penduradas', 'catre'],
          l: [3, 'catre', 'pilha-toalhas', 'catre', 1, 'balde-agua', 'catre', 'lamparina-pendurada', 'catre'],
          s: ['pilha-toalhas', 'cesto-roupa', 3, 'braseiro'],
          o: [5, 'frascos-remedio', 'lamparina-pendurada'],
          m: [[3, 4, 'cama-palha'], [5, 4, 'cama-palha'], [3, 9, 'mesa'], [3, 10, 'banco', 'norte'], [3, 14, 'cama-palha'], [5, 14, 'cama-palha'], [4, 18, 'mesa'], [4, 19, 'banco', 'norte']] },
        { nome: 'corredor', r: [1, 22, 25, 24], piso: TABUA, principal: true,
          n: [3, 'ervas-penduradas', 9, 'lamparina-pendurada', 8, 'ervas-penduradas'],
          m: [[10, 1, 'passadeira']] },
        { nome: 'sala das ervas', r: [1, 12, 12, 20], piso: TERRA_ERVA, mais: ['cesto-ervas', 'potes-ervas', 'vasos-mudas', 'regador-mudas', 'raizes-penduradas'],
          n: ['ervas-secas', 'ervas-secas', 'ervas-penduradas', 'cesto-ervas', 'raizes-penduradas', 2, 'potes-ervas', 'frascos-remedio'],
          o: [2, 'cesto-ervas', 1, 'regador-mudas'],
          s: ['vasos-mudas', 'vasos-mudas', 4, 'cesto-cogumelos', 'balde-agua'],
          m: [[4, 3, 'mesa-flores'], [4, 4, 'pilao-ervas'], [5, 4, 'banco', 'norte']] },
        { nome: 'cozinha', r: [14, 12, 25, 20], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas', 3, 'balcao-potes'],
          l: [2, 'tanque-agua', 'pilha-lenha', 'barril'],
          s: ['cesto-legumes', 'anforas-vinho', 4, 'cesto-ervas', 'barril'],
          m: [[4, 4, 'mesa-familia'], [4, 3, 'cadeira', 'sul'], [5, 5, 'cadeira', 'norte'], [6, 4, 'cadeira', 'oeste']] },
        { nome: 'quarto da Hígia', r: [1, 1, 9, 10], piso: TABUA_CLARA,
          n: ['cama', 'espelho-bronze', 'comoda', 'vaso-girassol'],
          o: [3, 'ervas-penduradas'],
          l: [2, 'estante'],
          s: ['bau-remendado', 'cesto-roupa', 3, 'braseiro'],
          m: [[3, 5, 'mesa'], [3, 6, 'banco', 'norte'], [2, 2, 'tapete-azul']] },
        { nome: 'lavatório', r: [11, 1, 17, 10], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          o: [2, 'tanque-agua', 2, 'ganchos-toalha'],
          s: ['balde-agua', 'cesto-roupa', 2, 'bacia-barbeiro'],
          m: [[3, 5, 'banco-banho']] },
        { nome: 'despensa', r: [19, 1, 25, 10], piso: PEDRA,
          n: ['sacos-farinha', 'anforas-vinho', 'barril'],
          l: [2, 'despensa', 1, 'sacos-grao'],
          s: ['cesto-legumes', 'barril', 2, 'potes-ervas'],
          o: [2, 'jarros-oleo', 'cesto-ervas'],
          m: [[3, 5, 'mesa-massa']] },
        { nome: 'sala dos pontos', r: [27, 1, 36, 11], piso: TABUA_ESCURA, mais: ['pilha-toalhas', 'balde-agua', 'jarros-oleo', 'cesto-roupa'],
          n: ['prateleira-unguentos', 'lamparina-pendurada', 'bacia-curas', 'balde-agua', 'pilha-toalhas'],
          l: [2, 'suporte-armas', 1, 'escudo-na-parede', 'manequim-armadura'],
          s: ['cesto-roupa', 'banco-comprido', 3, 'frascos-remedio'],
          o: [3, 'prateleira-vidrinhos', 'jarros-oleo'],
          m: [[4, 4, 'mesa-mapa'], [3, 5, 'banco', 'leste'], [6, 5, 'banco', 'oeste']] },
      ],
      liga: [['sala das curas', 'corredor'], ['sala das curas', 'botica'], ['sala das curas', 'enfermaria'], ['corredor', 'enfermaria'], ['corredor', 'sala das ervas'], ['corredor', 'cozinha'], ['sala das ervas', 'quarto da Hígia'], ['cozinha', 'lavatório'], ['cozinha', 'despensa'], ['enfermaria', 'sala dos pontos']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 38,
      h: 10,
      parede: '#a08a60',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'secadouro das ervas', r: [1, 1, 22, 8], piso: TABUA_VELHA, mais: ['cesto-ervas', 'ervas-secas', 'sacos-grao', 'caixas-velhas', 'cesto-cogumelos'],
          n: ['ervas-penduradas', 'cesto-ervas', 'ervas-secas', 'ervas-penduradas', 2, 'raizes-penduradas', 'sacos-grao', 'caixas-velhas', 2, 'janela-arco', 'ervas-secas', 'ervas-penduradas'],
          s: ['cesto-ervas', 'ervas-penduradas', 'sacos-grao', 2, 'cesto-cogumelos', 'raizes-penduradas', 3, 'caixas-velhas', 'balde-goteira'],
          m: [[3, 3, 'varal-roupa'], [3, 4, 'caixas-velhas'], [9, 3, 'mesa-flores'], [9, 4, 'banco', 'norte'], [15, 3, 'varal-roupa'], [16, 4, 'potes-ervas']] },
        { nome: 'sótão das raízes', r: [24, 1, 36, 8], piso: TABUA_CINZA, mais: ['cesto-cogumelos', 'caixas-velhas', 'cesto-ervas', 'sacos-grao'],
          n: [2, 'raizes-penduradas', 'cesto-cogumelos', 'caixas-velhas', 2, 'raizes-penduradas', 'cesto-ervas'],
          s: ['caixas-velhas', 'cesto-cogumelos', 3, 'balde-goteira', 'caixas-velhas'],
          l: [2, 'potes-ervas'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [8, 3, 'varal-roupa']] },
      ],
      liga: [['secadouro das ervas', 'sótão das raízes']],
    },
  ],
});
const CASA_CURAS: Planta = {
  ...HIGIA.base,
  camas: [HIGIA.achar(0, 'quarto da Hígia', 'cama', 0, 0, 1)],
  sentar: [HIGIA.sentarEm(0, 'sala das curas', 'banco')],
  mover: { 'dentro-casa-curas': HIGIA.achar(0, 'sala das curas', 'pilao-ervas') },
  olhar: [
    HIGIA.olhe(HIGIA.achar(0, 'enfermaria', 'catre'), 'A enfermaria da Hígia. Cada catre tem um pano dobrado no pé e um copo de chá de ervas, ainda morno.'),
    HIGIA.olhe(HIGIA.achar(0, 'sala dos pontos', 'mesa-mapa'), 'A sala dos pontos. Agulha, linha, vinho para lavar o corte. Na parede, riscos de giz: um para cada gladiador que entrou aqui de noite e saiu andando.'),
    HIGIA.olhe(HIGIA.achar(0, 'sala das ervas', 'mesa-flores'), 'As mudas da Hígia, cada uma com uma plaquinha: FEBRE, TOSSE, SONO. Uma está sem nome, e a Hígia rega essa primeiro.'),
    HIGIA.olhe(HIGIA.achar(1, 'secadouro das ervas', 'mesa-flores'), 'O secadouro: ervas de cabeça para baixo, do teto até quase o chão. Cheira a chá, a mato e a chuva.'),
    HIGIA.abre(HIGIA.achar(0, 'quarto da Hígia', 'bau-remendado'), { titulo: 'O baú da Hígia', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Lista dos remédios', icone: 'pagina', texto: 'A lista de sempre: para febre, para tosse, para tristeza. Para tristeza ela escreveu: CONVERSA. E sublinhou duas vezes.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Fita de lutador', icone: 'etiqueta', texto: 'Uma fita de amarrar o braço, de gladiador. Deixaram de presente. Não tem nome, só um olho riscado com um X.' }] },
    ] }),
  ],
};

// ================================================================ OS ARCOS DO CÍLON (Campo de Marte)
// Na frente a loja dos arcos; do lado direito, a galeria de tiro comprida (os alvos lá no fundo); do lado
// esquerdo, a oficina onde o Cílon curva a madeira. O corredor leva à sala das flechas e à cozinha; atrás, o
// depósito da madeira, o quarto do aprendiz (com a escada do sótão), o quarto do Cílon, a sala de jantar e o
// lavatório. Em cima, o secadouro das varas e o sótão das penas.
const CILON = montar({
  id: 'arqueiro',
  porta: 22,
  parede: '#c8b48c',
  paredeEstilo: 'reboco',
  escadas: [{ x: 9, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'os arcos do Cílon',
      w: 44,
      h: 32,
      comodos: [
        { nome: 'loja dos arcos', r: [12, 24, 32, 30], piso: TERRA, principal: true, mais: ['aljavas-na-parede', 'barril', 'vaso-grande', 'caixas-velhas', 'penas-flecha', 'cesto-penas'],
          n: ['suporte-armas', 'arcos-na-parede', 'aljavas-na-parede', 2, 'penas-flecha', 3, 'arcos-na-parede', 'suporte-armas', 1, 'aljavas-na-parede'],
          s: ['vaso-grande', 'banco-espera', 5, 'banco-espera', 'barril'],
          o: [1, 'lamparina-pendurada'],
          l: [1, 'lamparina-pendurada'],
          m: [[4, 3, 'balcao'], [13, 3, 'mesa-flechas'], [13, 4, 'banco', 'norte']] },
        { nome: 'galeria de tiro', r: [34, 10, 42, 30], piso: TERRA_AREIA, mais: ['aljavas-na-parede', 'balde-agua', 'caixas-velhas', 'cesto-penas', 'barril', 'arcos-na-parede'],
          n: ['feno-mercado', 1, 'feno-mercado', 1, 'feno-mercado'],
          l: [4, 'lamparina-pendurada', 6, 'arcos-na-parede', 4, 'lamparina-pendurada'],
          s: ['banco-comprido', 3, 'suporte-armas'],
          m: [[1, 1, 'alvo-tiro'], [4, 1, 'alvo-tiro'], [7, 1, 'alvo-tiro']] },
        { nome: 'oficina dos arcos', r: [1, 20, 10, 30], piso: TABUA_VELHA, mais: ['tabuas-curvas', 'rolos-corda', 'pilha-lenha', 'balde-agua', 'caixas-velhas'],
          n: ['tabuas-empilhadas', 'tabuas-curvas', 2, 'ferramentas-parede'],
          o: [2, 'arcos-na-parede', 1, 'pilha-lenha', 1, 'serrotes-na-parede'],
          s: ['barril', 'cesto-penas'],
          m: [[4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte'], [5, 8, 'bigorna']] },
        { nome: 'corredor', r: [12, 20, 32, 22], piso: TABUA, principal: true,
          n: [8, 'arcos-na-parede', 6, 'lamparina-pendurada'],
          m: [[8, 1, 'passadeira']] },
        { nome: 'sala das flechas', r: [12, 10, 20, 18], piso: TABUA_CLARA, mais: ['penas-flecha', 'cesto-penas', 'aljavas-na-parede', 'caixas-velhas', 'barril'],
          n: ['penas-flecha', 'cesto-penas', 1, 'aljavas-na-parede'],
          o: [2, 'arcos-na-parede'],
          m: [[3, 4, 'mesa-flechas'], [3, 5, 'banco', 'norte'], [4, 5, 'banco', 'norte']] },
        { nome: 'cozinha', r: [22, 10, 32, 18], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas', 2, 'balcao-potes'],
          l: [2, 'tanque-agua', 'pilha-lenha'],
          m: [[4, 4, 'mesa-familia'], [4, 3, 'cadeira', 'sul'], [5, 5, 'cadeira', 'norte']] },
        { nome: 'depósito da madeira', r: [1, 10, 10, 18], piso: TERRA_ESCURA, mais: ['tabuas-curvas', 'pilha-lenha', 'rolos-corda', 'caixas-velhas', 'barril'],
          n: ['tabuas-empilhadas', 'tabuas-curvas', 'pilha-lenha'],
          m: [[4, 4, 'tabuas-empilhadas']] },
        { nome: 'quarto do Cílon', r: [12, 1, 20, 8], piso: TABUA_ESCURA,
          n: ['cama', 'comoda', 1, 'escudo-na-parede'],
          o: [3, 'arcos-na-parede'],
          s: ['bau-viajante', 1, 'manequim-armadura'],
          m: [[4, 4, 'mesa'], [4, 5, 'banco', 'norte'], [1, 3, 'tapete']] },
        { nome: 'sala de jantar', r: [22, 1, 32, 8], piso: MOSAICO,
          n: ['afresco', 'vaso-grande', 3, 'larario'],
          m: [[3, 3, 'mesa-comprida'], [3, 2, 'banco-comprido', 'sul'], [3, 4, 'banco-comprido', 'norte'], [2, 2, 'tapete-grande']] },
        { nome: 'quarto do aprendiz', r: [1, 1, 10, 8], piso: TABUA_VELHA,
          n: ['cama-palha', 'cesto-roupa', 1, 'arcos-na-parede'],
          s: ['bau-remendado', 1, 'banco'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte']] },
        { nome: 'lavatório', r: [34, 1, 42, 8], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          l: [2, 'tanque-agua'],
          m: [[3, 4, 'banco-banho']] },
      ],
      liga: [['loja dos arcos', 'corredor'], ['loja dos arcos', 'galeria de tiro'], ['loja dos arcos', 'oficina dos arcos'], ['corredor', 'oficina dos arcos'], ['corredor', 'sala das flechas'], ['corredor', 'cozinha'], ['oficina dos arcos', 'depósito da madeira'], ['cozinha', 'sala de jantar'], ['sala de jantar', 'quarto do Cílon'], ['depósito da madeira', 'quarto do aprendiz'], ['sala de jantar', 'lavatório']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 44,
      h: 10,
      parede: '#a08a60',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'secadouro das varas', r: [1, 1, 20, 8], piso: TABUA_VELHA, mais: ['tabuas-curvas', 'caixas-velhas', 'rolos-corda', 'balde-goteira', 'cesto-penas'],
          n: [2, 'tabuas-empilhadas', 2, 'tabuas-curvas', 1, 'janela-arco'],
          s: ['caixas-velhas', 'balde-goteira', 3, 'pilha-lenha'],
          m: [[4, 4, 'varal-roupa'], [12, 3, 'mesa-oficina'], [12, 4, 'banco', 'norte']] },
        { nome: 'sótão das penas', r: [22, 1, 42, 8], piso: TABUA_CINZA, mais: ['cesto-penas', 'caixas-velhas', 'malas-viajantes', 'balde-goteira', 'sacos-grao'],
          n: ['cesto-penas', 'penas-flecha', 2, 'caixas-velhas', 3, 'janela-arco'],
          s: ['malas-viajantes', 2, 'caixas-velhas'],
          m: [[5, 3, 'mesa-flechas'], [5, 4, 'banco', 'norte'], [13, 3, 'sacos-grao']] },
      ],
      liga: [['secadouro das varas', 'sótão das penas']],
    },
  ],
});
const ARQUEIRO: Planta = {
  ...CILON.base,
  camas: [CILON.achar(0, 'quarto do Cílon', 'cama', 0, 0, 1)],
  sentar: [CILON.sentarEm(0, 'loja dos arcos', 'banco')],
  mover: { 'dentro-arqueiro': CILON.achar(0, 'sala das flechas', 'mesa-flechas') },
  olhar: [
    CILON.olhe(CILON.achar(0, 'galeria de tiro', 'alvo-tiro', 1), 'A galeria de tiro. Três alvos de palha lá no fundo, furados em volta do meio. O meio está inteiro.'),
    CILON.olhe(CILON.achar(0, 'loja dos arcos', 'balcao'), 'Arcos do menor ao maior. O menor é de criança e não está à venda: o Cílon diz que é de um menino que ainda vai voltar para buscar.'),
    CILON.olhe(CILON.achar(0, 'quarto do Cílon', 'manequim-armadura'), 'A armadura velha do Cílon, de sargento, com um amassado no ombro. Ele não conta como foi. Só diz: foi longe.'),
    CILON.olhe(CILON.achar(1, 'sótão das penas', 'mesa-flechas'), 'Penas de ganso separadas por cor: branca para treino, cinza para caça. Numa caixinha, penas azuis. Ninguém sabe de que pássaro.'),
    CILON.abre(CILON.achar(0, 'quarto do Cílon', 'bau-viajante'), { titulo: 'O baú do Cílon', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Corda de arco', icone: 'corda', texto: 'Uma corda de reserva, enrolada com cuidado. O Cílon diz que arco sem corda de reserva é promessa sem testemunha.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Medalha amassada', icone: 'moeda', texto: 'Uma medalha do exército, amassada de propósito, com uma pedra. Do lado de trás, riscado: NÃO POR ISSO.' }] },
    ] }),
  ],
};

// ================================================================ AS TINTAS DA ÊNIA (Campo de Marte)
// Na frente a loja das tintas; do lado esquerdo, a oficina da fuligem (onde a tinta preta nasce); um
// corredor comprido do lado direito leva à sala das cores, ao depósito dos potes e ao quarto da Ênia. No
// meio, a sala dos copistas (que compram a tinta e copiam ali mesmo) e a cozinha; atrás, o lavatório, a
// sala, a sala de jantar e a despensa (com a escada do porão das tintas secretas).
const ENIA = montar({
  id: 'tinteiro',
  porta: 22,
  parede: '#d8d0c4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 29, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'as tintas da Ênia',
      w: 46,
      h: 36,
      comodos: [
        { nome: 'loja das tintas', r: [14, 28, 30, 34], piso: LADRILHO_CLARO, principal: true, mais: ['potes-tinta', 'jarros-fuligem', 'vaso-grande', 'caixas-velhas', 'prateleira-tinteiros', 'penas-escrever'],
          n: ['prateleira-tinteiros', 'potes-tinta', 2, 'potes-tinta-preta', 'jarros-fuligem', 2, 'prateleira-tinteiros'],
          s: ['vaso-grande', 'banco-espera', 3, 'tina-azul', 'tina-vermelha', 'tina-amarela'],
          o: [1, 'lamparina-pendurada'],
          m: [[3, 3, 'balcao'], [11, 3, 'mesa-copista'], [11, 4, 'banco', 'norte']] },
        { nome: 'oficina da fuligem', r: [1, 20, 12, 34], piso: PEDRA_ESCURA, mais: ['jarros-fuligem', 'pilha-lenha', 'balde-agua', 'barril', 'caixas-velhas', 'potes-tinta-preta'],
          n: ['forno-pedra', 1, 'jarros-fuligem', 'pilha-lenha'],
          o: [4, 'caldeirao-tinta', 1, 'jarros-fuligem'],
          s: ['balde-agua', 'barril', 2, 'pilha-lenha'],
          m: [[4, 6, 'mesa-oficina'], [5, 7, 'pilao-fuligem'], [4, 10, 'caldeirao-tinta']] },
        { nome: 'corredor', r: [32, 1, 34, 34], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada', 12, 'lamparina-pendurada'],
          m: [[1, 15, 'passadeira', 'leste']] },
        { nome: 'sala das cores', r: [36, 22, 44, 34], piso: LADRILHO, mais: ['potes-tinta', 'balde-agua', 'cesto-flores', 'jarros-fuligem', 'prateleira-vasos'],
          n: ['tina-azul', 'tina-vermelha', 'tina-amarela', 1, 'prateleira-vasos'],
          l: [3, 'varal-roupa'],
          s: ['potes-tinta', 'cesto-flores', 2, 'balde-agua'],
          m: [[3, 6, 'mesa-pintura'], [3, 7, 'banco', 'norte']] },
        { nome: 'depósito dos potes', r: [36, 12, 44, 20], piso: TABUA_VELHA, mais: ['potes-tinta', 'jarros-fuligem', 'caixas-velhas', 'anforas-vinho', 'barril', 'sacos-grao'],
          n: ['prateleira-vasos', 'potes-tinta-preta', 1, 'caixas-velhas'],
          m: [[3, 4, 'caixas-velhas'], [4, 4, 'potes-tinta']] },
        { nome: 'quarto da Ênia', r: [36, 1, 44, 10], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'estante'],
          s: ['bau-remendado', 'cesto-roupa'],
          l: [3, 'afresco'],
          m: [[3, 5, 'mesa-leitura'], [3, 6, 'cadeira', 'norte'], [2, 2, 'tapete-azul']] },
        { nome: 'sala dos copistas', r: [14, 18, 30, 26], piso: TABUA_CLARA, mais: ['penas-escrever', 'potes-tinta', 'lamparina-copista', 'caixote-livros', 'cesto-roupa'],
          n: ['estante-copias', 2, 'lamparina-pendurada', 2, 'estante-copias'],
          m: [[2, 3, 'mesa-copista'], [2, 4, 'banco', 'norte'], [7, 3, 'mesa-copista'], [7, 4, 'banco', 'norte'], [12, 3, 'mesa-copiar'], [12, 4, 'banco', 'norte']] },
        { nome: 'cozinha', r: [14, 8, 30, 16], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          s: ['balcao-potes', 2, 'tanque-agua', 3, 'pilha-lenha'],
          m: [[6, 3, 'mesa-familia'], [6, 2, 'cadeira', 'sul'], [7, 4, 'cadeira', 'norte']] },
        { nome: 'lavatório', r: [1, 8, 12, 18], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          o: [3, 'tanque-agua'],
          m: [[5, 5, 'banco-banho']] },
        { nome: 'sala de jantar', r: [14, 1, 22, 6], piso: MOSAICO_VERDE,
          n: ['afresco', 'larario', 2, 'vaso-grande'],
          m: [[3, 2, 'mesa-comprida'], [3, 3, 'banco-comprido', 'norte']] },
        { nome: 'despensa', r: [24, 1, 30, 6], piso: PEDRA, m: [[2, 3, 'mesa-massa']] },
        { nome: 'sala', r: [1, 1, 12, 6], piso: TABUA_ESCURA,
          n: ['sofa', 'vaso-girassol', 2, 'afresco'],
          m: [[4, 3, 'mesa'], [4, 2, 'tapete']] },
      ],
      liga: [['loja das tintas', 'corredor'], ['loja das tintas', 'oficina da fuligem'], ['loja das tintas', 'sala dos copistas'], ['corredor', 'sala das cores'], ['corredor', 'depósito dos potes'], ['corredor', 'quarto da Ênia'], ['corredor', 'sala dos copistas'], ['corredor', 'cozinha'], ['cozinha', 'lavatório'], ['cozinha', 'sala de jantar'], ['cozinha', 'despensa'], ['sala de jantar', 'sala']],
    },
    {
      nome: 'porão',
      nivel: -1,
      w: 46,
      h: 10,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão dos potes', r: [1, 1, 22, 8], piso: PEDRA_ESCURA, mais: ['potes-tinta', 'jarros-fuligem', 'barril', 'caixas-velhas', 'balde-goteira', 'sacos-grao'],
          n: ['jarros-fuligem', 'potes-tinta-preta', 3, 'caixas-velhas', 'barril', 4, 'lamparina-pendurada'],
          m: [[4, 3, 'caixas-velhas'], [10, 3, 'mesa-oficina'], [10, 4, 'banco', 'norte']] },
        { nome: 'porão das tintas secretas', r: [24, 1, 44, 8], piso: TERRA_ESCURA, mais: ['potes-tinta', 'jarros-fuligem', 'caixas-velhas', 'balde-goteira'],
          n: [8, 'prateleira-tinteiros', 3, 'lamparina-pendurada'],
          s: ['caldeirao-tinta', 'potes-tinta', 3, 'caixas-velhas'],
          m: [[4, 3, 'mesa-copista'], [4, 4, 'banco', 'norte'], [12, 3, 'caldeirao-tinta']] },
      ],
      liga: [['porão dos potes', 'porão das tintas secretas']],
    },
  ],
});
const TINTEIRO: Planta = {
  ...ENIA.base,
  camas: [ENIA.achar(0, 'quarto da Ênia', 'cama', 0, 0, 1)],
  sentar: [ENIA.sentarEm(0, 'sala dos copistas', 'banco')],
  mover: { 'dentro-tinteiro': ENIA.achar(0, 'oficina da fuligem', 'pilao-fuligem') },
  olhar: [
    ENIA.olhe(ENIA.achar(0, 'loja das tintas', 'balcao'), 'As tintas da Ênia: preta de fuligem, vermelha de terra, azul de pedra moída. A azul custa o preço de um par de sandálias.'),
    ENIA.olhe(ENIA.achar(0, 'sala das cores', 'mesa-pintura'), 'As tinas da Ênia: azul, vermelha e amarela. As mãos dela são das três cores, até o cotovelo.'),
    ENIA.olhe(ENIA.achar(0, 'sala dos copistas', 'mesa-copiar'), 'Os copistas compram a tinta e copiam aqui mesmo. Cada um tem um pote com o nome. Um pote não tem nome, e está sempre cheio.'),
    ENIA.olhe(ENIA.achar(1, 'porão das tintas secretas', 'mesa-copista'), 'Uma tinta que some quando seca e volta quando esquenta no fogo. A Ênia diz que é para brincadeira de criança. É muito pote para brincadeira.'),
    ENIA.abre(ENIA.achar(0, 'quarto da Ênia', 'bau-remendado'), { titulo: 'O baú da Ênia', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Luvas manchadas', icone: 'capa', texto: 'Luvas de couro, azuis num dedo, vermelhas no outro. A Ênia nunca usa. Diz que a mão precisa sentir a tinta.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Carta em branco', icone: 'pagina', texto: 'Uma folha que parece em branco. Perto do fogo, aparecem três estrelas no canto.' }] },
    ] }),
  ],
};

// ================================================================ A TABERNA DO PEIXE FRITO (Óstia)
// O salão grande na frente, com as mesas compridas dos marinheiros e o mapa do mar na parede; do lado, a
// cozinha de fritar. Um corredor sobe pelo meio: de um lado a despensa do peixe, a sala da dona e o quarto
// dela (com a escada da adega); do outro, a sala do garum, o quarto dos marinheiros e o lavatório. Embaixo, a
// adega do garum e o depósito das redes.
const MARINA = montar({
  id: 'taberna-peixe',
  porta: 25,
  parede: '#e8dcc0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 14, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a taberna do peixe frito',
      w: 40,
      h: 34,
      comodos: [
        { nome: 'salão do peixe frito', r: [12, 20, 38, 32], piso: XADREZ_PEIXE, principal: true, mais: ['barril', 'anforas-garum', 'cesto-peixe', 'vaso-grande', 'banco-canto', 'caixa-iscas', 'redes-na-parede', 'boias', 'mesa-peixe'],
          n: ['barril', 'anforas-garum', 5, 'mapa-mar', 'lamparina-pendurada', 4, 'peixes-pendurados', 'caldeirao-sopa', 'barril'],
          s: ['vaso-grande', 'banco-canto', 4, 'redes-na-parede', 6, 'banco-canto', 'cesto-peixe'],
          m: [[2, 3, 'balcao-peixe'], [2, 4, 'banco', 'norte'], [9, 3, 'mesa-peixe'], [9, 4, 'banco', 'norte'], [10, 4, 'banco', 'norte'], [15, 3, 'mesa-peixe'], [15, 4, 'banco', 'norte'], [16, 4, 'banco', 'norte'], [21, 3, 'mesa-peixe'], [21, 4, 'banco', 'norte'],
            [9, 8, 'mesa-peixe'], [9, 9, 'banco', 'norte'], [15, 8, 'mesa-peixe'], [16, 9, 'banco', 'norte'], [21, 8, 'mesa-peixe'], [21, 9, 'banco', 'norte']] },
        { nome: 'cozinha de fritar', r: [1, 20, 10, 32], piso: LADRILHO_FORNO, mais: ['cesto-peixe', 'pilha-lenha', 'jarra-oleo', 'balde-agua', 'barril', 'sacos-farinha'],
          n: ['fogao', 'caldeirao', 'panelas-penduradas', 1, 'balcao-potes'],
          o: [3, 'forno-pequeno-barro', 1, 'jarra-oleo'],
          m: [[4, 5, 'mesa-massa'], [4, 8, 'caldeirao-sopa']] },
        { nome: 'corredor', r: [17, 1, 19, 18], piso: TABUA_AZUL, principal: true,
          o: [2, 'lamparina-pendurada'],
          l: [4, 'remos-na-parede', 6, 'lamparina-pendurada'],
          m: [[1, 8, 'passadeira', 'leste']] },
        { nome: 'quarto da dona', r: [1, 1, 7, 9], piso: TABUA_CLARA,
          n: ['cama', 'comoda'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[3, 4, 'mesa'], [3, 5, 'banco', 'norte']] },
        { nome: 'sala da dona', r: [9, 1, 15, 9], piso: TABUA_ESCURA,
          n: ['sofa'],
          s: ['vaso-grande', 1, 'anzois-na-parede'],
          m: [[2, 4, 'mesa'], [2, 5, 'cadeira', 'norte'], [1, 3, 'tapete']] },
        { nome: 'despensa do peixe', r: [1, 11, 15, 18], piso: PEDRA_MAR, mais: ['sacos-grao', 'sacos-farinha', 'barril', 'cesto-peixe', 'anforas-garum', 'cesto-legumes', 'jarra-oleo'],
          n: ['peixe-seco-na-parede', 'despensa', 2, 'peixe-seco-na-parede'],
          m: [[5, 3, 'mesa-massa'], [10, 3, 'barril']] },
        { nome: 'sala do garum', r: [21, 11, 29, 18], piso: PEDRA, mais: ['anforas-garum', 'anforas-pontudas', 'balde-agua', 'cesto-peixe', 'barril'],
          n: ['tanque-agua', 1, 'anforas-pontudas'],
          m: [[3, 3, 'mesa-oficina'], [3, 4, 'banco', 'norte']] },
        { nome: 'quarto dos marinheiros', r: [21, 1, 38, 9], piso: TABUA_BARCO, mais: ['cesto-roupa', 'malas-viajantes', 'redes-na-parede', 'lampiao-pescador'],
          n: ['beliche', 'beliche', 1, 'beliche', 'beliche', 2, 'beliche', 'beliche', 1, 'mapa-estrelas'],
          s: ['bau-viajante', 2, 'cesto-roupa', 3, 'nichos-trouxas'],
          m: [[7, 4, 'mesa-taverna'], [7, 5, 'banco', 'norte'], [8, 5, 'banco', 'norte']] },
        { nome: 'lavatório', r: [31, 11, 38, 18], piso: LADRILHO_AZUL,
          s: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          l: [1, 'tanque-agua'],
          m: [[3, 3, 'banco-banho']] },
      ],
      liga: [['salão do peixe frito', 'corredor'], ['salão do peixe frito', 'cozinha de fritar'], ['cozinha de fritar', 'despensa do peixe'], ['corredor', 'despensa do peixe'], ['corredor', 'sala da dona'], ['sala da dona', 'quarto da dona'], ['corredor', 'sala do garum'], ['corredor', 'quarto dos marinheiros'], ['quarto dos marinheiros', 'lavatório']],
    },
    {
      nome: 'adega',
      nivel: -1,
      w: 40,
      h: 10,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'adega do garum', r: [1, 1, 20, 8], piso: TERRA_ESCURA, mais: ['caixas-velhas', 'balde-goteira', 'anforas-pontudas'],
          n: ['barris-vinho', 'barris-vinho', 'anforas-garum', 'anforas-garum', 5, 'barris-vinho', 'anforas-pontudas', 'anforas-pontudas'],
          s: ['barril', 'barril', 2, 'caixas-velhas', 'balde-goteira'],
          m: [[5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [11, 3, 'tanque-agua']] },
        { nome: 'depósito das redes', r: [22, 1, 38, 8], piso: PEDRA_RIO, mais: ['rolos-corda', 'boias', 'cesto-redes', 'caixa-iscas', 'boia-cortica', 'caixas-velhas'],
          n: ['redes-na-parede', 'cesto-redes', 'boias', 3, 'rolos-corda', 'redes-na-parede'],
          m: [[5, 3, 'bastidor-rede'], [5, 4, 'banco', 'norte'], [11, 3, 'caixas-velhas']] },
      ],
      liga: [['adega do garum', 'depósito das redes']],
    },
  ],
});
const TABERNA_PEIXE: Planta = {
  ...MARINA.base,
  camas: [MARINA.achar(0, 'quarto da dona', 'cama', 0, 0, 1)],
  sentar: [MARINA.sentarEm(0, 'salão do peixe frito', 'banco')],
  mover: { 'dentro-taberna-peixe': MARINA.achar(0, 'salão do peixe frito', 'mapa-mar') },
  olhar: [
    MARINA.olhe(MARINA.achar(0, 'salão do peixe frito', 'balcao-peixe'), 'O balcão do peixe frito. Peixe no pão, peixe na tigela, peixe no palito. Quem pede carne ganha um olhar comprido.'),
    MARINA.olhe(MARINA.achar(0, 'quarto dos marinheiros', 'mesa-taverna'), 'O quarto dos marinheiros que esperam barco. Cada beliche tem um nome riscado na madeira, de quem dormiu ali. Tem nome de muito longe.'),
    MARINA.olhe(MARINA.achar(0, 'sala do garum', 'mesa-oficina'), 'O garum: molho de peixe, que fica meses no sol. O cheiro dá para sentir da rua. A dona diz que o cheiro é o melhor anúncio de Óstia.'),
    MARINA.olhe(MARINA.achar(1, 'depósito das redes', 'bastidor-rede'), 'Redes de marinheiros que não voltaram para buscar. A dona guarda todas, com uma etiqueta: o nome do barco e o dia.'),
    MARINA.abre(MARINA.achar(0, 'quarto da dona', 'bau-remendado'), { titulo: 'O baú da dona da taberna', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Avental de sal', icone: 'capa', texto: 'O avental de fritar, duro de sal. Lavar não adianta: o mar já entrou no pano.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Conta do fiado', icone: 'pagina', texto: 'Quem ficou devendo peixe. Ao lado de um nome, escrito: BARCO DAS ESTRELAS. PAGA NA VOLTA.' }] },
    ] }),
  ],
};

// ================================================================ A CASA DO FAROLEIRO (Óstia)
// Na frente a sala do óleo (onde se enche a lamparina do farol), com a oficina das lanternas e o depósito de
// lenha dos lados. O corredor sobe pela esquerda: a sala do caderno (as noites anotadas) e o quarto da menina;
// do outro lado, a cozinha, o lavatório, a sala de jantar comprida, o quarto do faroleiro e a sala (com a
// escada do mirante). Em cima, o mirante da luneta e a sala das estrelas.
const FAROLEIRO = montar({
  id: 'casa-faroleiro',
  porta: 19,
  parede: '#e4e0d4',
  paredeEstilo: 'pedra',
  escadas: [{ x: 35, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do faroleiro',
      w: 38,
      h: 34,
      comodos: [
        { nome: 'sala do óleo', r: [12, 26, 26, 32], piso: PEDRA_MAR, principal: true, mais: ['jarra-oleo', 'barril', 'jarros-oleo', 'balde-agua', 'lampiao-pescador', 'caixas-velhas'],
          n: ['oleo-farol', 'oleo-farol', 2, 'jarra-oleo', 'barril', 3, 'lamparina-pendurada'],
          s: ['barril', 'jarros-oleo'],
          m: [[4, 3, 'mesa-pavio'], [9, 3, 'balcao']] },
        { nome: 'corredor', r: [12, 1, 14, 24], piso: TABUA_CINZA, principal: true,
          o: [3, 'lamparina-pendurada'],
          l: [12, 'mapa-mar'],
          m: [[1, 10, 'passadeira', 'leste']] },
        { nome: 'oficina das lanternas', r: [1, 20, 10, 32], piso: PEDRA_ESCURA, mais: ['lampiao-pescador', 'castical', 'jarra-oleo', 'cesto-pavios', 'caixas-velhas', 'balde-agua'],
          n: ['mesa-oficina', 1, 'ferramentas-parede', 'lampiao-pescador'],
          o: [3, 'cesto-pavios', 1, 'lamparina-pendurada'],
          m: [[4, 5, 'mesa-pavio'], [4, 8, 'braseiro-farol']] },
        { nome: 'sala do caderno', r: [1, 11, 10, 18], piso: TABUA_ESCURA, mais: ['caixote-livros', 'castical', 'vaso-grande', 'lamparina-pendurada'],
          n: ['estante-cadernos', 1, 'mapa-estrelas', 'estante'],
          m: [[3, 3, 'mesa-leitura'], [3, 4, 'cadeira', 'norte'], [6, 3, 'diario-farol']] },
        { nome: 'quarto da menina', r: [1, 1, 10, 9], piso: TABUA_CLARA,
          n: ['cama-crianca', 'cesto-brinquedos', 1, 'janela-arco'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[4, 4, 'mesa'], [4, 5, 'banco', 'norte'], [1, 3, 'tapete-azul']] },
        { nome: 'depósito de lenha', r: [28, 26, 36, 32], piso: TERRA, mais: ['pilha-lenha', 'tabuas-empilhadas', 'caixas-velhas', 'barril', 'rolos-corda', 'oleo-farol'],
          n: ['pilha-lenha', 'pilha-lenha', 2, 'tabuas-empilhadas'],
          m: [[3, 3, 'caixas-velhas']] },
        { nome: 'cozinha', r: [16, 17, 26, 24], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[4, 4, 'mesa-familia'], [4, 3, 'cadeira', 'sul'], [5, 5, 'cadeira', 'norte']] },
        { nome: 'lavatório', r: [28, 17, 36, 24], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          l: [2, 'tanque-agua'],
          m: [[3, 4, 'banco-banho']] },
        { nome: 'sala de jantar', r: [16, 8, 36, 15], piso: MOSAICO_OSTIA,
          n: ['afresco', 'vaso-grande', 4, 'larario', 6, 'janela-arco'],
          m: [[7, 3, 'mesa-comprida'], [7, 2, 'banco-comprido', 'sul'], [7, 4, 'banco-comprido', 'norte'], [6, 2, 'tapete-grande'], [15, 3, 'mesa-familia']] },
        { nome: 'quarto do faroleiro', r: [16, 1, 25, 6], piso: TABUA_VELHA,
          n: ['cama-faroleiro', 'comoda', 2, 'luneta-farol'],
          s: ['bau-viajante', 1, 'cesto-roupa'],
          m: [[4, 3, 'mesa'], [4, 4, 'banco', 'norte']] },
        { nome: 'sala', r: [27, 1, 36, 6], piso: TABUA,
          n: ['sofa', 1, 'vaso-girassol'],
          m: [[3, 3, 'mesa'], [3, 2, 'tapete']] },
      ],
      liga: [['sala do óleo', 'corredor'], ['sala do óleo', 'oficina das lanternas'], ['sala do óleo', 'depósito de lenha'], ['corredor', 'sala do caderno'], ['corredor', 'quarto da menina'], ['corredor', 'cozinha'], ['cozinha', 'lavatório'], ['corredor', 'sala de jantar'], ['cozinha', 'sala de jantar'], ['corredor', 'quarto do faroleiro'], ['sala de jantar', 'sala']],
    },
    {
      nome: 'mirante',
      nivel: 1,
      w: 38,
      h: 10,
      parede: '#d8d4c8',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'mirante da luneta', r: [1, 1, 22, 8], piso: TABUA_AZUL, mais: ['banco', 'caixas-velhas', 'mapa-estrelas', 'balde-goteira', 'castical', 'janela-arco'],
          n: ['janela-arco', 2, 'janela-arco', 3, 'janela-arco', 3, 'janela-arco', 3, 'janela-arco'],
          s: ['banco-comprido', 4, 'caixas-velhas'],
          m: [[4, 3, 'luneta-farol'], [9, 3, 'mesa-desenho-ceu'], [9, 4, 'banco', 'norte'], [16, 3, 'globo-celeste']] },
        { nome: 'sala das estrelas', r: [24, 1, 36, 8], piso: TABUA_CINZA, mais: ['caixote-livros', 'castical', 'mapa-estrelas', 'vaso-grande'],
          n: ['estante-astro', 2, 'mapa-estrelas'],
          s: ['ampulheta-grande', 2, 'caixas-velhas'],
          m: [[4, 3, 'mesa-astronomo'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['mirante da luneta', 'sala das estrelas']],
    },
  ],
});
const CASA_FAROLEIRO: Planta = {
  ...FAROLEIRO.base,
  camas: [FAROLEIRO.achar(0, 'quarto do faroleiro', 'cama-faroleiro', 0, 0, 1)],
  sentar: [FAROLEIRO.sentarEm(0, 'sala de jantar', 'banco-comprido')],
  mover: { 'dentro-casa-faroleiro': FAROLEIRO.achar(0, 'sala do caderno', 'diario-farol') },
  olhar: [
    FAROLEIRO.olhe(FAROLEIRO.achar(0, 'sala do óleo', 'mesa-pavio'), 'O óleo do farol, em jarros grandes. Uma noite de farol aceso gasta mais óleo que a casa inteira num mês.'),
    FAROLEIRO.olhe(FAROLEIRO.achar(0, 'quarto da menina', 'cesto-brinquedos'), 'O cesto da menina do faroleiro: barquinhos de casca, um para cada barco que ela viu sair. Tem um barquinho pintado de estrelas.'),
    FAROLEIRO.olhe(FAROLEIRO.achar(0, 'oficina das lanternas', 'mesa-pavio'), 'Lanternas desmontadas, vidros limpos, pavios novos. O faroleiro diz que farol apagado uma noite é barco perdido para sempre.'),
    FAROLEIRO.olhe(FAROLEIRO.achar(1, 'mirante da luneta', 'luneta-farol'), 'A luneta do mirante. Dá para ver o farol, o porto e, num dia claro, a linha onde o mar vira céu.'),
    FAROLEIRO.abre(FAROLEIRO.achar(0, 'quarto do faroleiro', 'bau-viajante'), { titulo: 'O baú do faroleiro', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Capa de chuva', icone: 'capa', texto: 'A capa encerada, de subir no farol com tempestade. Cheira a óleo e a mar.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Caderno velho', icone: 'livro', texto: 'O primeiro caderno do farol, de antes dele. A última página diz: QUEM VIER DEPOIS, NÃO DEIXE APAGAR.' }] },
    ] }),
  ],
};

// ================================================================ A CASA DAS REDES DA NONA (Margem Velha)
// Na frente a sala das redes (onde a Nona conserta as redes do rio inteiro) e, do lado, a sala do que o rio
// traz (tudo o que veio preso nas redes, guardado e com etiqueta). O corredor sobe pela direita da sala das
// redes: a oficina das boias, a despensa, a sala de jantar e a cozinha (com a escada do sótão); do outro lado
// o lavatório, a sala e o quarto da Nona. Em cima, o sótão dos achados e o das redes velhas.
const NONA = montar({
  id: 'casa-redes',
  porta: 11,
  parede: '#d8ccb0',
  paredeEstilo: 'madeira',
  escadas: [{ x: 2, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa das redes',
      w: 36,
      h: 36,
      comodos: [
        { nome: 'sala das redes', r: [1, 22, 22, 34], piso: TABUA_BARCO, principal: true, mais: ['cesto-redes', 'boias', 'rolos-corda', 'caixa-iscas', 'boia-cortica', 'balde-agua', 'redes-na-parede', 'caixas-velhas', 'barril', 'cesto-peixe', 'tabuas-empilhadas', 'banco'],
          n: ['redes-na-parede', 'cesto-redes', 'boias', 2, 'redes-na-parede', 'rolos-corda', 3, 'redes-na-parede'],
          s: ['caixa-iscas', 'cesto-redes', 3, 'boia-cortica'],
          o: [2, 'redes-na-parede', 2, 'lamparina-pendurada'],
          m: [[3, 3, 'bastidor-rede'], [3, 4, 'banco', 'norte'], [9, 3, 'bastidor-rede'], [9, 4, 'banco', 'norte'], [15, 3, 'bastidor-rede'], [15, 4, 'banco', 'norte'], [6, 8, 'mesa-oficina'], [6, 9, 'banco', 'norte'], [12, 8, 'bastidor-rede'], [12, 9, 'banco', 'norte']] },
        { nome: 'sala do que o rio traz', r: [24, 22, 34, 34], piso: TABUA_VELHA, mais: ['caixas-velhas', 'caixa-lembrancas', 'caixote-livros', 'pilha-sucata', 'cesto-esquecidos', 'vaso-grande'],
          n: ['prateleira-miniaturas', 1, 'caixa-lembrancas', 'caixote-livros'],
          l: [3, 'prateleira-brinquedos', 2, 'pilha-sucata'],
          m: [[3, 4, 'mesa-leitura'], [3, 5, 'banco', 'norte'], [6, 8, 'cesto-esquecidos']] },
        { nome: 'corredor', r: [20, 1, 22, 20], piso: TABUA, principal: true,
          o: [4, 'redes-na-parede'],
          l: [4, 'lamparina-pendurada'],
          m: [[1, 8, 'passadeira', 'leste']] },
        { nome: 'oficina das boias', r: [1, 13, 10, 20], piso: TABUA_CINZA, mais: ['boia-cortica', 'boias', 'rolos-corda', 'caixas-velhas', 'balde-agua'],
          n: ['boias', 'boia-cortica', 1, 'ferramentas-parede'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte']] },
        { nome: 'despensa', r: [12, 13, 18, 20], piso: PEDRA,
          m: [[2, 3, 'mesa-massa']] },
        { nome: 'cozinha', r: [1, 1, 11, 11], piso: LADRILHO,
          n: [2, 'fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[4, 5, 'mesa-familia'], [4, 4, 'cadeira', 'sul'], [5, 6, 'cadeira', 'norte']] },
        { nome: 'sala de jantar', r: [13, 1, 18, 11], piso: MOSAICO_VERDE,
          n: ['afresco', 2, 'larario'],
          m: [[2, 4, 'mesa-familia'], [2, 3, 'cadeira', 'sul'], [3, 5, 'cadeira', 'norte']] },
        { nome: 'lavatório', r: [24, 1, 34, 6], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          m: [[4, 3, 'banco-banho']] },
        { nome: 'sala', r: [24, 8, 34, 13], piso: TABUA_ESCURA,
          n: ['sofa', 2, 'vaso-girassol'],
          m: [[4, 3, 'mesa'], [3, 2, 'tapete']] },
        { nome: 'quarto da Nona', r: [24, 15, 34, 20], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 2, 'estante'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[5, 3, 'mesa'], [5, 4, 'banco', 'norte']] },
      ],
      liga: [['sala das redes', 'sala do que o rio traz'], ['sala das redes', 'corredor'], ['sala das redes', 'oficina das boias'], ['corredor', 'despensa'], ['corredor', 'sala de jantar'], ['cozinha', 'sala de jantar'], ['corredor', 'lavatório'], ['corredor', 'sala'], ['corredor', 'quarto da Nona']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 36,
      h: 10,
      parede: '#a08a60',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão dos achados', r: [1, 1, 20, 8], piso: TABUA_VELHA, mais: ['caixas-velhas', 'caixote-livros', 'cesto-esquecidos', 'balde-goteira', 'malas-viajantes'],
          n: [2, 'prateleira-miniaturas', 2, 'caixote-livros', 'caixas-velhas', 2, 'janela-arco'],
          s: ['malas-viajantes', 'caixas-velhas', 3, 'balde-goteira'],
          m: [[4, 3, 'mesa-leitura'], [4, 4, 'banco', 'norte'], [11, 3, 'varal-roupa'], [15, 4, 'caixa-lembrancas']] },
        { nome: 'sótão das redes velhas', r: [22, 1, 34, 8], piso: TABUA_CINZA, mais: ['cesto-redes', 'boias', 'rolos-corda', 'caixas-velhas', 'redes-na-parede'],
          n: ['redes-na-parede', 'cesto-redes', 2, 'redes-na-parede', 'boias'],
          s: ['rolos-corda', 2, 'caixas-velhas'],
          m: [[4, 3, 'bastidor-rede'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['sótão dos achados', 'sótão das redes velhas']],
    },
  ],
});
const CASA_REDES: Planta = {
  ...NONA.base,
  camas: [NONA.achar(0, 'quarto da Nona', 'cama', 0, 0, 1)],
  sentar: [NONA.sentarEm(0, 'sala das redes', 'banco')],
  mover: { 'dentro-casa-redes': NONA.achar(0, 'sala das redes', 'bastidor-rede', 1) },
  olhar: [
    NONA.olhe(NONA.achar(0, 'sala do que o rio traz', 'mesa-leitura'), 'O que o rio traz, cada coisa com etiqueta: uma sandália (SÓ A ESQUERDA), um pente, um dado, uma chave. A Nona diz que um dia o dono aparece.'),
    NONA.olhe(NONA.achar(0, 'oficina das boias', 'mesa-oficina'), 'Boias de cortiça, uma para cada barqueiro do rio, pintadas com a cor do barco. Uma está sem cor: a Nona espera saber de quem é.'),
    NONA.olhe(NONA.achar(0, 'quarto da Nona', 'estante'), 'A estante da Nona: livros que vieram nas redes, secos e ondulados. Ela não lê bem, mas arruma pela cor da capa.'),
    NONA.olhe(NONA.achar(1, 'sótão dos achados', 'mesa-leitura'), 'Páginas soltas, pregadas uma do lado da outra. A Nona tenta montar o livro de volta, como quem conserta uma rede.'),
    NONA.abre(NONA.achar(0, 'quarto da Nona', 'bau-remendado'), { titulo: 'O baú da Nona', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Agulha de rede', icone: 'corda', texto: 'A agulha de madeira da Nona, gasta do lado de segurar. Foi da mãe dela.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Página com estrela', icone: 'pagina', texto: 'A página que veio na rede, seca. No canto, desenhadas à mão, três estrelas.' }] },
    ] }),
  ],
};

// ================================================================ O FORNO DA TÚLIA (Margem Velha)
// Na frente a loja do pão; do lado, a sala do forno, grande e quente, com os fornos redondos encostados na
// parede. O corredor sobe pela esquerda: a sala do fermento e o lavatório de um lado; a sala da massa e o
// moinho (com a mula) do outro. No fundo, a cozinha (com a escada do porão), a sala de jantar e o quarto da
// Túlia. Embaixo, o porão da lenha e o dos caixotes.
const TULIA = montar({
  id: 'forno-tulia',
  porta: 8,
  parede: '#e8d8b8',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 19, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o forno da Túlia',
      w: 40,
      h: 34,
      comodos: [
        { nome: 'loja do pão', r: [1, 26, 16, 32], piso: LADRILHO_FORNO, principal: true, mais: ['cesto-paes', 'cesto-trigo', 'tabuleiro-paes', 'vaso-grande', 'sacos-farinha'],
          n: ['cesto-paes', 'tabuleiro-paes', 2, 'cesto-trigo', 3, 'lamparina-pendurada'],
          s: ['vaso-grande', 'banco-espera', 4, 'banco-espera'],
          m: [[3, 3, 'balcao'], [10, 3, 'balcao']] },
        { nome: 'sala do forno', r: [18, 20, 38, 32], piso: LADRILHO, mais: ['pilha-lenha', 'sacos-farinha', 'balde-agua', 'tabuleiro-paes', 'cesto-paes', 'barril', 'tabuas-empilhadas', 'caixas-velhas', 'cesto-trigo', 'sacos-moinho'],
          n: ['forno-redondo', 'pa-forno', 1, 'forno-pao', 'pilha-lenha', 3, 'forno-redondo-fim', 'tabuleiro-paes'],
          l: [3, 'pilha-lenha', 2, 'panelas-penduradas'],
          m: [[4, 5, 'mesa-sova'], [4, 6, 'banco', 'norte'], [10, 5, 'mesa-sova'], [10, 6, 'banco', 'norte'], [15, 5, 'cesto-paes'], [7, 9, 'mesa-massa'], [14, 9, 'mesa-oficina'], [14, 10, 'banco', 'norte']] },
        { nome: 'corredor', r: [8, 1, 10, 24], piso: TABUA, principal: true,
          l: [3, 'lamparina-pendurada', 14, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'lavatório', r: [1, 1, 6, 12], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          o: [4, 'tanque-agua'],
          m: [[3, 7, 'banco-banho', 'leste']] },
        { nome: 'sala do fermento', r: [1, 14, 6, 24], piso: PEDRA, mais: ['jarras-amostra', 'sacos-farinha', 'cesto-trigo', 'balde-agua', 'potes-ervas'],
          o: [1, 'jarras-amostra', 'cesto-trigo', 2, 'sacos-farinha'],
          m: [[3, 4, 'mesa-massa', 'leste']] },
        { nome: 'sala da massa', r: [12, 13, 26, 18], piso: LADRILHO_CLARO, mais: ['sacos-farinha', 'cesto-trigo', 'balde-agua', 'tabuleiro-paes', 'pilha-toalhas'],
          n: ['sacos-farinha', 'sacos-farinha', 2, 'cesto-trigo', 3, 'tanque-agua'],
          m: [[3, 2, 'mesa-massa'], [9, 2, 'mesa-massa']] },
        { nome: 'moinho', r: [28, 13, 38, 18], piso: TERRA, mais: ['sacos-moinho', 'sacos-farinha', 'cesto-trigo', 'feno-mercado', 'balde-agua'],
          n: ['baia-mula', 1, 'sacos-moinho', 'cocho-boi'],
          m: [[5, 3, 'mo-grao']] },
        { nome: 'cozinha', r: [12, 1, 20, 11], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[3, 5, 'mesa-familia'], [3, 4, 'cadeira', 'sul'], [4, 6, 'cadeira', 'norte']] },
        { nome: 'sala de jantar', r: [22, 1, 29, 11], piso: MOSAICO,
          n: ['afresco', 'larario', 2, 'vaso-grande'],
          m: [[2, 4, 'mesa-comprida'], [2, 3, 'banco-comprido', 'sul'], [2, 5, 'banco-comprido', 'norte'], [2, 3, 'tapete']] },
        { nome: 'quarto da Túlia', r: [31, 1, 38, 11], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'vaso-girassol'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[3, 5, 'mesa'], [3, 6, 'banco', 'norte']] },
      ],
      liga: [['loja do pão', 'sala do forno'], ['loja do pão', 'corredor'], ['corredor', 'lavatório'], ['corredor', 'sala do fermento'], ['corredor', 'sala da massa'], ['sala da massa', 'sala do forno'], ['sala da massa', 'moinho'], ['moinho', 'sala do forno'], ['corredor', 'cozinha'], ['cozinha', 'sala de jantar'], ['sala de jantar', 'quarto da Túlia']],
    },
    {
      nome: 'porão',
      nivel: -1,
      w: 40,
      h: 10,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'porão da lenha', r: [1, 1, 16, 8], piso: TERRA_ESCURA, mais: ['pilha-lenha', 'tabuas-empilhadas', 'caixas-velhas', 'balde-goteira'],
          n: ['pilha-lenha', 'pilha-lenha', 2, 'tabuas-empilhadas', 3, 'lamparina-pendurada'],
          m: [[4, 3, 'tabuas-empilhadas'], [9, 3, 'caixas-velhas']] },
        { nome: 'porão dos caixotes', r: [18, 1, 38, 8], piso: PEDRA_ESCURA, mais: ['caixas-velhas', 'sacos-farinha', 'sacos-grao', 'barril', 'balde-goteira'],
          n: [3, 'caixas-velhas', 'caixas-velhas', 3, 'sacos-farinha'],
          s: ['barril', 'sacos-grao', 3, 'caixas-velhas'],
          m: [[6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'], [13, 3, 'caixas-velhas']] },
      ],
      liga: [['porão da lenha', 'porão dos caixotes']],
    },
  ],
});
const FORNO_TULIA: Planta = {
  ...TULIA.base,
  camas: [TULIA.achar(0, 'quarto da Túlia', 'cama', 0, 0, 1)],
  sentar: [TULIA.sentarEm(0, 'sala do forno', 'banco')],
  mover: { 'dentro-forno-tulia': TULIA.achar(0, 'sala do forno', 'pa-forno') },
  olhar: [
    TULIA.olhe(TULIA.achar(0, 'loja do pão', 'balcao'), 'O pão da Túlia sai antes do sol. Quem chega cedo ganha o pão do meio, o mais quente. Quem chega tarde ganha conversa.'),
    TULIA.olhe(TULIA.achar(0, 'moinho', 'mo-grao'), 'O moinho da Túlia. A mula dá volta o dia inteiro e conhece o caminho de cor. Ela para sozinha na hora do almoço.'),
    TULIA.olhe(TULIA.achar(0, 'sala do fermento', 'mesa-massa'), 'O fermento da Túlia, num pote de barro com pano por cima. Ela diz que tem cem anos e foi da avó da avó.'),
    TULIA.olhe(TULIA.achar(1, 'porão dos caixotes', 'mesa-oficina'), 'Caixotes de pão para levar ao rio. Um deles tem fundo duplo. Dentro, só farinha. Por enquanto.'),
    TULIA.abre(TULIA.achar(0, 'quarto da Túlia', 'bau-remendado'), { titulo: 'O baú da Túlia', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Lenço de farinha', icone: 'capa', texto: 'O lenço de amarrar o cabelo, branco de farinha. Era azul.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Selo de pão', icone: 'moeda', texto: 'Um carimbo de madeira de marcar pão. Em vez do nome da Túlia, tem três estrelas.' }] },
    ] }),
  ],
};

// ================================================================ O SANTUÁRIO DE JANO (Margem Velha)
// Na frente o pórtico, com as colunas; atrás, a nave de Jano, com a estátua de duas caras no fundo. Dos
// lados, as salas do santuário: a das velas e a dos começos, a das portas velhas (com a escada da cripta), o
// calendário e o tesouro das moedas. No fundo, o quarto do guardião, a cozinha do templo e o lavatório.
// Embaixo, a cripta e o arquivo velho.
const JANO = montar({
  id: 'templo-jano',
  porta: 19,
  parede: '#ece2c8',
  paredeEstilo: 'marmore',
  escadas: [{ x: 9, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o santuário de Jano',
      w: 40,
      h: 36,
      comodos: [
        { nome: 'pórtico', r: [12, 28, 27, 34], piso: MARMORE, principal: true, mais: ['vaso-oliveira', 'banco-marmore', 'lamparina-votiva', 'cesto-oferendas', 'tocheiro', 'estatua-guardiao', 'vaso-grande'],
          s: ['vaso-oliveira', 'banco-marmore', 6, 'banco-marmore', 'vaso-oliveira'],
          m: [[2, 2, 'coluna-salao'], [13, 2, 'coluna-salao'], [2, 4, 'coluna-salao'], [13, 4, 'coluna-salao']] },
        { nome: 'nave de Jano', r: [12, 10, 27, 26], piso: MARMORE_BRANCO, principal: true, mais: ['tocheiro', 'vaso-oliveira', 'lamparina-votiva', 'cesto-oferendas', 'incensario', 'banco-templo'],
          o: [2, 'portas-na-parede', 6, 'portas-na-parede'],
          l: [2, 'portas-na-parede', 6, 'portas-na-parede'],
          m: [[7, 1, 'estatua-jano'], [7, 3, 'altar-jano'], [5, 3, 'tocheiro'], [10, 3, 'tocheiro'], [3, 8, 'banco-templo', 'norte'], [11, 8, 'banco-templo', 'norte'], [3, 11, 'banco-templo', 'norte'], [11, 11, 'banco-templo', 'norte'], [3, 14, 'tigela-moedas'], [12, 14, 'tocheiro'], [3, 5, 'banco-templo', 'norte'], [11, 5, 'banco-templo', 'norte'], [1, 7, 'coluna-salao'], [14, 7, 'coluna-salao'], [1, 12, 'coluna-salao'], [14, 12, 'coluna-salao']] },
        { nome: 'sala dos começos', r: [1, 19, 10, 25], piso: MARMORE, mais: ['cesto-oferendas', 'lamparina-votiva', 'vaso-grande', 'cesto-brinquedos', 'castical'],
          n: ['cesto-brinquedos', 'prateleira-miniaturas', 1, 'cesto-oferendas'],
          m: [[4, 3, 'altar']] },
        { nome: 'sala das velas', r: [1, 27, 10, 34], piso: PEDRA, mais: ['velas-chao', 'cesto-pavios', 'castical', 'lamparina-votiva', 'caixas-velhas'],
          n: ['prateleira-velas', 'velas-chao', 2, 'prateleira-velas'],
          m: [[4, 3, 'mesa-cera'], [4, 4, 'banco', 'norte']] },
        { nome: 'sala das portas', r: [1, 1, 10, 17], piso: TABUA_VELHA, mais: ['tabuas-empilhadas', 'caixas-velhas', 'ferramentas-parede', 'portas-na-parede', 'chave-na-parede', 'banco', 'lamparina-pendurada'],
          o: [2, 'portas-na-parede', 1, 'portas-na-parede', 1, 'chave-na-parede', 3, 'portas-na-parede'],
          m: [[4, 6, 'banco-porta-velha'], [4, 11, 'mesa-oficina'], [4, 14, 'tabuas-empilhadas']] },
        { nome: 'sala do calendário', r: [29, 19, 38, 34], piso: MARMORE, mais: ['caixote-livros', 'castical', 'vaso-grande', 'mapa-estrelas', 'globo-celeste', 'banco', 'caixas-velhas'],
          l: [2, 'estante-tabuinhas', 3, 'mapa-estrelas', 2, 'estante-tabuinhas'],
          m: [[3, 4, 'mesa-calculos'], [3, 5, 'banco', 'norte'], [4, 10, 'relogio-agua'], [3, 13, 'ampulheta-grande'], [6, 7, 'globo-celeste']] },
        { nome: 'tesouro das moedas', r: [29, 10, 38, 17], piso: PEDRA_ESCURA, mais: ['tigela-moedas', 'pilha-ouro', 'castical', 'caixas-velhas'],
          n: ['bau-viajante', 1, 'pilha-ouro', 'balanca-ouro'],
          m: [[3, 3, 'mesa-cambio'], [3, 4, 'banco', 'norte']] },
        { nome: 'quarto do guardião', r: [12, 1, 19, 8], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'janela-arco'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[4, 3, 'mesa'], [4, 4, 'banco', 'norte']] },
        { nome: 'cozinha do templo', r: [21, 1, 27, 8], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[2, 4, 'mesa-familia'], [2, 5, 'cadeira', 'norte']] },
        { nome: 'lavatório', r: [29, 1, 38, 8], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          l: [2, 'tanque-agua'],
          m: [[3, 4, 'banco-banho']] },
      ],
      liga: [['pórtico', 'nave de Jano'], ['nave de Jano', 'sala dos começos'], ['pórtico', 'sala das velas'], ['nave de Jano', 'sala das portas'], ['nave de Jano', 'sala do calendário'], ['nave de Jano', 'tesouro das moedas'], ['nave de Jano', 'quarto do guardião'], ['nave de Jano', 'cozinha do templo'], ['cozinha do templo', 'lavatório']],
    },
    {
      nome: 'cripta',
      nivel: -1,
      w: 40,
      h: 10,
      parede: '#8a8274',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'cripta', r: [1, 1, 20, 8], piso: PEDRA_ESCURA, mais: ['lamparina-tumba', 'velas-chao', 'nichos-urnas', 'caixas-velhas', 'balde-goteira'],
          n: ['nichos-urnas', 2, 'nichos-urnas', 3, 'lamparina-pendurada'],
          s: ['velas-chao', 'lamparina-tumba', 3, 'caixas-velhas'],
          m: [[5, 3, 'altar'], [12, 3, 'estatua-jano']] },
        { nome: 'arquivo velho', r: [22, 1, 38, 8], piso: TABUA_ESCURA, mais: ['caixote-livros', 'caixas-velhas', 'castical', 'balde-goteira'],
          n: ['estante-tabuinhas', 1, 'estante-tabuinhas', 2, 'caixote-livros'],
          s: ['caixote-livros', 2, 'caixas-velhas'],
          m: [[5, 3, 'mesa-leitura'], [5, 4, 'banco', 'norte'], [11, 3, 'mesa-leitura'], [11, 4, 'banco', 'norte']] },
      ],
      liga: [['cripta', 'arquivo velho']],
    },
  ],
});
const TEMPLO_JANO: Planta = {
  ...JANO.base,
  camas: [JANO.achar(0, 'quarto do guardião', 'cama', 0, 0, 1)],
  sentar: [JANO.sentarEm(0, 'nave de Jano', 'banco-templo')],
  mover: { 'dentro-templo-jano': JANO.achar(0, 'nave de Jano', 'altar-jano') },
  olhar: [
    JANO.olhe(JANO.achar(0, 'sala das portas', 'mesa-oficina'), 'Portas velhas de Roma, de casas que não existem mais. O guardião diz que porta não morre: só espera outra casa.'),
    JANO.olhe(JANO.achar(0, 'sala do calendário', 'mesa-calculos'), 'O calendário de Jano começa no mês dele, o primeiro. Alguém marcou um dia com carvão e escreveu: COMEÇA AQUI.'),
    JANO.olhe(JANO.achar(0, 'sala dos começos', 'altar'), 'Aqui as famílias trazem o primeiro de tudo: o primeiro dente, a primeira sandália, a primeira moeda. Jano olha para os começos.'),
    JANO.olhe(JANO.achar(1, 'cripta', 'estatua-jano'), 'Um Jano mais velho, de pedra gasta. As duas caras quase sumiram. O guardião diz que, de tanto olhar, elas cansaram.'),
    JANO.abre(JANO.achar(0, 'quarto do guardião', 'bau-remendado'), { titulo: 'O baú do guardião', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Molho de chaves', icone: 'chave', texto: 'Chaves de portas que não existem mais. O guardião guarda todas, por via das dúvidas.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Moeda de duas caras', icone: 'moeda', texto: 'Uma moeda com a cara de Jano dos dois lados. Não dá para perder no cara ou coroa.' }] },
    ] }),
  ],
};

// ================================================================ O TEMPLO DE PORTUNO (o Tibre)
// A nave comprida de Portuno, de lado a lado, com as colunas e o altar da chave no fundo. Atrás dela, uma
// fila de salas: a das âncoras, a das redes votivas, a dos marinheiros (onde quem vai viajar espera a bênção)
// e o tesouro do porto. No fundo, o quarto do sacerdote, o lavatório, a cozinha e o depósito das velas (com a
// escada da cripta). Embaixo, a cripta do porto e a cisterna velha.
const PORTUNO = montar({
  id: 'templo-portuno',
  porta: 20,
  parede: '#ece4d0',
  paredeEstilo: 'marmore',
  escadas: [{ x: 39, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o templo de Portuno',
      w: 42,
      h: 34,
      comodos: [
        { nome: 'nave de Portuno', r: [1, 20, 40, 32], piso: MOSAICO_PORTO, principal: true, mais: ['ancora-votiva', 'vaso-oliveira', 'lamparina-votiva', 'cesto-oferendas', 'redes-votivas-na-parede', 'remos-na-parede', 'incensario', 'banco-templo', 'coluna-salao'],
          n: [17, 'lampada-portuno', 'chave-na-parede', 'lampada-portuno'],
          s: ['vaso-oliveira', 'banco-templo', 3, 'ancora-votiva', 4, 'redes-votivas-na-parede', 6, 'redes-votivas-na-parede', 4, 'ancora-votiva', 3, 'banco-templo', 'vaso-oliveira'],
          o: [3, 'remos-na-parede', 3, 'lamparina-pendurada'],
          l: [3, 'remos-na-parede', 3, 'lamparina-pendurada'],
          m: [[19, 2, 'altar-portuno'], [17, 2, 'ancora-votiva'], [21, 2, 'ancora-votiva'], [16, 2, 'tocheiro'], [22, 2, 'tocheiro'],
            [3, 2, 'coluna-salao'], [9, 2, 'coluna-salao'], [30, 2, 'coluna-salao'], [36, 2, 'coluna-salao'], [3, 10, 'coluna-salao'], [9, 10, 'coluna-salao'], [30, 10, 'coluna-salao'], [36, 10, 'coluna-salao'],
            [12, 6, 'banco-templo', 'norte'], [16, 6, 'banco-templo', 'norte'], [22, 6, 'banco-templo', 'norte'], [26, 6, 'banco-templo', 'norte'], [12, 8, 'banco-templo', 'norte'], [16, 8, 'banco-templo', 'norte'], [22, 8, 'banco-templo', 'norte'], [26, 8, 'banco-templo', 'norte'], [12, 4, 'banco-templo', 'norte'], [26, 4, 'banco-templo', 'norte'], [12, 10, 'banco-templo', 'norte'], [16, 10, 'banco-templo', 'norte'], [22, 10, 'banco-templo', 'norte'], [26, 10, 'banco-templo', 'norte']] },
        { nome: 'sala das âncoras', r: [1, 11, 10, 18], piso: PEDRA_RIO, mais: ['ancora-votiva', 'rolos-corda', 'remos-na-parede', 'caixas-velhas', 'lamparina-votiva'],
          n: ['ancora-votiva', 'ancora-votiva', 1, 'remos-na-parede', 'ancora-votiva'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte']] },
        { nome: 'sala das redes votivas', r: [12, 11, 20, 18], piso: TABUA_AZUL, mais: ['cesto-redes', 'boias', 'redes-votivas-na-parede', 'lamparina-votiva', 'cesto-oferendas'],
          n: ['redes-votivas-na-parede', 'cesto-redes', 1, 'redes-votivas-na-parede', 'boias'],
          m: [[3, 3, 'mesa'], [3, 4, 'banco', 'norte']] },
        { nome: 'sala dos marinheiros', r: [22, 11, 30, 18], piso: TABUA_BARCO, mais: ['banco', 'cesto-oferendas', 'lampiao-pescador', 'malas-viajantes', 'vaso-grande'],
          n: ['mapa-mar', 1, 'banco-espera', 1, 'remos-na-parede'],
          m: [[3, 3, 'mesa-mapa'], [2, 3, 'banco', 'leste']] },
        { nome: 'tesouro do porto', r: [32, 11, 40, 18], piso: PEDRA_ESCURA, mais: ['tigela-moedas', 'pilha-ouro', 'castical', 'caixas-velhas'],
          n: ['bau-viajante', 1, 'pilha-ouro', 'tigela-moedas'],
          m: [[3, 3, 'mesa-cambio'], [3, 4, 'banco', 'norte']] },
        { nome: 'quarto do sacerdote', r: [1, 1, 10, 9], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'estante'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[4, 4, 'mesa'], [4, 5, 'banco', 'norte'], [1, 3, 'tapete-azul']] },
        { nome: 'lavatório', r: [12, 1, 19, 9], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          l: [2, 'tanque-agua'],
          m: [[3, 4, 'banco-banho']] },
        { nome: 'cozinha', r: [21, 1, 30, 9], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[4, 4, 'mesa-familia'], [4, 3, 'cadeira', 'sul'], [5, 5, 'cadeira', 'norte']] },
        { nome: 'depósito das velas', r: [32, 1, 40, 9], piso: TABUA_VELHA, mais: ['velas-chao', 'cesto-pavios', 'caixas-velhas', 'lampada-portuno', 'castical'],
          n: ['prateleira-velas', 'velas-chao', 1, 'cesto-pavios'],
          m: [[3, 4, 'mesa-cera'], [3, 5, 'banco', 'norte']] },
      ],
      liga: [['nave de Portuno', 'sala das âncoras'], ['nave de Portuno', 'sala das redes votivas'], ['nave de Portuno', 'sala dos marinheiros'], ['nave de Portuno', 'tesouro do porto'], ['sala das âncoras', 'quarto do sacerdote'], ['quarto do sacerdote', 'lavatório'], ['sala dos marinheiros', 'cozinha'], ['tesouro do porto', 'depósito das velas']],
    },
    {
      nome: 'cripta',
      nivel: -1,
      w: 42,
      h: 10,
      parede: '#7a7e74',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'cripta do porto', r: [1, 1, 24, 8], piso: PEDRA_ESCURA, mais: ['ancora-votiva', 'nichos-urnas', 'lamparina-tumba', 'caixas-velhas', 'velas-chao'],
          n: ['ancora-votiva', 'ancora-votiva', 2, 'nichos-urnas', 3, 'lamparina-pendurada', 2, 'ancora-votiva'],
          s: ['velas-chao', 2, 'caixas-velhas'],
          m: [[6, 3, 'altar'], [14, 3, 'ancora-votiva'], [16, 3, 'ancora-votiva']] },
        { nome: 'cisterna velha', r: [26, 1, 40, 8], piso: PEDRA_RIO, mais: ['balde-agua', 'balde-goteira', 'jarros-oleo', 'caixas-velhas', 'barril'],
          n: ['tanque-agua', 2, 'balde-agua'],
          s: ['jarros-oleo', 2, 'barril'],
          m: [[5, 3, 'tanque-agua'], [5, 4, 'balde-goteira']] },
      ],
      liga: [['cripta do porto', 'cisterna velha']],
    },
  ],
});
const TEMPLO_PORTUNO: Planta = {
  ...PORTUNO.base,
  camas: [PORTUNO.achar(0, 'quarto do sacerdote', 'cama', 0, 0, 1)],
  sentar: [PORTUNO.sentarEm(0, 'nave de Portuno', 'banco-templo')],
  mover: { 'dentro-templo-portuno': PORTUNO.achar(0, 'nave de Portuno', 'altar-portuno') },
  olhar: [
    PORTUNO.olhe(PORTUNO.achar(0, 'sala das âncoras', 'mesa-oficina'), 'Âncoras de todos os tamanhos, cada uma com o nome de um barco. Quem volta de viagem vem buscar a sua. Algumas esperam há muito tempo.'),
    PORTUNO.olhe(PORTUNO.achar(0, 'sala dos marinheiros', 'mesa-mapa'), 'Quem vai viajar espera aqui a bênção de Portuno. No mapa, cada marinheiro risca o caminho que vai fazer, para o deus saber onde procurar.'),
    PORTUNO.olhe(PORTUNO.achar(0, 'sala das redes votivas', 'mesa'), 'Redes pequenas, de presente para Portuno. Cada nó é um pedido. Uma rede tem só três nós, bem apertados.'),
    PORTUNO.olhe(PORTUNO.achar(1, 'cripta do porto', 'altar'), 'A cripta do porto. As âncoras mais velhas de Roma ficam aqui, de barcos que ninguém lembra. O sacerdote lembra.'),
    PORTUNO.abre(PORTUNO.achar(0, 'quarto do sacerdote', 'bau-remendado'), { titulo: 'O baú do sacerdote', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Chave pequena', icone: 'chave', texto: 'Uma cópia pequena da chave de Portuno. O sacerdote dá para criança que tem medo de barco.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Lista dos barcos', icone: 'pagina', texto: 'Os barcos que saíram e ainda não voltaram. O último da lista não tem nome: só três estrelas.' }] },
    ] }),
  ],
};

// ================================================================ O TEMPLO DE ESCULÁPIO (a ilha do Tibre)
// Na frente o pórtico; atrás, a nave com o altar e a cobra no bastão. Do lado esquerdo, o abaton comprido, onde
// os doentes dormem esperando o sonho da cura. Do lado direito, a sala da fonte sagrada e a das oferendas
// (com o quarto do Eutíquio atrás). No fundo, a sala dos sonhos (com a escada da cisterna), o serpentário, a
// cozinha e o lavatório. Embaixo, a cisterna e o depósito do templo.
const ESCULAPIO = montar({
  id: 'templo-esculapio',
  porta: 22,
  parede: '#f0ece0',
  paredeEstilo: 'marmore',
  escadas: [{ x: 16, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o templo de Esculápio',
      w: 46,
      h: 38,
      comodos: [
        { nome: 'pórtico', r: [15, 30, 30, 36], piso: MARMORE, principal: true, mais: ['vaso-oliveira', 'banco-marmore', 'lamparina-votiva', 'cesto-oferendas', 'tocheiro'],
          s: ['vaso-oliveira', 'banco-espera', 5, 'banco-espera', 'vaso-oliveira'],
          m: [[2, 2, 'coluna-salao'], [13, 2, 'coluna-salao'], [2, 4, 'coluna-salao'], [13, 4, 'coluna-salao']] },
        { nome: 'nave de Esculápio', r: [15, 14, 30, 28], piso: MARMORE_BRANCO, principal: true, mais: ['tocheiro', 'vaso-oliveira', 'lamparina-votiva', 'cesto-oferendas', 'incensario', 'ex-voto-cura', 'banco-templo', 'coluna-salao'],
          n: [2, 'prateleira-exvotos'],
          m: [[7, 2, 'altar'], [6, 2, 'tocheiro'], [9, 2, 'tocheiro'], [7, 1, 'cobra-bastao'], [8, 1, 'serpentes-bronze'],
            [3, 6, 'banco-templo', 'norte'], [11, 6, 'banco-templo', 'norte'], [3, 9, 'banco-templo', 'norte'], [11, 9, 'banco-templo', 'norte'], [1, 12, 'coluna-salao'], [14, 12, 'coluna-salao'], [1, 4, 'coluna-salao'], [14, 4, 'coluna-salao']] },
        { nome: 'abaton', r: [1, 14, 13, 36], piso: XADREZ_CURA, mais: ['lamparina-votiva', 'bacia-sagrada', 'pilha-toalhas', 'ex-voto-cura', 'cesto-roupa', 'balde-agua', 'leito-cura', 'banco', 'vaso-grande'],
          o: [0, 'leito-cura', 1, 'leito-cura', 1, 'leito-cura', 1, 'leito-cura', 1, 'leito-cura', 1, 'leito-cura', 1, 'leito-cura', 1, 'leito-cura'],
          m: [[6, 2, 'leito-cura', 'leste'], [6, 6, 'leito-cura', 'leste'], [6, 10, 'leito-cura', 'leste'], [6, 14, 'leito-cura', 'leste'], [6, 18, 'leito-cura', 'leste'], [6, 4, 'bacia-sagrada'], [6, 12, 'lamparina-votiva'], [6, 20, 'cesto-roupa'], [10, 4, 'leito-cura', 'leste'], [10, 16, 'leito-cura', 'leste']] },
        { nome: 'sala da fonte sagrada', r: [32, 24, 44, 36], piso: MOSAICO_AGUA, mais: ['jarro-sagrado', 'jarros-agua-flor', 'balde-agua', 'banco-marmore', 'lamparina-votiva', 'banco', 'tocheiro', 'pilha-toalhas'],
          n: ['tanque-agua', 2, 'jarro-sagrado', 2, 'tanque-agua'],
          m: [[5, 5, 'bacia-sagrada'], [4, 8, 'banco-marmore', 'norte'], [7, 8, 'jarros-agua-flor'], [2, 8, 'vaso-oliveira'], [10, 8, 'vaso-oliveira'], [3, 11, 'banco', 'norte'], [9, 11, 'banco', 'norte']] },
        { nome: 'sala das oferendas', r: [32, 14, 44, 22], piso: MARMORE, mais: ['oferenda-barro', 'ex-voto-cura', 'cesto-oferendas', 'prateleira-exvotos', 'vaso-grande', 'castical'],
          n: ['prateleira-exvotos', 'oferenda-barro', 1, 'ex-voto-cura', 2, 'prateleira-exvotos'],
          m: [[4, 3, 'mesa-barro'], [4, 4, 'banco', 'norte']] },
        { nome: 'sala dos sonhos', r: [15, 1, 24, 12], piso: TABUA_ESCURA, mais: ['incensario', 'tripe-fumaca', 'castical', 'pilha-almofadas', 'lamparina-votiva', 'banco', 'caixas-velhas', 'vaso-grande', 'cesto-roupa'],
          n: ['tripe-fumaca', 'pilha-almofadas'],
          m: [[4, 5, 'mesa-augurio'], [4, 6, 'banco-augure', 'norte'], [3, 9, 'leito-cura', 'leste']] },
        { nome: 'serpentário', r: [26, 1, 34, 12], piso: PEDRA, mais: ['cesto-oferendas', 'balde-agua', 'jarro-sagrado', 'caixas-velhas', 'lamparina-votiva', 'cesto-ervas', 'vaso-grande', 'banco', 'cesto-roupa'],
          n: ['serpentes-bronze', 1, 'cesto-oferendas', 'jarro-sagrado'],
          m: [[3, 5, 'mesa'], [3, 6, 'banco', 'norte']] },
        { nome: 'quarto do Eutíquio', r: [36, 1, 44, 12], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'estante'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[3, 5, 'mesa-leitura'], [3, 6, 'cadeira', 'norte'], [2, 3, 'tapete']] },
        { nome: 'cozinha', r: [1, 1, 6, 12], piso: LADRILHO,
          n: ['fogao', 'caldeirao'],
          m: [[2, 6, 'mesa-familia', 'leste']] },
        { nome: 'lavatório', r: [8, 1, 13, 12], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 6, 'banco-banho', 'leste']] },
      ],
      liga: [['pórtico', 'nave de Esculápio'], ['pórtico', 'abaton'], ['nave de Esculápio', 'abaton'], ['pórtico', 'sala da fonte sagrada'], ['nave de Esculápio', 'sala das oferendas'], ['nave de Esculápio', 'sala dos sonhos'], ['nave de Esculápio', 'serpentário'], ['sala das oferendas', 'quarto do Eutíquio'], ['abaton', 'cozinha'], ['abaton', 'lavatório']],
    },
    {
      nome: 'cisterna',
      nivel: -1,
      w: 46,
      h: 10,
      parede: '#8a8274',
      paredeEstilo: 'pedra',
      comodos: [
        { nome: 'cisterna', r: [1, 1, 22, 8], piso: PEDRA_RIO, mais: ['balde-agua', 'balde-goteira', 'jarro-sagrado', 'jarros-oleo'],
          n: ['tanque-agua', 1, 'balde-agua', 3, 'barril', 2, 'lamparina-pendurada'],
          s: ['tanque-agua', 2, 'jarro-sagrado', 3, 'barril'],
          m: [[6, 3, 'tanque-lavar'], [12, 3, 'caixas-velhas'], [8, 5, 'balde-goteira']] },
        { nome: 'depósito do templo', r: [24, 1, 44, 8], piso: TABUA_VELHA, mais: ['caixas-velhas', 'pilha-toalhas', 'cesto-roupa', 'leito-cura', 'oferenda-barro', 'balde-goteira'],
          n: ['leito-cura', 'leito-cura', 2, 'caixas-velhas', 2, 'pilha-toalhas'],
          s: ['cesto-roupa', 2, 'caixas-velhas'],
          m: [[6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'], [13, 3, 'caixas-velhas']] },
      ],
      liga: [['cisterna', 'depósito do templo']],
    },
  ],
});
const TEMPLO_ESCULAPIO: Planta = {
  ...ESCULAPIO.base,
  camas: [ESCULAPIO.achar(0, 'quarto do Eutíquio', 'cama', 0, 0, 1)],
  sentar: [ESCULAPIO.sentarEm(0, 'nave de Esculápio', 'banco-templo')],
  mover: { 'dentro-templo-esculapio': ESCULAPIO.achar(0, 'abaton', 'leito-cura', 8) },
  olhar: [
    ESCULAPIO.olhe(ESCULAPIO.achar(0, 'nave de Esculápio', 'altar'), 'O altar de Esculápio, com a cobra enrolada no bastão. Quem sara volta para agradecer. Quem não sara volta também, para conversar.'),
    ESCULAPIO.olhe(ESCULAPIO.achar(0, 'sala dos sonhos', 'mesa-augurio'), 'Aqui o Eutíquio escuta os sonhos dos doentes e diz o que eles querem dizer. Às vezes o sonho é só fome, e ele manda comer.'),
    ESCULAPIO.olhe(ESCULAPIO.achar(0, 'serpentário', 'mesa'), 'As cobras do templo, mansas, dormem em cestos. São de Esculápio. Ninguém pisa nelas, e elas também não pisam em ninguém.'),
    ESCULAPIO.olhe(ESCULAPIO.achar(0, 'sala da fonte sagrada', 'bacia-sagrada'), 'A água da fonte sagrada, para lavar antes de dormir no abaton. É fria de doer. Diz que é por isso que funciona.'),
    ESCULAPIO.abre(ESCULAPIO.achar(0, 'quarto do Eutíquio', 'bau-remendado'), { titulo: 'O baú do Eutíquio', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Caderno dos sonhos', icone: 'livro', texto: 'Os sonhos dos doentes, anotados um por um. Muitos sonham com um barco cheio de estrelas.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Plaquinha sem nome', icone: 'etiqueta', texto: 'Uma plaquinha de agradecimento que ninguém pendurou: OBRIGADO POR NÃO CONTAR.' }] },
    ] }),
  ],
};

// ================================================================ AS TERMAS DE AGRIPA (Campo de Marte)
// Na frente o vestíbulo, com as colunas e o balcão de pagar; de um lado o apodytério (onde se troca de roupa),
// do outro a palestra coberta (onde se faz exercício). O corredor comprido leva aos banhos, na ordem: o
// frigidário (frio), o tepidário (morno) e o caldário (quente). No fundo, a latrina, a sala de massagem, o
// laconicum (o banho de suor) e a sala dos funcionários (com a escada da fornalha). Embaixo, a fornalha que
// esquenta tudo, o depósito de lenha e o quarto dos foguistas.
const AGRIPA = montar({
  id: 'termas-agripa',
  porta: 23,
  parede: '#e4e0d4',
  paredeEstilo: 'marmore',
  escadas: [{ x: 37, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'as termas de Agripa',
      w: 48,
      h: 40,
      comodos: [
        { nome: 'vestíbulo', r: [17, 24, 30, 38], piso: MOSAICO_AGUA, principal: true, mais: ['vaso-oliveira', 'banco-marmore', 'vaso-grande', 'pilha-toalhas', 'lamparina-pendurada', 'banco', 'tocheiro', 'coluna-salao'],
          s: ['vaso-oliveira', 'balcao', 6, 'banco-marmore', 'vaso-oliveira'],
          m: [[2, 2, 'coluna-salao'], [11, 2, 'coluna-salao'], [2, 9, 'coluna-salao'], [11, 9, 'coluna-salao'], [6, 5, 'estatua-ninfa'], [2, 5, 'coluna-salao'], [11, 5, 'coluna-salao'], [4, 12, 'banco', 'norte'], [9, 12, 'banco', 'norte']] },
        { nome: 'apodytério', r: [1, 24, 15, 38], piso: MOSAICO, mais: ['banco-banho', 'pilha-toalhas', 'cesto-roupa', 'sandalias-banho', 'unguentos-termas', 'ganchos-toalha', 'banco'],
          n: ['nichos-trouxas', 1, 'nichos-trouxas', 1, 'ganchos-toalha', 'ganchos-toalha', 'pilha-toalhas'],
          o: [2, 'banco-vestiario', 2, 'banco-vestiario', 2, 'ganchos-toalha'],
          s: ['sandalias-banho', 'cesto-roupa', 3, 'unguentos-termas'],
          m: [[5, 5, 'banco-banho'], [5, 8, 'banco-banho'], [9, 5, 'mesa'], [9, 6, 'estrigil']] },
        { nome: 'palestra coberta', r: [32, 24, 46, 38], piso: TERRA_AREIA, mais: ['banco-comprido', 'jarros-oleo', 'pilha-toalhas', 'balde-agua', 'suporte-armas', 'cesto-roupa', 'banco', 'tocheiro', 'caixas-velhas', 'barril', 'vaso-grande', 'tanque-agua'],
          n: ['suporte-armas', 1, 'jarros-oleo', 3, 'pilha-toalhas'],
          l: [2, 'banco-comprido', 2, 'banco-comprido', 2, 'banco-comprido'],
          m: [[4, 4, 'tapete-grande'], [3, 10, 'manequim-armadura'], [9, 10, 'banco-comprido', 'norte']] },
        { nome: 'corredor', r: [1, 20, 46, 22], piso: MOSAICO_AGUA, principal: true,
          n: [5, 'lamparina-pendurada', 20, 'lamparina-pendurada'],
          m: [[20, 1, 'passadeira']] },
        { nome: 'frigidário', r: [1, 9, 14, 18], piso: MOSAICO_AGUA, mais: ['banco-banho', 'pilha-toalhas', 'balde-agua', 'vaso-oliveira'],
          n: ['banco-banho', 2, 'pilha-toalhas'],
          m: [[2, 3, 'tanque-frio'], [7, 3, 'tanque-frio'], [3, 7, 'banco-banho', 'norte']] },
        { nome: 'tepidário', r: [16, 9, 28, 18], piso: MOSAICO_VERDE, mais: ['banco-banho', 'pilha-toalhas', 'braseiro', 'jarros-oleo'],
          n: ['banco-banho', 2, 'braseiro'],
          m: [[3, 3, 'tanque-frio'], [8, 3, 'tanque-frio'], [5, 7, 'banco-banho', 'norte']] },
        { nome: 'caldário', r: [30, 9, 46, 18], piso: MOSAICO, mais: ['banco-suor', 'braseiro-pedras', 'pilha-toalhas', 'balde-agua'],
          n: ['banco-suor', 'banco-suor', 2, 'braseiro-pedras'],
          m: [[3, 3, 'tanque-frio'], [8, 3, 'tanque-frio'], [12, 3, 'braseiro-pedras'], [4, 7, 'banco-suor', 'norte'], [9, 7, 'banco-suor', 'norte']] },
        { nome: 'latrina das termas', r: [1, 1, 10, 7], piso: LADRILHO_AZUL,
          n: ['latrina', 1, 'latrina', 1, 'pilha-toalhas'],
          o: [2, 'tanque-agua'],
          m: [[5, 3, 'balde-agua']] },
        { nome: 'sala de massagem', r: [12, 1, 22, 7], piso: MARMORE, mais: ['jarros-oleo', 'unguentos-termas', 'pilha-toalhas', 'braseiro', 'vaso-girassol'],
          n: ['jarros-oleo', 'unguentos-termas', 2, 'pilha-toalhas'],
          m: [[2, 3, 'banco-banho'], [6, 3, 'banco-banho']] },
        { nome: 'laconicum', r: [24, 1, 34, 7], piso: PEDRA_ESCURA, mais: ['banco-suor', 'braseiro-pedras', 'balde-agua', 'pilha-toalhas'],
          n: ['banco-suor', 1, 'banco-suor', 1, 'banco-suor'],
          m: [[4, 4, 'braseiro-pedras'], [5, 4, 'balde-agua']] },
        { nome: 'sala dos funcionários', r: [36, 1, 46, 7], piso: TABUA, mais: ['banco', 'cesto-roupa', 'pilha-toalhas', 'vaso-grande', 'caixas-velhas', 'balde-agua'],
          n: [3, 'cesto-roupa', 'pilha-toalhas', 1, 'ganchos-toalha'],
          s: ['bau-viajante', 2, 'banco'],
          m: [[4, 3, 'mesa'], [4, 4, 'banco', 'norte']] },
      ],
      liga: [['vestíbulo', 'corredor'], ['vestíbulo', 'apodytério'], ['vestíbulo', 'palestra coberta'], ['corredor', 'frigidário'], ['frigidário', 'tepidário'], ['tepidário', 'caldário'], ['corredor', 'caldário'], ['frigidário', 'latrina das termas'], ['tepidário', 'sala de massagem'], ['caldário', 'laconicum'], ['caldário', 'sala dos funcionários']],
    },
    {
      nome: 'fornalha',
      nivel: -1,
      w: 48,
      h: 12,
      parede: '#5a4a3a',
      paredeEstilo: 'tijolo',
      comodos: [
        { nome: 'fornalha das termas', r: [1, 1, 24, 10], piso: PEDRA_ESCURA, mais: ['pilha-lenha', 'balde-agua', 'caixas-velhas', 'tabuas-empilhadas', 'barril', 'banco', 'sacos-grao'],
          n: ['forno-pedra', 2, 'forno-chumbo', 2, 'forno-pedra', 2, 'lamparina-pendurada'],
          s: ['pilha-lenha', 'pilha-lenha', 3, 'balde-agua', 2, 'caldeirao'],
          m: [[5, 5, 'caldeirao'], [12, 5, 'mesa-oficina'], [12, 6, 'banco', 'norte'], [18, 5, 'tabuas-empilhadas'], [18, 7, 'caixas-velhas']] },
        { nome: 'depósito de lenha', r: [26, 1, 34, 10], piso: TERRA_ESCURA, mais: ['pilha-lenha', 'tabuas-empilhadas', 'caixas-velhas', 'balde-goteira'],
          n: ['tabuas-empilhadas', 1, 'tabuas-empilhadas'],
          m: [[3, 4, 'caixas-velhas'], [3, 5, 'caixas-velhas']] },
        { nome: 'quarto dos foguistas', r: [36, 1, 46, 10], piso: TABUA_VELHA, mais: ['cesto-roupa', 'balde-agua', 'pilha-lenha', 'castical'],
          n: [3, 'catre', 'catre', 1, 'catre'],
          s: ['bau-remendado', 2, 'nichos-trouxas'],
          m: [[4, 5, 'mesa-taverna'], [4, 6, 'banco', 'norte']] },
      ],
      liga: [['fornalha das termas', 'depósito de lenha'], ['depósito de lenha', 'quarto dos foguistas']],
    },
  ],
});
const TERMAS_AGRIPA: Planta = {
  ...AGRIPA.base,
  camas: [AGRIPA.achar(1, 'quarto dos foguistas', 'catre', 0, 0, 1)],
  sentar: [AGRIPA.sentarEm(0, 'apodytério', 'banco-banho')],
  mover: { 'dentro-termas-agripa': AGRIPA.achar(0, 'apodytério', 'estrigil') },
  olhar: [
    AGRIPA.olhe(AGRIPA.achar(0, 'frigidário', 'tanque-frio'), 'O frigidário: água fria de verdade. Quem entra grita. Quem sai diz que nem estava tão fria.'),
    AGRIPA.olhe(AGRIPA.achar(0, 'caldário', 'tanque-frio'), 'O caldário: água quente e vapor. O chão é tão quente que todo mundo anda de tamanco de madeira.'),
    AGRIPA.olhe(AGRIPA.achar(0, 'vestíbulo', 'estatua-ninfa'), 'A ninfa do vestíbulo, de mármore. Quem vem às termas toda semana passa a mão no pé dela para dar sorte. O pé já está liso.'),
    AGRIPA.olhe(AGRIPA.achar(1, 'fornalha das termas', 'mesa-oficina'), 'A fornalha que esquenta as termas inteiras. Os foguistas trabalham aqui embaixo, no calor, e nunca entram no banho lá de cima.'),
    AGRIPA.abre(AGRIPA.achar(1, 'quarto dos foguistas', 'bau-remendado'), { titulo: 'O baú dos foguistas', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Pano de suor', icone: 'capa', texto: 'Um pano preto de fuligem. Já foi branco, diz o foguista mais velho. Ninguém acredita.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Bilhete achado', icone: 'pagina', texto: 'Um bilhete esquecido no vestiário, que alguém guardou: ENCONTRO NO CALDÁRIO. QUEM SUA NÃO MENTE.' }] },
    ] }),
  ],
};

// ================================================================ O ESTALEIRO DO TITO (Margem Velha)
// Na frente o galpão dos barcos, enorme, com dois cascos sendo feitos; do lado, a serraria e a sala do piche.
// O corredor leva à cordoaria, à velaria e ao escritório do Tito. No fundo, o alojamento dos carpinteiros (com
// a escada do sótão), a cozinha, o lavatório e o quarto do Tito. Em cima, o sótão das velas e o dos remos.
const TITO = montar({
  id: 'estaleiro',
  porta: 15,
  parede: '#c4b090',
  paredeEstilo: 'madeira',
  escadas: [{ x: 13, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o estaleiro do Tito',
      w: 48,
      h: 38,
      comodos: [
        { nome: 'galpão dos barcos', r: [1, 22, 30, 36], piso: TERRA_AREIA, principal: true, mais: ['tabuas-curvas', 'rolos-corda', 'balde-piche', 'tabuas-empilhadas', 'caixas-velhas', 'remos-na-parede', 'serrotes-na-parede', 'barril', 'balde-agua', 'banco'],
          n: ['caixas-velhas', 'tabuas-curvas', 2, 'remos-na-parede', 'remos-na-parede', 6, 'serrotes-na-parede', 3, 'rolos-corda', 'balde-piche'],
          s: ['rolos-corda', 'tabuas-empilhadas', 3, 'barril', 6, 'balde-agua', 'tabuas-curvas'],
          o: [3, 'ferramentas-parede', 4, 'lamparina-pendurada'],
          m: [[4, 4, 'casco-barco'], [7, 4, 'casco-barco-fim'], [16, 4, 'casco-barco'], [19, 4, 'casco-barco-fim'], [10, 10, 'mesa-oficina'], [10, 11, 'banco', 'norte'], [22, 10, 'caixas-velhas'], [23, 10, 'balde-piche'], [23, 4, 'casco-barco'], [3, 10, 'boias'], [16, 10, 'tabuas-empilhadas']] },
        { nome: 'serraria', r: [32, 28, 46, 36], piso: TERRA, mais: ['tabuas-empilhadas', 'pilha-lenha', 'serrotes-na-parede', 'caixas-velhas', 'balde-agua', 'banco'],
          n: ['tabuas-empilhadas', 'pilha-lenha', 2, 'serrotes-na-parede', 'ferramentas-parede'],
          m: [[4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [10, 4, 'bigorna']] },
        { nome: 'sala do piche', r: [32, 18, 46, 26], piso: TERRA_ESCURA, mais: ['balde-piche', 'barril', 'pilha-lenha', 'caixas-velhas', 'balde-agua'],
          n: ['forno-pequeno-barro', 'balde-piche', 2, 'barril', 'pilha-lenha'],
          m: [[5, 4, 'caldeirao'], [9, 4, 'mesa-oficina']] },
        { nome: 'corredor', r: [1, 18, 30, 20], piso: TABUA, principal: true,
          n: [5, 'remos-na-parede', 12, 'lamparina-pendurada'],
          m: [[12, 1, 'passadeira']] },
        { nome: 'cordoaria', r: [1, 9, 12, 16], piso: TABUA_VELHA, mais: ['rolos-corda', 'cesto-redes', 'caixas-velhas', 'balde-agua', 'banco'],
          n: ['rolos-corda', 'rolos-corda', 2, 'cesto-redes'],
          m: [[4, 3, 'tear'], [4, 4, 'banco', 'norte']] },
        { nome: 'velaria', r: [14, 9, 30, 16], piso: TABUA_CLARA, mais: ['varal-roupa', 'cesto-roupa', 'caixas-velhas', 'banco', 'rolos-corda'],
          n: ['varal-roupa', 2, 'varal-roupa', 3, 'cesto-roupa'],
          m: [[3, 3, 'mesa-costura'], [3, 4, 'banco', 'norte'], [10, 3, 'mesa-costura'], [10, 4, 'banco', 'norte']] },
        { nome: 'escritório do Tito', r: [32, 9, 46, 16], piso: TABUA_ESCURA, mais: ['pilha-mapas', 'caixas-velhas', 'vaso-grande', 'castical', 'banco'],
          n: ['pilha-mapas', 1, 'mapa-mar', 2, 'armario-leis'],
          m: [[5, 3, 'mesa-mapa'], [4, 3, 'cadeira', 'leste']] },
        { nome: 'alojamento dos carpinteiros', r: [1, 1, 14, 7], piso: TABUA_VELHA, mais: ['cesto-roupa', 'castical', 'balde-agua'],
          n: ['beliche', 'beliche', 1, 'beliche', 'beliche'],
          s: ['bau-viajante', 2, 'nichos-trouxas'],
          m: [[6, 3, 'mesa-taverna'], [6, 4, 'banco', 'norte']] },
        { nome: 'cozinha', r: [16, 1, 26, 7], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[4, 3, 'mesa-familia'], [4, 4, 'cadeira', 'norte']] },
        { nome: 'lavatório', r: [28, 1, 34, 7], piso: LADRILHO_AZUL,
          n: ['latrina', 'pilha-toalhas'],
          m: [[2, 3, 'banco-banho']] },
        { nome: 'quarto do Tito', r: [36, 1, 46, 7], piso: TABUA_CLARA,
          n: ['cama', 'comoda', 1, 'remos-na-parede'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[5, 3, 'mesa'], [5, 4, 'banco', 'norte']] },
      ],
      liga: [['galpão dos barcos', 'corredor'], ['galpão dos barcos', 'serraria'], ['serraria', 'sala do piche'], ['corredor', 'sala do piche'], ['corredor', 'cordoaria'], ['corredor', 'velaria'], ['velaria', 'escritório do Tito'], ['cordoaria', 'alojamento dos carpinteiros'], ['velaria', 'cozinha'], ['cozinha', 'lavatório'], ['escritório do Tito', 'quarto do Tito']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 48,
      h: 10,
      parede: '#a08a60',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'sótão das velas', r: [1, 1, 20, 8], piso: TABUA_VELHA, mais: ['varal-roupa', 'cesto-roupa', 'caixas-velhas', 'rolos-corda', 'balde-goteira'],
          n: [2, 'varal-roupa', 2, 'varal-roupa', 2, 'janela-arco'],
          s: ['cesto-roupa', 'rolos-corda', 3, 'caixas-velhas'],
          m: [[5, 3, 'mesa-costura'], [5, 4, 'banco', 'norte'], [12, 4, 'varal-roupa']] },
        { nome: 'sótão dos remos', r: [22, 1, 46, 8], piso: TABUA_CINZA, mais: ['tabuas-empilhadas', 'caixas-velhas', 'remos-na-parede', 'balde-goteira', 'tabuas-curvas'],
          n: ['remos-na-parede', 'remos-na-parede', 1, 'tabuas-empilhadas', 3, 'remos-na-parede', 'tabuas-curvas', 3, 'remos-na-parede'],
          s: ['tabuas-empilhadas', 2, 'caixas-velhas', 4, 'remos-na-parede'],
          m: [[6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'], [14, 3, 'caixas-velhas'], [15, 3, 'caixas-velhas']] },
      ],
      liga: [['sótão das velas', 'sótão dos remos']],
    },
  ],
});
const ESTALEIRO: Planta = {
  ...TITO.base,
  camas: [TITO.achar(0, 'quarto do Tito', 'cama', 0, 0, 1)],
  sentar: [TITO.sentarEm(0, 'galpão dos barcos', 'banco')],
  mover: { 'dentro-estaleiro': TITO.achar(0, 'galpão dos barcos', 'casco-barco', 0) },
  olhar: [
    TITO.olhe(TITO.achar(0, 'galpão dos barcos', 'casco-barco', 1), 'Outro barco começando: só a quilha e as primeiras costelas. O Tito diz que barco é igual criança: o começo é o que fica.'),
    TITO.olhe(TITO.achar(0, 'escritório do Tito', 'mesa-mapa'), 'Os desenhos dos barcos do Tito, riscados no couro. Num deles, um barco que parece comum, com um fundo que não parece.'),
    TITO.olhe(TITO.achar(0, 'velaria', 'mesa-costura'), 'A velaria: as velas são costuradas à mão, ponto por ponto. Uma vela nova tem três estrelas bordadas num canto, bem pequenas.'),
    TITO.olhe(TITO.achar(1, 'sótão dos remos', 'mesa-oficina'), 'Remos novos, ainda sem barco. Cada um com a marca do Tito queimada no cabo: um T com uma onda embaixo.'),
    TITO.abre(TITO.achar(0, 'quarto do Tito', 'bau-remendado'), { titulo: 'O baú do Tito', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Plaina velha', icone: 'peca', texto: 'A plaina do pai do Tito, com o cabo gasto no formato da mão dele.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Encomenda', icone: 'pagina', texto: 'Um pedido de barco, sem assinatura: UM FUNDO ESCONDIDO, DO TAMANHO DE UM CAIXOTE. PAGO EM TRIGO.' }] },
    ] }),
  ],
};

// ================================================================ O HÓRREO DO TRIGO (Óstia)
// O armazém do trigo de Roma. Na frente a sala da pesagem (onde cada saco é medido e selado); atrás, o salão do
// trigo, alto e cheio de sacos. Dos lados, as celas: três de trigo, uma de ânforas e uma quarta, com a sala do
// escrivão. No fundo, o alojamento dos carregadores (com a escada do celeiro), a cozinha deles, a latrina, o
// quarto do guarda e a sala dos selos. Em cima, o celeiro de cima e o dos selos raspados.
const HORREO_ = montar({
  id: 'horreo',
  porta: 25,
  parede: '#c87a54',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 2, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o hórreo do trigo',
      w: 50,
      h: 40,
      comodos: [
        { nome: 'sala da pesagem', r: [14, 30, 35, 38], piso: PEDRA, principal: true, mais: ['sacos-grao', 'modius', 'banco', 'cesto-trigo', 'anforas-trigo'],
          n: ['sacos-grao', 'sacos-grao', 4, 'lamparina-pendurada', 6, 'sacos-grao', 'sacos-grao'],
          s: ['modius', 'banco-espera', 4, 'banco-espera', 'cesto-trigo'],
          m: [[4, 3, 'balcao'], [14, 3, 'mesa-escrivao'], [14, 4, 'banco', 'norte'], [10, 4, 'modius'], [18, 5, 'sacos-grao'], [19, 5, 'sacos-grao'], [18, 6, 'sacos-grao'], [19, 6, 'sacos-grao']] },
        { nome: 'salão do trigo', r: [14, 12, 35, 28], piso: PALHA, principal: true, mais: ['sacos-grao', 'anforas-trigo', 'modius', 'cesto-trigo'],
          m: [[3, 3, 'sacos-grao'], [4, 3, 'sacos-grao'], [5, 3, 'sacos-grao'], [3, 4, 'sacos-grao'], [4, 4, 'sacos-grao'], [5, 4, 'sacos-grao'],
            [15, 3, 'sacos-grao'], [16, 3, 'sacos-grao'], [17, 3, 'sacos-grao'], [15, 4, 'sacos-grao'], [16, 4, 'sacos-grao'], [17, 4, 'sacos-grao'],
            [3, 11, 'anforas-trigo'], [4, 11, 'anforas-trigo'], [5, 11, 'anforas-trigo'], [3, 12, 'anforas-trigo'], [4, 12, 'anforas-trigo'], [5, 12, 'anforas-trigo'],
            [15, 11, 'sacos-grao'], [16, 11, 'sacos-grao'], [17, 11, 'sacos-grao'], [15, 12, 'sacos-grao'], [16, 12, 'sacos-grao'], [17, 12, 'sacos-grao'],
            [9, 3, 'sacos-grao'], [10, 3, 'sacos-grao'], [11, 3, 'sacos-grao'], [9, 11, 'anforas-trigo'], [10, 11, 'anforas-trigo'], [11, 11, 'anforas-trigo'], [9, 12, 'anforas-trigo'], [10, 12, 'anforas-trigo'], [11, 12, 'anforas-trigo'],
            [9, 7, 'mesa-escrivao'], [9, 8, 'banco', 'norte']] },
        { nome: 'cela do trigo 1', r: [1, 30, 12, 38], piso: PALHA, mais: ['sacos-grao', 'cesto-trigo', 'modius'],
          o: [0, 'sacos-grao', 'sacos-grao', 'sacos-grao', 1, 'sacos-grao', 'sacos-grao'],
          s: [1, 'sacos-grao', 'sacos-grao', 'sacos-grao', 1, 'sacos-grao', 'sacos-grao'],
          m: [[5, 3, 'sacos-grao'], [6, 3, 'sacos-grao'], [5, 4, 'modius']] },
        { nome: 'cela do trigo 2', r: [1, 21, 12, 28], piso: PALHA, mais: ['sacos-grao', 'cesto-trigo', 'modius'],
          n: ['sacos-grao', 'sacos-grao', 'sacos-grao', 1, 'sacos-grao', 'sacos-grao', 'sacos-grao'],
          o: [1, 'sacos-grao', 'sacos-grao', 'sacos-grao'],
          m: [[6, 4, 'sacos-grao'], [7, 4, 'sacos-grao']] },
        { nome: 'cela das ânforas', r: [1, 12, 12, 19], piso: PEDRA_ESCURA, mais: ['anforas-trigo', 'anforas-vinho', 'anforas-pontudas', 'jarra-oleo'],
          n: ['anforas-trigo', 'anforas-trigo', 'anforas-trigo', 1, 'anforas-trigo', 'anforas-trigo', 1, 'anforas-pontudas'],
          o: [1, 'anforas-trigo', 'anforas-trigo', 'anforas-trigo'],
          m: [[6, 4, 'anforas-trigo'], [7, 4, 'anforas-trigo']] },
        { nome: 'cela do trigo 3', r: [37, 30, 48, 38], piso: PALHA, mais: ['sacos-grao', 'cesto-trigo', 'modius'],
          l: [0, 'sacos-grao', 'sacos-grao', 'sacos-grao', 1, 'sacos-grao', 'sacos-grao'],
          s: [1, 'sacos-grao', 'sacos-grao', 1, 'sacos-grao', 'sacos-grao', 'sacos-grao'],
          m: [[5, 3, 'sacos-grao'], [6, 3, 'sacos-grao'], [6, 4, 'cesto-trigo']] },
        { nome: 'cela do trigo 4', r: [37, 21, 48, 28], piso: PALHA, mais: ['sacos-grao', 'cesto-trigo', 'modius'],
          n: ['sacos-grao', 'sacos-grao', 1, 'sacos-grao', 'sacos-grao', 'sacos-grao', 'sacos-grao'],
          l: [1, 'sacos-grao', 'sacos-grao', 'sacos-grao'],
          m: [[4, 4, 'sacos-grao'], [5, 4, 'sacos-grao']] },
        { nome: 'sala do escrivão', r: [37, 12, 48, 19], piso: TABUA_ESCURA, mais: ['tabuas-bronze', 'caixas-velhas', 'castical', 'banco', 'cesto-trigo'],
          n: ['armario-leis', 1, 'tabuas-bronze', 2, 'lamparina-pendurada'],
          m: [[4, 3, 'mesa-escrivao'], [4, 4, 'banco', 'norte']] },
        { nome: 'alojamento dos carregadores', r: [1, 1, 12, 10], piso: TABUA_VELHA, mais: ['cesto-roupa', 'castical', 'balde-agua', 'nichos-trouxas'],
          n: [2, 'beliche', 'beliche', 1, 'beliche', 'beliche'],
          s: ['bau-viajante', 2, 'nichos-trouxas'],
          m: [[4, 5, 'mesa-taverna'], [4, 6, 'banco', 'norte'], [5, 6, 'banco', 'norte']] },
        { nome: 'cozinha dos carregadores', r: [14, 1, 23, 10], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[3, 5, 'mesa-comprida'], [3, 6, 'banco-comprido', 'norte']] },
        { nome: 'latrina', r: [25, 1, 31, 10], piso: LADRILHO_AZUL,
          n: ['latrina', 1, 'latrina'],
          m: [[2, 5, 'tanque-agua']] },
        { nome: 'quarto do guarda', r: [33, 1, 40, 10], piso: TABUA_CLARA,
          n: ['catre-guarda', 'escudo-guarda', 1, 'suporte-armas'],
          s: ['bau-remendado', 'cesto-roupa'],
          m: [[3, 4, 'mesa'], [3, 5, 'banco', 'norte']] },
        { nome: 'sala dos selos', r: [42, 1, 48, 10], piso: PEDRA_ESCURA, mais: ['caixas-velhas', 'castical', 'tabuas-bronze', 'cesto-trigo'],
          n: ['tabuas-bronze', 1, 'caixas-velhas'],
          m: [[2, 4, 'mesa-selos'], [2, 5, 'banco', 'norte']] },
      ],
      liga: [['sala da pesagem', 'salão do trigo'], ['sala da pesagem', 'cela do trigo 1'], ['sala da pesagem', 'cela do trigo 3'], ['salão do trigo', 'cela do trigo 2'], ['salão do trigo', 'cela das ânforas'], ['salão do trigo', 'cela do trigo 4'], ['salão do trigo', 'sala do escrivão'], ['salão do trigo', 'cozinha dos carregadores'], ['salão do trigo', 'latrina'], ['salão do trigo', 'quarto do guarda'], ['cozinha dos carregadores', 'alojamento dos carregadores'], ['sala do escrivão', 'sala dos selos']],
    },
    {
      nome: 'celeiro',
      nivel: 1,
      w: 50,
      h: 12,
      parede: '#b06a48',
      paredeEstilo: 'tijolo',
      comodos: [
        { nome: 'celeiro de cima', r: [1, 1, 30, 10], piso: PALHA, mais: ['sacos-grao', 'cesto-trigo', 'anforas-trigo', 'modius'],
          n: [3, 'sacos-grao', 'sacos-grao', 'sacos-grao', 1, 'sacos-grao', 'sacos-grao', 'sacos-grao', 2, 'sacos-grao', 'sacos-grao', 'sacos-grao', 1, 'janela-arco'],
          s: ['sacos-grao', 'sacos-grao', 'sacos-grao', 2, 'sacos-grao', 'sacos-grao', 2, 'cesto-trigo'],
          m: [[6, 4, 'sacos-grao'], [7, 4, 'sacos-grao'], [6, 5, 'sacos-grao'], [7, 5, 'sacos-grao'], [16, 4, 'sacos-grao'], [17, 4, 'sacos-grao'], [16, 5, 'sacos-grao'], [17, 5, 'sacos-grao']] },
        { nome: 'celeiro dos selos raspados', r: [32, 1, 48, 10], piso: PALHA_BOI, mais: ['sacos-grao', 'caixas-velhas', 'cesto-trigo', 'balde-goteira'],
          n: ['sacos-grao', 'sacos-grao', 2, 'caixas-velhas', 2, 'sacos-grao'],
          s: ['caixas-velhas', 2, 'sacos-grao', 'sacos-grao'],
          m: [[5, 4, 'mesa-selos'], [5, 5, 'banco', 'norte'], [11, 4, 'cesto-estrelas']] },
      ],
      liga: [['celeiro de cima', 'celeiro dos selos raspados']],
    },
  ],
});
const HORREO: Planta = {
  ...HORREO_.base,
  camas: [HORREO_.achar(0, 'quarto do guarda', 'catre-guarda', 0, 0, 1)],
  sentar: [HORREO_.sentarEm(0, 'sala da pesagem', 'banco')],
  mover: { 'dentro-horreo': HORREO_.achar(0, 'salão do trigo', 'sacos-grao', 5) },
  olhar: [
    HORREO_.olhe(HORREO_.achar(0, 'sala da pesagem', 'mesa-escrivao'), 'A pesagem: cada saco vai no modius, a medida da Lei. O escrivão anota, o guarda carimba, e o carregador leva nas costas.'),
    HORREO_.olhe(HORREO_.achar(0, 'sala do escrivão', 'mesa-escrivao'), 'As contas do trigo de Roma. A soma da página de ontem não bate com a de hoje. Faltam dez sacos, e ninguém fala.'),
    HORREO_.olhe(HORREO_.achar(0, 'alojamento dos carregadores', 'mesa-taverna'), 'Os carregadores dormem aqui, entre um barco e outro. Na mesa, um jogo riscado na madeira, com pedrinhas de trigo duro.'),
    HORREO_.olhe(HORREO_.achar(1, 'celeiro dos selos raspados', 'mesa-selos'), 'Lá em cima, longe do guarda, uns sacos de selo raspado. No lugar do selo da Lei, três estrelas pequenas, todas iguais.'),
    HORREO_.abre(HORREO_.achar(0, 'quarto do guarda', 'bau-remendado'), { titulo: 'O baú do guarda', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Carimbo da Lei', icone: 'cadeado', texto: 'O carimbo dos sacos, com o olho da Lei. O guarda dorme com ele embaixo do travesseiro.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Trigo enrolado', icone: 'saco', texto: 'Um punhado de trigo num pano, com um bilhete: PARA QUEM NÃO TEM. O guarda não escreveu isso. Ou escreveu.' }] },
    ] }),
  ],
};

// ================================================================ O MERCADO DOS BOIS DO BÓVIO (o Tibre)
// Na frente o salão do leilão, de lado a lado, com as baias e os cercados; atrás, a sala da balança (o peso da
// Lei) e o curral dos bezerros. O corredor sobe pelo meio: de um lado o escritório do Bóvio, o palheiro, o
// lavatório e o quarto dos vaqueiros (com a escada do sótão); do outro, a sala de jantar, a cozinha, o quarto e
// a sala do Bóvio. Em cima, o palheiro de cima e o sótão do sino.
const BOVIO = montar({
  id: 'mercado-boi',
  porta: 23,
  parede: '#d8c8a8',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 2, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o mercado dos bois',
      w: 48,
      h: 38,
      comodos: [
        { nome: 'salão do leilão', r: [1, 24, 46, 36], piso: PALHA_BOI, principal: true, mais: ['feno-mercado', 'cocho-boi', 'balde-agua', 'cercado-boi', 'baia-mula', 'banco'],
          n: ['cercado-boi', 'cercado-boi', 'cercado-boi', 'cercado-boi', 1, 'cocho-boi', 12, 'feno-mercado', 6, 'cocho-boi', 1, 'cercado-boi', 'cercado-boi', 'cercado-boi', 'cercado-boi'],
          s: ['baia-mula', 'baia-mula', 'baia-mula', 'baia-mula', 2, 'feno-mercado', 6, 'feno-mercado', 2, 'baia-mula', 'baia-mula', 'baia-mula', 'baia-mula'],
          m: [[22, 3, 'sino-leilao'], [20, 5, 'banco-comprido', 'norte'], [24, 5, 'banco-comprido', 'norte'], [6, 6, 'cercado-boi'], [7, 6, 'cercado-boi'], [8, 6, 'cercado-boi'], [37, 6, 'cercado-boi'], [38, 6, 'cercado-boi'], [39, 6, 'cercado-boi']] },
        { nome: 'corredor', r: [22, 1, 24, 22], piso: TABUA, principal: true,
          o: [3, 'lamparina-pendurada'],
          l: [12, 'lamparina-pendurada'],
          m: [[1, 6, 'passadeira', 'leste']] },
        { nome: 'sala da balança', r: [1, 15, 20, 22], piso: PEDRA, mais: ['sacos-grao', 'banco', 'modius', 'caixas-velhas', 'cesto-trigo'],
          n: ['balanca-ouro', 1, 'sacos-grao', 4, 'lamparina-pendurada'],
          s: [3, 'banco-espera', 8, 'banco-espera'],
          m: [[8, 3, 'balanca-lei'], [12, 3, 'mesa-escrivao'], [12, 4, 'banco', 'norte']] },
        { nome: 'escritório do Bóvio', r: [12, 8, 20, 13], piso: TABUA_ESCURA, mais: ['tabuas-bronze', 'castical', 'caixas-velhas', 'vaso-grande'],
          n: ['armario-leis', 1, 'tabuas-bronze'],
          m: [[3, 2, 'mesa-cambio'], [3, 3, 'cadeira', 'norte']] },
        { nome: 'palheiro', r: [1, 8, 10, 13], piso: PALHA, mais: ['feno-mercado', 'rolos-corda', 'balde-agua'],
          n: ['feno-mercado', 'feno-mercado', 1, 'feno-mercado'],
          m: [[4, 3, 'feno-mercado']] },
        { nome: 'quarto dos vaqueiros', r: [1, 1, 10, 6], piso: TABUA_VELHA, mais: ['cesto-roupa', 'castical', 'balde-agua'],
          n: [2, 'beliche', 'beliche', 1, 'beliche'],
          s: ['bau-viajante', 2, 'nichos-trouxas'],
          m: [[5, 3, 'mesa-taverna'], [5, 2, 'banco', 'sul']] },
        { nome: 'lavatório', r: [12, 1, 20, 6], piso: LADRILHO_AZUL,
          n: ['latrina', 'espelho-bronze', 'pilha-toalhas'],
          m: [[3, 3, 'banco-banho']] },
        { nome: 'curral dos bezerros', r: [26, 15, 46, 22], piso: PALHA_BOI, mais: ['feno-mercado', 'cocho-boi', 'balde-agua', 'cercado-boi'],
          n: ['cercado-boi', 'cercado-boi', 'cercado-boi', 1, 'cocho-boi', 3, 'cercado-boi', 'cercado-boi', 'cercado-boi'],
          s: ['feno-mercado', 3, 'cocho-boi', 6, 'feno-mercado'],
          m: [[8, 3, 'baia-mula'], [14, 3, 'baia-mula']] },
        { nome: 'sala de jantar', r: [26, 8, 35, 13], piso: MOSAICO,
          n: ['afresco', 'larario'],
          m: [[3, 2, 'mesa-comprida'], [3, 3, 'banco-comprido', 'norte']] },
        { nome: 'cozinha', r: [37, 8, 46, 13], piso: LADRILHO,
          n: ['fogao', 'caldeirao', 'panelas-penduradas'],
          m: [[4, 2, 'mesa-familia'], [4, 3, 'cadeira', 'norte']] },
        { nome: 'quarto do Bóvio', r: [26, 1, 35, 6], piso: TABUA_CLARA,
          n: ['cama-grande', 'comoda', 1, 'janela-arco'],
          s: [3, 'bau-remendado', 'cesto-roupa'],
          m: [[5, 2, 'mesa']] },
        { nome: 'sala do Bóvio', r: [37, 1, 46, 6], piso: TABUA_ESCURA,
          n: ['sofa', 1, 'vaso-girassol', 'pilha-ouro'],
          m: [[4, 3, 'mesa'], [3, 2, 'tapete']] },
      ],
      liga: [['salão do leilão', 'corredor'], ['salão do leilão', 'sala da balança'], ['corredor', 'sala da balança'], ['corredor', 'escritório do Bóvio'], ['sala da balança', 'palheiro'], ['palheiro', 'quarto dos vaqueiros'], ['corredor', 'lavatório'], ['corredor', 'curral dos bezerros'], ['salão do leilão', 'curral dos bezerros'], ['corredor', 'sala de jantar'], ['sala de jantar', 'cozinha'], ['corredor', 'quarto do Bóvio'], ['quarto do Bóvio', 'sala do Bóvio']],
    },
    {
      nome: 'sótão',
      nivel: 1,
      w: 48,
      h: 10,
      parede: '#a08a60',
      paredeEstilo: 'madeira',
      comodos: [
        { nome: 'palheiro de cima', r: [1, 1, 30, 8], piso: PALHA, mais: ['feno-mercado', 'sacos-grao', 'rolos-corda', 'balde-goteira'],
          n: [3, 'feno-mercado', 'feno-mercado', 1, 'feno-mercado', 'feno-mercado', 2, 'feno-mercado', 'feno-mercado', 1, 'janela-arco'],
          s: ['feno-mercado', 'feno-mercado', 2, 'sacos-grao', 'sacos-grao', 3, 'feno-mercado'],
          m: [[8, 3, 'feno-mercado'], [8, 4, 'feno-mercado'], [18, 3, 'feno-mercado'], [18, 4, 'feno-mercado']] },
        { nome: 'sótão do sino', r: [32, 1, 46, 8], piso: TABUA_CINZA, mais: ['caixas-velhas', 'malas-viajantes', 'balde-goteira', 'rolos-corda'],
          n: ['caixas-velhas', 2, 'janela-arco', 2, 'caixas-velhas'],
          s: ['malas-viajantes', 2, 'caixas-velhas'],
          m: [[5, 3, 'sino-leilao'], [8, 4, 'mesa-oficina'], [8, 5, 'banco', 'norte']] },
      ],
      liga: [['palheiro de cima', 'sótão do sino']],
    },
  ],
});
const MERCADO_BOI: Planta = {
  ...BOVIO.base,
  camas: [BOVIO.achar(0, 'quarto do Bóvio', 'cama-grande', 0, 0, 1)],
  sentar: [BOVIO.sentarEm(0, 'sala da balança', 'banco')],
  mover: { 'dentro-mercado-boi': BOVIO.achar(0, 'sala da balança', 'balanca-lei') },
  olhar: [
    BOVIO.olhe(BOVIO.achar(0, 'salão do leilão', 'sino-leilao'), 'O sino do leilão. Toca uma vez para abrir, duas para fechar. O Bóvio toca três quando o boi é da Lei: aí ninguém dá lance.'),
    BOVIO.olhe(BOVIO.achar(0, 'curral dos bezerros', 'baia-mula'), 'Os bezerros, cada um com uma fita no pescoço: vermelha vendido, azul à venda. Um tem uma fita amarela, e o Bóvio não diz o que é.'),
    BOVIO.olhe(BOVIO.achar(0, 'escritório do Bóvio', 'mesa-cambio'), 'O livro de contas do Bóvio. Duas colunas: o que ele pesou e o que ele cobrou. Elas nunca batem.'),
    BOVIO.olhe(BOVIO.achar(1, 'sótão do sino', 'sino-leilao'), 'O sino velho do mercado, rachado. O Bóvio guardou em vez de derreter. Diz que já tocou para muito boi bom.'),
    BOVIO.abre(BOVIO.achar(0, 'quarto do Bóvio', 'bau-remendado'), { titulo: 'O baú do Bóvio', tipo: 'bau', partes: [
      { nome: 'em cima', itens: [{ nome: 'Peso pequeno', icone: 'balanca', texto: 'Um peso de bronze sem olho gravado. Esse é o peso certo. O Bóvio guarda escondido.' }] },
      { nome: 'no fundo', itens: [{ nome: 'Recibo da Lei', icone: 'pagina', texto: 'Um recibo da Lei: o Bóvio paga uma parte de cada boi vendido. Embaixo, à mão: E MAIS UM POUCO.' }] },
    ] }),
  ],
};

export const PLANTAS_GRANDES_RIO: Record<string, Planta> = {
  'casa-barqueiro': CASA_BARQUEIRO,
  'casa-pescador': CASA_PESCADOR,
  'taberna-trastevere': TABERNA_TRASTEVERE,
  'casa-curas': CASA_CURAS,
  'arqueiro': ARQUEIRO,
  'tinteiro': TINTEIRO,
  'taberna-peixe': TABERNA_PEIXE,
  'casa-faroleiro': CASA_FAROLEIRO,
  'casa-redes': CASA_REDES,
  'forno-tulia': FORNO_TULIA,
  'templo-jano': TEMPLO_JANO,
  'templo-portuno': TEMPLO_PORTUNO,
  'templo-esculapio': TEMPLO_ESCULAPIO,
  'termas-agripa': TERMAS_AGRIPA,
  'estaleiro': ESTALEIRO,
  'horreo': HORREO,
  'mercado-boi': MERCADO_BOI,
};
