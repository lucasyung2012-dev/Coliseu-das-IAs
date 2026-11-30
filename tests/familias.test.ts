import { FAMILIAS, familiaDe, LIMITE_ULTIMO, ULTIMO_RECURSO } from '@/game/acao/familias';
import { novaLutaHistoria, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';

/** As famílias de inimigos (29/11/2026): cada uma com o golpe e o jeito dela. */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const tocar = (s: EstadoAcao, extra: Partial<Entrada> = {}) => rodar(rodar(s, { golpe: true, ...extra }, 0.05), extra, 0.02);
/** Um inimigo da história sozinho, o herói em hx, ele em x, já pronto para o golpe da família. */
function arena(id: string, f: Partial<Inimigo> = {}, x = 12, hx = 8): EstadoAcao {
  const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS[id]!] });
  const fam = FAMILIAS[s.inimigos[0]!.gen!.familia!]!;
  return { ...s, aderecos: [], heroi: { ...s.heroi, x: hx }, inimigos: s.inimigos.map((i) => ({ ...i, x, estadoAte: 0, vez: fam.cada - 1, ...f })) };
}
const ele = (s: EstadoAcao) => s.inimigos[0]!;

describe('as famílias de inimigos', () => {
  it('quase todo inimigo comum da história tem família (e toda família existe)', () => {
    const comuns = Object.values(INIMIGOS).filter((d) => !d.chefao && !/boneco/.test(d.id));
    const semFamilia = comuns.filter((d) => !familiaDe(d.id)).map((d) => d.id);
    expect(semFamilia.length).toBeLessThan(comuns.length * 0.15);
    for (const d of comuns) {
      const f = familiaDe(d.id);
      if (f) expect(FAMILIAS[f], d.id).toBeDefined();
    }
  });
  it('o golpe da família avisa (com o nome) e depois acontece', () => {
    let s = arena('pretoriano-lanceiro', {}, 10.5, 8);
    s = rodar(s, {}, 0.1);
    expect(ele(s).golpe).toBe('familia');
    expect(ele(s).estado).toBe('aviso');
    s = rodar(s, {}, 1);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('cão: o cerco vai para as suas costas', () => {
    let s = arena('caes-de-ferro', {}, 13, 8);
    s = { ...s, heroi: { ...s.heroi, dir: 1 } };
    s = rodar(s, {}, 0.8);
    expect(ele(s).x).toBeLessThan(s.heroi.x);
  });
  it('estátua: de frente ela não anda; de costas, anda', () => {
    let frente = arena('estatua-viva', { estadoAte: 99 }, 14, 8);
    frente = { ...frente, heroi: { ...frente.heroi, dir: 1 } };
    const x0 = ele(frente).x;
    frente = rodar(frente, {}, 1.5);
    expect(ele(frente).x).toBeCloseTo(x0, 1);
    let costas = arena('estatua-viva', { estadoAte: 99 }, 14, 8);
    costas = { ...costas, heroi: { ...costas.heroi, dir: -1 } };
    costas = rodar(costas, {}, 1.5);
    expect(ele(costas).x).toBeLessThan(x0 - 0.5);
  });
  it('sacerdote: a reza cura os outros; bater nele durante a reza para', () => {
    const s0 = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS['sacerdote-bronze']!, INIMIGOS.incinerador!] });
    const fam = FAMILIAS.sacerdote!;
    let s: EstadoAcao = { ...s0, aderecos: [], heroi: { ...s0.heroi, x: 3 }, inimigos: s0.inimigos.map((i, k) => (k === 0 ? { ...i, x: 9, estadoAte: 0, vez: fam.cada - 1 } : { ...i, x: 12, vida: 10, estado: 'atordoado' as const, estadoAte: 99 })) };
    s = rodar(s, {}, 2);
    expect(s.inimigos[1]!.vida).toBeGreaterThan(10);
    let p: EstadoAcao = { ...s0, aderecos: [], heroi: { ...s0.heroi, x: 8 }, inimigos: s0.inimigos.map((i, k) => (k === 0 ? { ...i, x: 9, estadoAte: 0, vez: fam.cada - 1 } : { ...i, x: 16, vida: 10, estado: 'atordoado' as const, estadoAte: 99 })) };
    p = rodar(p, {}, 0.2);
    p = rodar(tocar(p), {}, 0.3);
    expect(p.inimigos[0]!.golpe).toBeUndefined();
  });
  it('morcego: voa (fica no alto)', () => {
    let s = arena('morcego-mecanico', { estadoAte: 99 }, 14, 4);
    s = rodar(s, {}, 0.5);
    expect(ele(s).y).toBeGreaterThan(1.8);
  });
  it('touro: a chifrada que bate na parede deixa ele tonto', () => {
    let s = arena('touro-bronze', {}, 6, 12);
    s = rodar(s, { pular: true }, 3.4);
    expect(s.eventos.some((ev) => ev.tipo === 'bateu') || ele(s).estado === 'atordoado').toBe(true);
  });
  it('retiário: a rede deixa você lento', () => {
    let s = arena('retiario-mecanico', {}, 12, 6);
    s = rodar(s, {}, 1.6);
    expect(s.heroi.lentoAte ?? 0).toBeGreaterThan(0);
  });
  it('mirmilão: golpe comum entra pela metade (armadura)', () => {
    const s = arena('mirmilao-bronze', { estado: 'anda', estadoAte: 99, vez: 0 }, 9.2, 8);
    const depois = rodar(tocar(s), {}, 0.2);
    const tirou = ele(s).vida - ele(depois).vida;
    expect(tirou).toBeGreaterThan(0);
    expect(depois.eventos.some((ev) => ev.tipo === 'defendeu')).toBe(true);
  });
  it('gladiador de sucata: quando cai, desmonta em dois pedaços', () => {
    let s = arena('gladiador-de-sucata', { vida: 1, estado: 'atordoado', estadoAte: 99 }, 9, 8);
    s = rodar(tocar(s), {}, 0.2);
    expect(s.inimigos.filter((i) => i.id.startsWith('pedaco-')).length).toBe(2);
    expect(s.fim).toBeNull();
  });
  it('jacaré: mergulha (não apanha) e sai embaixo de você', () => {
    let s = arena('jacare-esgoto', {}, 12, 8);
    s = rodar(s, {}, 1);
    expect(ele(s).escondido).toBe(true);
    s = rodar(s, {}, 2);
    expect(ele(s).escondido).toBe(false);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
});

describe('o último recurso de cada família (29/11/2026)', () => {
  it('toda família tem o nome do seu especial', () => {
    for (const f of Object.keys(FAMILIAS)) expect(ULTIMO_RECURSO[f], f).toBeTruthy();
  });
  it('com pouca vida, ele avisa com o nome e bate três vezes, uma vez só', () => {
    let s = arena('pretoriano-lanceiro', { vez: 0, estadoAte: 0 }, 9.6, 8);
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, vida: Math.floor(i.vidaMax * (LIMITE_ULTIMO - 0.05)) })) };
    s = rodar(s, {}, 0.05);
    expect(s.eventos.some((ev) => ev.tipo === 'ultimo' && /FALANGE/.test(ev.texto ?? ''))).toBe(true);
    expect(ele(s).ultimo).toBe(3);
    const visto: number[] = [];
    for (let k = 0; k < 80 && (ele(s).ultimo ?? 0) > 0; k++) {
      s = rodar(s, {}, 0.1);
      visto.push(ele(s).ultimo ?? -1);
    }
    expect(visto).toEqual(expect.arrayContaining([2, 1, 0]));
    // depois de usado, não volta
    s = rodar(s, {}, 2);
    expect(s.eventos.filter((ev) => ev.tipo === 'ultimo').length).toBe(0);
    expect(ele(s).ultimo).toBe(0);
  });
});
