import { describe, expect, it } from 'vitest';
import type { Quem } from '@/game/acao/golpes';
import { CARREGAR_DEPOIS, GUARDA_APERTO, novaLutaAcao, novoInimigo, passoAcao, SEGURAR_FORTE, SEM_ENTRADA, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';

/**
 * O GOLPE NA HORA (21/12/2026, aprovado pelo Lucas): apertou GOLPE = o golpe rápido sai no MESMO passo do motor;
 * continuou segurando = depois que o golpe rápido acaba ele carrega, e soltar carregado = GOLPE FORTE.
 * Teclado e toque mandam a mesma Entrada para o motor, então valem os dois.
 */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const passo = (s: EstadoAcao, e: Partial<Entrada> = {}) => passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
const sozinho = (quem: Quem = 'cassius'): EstadoAcao => ({ ...novaLutaAcao(quem), inimigos: [] as Inimigo[] });
const comAlvo = (quem: Quem, dx: number, tipo: 'incinerador' | 'boneco' = 'incinerador'): EstadoAcao => {
  const s = novaLutaAcao(quem);
  const i: Inimigo = { ...novoInimigo(tipo, s.heroi.x + dx, 'alvo'), vida: 999, vidaMax: 999, estado: 'atordoado', estadoAte: 9999 };
  return { ...s, inimigos: [i] };
};
/** Segura o golpe até carregar (o golpe rápido acaba) e solta. */
function segurarESoltar(s0: EstadoAcao): EstadoAcao {
  let s = passo(s0, { golpe: true });
  for (let k = 0; k < 200 && !(s.heroi.carregandoDesde != null && s.t - s.heroi.carregandoDesde > 0.08); k++) s = passo(s, { golpe: true });
  return passo(s, {});
}

describe('o golpe na hora', () => {
  for (const quem of ['cassius', 'octavius', 'helios'] as Quem[]) {
    it(`${quem}: o aperto já solta o golpe rápido no mesmo passo`, () => {
      const s = passo(sozinho(quem), { golpe: true });
      expect(s.heroi.golpe?.momento).toBe('seq1');
      expect(s.eventos.some((ev) => ev.tipo === 'golpe' && ev.texto === 'seq1')).toBe(true);
    });
    it(`${quem}: segurando, carrega depois do golpe rápido; soltando, sai o golpe forte`, () => {
      let s = passo(sozinho(quem), { golpe: true });
      s = rodar(s, { golpe: true }, CARREGAR_DEPOIS - 0.05);
      expect(s.heroi.carregandoDesde ?? null).toBeNull();
      s = rodar(s, { golpe: true }, SEGURAR_FORTE);
      expect(s.heroi.golpe).toBeNull();
      expect(s.heroi.carregandoDesde).not.toBeNull();
      s = passo(s, {});
      expect(s.heroi.golpe?.momento).toBe('forte');
    });
  }

  it('aperto curto não carrega nem solta o forte', () => {
    let s = rodar(sozinho(), { golpe: true }, 0.08);
    s = rodar(s, {}, 0.6);
    expect(s.eventos.filter((ev) => ev.tipo === 'golpe').map((ev) => ev.texto)).toEqual(['seq1']);
  });

  it('a sequência de 3 (e a de 5 do Helios) com apertos seguidos', () => {
    for (const [quem, quer] of [['cassius', ['seq1', 'seq2', 'seq3']], ['helios', ['seq1', 'seq2', 'seq1', 'seq2', 'seq3']]] as const) {
      let s = sozinho(quem);
      const vistos: string[] = [];
      for (let k = 0; k < quer.length; k++) {
        s = passo(s, { golpe: true });
        vistos.push(s.heroi.golpe?.momento ?? '');
        s = rodar(s, {}, 0.4);
      }
      expect(vistos).toEqual(quer);
    }
  });

  it('apertou no meio do golpe: o aperto fica guardado e sai quando o golpe acaba', () => {
    let s = passo(sozinho(), { golpe: true });
    s = rodar(s, {}, 0.3);
    s = passo(s, { golpe: true });
    expect(s.heroi.golpe?.momento).toBe('seq1');
    s = rodar(s, {}, GUARDA_APERTO);
    expect(s.eventos.filter((ev) => ev.tipo === 'golpe').map((ev) => ev.texto)).toEqual(['seq1', 'seq2']);
  });

  it('as combinações saem no aperto: correndo + GOLPE, no ar + GOLPE, ESQUIVA + GOLPE', () => {
    let s = rodar(sozinho(), { dir: true }, 0.5);
    s = passo(s, { dir: true, golpe: true });
    expect(s.heroi.golpe?.momento).toBe('correndo');
    s = rodar(sozinho(), { pular: true }, 0.15);
    s = passo(s, { golpe: true });
    expect(s.heroi.golpe?.momento).toBe('ar');
    s = rodar(sozinho(), { esquiva: true }, 0.05);
    s = passo(s, { golpe: true });
    expect(s.heroi.golpe?.momento).toBe('giro');
    // ESQUIVA e GOLPE no mesmo quadro também
    s = passo(sozinho(), { esquiva: true, golpe: true });
    expect(s.heroi.golpe?.momento).toBe('giro');
  });

  it('o contra-ataque sai no aperto logo depois da defesa', () => {
    let s = sozinho();
    s = { ...s, heroi: { ...s.heroi, devolverAte: s.t + 0.5 } };
    s = passo(s, { golpe: true });
    expect(s.heroi.golpe?.momento).toBe('devolver');
  });

  it('defendendo, o aperto não bate nem carrega', () => {
    let s = rodar(sozinho(), { defesa: true }, 0.1);
    s = rodar(s, { defesa: true, golpe: true }, 0.8);
    s = passo(s, { defesa: true });
    expect(s.eventos.some((ev) => ev.tipo === 'golpe')).toBe(false);
  });

  it('o fôlego do golpe forte só sai no forte (o rápido gasta só o dele)', () => {
    const r = passo(sozinho(), { golpe: true });
    expect(r.heroi.folego).toBeGreaterThan(100 - 10);
    const f = segurarESoltar(sozinho());
    expect(f.heroi.golpe?.momento).toBe('forte');
    expect(f.heroi.folego).toBeLessThanOrEqual(100 - 18);
  });

  it('a memória do inimigo: dois carregados seguidos já são lidos; o rápido do mesmo aperto não conta', () => {
    let s: EstadoAcao = { ...comAlvo('cassius', 3), comeco: false };
    for (let k = 0; k < 2; k++) s = rodar(segurarESoltar(s), {}, 0.7);
    expect(s.memoria.resposta?.tipo).toBe('forte');
    let t: EstadoAcao = { ...comAlvo('cassius', 3), comeco: false };
    t = rodar(segurarESoltar(t), {}, 0.7);
    expect(t.memoria.vistos.golpe ?? []).toEqual([]);
    expect(t.memoria.vistos.forte?.length).toBe(1);
  });

  it('o golpe forte de perto dá um passo até quem o golpe rápido empurrou (e acerta)', () => {
    const s = comAlvo('cassius', 1.2);
    const f = rodar(segurarESoltar(s), {}, 0.5);
    const golpes = f.eventos.filter((ev) => ev.tipo === 'acerto').length;
    expect(golpes).toBeGreaterThanOrEqual(2);
    // (carregado só um instante, o golpe carregado fica pouco acima de um golpe normal)
    expect(999 - f.inimigos[0]!.vida).toBeGreaterThan(9 + 9);
  });

  it('o Golpe Carregado guarda quanto carregou (0 a 1, cheio em ~0,9 s)', () => {
    let s = passo(sozinho(), { golpe: true });
    s = rodar(s, { golpe: true }, 1.6);
    s = passo(s, {});
    expect(s.heroi.golpe?.momento).toBe('forte');
    expect(s.heroi.golpe?.carga).toBe(1);
  });
});
