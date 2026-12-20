import { ATAQUES_PROPRIOS, AVISO_MINIMO, avisoDe, dentroDaArea, GOLPES_DE_CHEFE, montarAreas, type Ctx } from '@/game/acao/ataquesProprios';
import { novaLutaHistoria, passoAcao, SEM_ENTRADA, type EstadoAcao } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import { CHEFOES, COMUNS, LISTA_DAS_ONDAS, montarOndas, ondaDaLista, ONDAS_NA_FILA } from '@/game/historia/ondasColiseu';
import { criarSaveUnica } from '@/game/historia/saves';

/**
 * O ATAQUE PRÓPRIO DE CADA UM DOS 96 (10/12/2026, o Lucas: "cada um com seu ataque próprio na diagonal").
 */
const ctx = (vez = 0): Ctx => ({ E: { x: 14, z: 18 }, H: { x: 18, z: 18 }, u: { x: 1, z: 0 }, n: { x: 0, z: 1 }, d: 4, vez });
const r2 = (v: unknown) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);
const assinatura = (partes: object[], extra: string) => extra + JSON.stringify(partes.map((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, r2(v)]))));

describe('ataque próprio: cada um tem o seu', () => {
  it('os 80 comuns têm ataque próprio (e só eles)', () => {
    expect(COMUNS.length).toBe(80);
    for (const id of COMUNS) expect(ATAQUES_PROPRIOS[id], id).toBeDefined();
    expect(Object.keys(ATAQUES_PROPRIOS).sort()).toEqual([...COMUNS].sort());
  });
  it('os 16 chefões têm golpe de arena com pelo menos 2 fases (e um nome por fase)', () => {
    expect(CHEFOES.length).toBe(16);
    expect(Object.keys(GOLPES_DE_CHEFE).sort()).toEqual([...CHEFOES].sort());
    for (const id of CHEFOES) {
      const g = GOLPES_DE_CHEFE[id]!;
      expect(g.fases.length, id).toBeGreaterThanOrEqual(2);
      expect(g.nomes.length, id).toBe(g.fases.length);
      // as fases são diferentes entre si (a fase nova muda o desenho)
      const fases = g.fases.map((f) => assinatura(f(ctx()), ''));
      expect(new Set(fases).size, id).toBe(fases.length);
      // a última fase tem pelo menos tantos pedaços quanto a primeira (fica mais difícil, não mais fácil)
      expect(g.fases[g.fases.length - 1]!(ctx()).length, id).toBeGreaterThanOrEqual(g.fases[0]!(ctx()).length);
    }
  });
  it('nenhum é genérico: nomes diferentes e desenhos diferentes', () => {
    const nomes = [...Object.values(ATAQUES_PROPRIOS).map((a) => a.nome), ...Object.values(GOLPES_DE_CHEFE).flatMap((g) => g.nomes)];
    expect(new Set(nomes).size).toBe(nomes.length);
    const desenhos = Object.values(ATAQUES_PROPRIOS).map((a) => assinatura(a.partes(ctx()), `${a.efeito ?? ''}|${a.mover ?? ''}|`));
    expect(new Set(desenhos).size).toBe(desenhos.length);
  });
  it('sem emoji nos nomes', () => {
    for (const nome of [...Object.values(ATAQUES_PROPRIOS).map((a) => a.nome), ...Object.values(GOLPES_DE_CHEFE).flatMap((g) => g.nomes)]) expect(/\p{Extended_Pictographic}/u.test(nome), nome).toBe(false);
  });
});

