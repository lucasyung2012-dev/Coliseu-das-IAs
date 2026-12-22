import { describe, expect, it } from 'vitest';
import { passoAcao, SEM_ENTRADA, type EstadoAcao } from '@/game/acao/motor';
import { AVISO_TERRIVEL_MIN, PESADOS_PROPRIOS_ONDAS, pesadosDaOnda, RITMO_ONDAS, ritmoPesadoDaOnda, TURMAS_DAS_ONDAS } from '@/game/acao/pesadosOndas';
import { CHEFOES, COMUNS, inimigosDaOnda, montarOndas, ondaDaLista, ONDAS_NA_FILA } from '@/game/historia/ondasColiseu';
import { INIMIGOS } from '@/game/historia/inimigos';
import { criarSaveUnica } from '@/game/historia/saves';

/**
 * O FORTE E O TERRÍVEL NAS ONDAS (22/12/2026, pesadosOndas.ts): os 80 comuns têm o forte (amarelo) e o terrível
 * (vermelho), por turma; as primeiras ondas não têm terrível e o forte é raro; o terrível avisa pelo menos 1,2 s e
 * não vem colado em outro. Os chefões continuam como estavam.
 */
const DT = 1 / 30;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe('o forte e o terrível dos comuns das Ondas', () => {
  it('cada um dos 80 comuns está em uma turma só (ou tem os seus), e nenhum chefão', () => {
    expect(COMUNS.length).toBe(80);
    const ids = [...TURMAS_DAS_ONDAS.flatMap((t) => t.ids), ...Object.keys(PESADOS_PROPRIOS_ONDAS)];
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...COMUNS].sort());
    for (const id of CHEFOES) expect(pesadosDaOnda(id), id).toBeUndefined();
    for (const id of COMUNS) {
      const p = pesadosDaOnda(id)!;
      expect(p.forte.nome.length, id).toBeGreaterThan(2);
      expect(p.terrivel.nome.length, id).toBeGreaterThan(2);
      expect(p.terrivel.dano, id).toBeGreaterThan(p.forte.dano);
    }
  });
  it('cada turma tem forte e terrível diferentes das outras; os nomes são limpos', () => {
    const fortes = [...TURMAS_DAS_ONDAS.map((t) => t.forte.nome), ...Object.values(PESADOS_PROPRIOS_ONDAS).map((p) => p.forte.nome)];
    const terriveis = [...TURMAS_DAS_ONDAS.map((t) => t.terrivel.nome), ...Object.values(PESADOS_PROPRIOS_ONDAS).map((p) => p.terrivel.nome)];
    expect(new Set(fortes).size).toBe(fortes.length);
    expect(new Set(terriveis).size).toBe(terriveis.length);
    for (const nome of [...fortes, ...terriveis]) {
      expect(EMOJI.test(nome), nome).toBe(false);
      expect(/subura|chatgpt|claude|gemini/i.test(nome), nome).toBe(false);
    }
  });
  it('a curva: sem nada no treino e na onda 1, sem terrível nas primeiras, e tudo vai apertando', () => {
    expect(ritmoPesadoDaOnda(0)).toEqual({});
    expect(ritmoPesadoDaOnda(1)).toEqual({});
    for (let n = 0; n < RITMO_ONDAS.terrivelDesde; n++) expect(ritmoPesadoDaOnda(n).terrivel, `onda ${n}`).toBeUndefined();
    expect(RITMO_ONDAS.terrivelDesde).toBeGreaterThanOrEqual(5);
    let antes = ritmoPesadoDaOnda(RITMO_ONDAS.terrivelDesde);
    for (let n = RITMO_ONDAS.terrivelDesde + 1; n <= 40; n++) {
      const r = ritmoPesadoDaOnda(n);
      expect(r.forte!.cada, `onda ${n}`).toBeLessThanOrEqual(antes.forte!.cada);
      expect(r.terrivel!.cada, `onda ${n}`).toBeLessThanOrEqual(antes.terrivel!.cada);
      // o terrível é raro: bem mais espaçado que o forte, e a arena inteira espera entre um e outro
      expect(r.terrivel!.cada, `onda ${n}`).toBeGreaterThanOrEqual(1.5 * r.forte!.cada);
      expect(r.terrivel!.arena, `onda ${n}`).toBeGreaterThanOrEqual(15);
      expect(r.terrivel!.aviso, `onda ${n}`).toBeGreaterThanOrEqual(AVISO_TERRIVEL_MIN);
      antes = r;
    }
  });
  it('nas ondas montadas: todo comum tem forte e terrível com o nome da turma; o terrível avisa 1,2 s ou mais', () => {
    for (let n = 0; n < Math.min(ONDAS_NA_FILA, 40); n++) {
      const onda = ondaDaLista(n);
      const crus = inimigosDaOnda(n);
      crus.forEach((i, k) => {
        const id = onda.ids[k]!;
        if (INIMIGOS[id]!.chefao) {
          expect(i.ritmoPesado, `${id} na onda ${n}`).toBeUndefined();
          return;
        }
        const p = pesadosDaOnda(id)!;
        expect(i.pesados?.forte.nome, id).toBe(p.forte.nome);
        expect(i.pesados?.terrivel.nome, id).toBe(p.terrivel.nome);
        expect(i.pesados!.terrivel.aviso, id).toBeGreaterThanOrEqual(AVISO_TERRIVEL_MIN);
        expect(i.pesados!.forte.aviso, id).toBeGreaterThanOrEqual(0.8);
        if (n < RITMO_ONDAS.terrivelDesde) expect(i.ritmoPesado?.terrivel, `${id} na onda ${n}`).toBeUndefined();
        if (n < RITMO_ONDAS.forteDesde) expect(i.ritmoPesado?.forte, `${id} na onda ${n}`).toBeUndefined();
      });
    }
  });
});

