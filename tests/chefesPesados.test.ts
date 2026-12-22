import { describe, expect, it } from 'vitest';
import { passoAcao, PESADO, SEM_ENTRADA, type EstadoAcao } from '@/game/acao/motor';
import { AVISO_CHEFE_MAX, AVISO_CHEFE_MIN, PESADOS_DE_CHEFE, RITMO_CHEFES, ritmoDoChefe } from '@/game/acao/pesadosChefes';
import { PESADOS_PROPRIOS_ONDAS, TURMAS_DAS_ONDAS } from '@/game/acao/pesadosOndas';
import { GOLPES_DE_CHEFE } from '@/game/acao/ataquesProprios';
import { CHEFOES, inimigosDaOnda, montarOndas, ondaDaLista } from '@/game/historia/ondasColiseu';
import { criarSaveUnica } from '@/game/historia/saves';

/**
 * O FORTE E O TERRÍVEL DOS 16 CHEFÕES DAS ONDAS (22/12/2026, parte 3, pesadosChefes.ts): cada chefão tem os seus
 * (nomes só dele); o terrível avisa de 1,4 a 1,8 s, pega num círculo maior, mostra o nome e deixa ele cansado
 * depois; nunca dois pesados ao mesmo tempo na arena, e o terrível nunca vem colado em outro pesado.
 */
const DT = 1 / 30;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
/** As ondas da primeira volta dos chefões (uma de cada). */
const ONDAS_DE_CHEFE = Array.from({ length: 60 }, (_, n) => n).filter((n) => ondaDaLista(n).chefao).slice(0, 16);

describe('os pesados dos 16 chefões (a ficha)', () => {
  it('os 16 chefões têm forte e terrível, com nomes só deles (e diferentes dos comuns)', () => {
    expect(CHEFOES.length).toBe(16);
    expect(Object.keys(PESADOS_DE_CHEFE).sort()).toEqual([...CHEFOES].sort());
    // o golpe de arena de cada um continua lá
    for (const id of CHEFOES) expect(GOLPES_DE_CHEFE[id], id).toBeDefined();
    const fortes = CHEFOES.map((id) => PESADOS_DE_CHEFE[id]!.forte.nome);
    const terriveis = CHEFOES.map((id) => PESADOS_DE_CHEFE[id]!.terrivel.nome);
    const todos = [...fortes, ...terriveis];
    expect(new Set(todos).size).toBe(32);
    const dosComuns = new Set([...TURMAS_DAS_ONDAS.flatMap((t) => [t.forte.nome, t.terrivel.nome]), ...Object.values(PESADOS_PROPRIOS_ONDAS).flatMap((p) => [p.forte.nome, p.terrivel.nome])]);
    for (const nome of todos) {
      expect(dosComuns.has(nome), nome).toBe(false);
      expect(nome.length, nome).toBeGreaterThan(3);
      expect(nome.length, nome).toBeLessThanOrEqual(22);
      expect(EMOJI.test(nome), nome).toBe(false);
      expect(/subura|chatgpt|claude|gemini|openai|copilot|llama/i.test(nome), nome).toBe(false);
    }
  });
  it('o terrível é a hora dele: avisa de 1,4 a 1,8 s, pega mais longe, bate mais e cansa mais que o dos comuns', () => {
    expect(AVISO_CHEFE_MIN).toBe(1.4);
    expect(AVISO_CHEFE_MAX).toBe(1.8);
    for (const id of CHEFOES) {
      const p = PESADOS_DE_CHEFE[id]!;
      expect(p.terrivel.aviso, id).toBeGreaterThanOrEqual(AVISO_CHEFE_MIN);
      expect(p.terrivel.aviso, id).toBeLessThanOrEqual(AVISO_CHEFE_MAX);
      expect(p.terrivel.raio, id).toBeGreaterThan(PESADO.terrivel.raio);
      expect(p.terrivel.cansa, id).toBeGreaterThan(PESADO.terrivel.cansa);
      expect(p.terrivel.dano, id).toBeGreaterThan(p.forte.dano);
    }
  });
  it('o terrível fica mais frequente nas fases de depois, mas sempre bem mais raro que o forte', () => {
    for (const id of CHEFOES) {
      const r = ritmoDoChefe(id)!;
      expect(r.length).toBe(3);
      for (let f = 1; f < 3; f++) expect(r[f]!.terrivel.cada, `${id} fase ${f}`).toBeLessThan(r[f - 1]!.terrivel.cada);
      for (const x of r) {
        expect(x.terrivel.cada).toBeGreaterThanOrEqual(1.5 * x.forte.cada);
        expect(x.terrivel.cada).toBeGreaterThanOrEqual(RITMO_CHEFES.terrivel.arena);
      }
    }
  });
  it('nas ondas montadas: o chefão vem com os dele (e o ritmo das fases); o treino não', () => {
    for (const n of ONDAS_DE_CHEFE) {
      const id = ondaDaLista(n).chefao!;
      const b = inimigosDaOnda(n).at(-1)!;
      expect(b.pesados?.forte.nome, id).toBe(PESADOS_DE_CHEFE[id]!.forte.nome);
      expect(b.pesados?.terrivel.nome, id).toBe(PESADOS_DE_CHEFE[id]!.terrivel.nome);
      expect(b.pesados?.terrivel.aviso, id).toBe(PESADOS_DE_CHEFE[id]!.terrivel.aviso);
      expect(b.pesados?.terrivel.raio, id).toBe(PESADOS_DE_CHEFE[id]!.terrivel.raio);
      expect(b.ritmoFases?.length, id).toBe(3);
    }
  });
});

