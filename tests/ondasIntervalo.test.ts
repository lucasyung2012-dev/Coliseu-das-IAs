import { describe, expect, it } from 'vitest';
import { ehIntervalo, maxAtacantes, noChao, passoAcao, RAIO_DA_RODA, SEM_ENTRADA, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { CHEFOES, chefoesVencidos, ENGRENAGENS_ONDAS, escolherVantagem, guardarOndas, montarOndas, ondaDaLista, ONDAS_NA_FILA, opcoesDoIntervalo, premioDasOndas, VANTAGENS } from '@/game/historia/ondasColiseu';
import { criarSaveUnica, type SaveHistoria } from '@/game/historia/saves';

/**
 * AS ONDAS, o que o Lucas pediu depois de jogar (11/12/2026): o intervalo de 5 em 5, só 2 atacam de cada vez
 * (os outros rondam), ninguém bate em ninguém do próprio lado, o Leão só na onda dele, a queda do pulo com
 * recarga, a Muralha de Livros que segura de verdade e as engrenagens rebalanceadas.
 */
const save = (): SaveHistoria => ({ ...criarSaveUnica(), teste: true, pecas: 0 });
const DT = 1 / 60;
const derrubar = (s: EstadoAcao): EstadoAcao => ({ ...s, inimigos: s.inimigos.map((i) => ({ ...i, vida: 0, estado: 'morto' as const })) });
const rodar = (s: EstadoAcao, segundos: number, e = SEM_ENTRADA) => {
  for (let k = 0; k < segundos / DT; k++) s = passoAcao(s, e, DT);
  return s;
};
const vivos = (s: EstadoAcao) => s.inimigos.filter((i) => i.estado !== 'morto');
const atacando = (i: Inimigo) => i.estado === 'aviso' || i.estado === 'ataca' || !!i.golpe;

describe('O intervalo de 5 em 5 ondas', () => {
  it('vem depois da onda 5, 10, 15... (o treino conta como a 1)', () => {
    expect([1, 2, 3, 4, 5, 6, 9, 10, 15].map(ehIntervalo)).toEqual([false, false, false, false, true, false, false, true, true]);
  });

  it('nos chefões o intervalo é de 10 em 10 (o Lucas, 12/12/2026)', () => {
    // a onda 21 (o treino é a 1) é a última dos comuns; a 22 já tem chefão
    expect(ondaDaLista(20).chefao).toBeUndefined();
    expect(ondaDaLista(21).chefao).toBeDefined();
    expect([20, 25, 29, 30, 35, 40, 50].map(ehIntervalo)).toEqual([true, false, false, true, false, true, true]);
  });

  it('a arena para: a vida volta metade e a próxima onda espera a escolha', () => {
    let s = montarOndas(save(), 'cassius', 4);
    // a onda 4 da fila é a 5ª na tela (o treino é a 1)
    s = { ...s, heroi: { ...s.heroi, vida: 10 } };
    s = rodar(derrubar(s), 0.1);
    expect(s.onda).toBe(5);
    expect(s.intervalo?.onda).toBe(5);
    expect(s.heroi.vida).toBe(Math.min(s.heroi.vidaMax, 10 + Math.round(s.heroi.vidaMax * 0.5)));
    // passa um tempão e ninguém entra
    s = rodar(s, 8);
    expect(vivos(s)).toHaveLength(0);
    // escolheu: a vantagem vale e a próxima onda entra
    const vidaMax = s.heroi.vidaMax;
    s = escolherVantagem(s, 'vida');
    expect(s.intervalo).toBeUndefined();
    expect(s.heroi.vidaMax).toBeGreaterThan(vidaMax);
    expect(s.vantagens).toEqual(['vida']);
    s = rodar(s, 2.5);
    expect(vivos(s).length).toBe(ondaDaLista(5).ids.length);
  });

  it('numa onda comum não tem intervalo, e a cura é a de sempre (20%)', () => {
    let s = montarOndas(save(), 'cassius', 2);
    s = rodar(derrubar(s), 0.1);
    expect(s.onda).toBe(3);
    expect(s.intervalo).toBeUndefined();
  });

  it('três vantagens diferentes, e as cartas mudam de um intervalo para outro', () => {
    for (const n of [5, 10, 15, 20, 25]) {
      const o = opcoesDoIntervalo(n);
      expect(o).toHaveLength(3);
      expect(new Set(o.map((v) => v.id)).size).toBe(3);
    }
    const todas = new Set([5, 10, 15, 20, 25, 30, 35, 40].flatMap((n) => opcoesDoIntervalo(n).map((v) => v.id)));
    expect(todas.size).toBeGreaterThan(3);
    expect(VANTAGENS.length).toBeGreaterThanOrEqual(4);
  });

  it('as vantagens mudam a luta: força, defesa, especial', () => {
    const base = { ...montarOndas(save(), 'cassius', 4), intervalo: { onda: 5, desde: 0 } };
    expect(escolherVantagem(base, 'forca').mult.dano).toBeGreaterThan(base.mult.dano);
    expect(escolherVantagem(base, 'defesa').mult.defesa).toBeGreaterThan(base.mult.defesa);
    // sem intervalo, escolher não faz nada
    expect(escolherVantagem({ ...base, intervalo: undefined }, 'forca')).toEqual({ ...base, intervalo: undefined });
  });
});

describe('Só dois atacam de cada vez; os outros rondam', () => {
  it('com 4 comuns, nunca mais de 2 atacando, e quem espera fica longe, em roda', () => {
    let s = montarOndas(save(), 'cassius', 3);
    s = { ...s, naoPerde: true, heroi: { ...s.heroi, vida: 9999, vidaMax: 9999 } };
    let max = 0;
    let longe = 0;
    let medidas = 0;
    let atacou = 0;
    for (let k = 0; k < 30 / DT; k++) {
      s = passoAcao(s, SEM_ENTRADA, DT);
      const v = vivos(s);
      const n = v.filter(atacando).length;
      max = Math.max(max, n);
      if (n > 0) atacou += 1;
      if (k * DT > 8) {
        // quem não tem a vez nem está atacando: fica a uns 4 passos ou mais
        for (const i of v.filter((i) => !atacando(i) && !(i.vezAte !== undefined && s.t < i.vezAte))) {
          medidas += 1;
          if (noChao(i, s.heroi) > RAIO_DA_RODA - 1.2) longe += 1;
        }
      }
    }
    expect(max).toBeLessThanOrEqual(2);
    expect(atacou).toBeGreaterThan(0);
    expect(medidas).toBeGreaterThan(0);
    expect(longe / medidas).toBeGreaterThan(0.7);
  });

  it('a vez passa de um para o outro (todos atacam em algum momento)', () => {
    let s = montarOndas(save(), 'cassius', 3);
    s = { ...s, naoPerde: true, heroi: { ...s.heroi, vida: 9999, vidaMax: 9999 } };
    const quem = new Set<string>();
    for (let k = 0; k < 45 / DT; k++) {
      s = passoAcao(s, SEM_ENTRADA, DT);
      for (const i of vivos(s)) if (atacando(i)) quem.add(i.id);
    }
    expect(quem.size).toBe(4);
  });

  it('depois da onda 20 são 3; com chefão, só 1 comum', () => {
    const s = montarOndas(save(), 'cassius', 3);
    expect(maxAtacantes(s)).toBe(2);
    expect(maxAtacantes({ ...s, onda: 22 })).toBe(3);
    const c = montarOndas(save(), 'cassius', 21);
    expect(maxAtacantes(c)).toBe(1);
  });

  it('ninguém fica em cima de ninguém', () => {
    let s = montarOndas(save(), 'cassius', 6);
    // todos colados no mesmo ponto
    s = { ...s, naoPerde: true, heroi: { ...s.heroi, vida: 9999, vidaMax: 9999 }, inimigos: s.inimigos.map((i) => ({ ...i, x: 20, z: 20 })) };
    s = rodar(s, 3);
    const v = vivos(s);
    for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) expect(noChao(v[a]!, v[b]!)).toBeGreaterThan(0.9);
  });
});

