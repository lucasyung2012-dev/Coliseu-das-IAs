import { GOLPES, novaLutaAcao, passoAcao, SEGURAR_FORTE, SEM_ENTRADA, type Entrada, type EstadoAcao } from '@/game/acao/motor';

/** O protótipo da luta de ação (28/11/2026). */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
/** Aperta e solta o golpe (um toque rápido). */
function tocarGolpe(s0: EstadoAcao): EstadoAcao {
  return rodar(rodar(s0, { golpe: true }, 0.05), {}, 0.45);
}
/** Sem o Incinerador por perto (para testar o herói sozinho). */
function semInimigo(s: EstadoAcao): EstadoAcao {
  return { ...s, inimigos: s.inimigos.filter((i) => i.tipo === 'boneco') };
}

describe('a luta de ação', () => {
  it('anda, pula e cai de volta no chão', () => {
    let s = semInimigo(novaLutaAcao());
    const x0 = s.heroi.x;
    s = rodar(s, { dir: true }, 0.5);
    expect(s.heroi.x).toBeGreaterThan(x0 + 1.5);
    s = rodar(s, { pular: true }, 0.2);
    expect(s.heroi.y).toBeGreaterThan(1);
    s = rodar(s, {}, 1.2);
    expect(s.heroi.y).toBe(0);
    expect(s.heroi.noChao).toBe(true);
  });

  it('o golpe só pega quem está perto e na frente', () => {
    let s = semInimigo(novaLutaAcao());
    s = { ...s, inimigos: [{ ...s.inimigos[0]!, tipo: 'incinerador', vida: 100, vidaMax: 100 }], heroi: { ...s.heroi, x: 5.6 } };
    const perto = tocarGolpe(s);
    expect(perto.inimigos[0]!.vida).toBeLessThan(100);
    const longe = tocarGolpe({ ...s, heroi: { ...s.heroi, x: 2 } });
    expect(longe.inimigos[0]!.vida).toBe(100);
  });

  it('tocar seguido faz a sequência: corte, corte, estocada', () => {
    let s = semInimigo(novaLutaAcao());
    const vistos: string[] = [];
    for (let k = 0; k < 3; k++) {
      s = rodar(s, { golpe: true }, 0.05);
      s = rodar(s, {}, 0.02);
      vistos.push(s.heroi.golpe?.tipo ?? '');
      s = rodar(s, {}, 0.38);
    }
    expect(vistos).toEqual(['corte1', 'corte2', 'estocada']);
  });

  it('segurar o golpe e soltar faz a pancada de escudo', () => {
    let s = semInimigo(novaLutaAcao());
    s = rodar(s, { golpe: true }, SEGURAR_FORTE + 0.05);
    s = rodar(s, {}, 0.02);
    expect(s.heroi.golpe?.tipo).toBe('escudada');
  });

  it('bloqueio na hora certa é PERFEITO e guarda uma página; o golpe seguinte vira DEVOLVER', () => {
    let s = novaLutaAcao();
    s = { ...s, heroi: { ...s.heroi, x: 11.6, dir: 1 }, inimigos: s.inimigos.map((i) => (i.tipo === 'incinerador' ? { ...i, x: 13, estado: 'aviso' as const, ataque: 'soco' as const, estadoAte: 0.1 } : i)) };
    s = rodar(s, { defesa: true }, 0.3);
    expect(s.heroi.paginas).toBe(1);
    expect(s.heroi.vida).toBe(100);
    s = rodar(s, {}, 0.02);
    s = rodar(s, { golpe: true }, 0.05);
    s = rodar(s, {}, 0.02);
    expect(s.heroi.golpe?.tipo).toBe('devolver');
  });

  it('sem defesa, o soco do Incinerador machuca', () => {
    let s = novaLutaAcao();
    s = { ...s, heroi: { ...s.heroi, x: 11.6, dir: 1 }, inimigos: s.inimigos.map((i) => (i.tipo === 'incinerador' ? { ...i, x: 13, estado: 'aviso' as const, ataque: 'soco' as const, estadoAte: 0.1 } : i)) };
    s = rodar(s, {}, 0.4);
    expect(s.heroi.vida).toBeLessThan(100);
  });

  it('RESPOSTA ÚNICA: três golpes iguais e a máquina aprende; o golpe aprendido entra mais fraco', () => {
    let s = semInimigo(novaLutaAcao());
    for (let k = 0; k < 3; k++) s = tocarGolpe(s);
    expect(s.memoria.aprendidos).toContain('gladio');
    const alvo = { ...s.inimigos[0]!, id: 'inc', tipo: 'incinerador' as const, vida: 100, vidaMax: 100, x: s.heroi.x + 1 };
    const depois = tocarGolpe({ ...s, inimigos: [alvo], heroi: { ...s.heroi, dir: 1, comboAte: 0 } });
    expect(100 - depois.inimigos[0]!.vida).toBeLessThan(GOLPES.corte1.dano);
  });

  it('três respostas diferentes fazem a máquina esquecer', () => {
    let s = semInimigo(novaLutaAcao());
    for (let k = 0; k < 3; k++) s = tocarGolpe(s);
    expect(s.memoria.aprendidos.length).toBe(1);
    s = rodar(rodar(s, { golpe: true }, SEGURAR_FORTE + 0.05), {}, 0.7); // escudada
    s = { ...s, heroi: { ...s.heroi, devolverAte: s.t + 1 } };
    s = tocarGolpe(s); // devolver
    s = tocarGolpe({ ...s, heroi: { ...s.heroi, comboAte: 0 } }); // gládio
    expect(s.memoria.aprendidos).toEqual([]);
  });

  it('o Incinerador cai e a luta termina em vitória', () => {
    let s = novaLutaAcao();
    s = { ...s, inimigos: s.inimigos.map((i) => (i.tipo === 'incinerador' ? { ...i, vida: 1 } : i)), heroi: { ...s.heroi, x: 11.8, dir: 1 } };
    s = tocarGolpe(s);
    expect(s.fim).toBe('vitoria');
  });
});
