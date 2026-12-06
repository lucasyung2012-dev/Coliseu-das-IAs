import { passoAcao, SEM_ENTRADA, type EstadoAcao } from '@/game/acao/motor';
import { CHEFES_ACAO } from '@/game/acao/chefesAcao';
import { INIMIGOS } from '@/game/historia/inimigos';
import { CAMPEOES, FAIXAS, guardarOndas, idsDaOnda, montarOndas, premioDasOndas } from '@/game/historia/ondasColiseu';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { salaDaArena } from '@/game/roma/coliseu';

/** AS ONDAS DO COLISEU (06/12/2026): a luta sem fim, o recorde e as peças sem farm. */
const save = (): SaveHistoria => ({ ...criarSaveUnica(), teste: true, pecas: 0 });
const DT = 1 / 60;

/** Derruba todo mundo na arena (como se o gladiador tivesse vencido a onda). */
const derrubar = (s: EstadoAcao): EstadoAcao => ({ ...s, inimigos: s.inimigos.map((i) => ({ ...i, vida: 0, estado: 'morto' as const })) });
const rodar = (s: EstadoAcao, segundos: number) => {
  for (let k = 0; k < segundos / DT; k++) s = passoAcao(s, SEM_ENTRADA, DT);
  return s;
};

describe('As Ondas do Coliseu', () => {
  it('todo inimigo das ondas existe e não é chefão', () => {
    for (const id of [...FAIXAS.flat(), ...CAMPEOES]) {
      expect(INIMIGOS[id], id).toBeDefined();
      expect(INIMIGOS[id]!.chefao, id).toBeFalsy();
      expect(CHEFES_ACAO[id], id).toBeUndefined();
    }
  });

  it('as ondas crescem e de 5 em 5 vem um campeão', () => {
    expect(idsDaOnda(0)).toHaveLength(1);
    expect(idsDaOnda(7).length).toBeGreaterThan(idsDaOnda(1).length);
    for (const n of [4, 9, 14]) expect(CAMPEOES).toContain(idsDaOnda(n)[0]);
    // a mesma semente dá as mesmas ondas
    expect(idsDaOnda(6, 42)).toEqual(idsDaOnda(6, 42));
  });

  it('vencida a onda, o gladiador recupera vida e entra a próxima, do outro lado', () => {
    let s = montarOndas(save(), 'cassius', 7);
    expect(s.semFim).toBeDefined();
    s = { ...s, heroi: { ...s.heroi, vida: Math.round(s.heroi.vidaMax / 2), x: 4 } };
    const antes = s.heroi.vida;
    s = rodar(derrubar(s), 0.1);
    expect(s.onda).toBe(1);
    expect(s.heroi.vida).toBeGreaterThan(antes);
    s = rodar(s, 2.5);
    const vivos = s.inimigos.filter((i) => i.estado !== 'morto');
    expect(vivos.length).toBe(idsDaOnda(1, 7).length);
    expect(vivos.every((i) => i.x > 10)).toBe(true);
    expect(s.fim).toBeNull();
    // mais uma
    s = rodar(rodar(derrubar(s), 0.1), 2.5);
    expect(s.onda).toBe(2);
    expect(s.eventos.some((e) => e.tipo === 'onda' && e.valor === 3)).toBe(true);
  });

  it('só acaba quando o gladiador cai', () => {
    let s = montarOndas(save(), 'helios', 3);
    expect(s.naoPerde).toBe(false);
    // com 1 de vida, parado: o primeiro golpe que entrar acaba com as ondas
    s = { ...s, heroi: { ...s.heroi, vida: 1 } };
    for (let k = 0; k < 30 / DT && !s.fim; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.fim).toBe('derrota');
  });

  it('peças sem farm: as do chão só na primeira vez do dia; o recorde paga sempre', () => {
    const hoje = '2026-12-06';
    const p1 = premioDasOndas(save(), 4, 20, hoje);
    expect(p1).toMatchObject({ pecas: 20 + 12, pegasValeram: true, recordeNovo: true });
    const s1 = guardarOndas(save(), 4, 20, hoje);
    expect(s1.ondas).toEqual({ recorde: 4, dia: hoje });
    expect(s1.pecas).toBe(32);
    // de novo no mesmo dia, sem recorde: nada
    expect(premioDasOndas(s1, 3, 30, hoje).pecas).toBe(0);
    // de novo no mesmo dia, com recorde: só o recorde
    expect(premioDasOndas(s1, 6, 30, hoje).pecas).toBe(6);
    // no dia seguinte, as do chão valem de novo (até 40)
    expect(premioDasOndas(s1, 1, 99, '2026-12-07').pecas).toBe(40);
    // nenhuma onda vencida não gasta o dia
    expect(guardarOndas(save(), 0, 5, hoje).ondas?.dia).toBeUndefined();
  });

  it('o gongo fica na areia da arena', () => {
    const sala = salaDaArena();
    expect(sala.moveis.some((m) => m.tipo === 'gongo-ondas')).toBe(true);
  });
});