describe('Ninguém bate no próprio lado', () => {
  it('em 40 segundos de onda, com o gladiador parado, nenhum inimigo perde vida', () => {
    for (const n of [3, 10, 18, 21 + CHEFOES.indexOf('leao-mecanico')]) {
      let s = montarOndas(save(), 'cassius', n);
      s = { ...s, naoPerde: true, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
      const vida0 = new Map(s.inimigos.map((i) => [i.id, i.vida]));
      s = rodar(s, 40);
      for (const i of s.inimigos) if (vida0.has(i.id)) expect(i.vida, `${i.id} na onda ${n}`).toBeGreaterThanOrEqual(vida0.get(i.id)!);
    }
  });
});

describe('O Leão só na onda dele', () => {
  it('nenhuma onda comum traz leão (nem correndo pelo fundo); a dele traz', () => {
    const n = 21 + CHEFOES.indexOf('leao-mecanico');
    expect(CHEFOES.indexOf('leao-mecanico')).toBe(13);
    for (let k = 0; k < ONDAS_NA_FILA; k++) {
      const ids = ondaDaLista(k).ids;
      if (k === n || (k > 36 && ondaDaLista(k).chefao === 'leao-mecanico')) expect(ids).toContain('leao-mecanico');
      else expect(ids).not.toContain('leao-mecanico');
    }
    // o leão que atravessa a arena (o evento do fundo do Coliseu) não aparece nas Ondas
    let s = montarOndas(save(), 'cassius', 3);
    s = { ...s, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
    for (let k = 0; k < 60 / DT; k++) {
      s = passoAcao(s, SEM_ENTRADA, DT);
      expect(s.fundo?.atual?.forma).not.toBe('leao');
      expect(s.inimigos.some((i) => i.tipo === 'leao')).toBe(false);
    }
    // e na onda do Leão, ele está lá
    expect(montarOndas(save(), 'cassius', n).inimigos.some((i) => i.tipo === 'leao')).toBe(true);
  });
});

describe('A queda do pulo não vence sozinha', () => {
  it('nas Ondas, a queda tem recarga: pular e bater sem parar só pega de vez em quando', () => {
    let s = montarOndas(save(), 'cassius', 3);
    s = { ...s, naoPerde: true, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
    let quedas = 0;
    // pula e aperta o golpe no alto, de novo e de novo, por 10 segundos
    for (let k = 0; k < 10 / DT; k++) {
      const fase = k % 40;
      const e = { ...SEM_ENTRADA, pular: fase < 3, golpe: fase === 12 };
      const antes = s.heroi.golpe?.momento;
      s = passoAcao(s, e, DT);
      if (s.heroi.golpe?.momento === 'ar' && antes !== 'ar') quedas += 1;
    }
    // sem a recarga seriam 15 quedas (uma a cada 40 quadros)
    expect(quedas).toBeLessThan(10);
    expect(quedas).toBeGreaterThan(0);
  });

  it('a queda só pega em roda no chão (não a coluna inteira da arena)', () => {
    let s = montarOndas(save(), 'cassius', 3);
    const h = s.heroi;
    const [a, b] = s.inimigos;
    // um bem do lado, outro no mesmo x mas lá no fundo
    s = { ...s, naoPerde: true, inimigos: [{ ...a!, x: h.x + 0.5, z: h.z, estadoAte: 99 }, { ...b!, x: h.x, z: (h.z ?? 0) + 8, estadoAte: 99 }] };
    const vida = s.inimigos.map((i) => i.vida);
    s = passoAcao(s, { ...SEM_ENTRADA, pular: true }, DT);
    s = rodar(s, 0.15);
    s = passoAcao(s, { ...SEM_ENTRADA, golpe: true }, DT);
    s = rodar(s, 1);
    expect(s.inimigos[0]!.vida).toBeLessThan(vida[0]!);
    expect(s.inimigos[1]!.vida).toBe(vida[1]);
  });
});

describe('A Muralha de Livros nas Ondas', () => {
  it('é uma roda: ninguém entra, o golpe deles não passa, e quem estava perto apanha', () => {
    let s = montarOndas(save(), 'cassius', 3);
    const h = s.heroi;
    s = { ...s, heroi: { ...h, animo: 100, vida: 100, vidaMax: 100 }, inimigos: s.inimigos.map((i, k) => ({ ...i, x: h.x + Math.cos(k * 1.6) * 1.5, z: (h.z ?? 0) + Math.sin(k * 1.6) * 1.5 })) };
    const vida0 = s.inimigos.map((i) => i.vida);
    s = passoAcao(s, { ...SEM_ENTRADA, especial: true }, DT);
    expect(s.heroi.muralhaAte).toBeGreaterThan(s.t + 4);
    expect(s.inimigos.some((i, k) => i.vida < vida0[k]!)).toBe(true);
    let menor = 99;
    let vidaMin = s.heroi.vida;
    for (let k = 0; k < 4 / DT; k++) {
      s = passoAcao(s, SEM_ENTRADA, DT);
      for (const i of vivos(s)) menor = Math.min(menor, noChao(i, s.heroi));
      vidaMin = Math.min(vidaMin, s.heroi.vida);
    }
    // ninguém passou da roda de livros, e o gladiador lá dentro não perdeu vida
    expect(menor).toBeGreaterThan(1.8);
    expect(vidaMin).toBe(100);
  });
});

describe('Os especiais do Octavius e do Helios nas Ondas', () => {
  const comEspecial = (quem: 'octavius' | 'helios') => {
    let s = montarOndas(save(), quem, 3);
    const h = s.heroi;
    // um inimigo a 3 passos, andando para o lado (o barril cai onde ele ESTAVA)
    s = { ...s, naoPerde: true, heroi: { ...h, animo: 100 }, inimigos: [{ ...s.inimigos[0]!, x: h.x + 3, z: h.z, estadoAte: 99 }] };
    const vida = s.inimigos[0]!.vida;
    s = passoAcao(s, { ...SEM_ENTRADA, especial: true }, DT);
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, x: i.x + 0.9 })) };
    s = rodar(s, 1.5);
    return { s, vida };
  };
  it('o Plano B: o barril arrebenta no chão e pega quem saiu um pouco do lugar', () => {
    const { s, vida } = comEspecial('octavius');
    expect(s.inimigos[0]!.vida).toBeLessThan(vida);
  });
  it('o Eclipse: bate em todos e eles erram os próximos golpes', () => {
    const { s, vida } = comEspecial('helios');
    expect(s.inimigos[0]!.vida).toBeLessThan(vida);
    expect(s.inimigos[0]!.cego).toBeGreaterThan(0);
  });
});