/** Joga a onda n com o gladiador parado (e com vida de sobra) e anota cada pesado que começou. */
function pesadosNaOnda(n: number, segundos: number) {
  let s: EstadoAcao = montarOndas({ ...criarSaveUnica(new Date(2026, 11, 20)), teste: true }, 'cassius', n);
  s = { ...s, naoPerde: true, proximaOndaEm: null, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
  const vistos: { tipo: 'forte' | 'terrivel'; t: number; quem: string; aviso: number }[] = [];
  const emAviso = new Map<string, number>();
  for (let t = 0; t < segundos && s.onda === n; t += DT) {
    s = passoAcao(s, SEM_ENTRADA, DT);
    for (const i of s.inimigos) {
      const p = i.pesado;
      if (p?.fase === 'aviso' && !emAviso.has(i.id)) {
        emAviso.set(i.id, s.t);
        vistos.push({ tipo: p.tipo, t: s.t, quem: i.id, aviso: p.ate - s.t + DT });
      }
      if (!p || p.fase !== 'aviso') emAviso.delete(i.id);
    }
  }
  return vistos;
}

describe('o forte e o terrível na luta das Ondas (motor)', () => {
  it('nas primeiras ondas: nenhum terrível', () => {
    for (const n of [1, 2, 3, 4]) {
      const v = pesadosNaOnda(n, 90);
      expect(v.filter((x) => x.tipo === 'terrivel'), `onda ${n}`).toEqual([]);
    }
  }, 120_000);
  it('mais para a frente: vem o forte e o terrível, um de cada vez, o terrível avisando 1,2 s ou mais e longe do outro', () => {
    const v = pesadosNaOnda(14, 120);
    const fortes = v.filter((x) => x.tipo === 'forte');
    const terriveis = v.filter((x) => x.tipo === 'terrivel');
    expect(fortes.length).toBeGreaterThanOrEqual(2);
    expect(terriveis.length).toBeGreaterThanOrEqual(1);
    // ainda são de vez em quando (o fraco e o ataque próprio continuam sendo a maior parte)
    expect(fortes.length).toBeLessThanOrEqual(20);
    expect(terriveis.length).toBeLessThanOrEqual(5);
    for (const x of terriveis) expect(x.aviso).toBeGreaterThanOrEqual(AVISO_TERRIVEL_MIN - 0.01);
    // nunca dois terríveis perto um do outro, e nunca um terrível colado no pesado de antes
    for (let k = 1; k < terriveis.length; k++) expect(terriveis[k]!.t - terriveis[k - 1]!.t).toBeGreaterThanOrEqual(15);
    for (let k = 1; k < v.length; k++) if (v[k]!.tipo === 'terrivel') expect(v[k]!.t - v[k - 1]!.t).toBeGreaterThanOrEqual(3);
  }, 120_000);
});
