import { beiraDoOval, dentroDoOval, passoAcao, SEM_ENTRADA, type EstadoAcao } from '@/game/acao/motor';
import { CHEFES_ACAO } from '@/game/acao/chefesAcao';
import { INIMIGOS } from '@/game/historia/inimigos';
import { CHEFOES, COMUNS, escolherVantagem, guardarOndas, LISTA_DAS_ONDAS, montarOndas, ondaDaLista, premioDasOndas } from '@/game/historia/ondasColiseu';
import { vezDeAtacar } from '@/game/acao/motor';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';
import { salaDaArena } from '@/game/roma/coliseu';

/** AS ONDAS DO COLISEU (06/12/2026): a luta sem fim, o recorde e as peças sem farm. */
const save = (): SaveHistoria => ({ ...criarSaveUnica(), teste: true, pecas: 0 });
const DT = 1 / 60;

/** Derruba todo mundo na arena (como se o gladiador tivesse vencido a onda). */
// a onda inteira cai (os reforços do treino também)
const derrubar = (s: EstadoAcao): EstadoAcao => ({ ...s, reforcos: [], inimigos: s.inimigos.map((i) => ({ ...i, vida: 0, estado: 'morto' as const })) });
const rodar = (s: EstadoAcao, segundos: number) => {
  for (let k = 0; k < segundos / DT; k++) s = passoAcao(s, SEM_ENTRADA, DT);
  return s;
};