interface Visto {
  quem: string;
  chefe: boolean;
  tipo: 'forte' | 'terrivel';
  t: number;
  aviso: number;
  fim?: number;
}
/** Joga a onda n com o gladiador parado perto do chefão (com vida de sobra) e anota cada pesado. */
function jogarChefe(n: number, segundos: number) {
  let s: EstadoAcao = montarOndas({ ...criarSaveUnica(new Date(2026, 11, 20)), teste: true }, 'cassius', n);
  s = { ...s, naoPerde: true, proximaOndaEm: null, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
  const vistos: Visto[] = [];
  const agora = new Map<string, Visto>();
  let juntos = 0;
  const cansados: { quem: string; t: number; ate: number; aberto: boolean; cansa: number }[] = [];
  for (let t = 0; t < segundos && s.onda === n; t += DT) {
    // o gladiador anda até o chefão e fica perto (sem bater): assim ele solta o terrível
    const b = s.inimigos.find((i) => i.ritmoFases && i.estado !== 'morto');
    const h = s.heroi;
    const e = { ...SEM_ENTRADA, cima: false, baixo: false };
    if (b) {
      const dx = b.x - h.x;
      const dz = (b.z ?? 0) - (h.z ?? 0);
      if (Math.hypot(dx, dz) > 2.6) {
        e.dir = dx > 0.3;
        e.esq = dx < -0.3;
        e.cima = dz > 0.3;
        e.baixo = dz < -0.3;
      }
    }
    s = passoAcao(s, e, DT);
    juntos = Math.max(juntos, s.inimigos.filter((i) => i.pesado && i.estado !== 'morto').length);
    for (const i of s.inimigos) {
      const p = i.pesado;
      const v = agora.get(i.id);
      if (p && !v) {
        const novo: Visto = { quem: i.id, chefe: !!i.ritmoFases, tipo: p.tipo, t: s.t, aviso: p.ate - s.t };
        agora.set(i.id, novo);
        vistos.push(novo);
      }
      if (!p && v) {
        v.fim = s.t;
        agora.delete(i.id);
        if (v.tipo === 'terrivel' && i.estado !== 'morto') cansados.push({ quem: i.id, t: s.t, ate: i.estadoAte, aberto: i.estado === 'atordoado' && (i.abertoAte ?? 0) >= i.estadoAte, cansa: i.pesados!.terrivel.cansa ?? PESADO.terrivel.cansa });
      }
    }
  }
  return { vistos, juntos, cansados };
}

describe('os pesados dos chefões na luta (motor)', () => {
  const tudo = ONDAS_DE_CHEFE.map((n) => ({ n, id: ondaDaLista(n).chefao!, ...jogarChefe(n, 75) }));
  it('nunca dois pesados ao mesmo tempo na arena', () => {
    for (const r of tudo) expect(r.juntos, r.id).toBeLessThanOrEqual(1);
  });
  it('quase todo chefão solta o terrível dele (avisando de 1,4 a 1,8 s); com ele na arena, o terrível é só dele', () => {
    let com = 0;
    for (const r of tudo) {
      const t = r.vistos.filter((v) => v.tipo === 'terrivel');
      if (t.some((v) => v.chefe)) com++;
      for (const v of t.filter((x) => x.chefe)) {
        expect(v.aviso, r.id).toBeGreaterThanOrEqual(AVISO_CHEFE_MIN - DT - 0.01);
        expect(v.aviso, r.id).toBeLessThanOrEqual(AVISO_CHEFE_MAX + 0.01);
      }
      // os comuns da onda do chefão não soltam o terrível sozinhos (só respondendo a quem pula, que aqui não tem)
      expect(t.filter((v) => !v.chefe), r.id).toEqual([]);
    }
    expect(com).toBeGreaterThanOrEqual(12);
  });
  it('depois do terrível o chefão fica cansado (aberto) o tempo dele, e o terrível nunca vem colado em outro pesado', () => {
    let cansou = 0;
    for (const r of tudo) {
      for (const c of r.cansados.filter((x) => x.quem.includes(r.id))) {
        cansou++;
        expect(c.aberto, r.id).toBe(true);
        expect(c.ate - c.t, r.id).toBeGreaterThanOrEqual(c.cansa - 0.05);
      }
      const v = r.vistos;
      for (let k = 1; k < v.length; k++) {
        // um terrível do chefão começa pelo menos PESADO.entre depois do fim do pesado de antes
        if (v[k]!.tipo === 'terrivel' && v[k]!.chefe) expect(v[k]!.t - (v[k - 1]!.fim ?? v[k - 1]!.t), r.id).toBeGreaterThanOrEqual(PESADO.entre - 0.05);
        // e depois do terrível do chefão, nada de pesado enquanto ele está cansado
        if (v[k - 1]!.tipo === 'terrivel' && v[k - 1]!.chefe) {
          const c = r.cansados.find((x) => Math.abs(x.t - (v[k - 1]!.fim ?? -9)) < 0.01);
          if (c) expect(v[k]!.t, r.id).toBeGreaterThanOrEqual(c.ate - 0.01);
        }
      }
    }
    expect(cansou).toBeGreaterThanOrEqual(12);
  });
});