describe('ataque próprio: justo', () => {
  it(`o aviso nunca é menor que ${AVISO_MINIMO}s, e os primeiros da lista avisam com mais calma`, () => {
    let antes = 99;
    LISTA_DAS_ONDAS.forEach((id, k) => {
      for (let fase = 0; fase < 3; fase++) expect(avisoDe(id, k, LISTA_DAS_ONDAS.length, fase), `${id} fase ${fase}`).toBeGreaterThanOrEqual(AVISO_MINIMO);
      if (!INIMIGOS[id]?.chefao) {
        const a = avisoDe(id, k, LISTA_DAS_ONDAS.length);
        expect(a).toBeLessThanOrEqual(antes);
        antes = a;
      }
    });
    // o chefão avisa mais que o comum mais difícil
    expect(avisoDe('nucleo', 95, 96, 2)).toBeGreaterThan(AVISO_MINIMO);
  });
  it('cada pedaço do golpe avisa pelo menos o mínimo (o atraso só soma)', () => {
    for (const [id, a] of Object.entries(ATAQUES_PROPRIOS)) {
      const areas = montarAreas(a.partes(ctx()), 10, avisoDe(id, LISTA_DAS_ONDAS.indexOf(id), 96), a.fx);
      expect(areas.length, id).toBeGreaterThan(0);
      for (const ar of areas) expect(ar.em - ar.desde, id).toBeGreaterThanOrEqual(AVISO_MINIMO);
    }
  });
  it('sempre tem um lugar seguro perto do gladiador (dá para fugir andando, sem pular)', () => {
    const todos: [string, (c: Ctx) => object[]][] = [
      ...Object.entries(ATAQUES_PROPRIOS).map(([id, a]) => [id, a.partes] as [string, (c: Ctx) => object[]]),
      ...Object.entries(GOLPES_DE_CHEFE).flatMap(([id, g]) => g.fases.map((f, k) => [`${id} fase ${k + 1}`, f] as [string, (c: Ctx) => object[]])),
    ];
    for (const [id, partes] of todos)
      for (const vez of [0, 1]) {
        const c = ctx(vez);
        const areas = montarAreas(partes(c) as never, 0, 1, 'fogo');
        let seguro = false;
        for (let r = 0; r <= 4.5 && !seguro; r += 0.25)
          for (let a = 0; a < Math.PI * 2 && !seguro; a += Math.PI / 24) {
            const x = c.H.x + Math.cos(a) * r;
            const z = c.H.z + Math.sin(a) * r;
            if (Math.hypot(x - c.E.x, z - c.E.z) < 0.8) continue;
            if (!areas.some((ar) => dentroDaArea(ar, x, z))) seguro = true;
          }
        expect(seguro, `${id}: nenhum lugar seguro a 4,5 passos`).toBe(true);
      }
  });
  it('dentro e fora de cada forma', () => {
    const [circ, faixa, leque, anel] = montarAreas(
      [
        { forma: 'circulo', x: 0, z: 0, r: 1 },
        { forma: 'faixa', x: 0, z: 0, ux: 1, uz: 0, comp: 5, larg: 1 },
        { forma: 'leque', x: 0, z: 0, ux: 0, uz: 1, r: 3, ang: Math.PI / 2 },
        { forma: 'anel', x: 0, z: 0, r0: 1, r: 2 },
      ],
      0, 1, 'fogo',
    );
    expect(dentroDaArea(circ!, 0.5, 0.5)).toBe(true);
    expect(dentroDaArea(circ!, 2, 0)).toBe(false);
    expect(dentroDaArea(faixa!, 4, 0.2)).toBe(true);
    expect(dentroDaArea(faixa!, 4, 1.5)).toBe(false);
    expect(dentroDaArea(faixa!, -1.5, 0)).toBe(false);
    expect(dentroDaArea(leque!, 0, 2)).toBe(true);
    expect(dentroDaArea(leque!, 2.5, 0.3)).toBe(false);
    expect(dentroDaArea(leque!, 0, -2)).toBe(false);
    expect(dentroDaArea(anel!, 1.5, 0)).toBe(true);
    expect(dentroDaArea(anel!, 0, 0)).toBe(false);
  });
});

describe('ataque próprio no motor', () => {
  const DT = 1 / 30;
  const save = () => ({ ...criarSaveUnica(), teste: true, pecas: 0 });
  const ondaDe = (id: string) => {
    // da onda 1 em diante (no treino, o terceiro só entra de reforço; a onda 1 tem os mesmos e mais)
    for (let n = 1; n < ONDAS_NA_FILA; n++) if (ondaDaLista(n).ids.includes(id)) return n;
    return 1;
  };
  for (const id of LISTA_DAS_ONDAS)
    it(`${id} usa o golpe dele na arena (com o desenho no chão)`, () => {
      let s: EstadoAcao = montarOndas(save(), 'cassius', ondaDe(id));
      const um = s.inimigos.filter((i) => i.id.startsWith(`onda-${id}-`)).slice(0, 1);
      s = { ...s, naoPerde: true, semFim: undefined, inimigos: um, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
      let usou = false;
      let desenhou = false;
      for (let k = 0; k < 40 / DT && !(usou && desenhou); k++) {
        const anda = (k * DT) % 4 < 0.6;
        s = passoAcao(s, { ...SEM_ENTRADA, dir: anda && Math.floor(k * DT / 4) % 2 === 0, esq: anda && Math.floor(k * DT / 4) % 2 === 1 }, DT);
        const i = s.inimigos.find((o) => o.id.startsWith(`onda-${id}-`));
        if (i?.golpe === 'proprio') usou = true;
        if (i?.areas?.length && i.estado === 'aviso') desenhou = true;
      }
      expect(usou, 'usou o ataque próprio').toBe(true);
      expect(desenhou, 'avisou no chão').toBe(true);
    });

  it('quem sai do desenho não apanha; quem fica, apanha', () => {
    const rodar = (foge: boolean) => {
      let s: EstadoAcao = montarOndas(save(), 'cassius', ondaDe('apagador-grande'));
      const um = s.inimigos.filter((i) => i.id.startsWith('onda-apagador-grande-')).slice(0, 1).map((i) => ({ ...i, x: s.heroi.x + 3, z: s.heroi.z, estadoAte: 0, proprioPronto: 0 }));
      s = { ...s, naoPerde: true, semFim: undefined, inimigos: um, heroi: { ...s.heroi, vida: 9999, vidaMax: 9999 } };
      const vida = s.heroi.vida;
      for (let k = 0; k < 90; k++) {
        const i = s.inimigos[0]!;
        const fugir = foge && i.golpe === 'proprio' && i.estado === 'aviso';
        s = passoAcao(s, { ...SEM_ENTRADA, esq: fugir }, DT);
        if (s.inimigos[0]!.golpe !== 'proprio' && k > 40) break;
      }
      return { levou: s.heroi.vida < vida };
    };
    expect(rodar(false).levou).toBe(true);
    expect(rodar(true).levou).toBe(false);
  });

  it('fora das Ondas (a luta da história, de lado) não existe ataque próprio', () => {
    let s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS['incinerador']!] });
    s = { ...s, naoPerde: true };
    for (let k = 0; k < 30 / DT; k++) {
      s = passoAcao(s, SEM_ENTRADA, DT);
      expect(s.inimigos.some((i) => i.golpe === 'proprio' || i.areas)).toBe(false);
    }
  });
});