describe('As Ondas do Coliseu', () => {
  it('80 comuns e 16 chefões, todos existem', () => {
    expect(COMUNS).toHaveLength(80);
    expect(CHEFOES).toHaveLength(16);
    for (const id of COMUNS) expect(CHEFES_ACAO[id], id).toBeUndefined();
    expect(CHEFOES.at(-1)).toBe('nucleo');
  });

  it('a ordem: treino, de 4 em 4, 4 + chefão, depois 5 + chefão, 6 + chefão...', () => {
    // o treino (20/12/2026): 3 fracos (2 de começo e 1 de reforço)
    expect(ondaDaLista(0)).toEqual({ ids: COMUNS.slice(0, 3), treino: true });
    expect(ondaDaLista(1).ids).toEqual(COMUNS.slice(0, 4));
    expect(ondaDaLista(2).ids).toEqual(COMUNS.slice(4, 8));
    expect(ondaDaLista(20).ids).toEqual(COMUNS.slice(76, 80));
    expect(ondaDaLista(21).ids).toEqual([...COMUNS.slice(0, 4), CHEFOES[0]]);
    expect(ondaDaLista(22).ids).toEqual([...COMUNS.slice(4, 8), CHEFOES[1]]);
    expect(ondaDaLista(36).ids).toEqual([...COMUNS.slice(60, 64), 'nucleo']);
    expect(ondaDaLista(37).ids).toEqual([...COMUNS.slice(0, 5), CHEFOES[0]]);
    expect(ondaDaLista(38).ids).toEqual([...COMUNS.slice(5, 10), CHEFOES[1]]);
    expect(ondaDaLista(53).ids).toEqual([...COMUNS.slice(0, 6), CHEFOES[0]]);
    // o Caranguejo cai na onda 2, o Coveiro na 16
    expect(ondaDaLista(2).ids).toContain('caranguejo-ferro');
    expect(ondaDaLista(16).ids).toContain('coveiro-mecanico');
  });

  it('a onda do chefão traz as coisas dele (a Fornalha, os barris de água)', () => {
    const n = 21 + CHEFOES.indexOf('fornalha');
    const s = montarOndas(save(), 'cassius', n);
    expect(s.inimigos.some((i) => i.tipo === 'fornalha')).toBe(true);
    expect(s.aderecos.some((a) => a.def.efeito === 'agua')).toBe(true);
  });

  it('só dois atacam de cada vez (com chefão, só um comum)', () => {
    let s = montarOndas(save(), 'cassius', 2);
    s = { ...s, naoPerde: true, heroi: { ...s.heroi, x: 10 }, inimigos: s.inimigos.map((i, k) => ({ ...i, x: 9 + k * 0.6, estadoAte: 0 })) };
    let max = 0;
    for (let k = 0; k < 20 / DT; k++) {
      s = passoAcao(s, SEM_ENTRADA, DT);
      const atacando = s.inimigos.filter((i) => i.estado === 'aviso' || i.estado === 'ataca').length;
      max = Math.max(max, atacando);
    }
    expect(max).toBeLessThanOrEqual(2);
    expect(max).toBeGreaterThan(0);
    // fora das Ondas, a regra não vale
    expect(vezDeAtacar({ ...s, semFim: undefined }, s.inimigos[0]!)).toBe(true);
  });

  it('vencida a onda, o gladiador recupera vida e entra a próxima pelos portões, longe dele', () => {
    let s = montarOndas(save(), 'cassius');
    expect(s.semFim).toBeDefined();
    s = { ...s, heroi: { ...s.heroi, vida: Math.round(s.heroi.vidaMax / 2), x: 4 } };
    const antes = s.heroi.vida;
    s = rodar(derrubar(s), 0.1);
    expect(s.onda).toBe(1);
    expect(s.heroi.vida).toBeGreaterThan(antes);
    s = rodar(s, 2.5);
    const vivos = s.inimigos.filter((i) => i.estado !== 'morto');
    expect(vivos.length).toBe(ondaDaLista(1).ids.length);
    expect(vivos.every((i) => Math.hypot(i.x - s.heroi.x, (i.z ?? 0) - (s.heroi.z ?? 0)) > 5)).toBe(true);
    expect(s.fim).toBeNull();
    // mais uma
    s = rodar(rodar(derrubar(s), 0.1), 2.5);
    expect(s.onda).toBe(2);
    expect(s.eventos.some((e) => e.tipo === 'onda' && e.valor === 3)).toBe(true);
  });

  it('só acaba quando o gladiador cai', () => {
    let s = montarOndas(save(), 'helios');
    expect(s.naoPerde).toBe(false);
    // com 1 de vida, parado: o primeiro golpe que entrar acaba com as ondas
    s = { ...s, heroi: { ...s.heroi, vida: 1 } };
    for (let k = 0; k < 30 / DT && !s.fim; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.fim).toBe('derrota');
  });

  it('engrenagens sem farm: as das ondas só na primeira ida do dia; o recorde paga sempre', () => {
    const hoje = '2026-12-06';
    const p1 = premioDasOndas(save(), 4, hoje);
    // 4 ondas (sem chefão) + 4 de recorde novo
    expect(p1).toMatchObject({ pecas: 8, doDia: 4, doRecorde: 4, pegasValeram: true, recordeNovo: true });
    const s1 = guardarOndas(save(), 4, hoje);
    expect(s1.ondas).toEqual({ recorde: 4, dia: hoje });
    expect(s1.pecas).toBe(8);
    // de novo no mesmo dia, sem recorde: nada
    expect(premioDasOndas(s1, 3, hoje).pecas).toBe(0);
    // de novo no mesmo dia, com recorde: só o recorde (1 por onda a mais)
    expect(premioDasOndas(s1, 6, hoje).pecas).toBe(2);
    // no dia seguinte, as das ondas valem de novo
    expect(premioDasOndas(s1, 2, '2026-12-07').pecas).toBe(2);
    // nenhuma onda vencida não gasta o dia
    expect(guardarOndas(save(), 0, hoje).ondas?.dia).toBeUndefined();
  });

  it('o gongo fica na areia da arena', () => {
    const sala = salaDaArena();
    expect(sala.moveis.some((m) => m.tipo === 'gongo-ondas')).toBe(true);
  });
});

describe('Ondas infinitas', () => {
  it('passou do fim da fila, continua vindo onda e cada vez mais forte', () => {
    let s = montarOndas(save(), 'cassius');
    const fila = s.semFim!;
    const vidaDa = (e: EstadoAcao) => e.inimigos.filter((i) => i.estado !== 'morto').reduce((n, i) => n + i.vidaMax, 0);
    s = { ...s, onda: fila.length - 1 };
    const vidas: number[] = [];
    for (let k = 0; k < 12; k++) {
      s = { ...s, heroi: { ...s.heroi, vida: s.heroi.vidaMax } };
      s = rodar(derrubar(s), 0.1);
      // de 5 em 5, o intervalo: escolhe uma vantagem para a próxima entrar
      if (s.intervalo) s = escolherVantagem(s, 'forca');
      // espera a próxima onda entrar (a luta às vezes dá uma paradinha, então o tempo dela anda mais devagar)
      for (let q = 0; q < 300 && s.inimigos.every((i) => i.estado === 'morto'); q++) s = rodar(s, 0.05);
      expect(s.inimigos.some((i) => i.estado !== 'morto')).toBe(true);
      vidas.push(vidaDa(s));
    }
    expect(s.onda).toBe(fila.length - 1 + 12);
    // a mesma onda da última volta, 16 ondas depois, vem mais forte (aqui: a 1ª e a 11ª da repetição crescem)
    expect(vidas[10]!).toBeGreaterThan(vidas[0]!);
  });
});