describe('As engrenagens das Ondas', () => {
  it('um por onda, um pouco mais nos chefões e no recorde', () => {
    const hoje = '2026-12-11';
    // a conta do Lucas: na onda 3 (2 vencidas), na primeira vez, não passa de 5
    expect(premioDasOndas(save(), 2, hoje).pecas).toBe(4);
    expect(premioDasOndas(save(), 3, hoje).pecas).toBe(6);
    // chegar ao fim dos comuns (21 vencidas): 21 do dia (até 30) + 15 do recorde (o máximo numa ida)
    expect(premioDasOndas(save(), 21, hoje)).toMatchObject({ doDia: 21, doRecorde: 15 });
    // cada chefão vale 3
    expect(chefoesVencidos(21)).toBe(0);
    expect(chefoesVencidos(23)).toBe(2);
    expect(premioDasOndas({ ...save(), ondas: { recorde: 30 } }, 23, hoje).doDia).toBe(23 + 2 * ENGRENAGENS_ONDAS.porChefao);
    // o do dia não passa de 30
    expect(premioDasOndas({ ...save(), ondas: { recorde: 99 } }, 60, hoje).pecas).toBe(ENGRENAGENS_ONDAS.maxDoDia);
  });

  it('jogando todo dia por um mês, cada vez melhor, as Ondas dão um extra (bem menos que a forja inteira)', () => {
    let s = save();
    for (let dia = 1; dia <= 30; dia++) {
      const ondas = Math.min(40, 2 + dia); // melhora uma onda por dia
      // três idas por dia: só a primeira paga as ondas
      for (let ida = 0; ida < 3; ida++) s = guardarOndas(s, ondas - ida, `2026-12-${String(dia).padStart(2, '0')}`);
    }
    // a forja inteira custa 1440
    expect(s.pecas).toBeGreaterThan(300);
    expect(s.pecas).toBeLessThan(1000);
    expect(s.ondas?.recorde).toBe(32);
  });

  it('nas Ondas, ninguém solta peça no chão (fora delas, solta)', () => {
    const cai = (ondas: boolean) => {
      let s = montarOndas(save(), 'cassius', 3);
      const h = s.heroi;
      s = { ...s, semFim: ondas ? s.semFim : undefined, naoPerde: true, heroi: { ...h, fx: 1, fz: 0, dir: 1 }, inimigos: [{ ...s.inimigos[0]!, x: h.x + 1, z: h.z, vida: 1, estadoAte: 99 }] };
      s = passoAcao(s, { ...SEM_ENTRADA, golpe: true }, DT);
      s = rodar(s, 0.5);
      expect(s.inimigos[0]!.estado).toBe('morto');
      return (s.pecas?.length ?? 0) + (s.pegas ?? 0);
    };
    expect(cai(true)).toBe(0);
    expect(cai(false)).toBeGreaterThan(0);
  });
});