describe('A lista das ondas', () => {
  it('tem todos os inimigos da história, sem repetir e sem bonecos de treino, e acaba nos chefões', () => {
    expect(new Set(LISTA_DAS_ONDAS).size).toBe(LISTA_DAS_ONDAS.length);
    for (const id of LISTA_DAS_ONDAS) expect(INIMIGOS[id], id).toBeDefined();
    expect(LISTA_DAS_ONDAS[0]).toBe('incinerador');
    expect(LISTA_DAS_ONDAS.at(-1)).toBe('nucleo');
    const primeiroChefao = LISTA_DAS_ONDAS.findIndex((id) => INIMIGOS[id]!.chefao);
    expect(LISTA_DAS_ONDAS.slice(primeiroChefao).every((id) => INIMIGOS[id]!.chefao)).toBe(true);
    expect(LISTA_DAS_ONDAS.some((id) => id.startsWith('boneco'))).toBe(false);
  });
});

describe('A arena na diagonal das Ondas', () => {
  it('é maior, tem fundura e o gladiador anda para cima e para baixo', () => {
    let s = montarOndas(save(), 'cassius');
    expect(s.profundo).toBeGreaterThan(0);
    expect(s.largura).toBeGreaterThan(20);
    const z0 = s.heroi.z!;
    for (let k = 0; k < 30; k++) s = passoAcao(s, { ...SEM_ENTRADA, cima: true }, DT);
    expect(s.heroi.z!).toBeGreaterThan(z0);
    // anda para a frente até o muro do Coliseu e para nele (não sai da oval)
    for (let k = 0; k < 300; k++) s = passoAcao(s, { ...SEM_ENTRADA, baixo: true }, DT);
    expect(s.heroi.z!).toBeLessThan(z0);
    expect(dentroDoOval(s.largura!, s.profundo!, s.heroi.x, s.heroi.z!, 0.55).fora).toBe(false);
    for (let k = 0; k < 60; k++) {
      s = passoAcao(s, { ...SEM_ENTRADA, baixo: true, esq: true }, DT);
      expect(dentroDoOval(s.largura!, s.profundo!, s.heroi.x, s.heroi.z!, 0.55).fora).toBe(false);
    }
  });

  it('o golpe de perto não pega quem está em outra linha; os inimigos vêm para a sua linha', () => {
    let s = montarOndas(save(), 'cassius', 2);
    // ele no fundo do Coliseu (perto do muro), o gladiador lá na frente
    const fundo = beiraDoOval(s.largura!, s.profundo!, Math.PI / 2, 1);
    const frente = beiraDoOval(s.largura!, s.profundo!, -Math.PI / 2, 2);
    const um = { ...s.inimigos[0]!, x: fundo.x, z: fundo.z, estadoAte: 0 };
    s = { ...s, naoPerde: true, heroi: { ...s.heroi, x: frente.x, z: frente.z }, inimigos: [um] };
    // o gladiador bate: o inimigo lá no fundo não apanha
    const vida = um.vida;
    for (let k = 0; k < 3; k++) s = passoAcao(s, { ...SEM_ENTRADA, golpe: k === 0 }, DT);
    for (let k = 0; k < 20; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    expect(s.inimigos[0]!.vida).toBe(vida);
    // e ele anda pelo chão até ficar perto do gladiador
    for (let k = 0; k < 14 / DT; k++) s = passoAcao(s, SEM_ENTRADA, DT);
    const i = s.inimigos[0]!;
    expect(Math.hypot(i.x - s.heroi.x, i.z! - (s.heroi.z ?? 0))).toBeLessThan(3);
  });
});
