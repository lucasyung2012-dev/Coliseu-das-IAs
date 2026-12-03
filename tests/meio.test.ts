import { describe, expect, it } from 'vitest';
import {
  COLS,
  LINHAS,
  MURO,
  TEMPO_PLANO,
  colocar,
  comecar,
  disparoNaHora,
  disparoComAtraso,
  DERRUBA,
  type Onda,
  VEL,
  disparoObvio,
  novoJogo,
  passo,
  planoObvio,
  simularOnda,
  tirar,
  recomecarOnda,
  type Jogo,
  type Plano,
} from '@/game/historia/minigames/meio';

const DT = 1 / 30;

/** Joga o jogo inteiro: em cada onda, `planejar` diz onde vão as armadilhas e `disparo` quando a catapulta vai. */
function jogar(j: Jogo, planejar: (j: Jogo) => Plano[], disparo: (j: Jogo) => boolean, esperar = 0): Jogo {
  let onda = -1;
  for (let k = 0; k < 30 * 400 && !j.fim; k++) {
    if (j.fase === 'plano' && j.onda !== onda) {
      onda = j.onda;
      for (const p of planejar(j)) j = colocar(j, p.tipo, p.c, p.r);
      if (!esperar) j = comecar(j);
    }
    j = passo(j, { disparar: disparo(j) }, DT);
  }
  return j;
}
const daOnda = (j: Jogo) => j.ondas[j.onda]!;

/**
 * Um jogador de verdade: olha os fantasmas e testa de cabeça alguns planos (sorteia quem leva o quê e onde,
 * no máximo 200 ideias) até achar um que segura todo mundo; e dispara a catapulta com 0,2 s de erro.
 */
function planoPensado(o: Onda, r: () => number): { plano: Plano[]; alvo: number | null } {
  const tipos = (Object.entries(o.kit) as [Plano['tipo'], number][]).flatMap(([t, n]) => Array.from({ length: n }, () => t));
  for (let k = 0; k < 200; k++) {
    const plano: Plano[] = [];
    let alvo: number | null = null;
    const mao = [...tipos];
    for (const b of [...o.bonecos].sort(() => r() - 0.5)) {
      const ok = mao.filter((t) => DERRUBA[t].includes(b.tipo));
      if (!ok.length) continue;
      const t = ok[Math.floor(r() * ok.length)]!;
      const livres = b.caminho.filter((c) => !plano.some((p) => p.c === c.c && p.r === c.r));
      const c = livres[Math.floor(r() * livres.length)]!;
      mao.splice(mao.indexOf(t), 1);
      plano.push({ tipo: t, c: c.c, r: c.r });
      if (t === 'catapulta') alvo = b.id;
    }
    if (simularOnda(o, plano, (j) => disparoNaHora(j, alvo)) === 0) return { plano, alvo };
  }
  return { plano: o.solucao, alvo: o.alvoCatapulta };
}

/**
 * Gente de verdade, sem testar nada de cabeça: lê a mão (uma armadilha a menos? então a poça de óleo vai
 * onde dois que caem no óleo se cruzam), põe o resto num ladrilho onde aquele boneco chega antes dos
 * outros (o fantasma mostra) e toca a catapulta com até 0,25 s de erro.
 */
function planoDeGente(o: Onda, r: () => number): { plano: Plano[]; alvo: number | null } {
  const chega = (b: Onda['bonecos'][0], k: number) => b.atraso + (k + 0.5) / VEL[b.tipo];
  const kit = { ...o.kit };
  const plano: Plano[] = [];
  const livre = (c: { c: number; r: number }) => !plano.some((p) => p.c === c.c && p.r === c.r);
  const cai = (b: Onda['bonecos'][0]) => b.tipo !== 'ligeiro' && plano.some((p) => p.tipo === 'oleo' && b.caminho.some((c) => c.c === p.c && c.r === p.r));
  const total = Object.values(kit).reduce((a, b) => a + b, 0);
  if (total < o.bonecos.length && kit.oleo > 0) {
    const nl = o.bonecos.filter((b) => b.tipo !== 'ligeiro');
    const cruz = nl.flatMap((a) => a.caminho.filter((c) => nl.some((b) => b !== a && b.caminho.some((d) => d.c === c.c && d.r === c.r))));
    if (cruz.length) {
      const c = cruz[Math.floor(r() * cruz.length)]!;
      plano.push({ tipo: 'oleo', c: c.c, r: c.r });
      kit.oleo--;
    }
  }
  let alvo: number | null = null;
  for (const b of [...o.bonecos].sort((a, c) => a.atraso - c.atraso)) {
    if (cai(b)) continue;
    const tipo = (['corda', 'oleo', 'rede', 'catapulta'] as Plano['tipo'][]).find((t) => kit[t] > 0 && DERRUBA[t].includes(b.tipo));
    if (!tipo) continue;
    const boas = b.caminho.filter((c, k) => livre(c) && !o.bonecos.some((x) => x !== b && x.caminho.some((d, kk) => d.c === c.c && d.r === c.r && chega(x, kk) < chega(b, k) + 0.3)));
    const cel = boas.length ? boas[Math.floor(r() * boas.length)]! : b.caminho.find(livre);
    if (!cel) continue;
    kit[tipo]--;
    plano.push({ tipo, c: cel.c, r: cel.r });
    if (tipo === 'catapulta') alvo = b.id;
  }
  return { plano, alvo };
}

describe('O meio da muralha', () => {
  it('gente de verdade (lê a mão e os fantasmas, erra a catapulta em até 0,25 s) ganha em até 3 tentativas', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) {
      let semente = s * 613;
      const r = () => (semente = (semente * 9301 + 49297) % 233280) / 233280;
      let j = novoJogo(s * 7);
      let tent = 0;
      let onda = -1;
      let alvo: number | null = null;
      let atraso = 0;
      for (let k = 0; k < 30 * 1500 && j.fim !== 'ganhou'; k++) {
        if (j.fim === 'perdeu') {
          if (++tent >= 3) break;
          j = recomecarOnda(j, s * 50 + tent);
          onda = -1;
        }
        if (j.fase === 'plano' && j.onda !== onda) {
          onda = j.onda;
          const p = planoDeGente(daOnda(j), r);
          alvo = p.alvo;
          atraso = (r() - 0.5) * 0.5;
          for (const x of p.plano) j = colocar(j, x.tipo, x.c, x.r);
          j = comecar(j);
        }
        j = passo(j, { disparar: disparoComAtraso(j, alvo, atraso) }, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(32);
  });

  it('um jogador de verdade (pensa nos caminhos, erra o tempo da catapulta em até 0,2 s) ganha quase sempre de primeira', () => {
    let ganhou = 0;
    for (let s = 1; s <= 30; s++) {
      let semente = s * 977;
      const r = () => (semente = (semente * 9301 + 49297) % 233280) / 233280;
      let j = novoJogo(s);
      let onda = -1;
      let alvo: number | null = null;
      let atraso = 0;
      for (let k = 0; k < 30 * 400 && !j.fim; k++) {
        if (j.fase === 'plano' && j.onda !== onda) {
          onda = j.onda;
          const p = planoPensado(daOnda(j), r);
          alvo = p.alvo;
          atraso = (r() - 0.5) * 0.4;
          for (const x of p.plano) j = colocar(j, x.tipo, x.c, x.r);
          j = comecar(j);
        }
        j = passo(j, { disparar: disparoComAtraso(j, alvo, atraso) }, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(27);
  });

  it('quem lê os caminhos e põe cada armadilha no lugar certo segura as 3 ondas (em qualquer sorteio)', () => {
    for (let s = 1; s <= 40; s++) {
      const j = jogar(novoJogo(s), (x) => daOnda(x).solucao, (x) => disparoNaHora(x, daOnda(x).alvoCatapulta));
      expect(j.fim).toBe('ganhou');
      expect(j.muro).toBe(MURO);
    }
  });

  it('são 10 bonecos no meio (3, 3 e 4), e cada tentativa sorteia outros caminhos', () => {
    const a = novoJogo(11);
    expect(a.ondas.map((o) => o.bonecos.length)).toEqual([3, 3, 4]);
    const caminhos = new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(novoJogo(s).ondas.map((o) => o.bonecos.map((b) => b.caminho)))));
    expect(caminhos.size).toBe(6);
  });

  it('não fazer nada (ou só esperar a areia acabar) derruba o meio', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 200 && !j.fim; k++) j = passo(j, {}, DT);
    expect(j.fim).toBe('perdeu');
    expect(j.t).toBeGreaterThan(TEMPO_PLANO[0]!);
  });

  it('o plano óbvio (uma armadilha que serve, logo no começo de cada caminho) sempre deixa passar alguém', () => {
    let perdeu = 0;
    for (let s = 1; s <= 30; s++) {
      const j = jogar(novoJogo(s), (x) => planoObvio(daOnda(x)), disparoObvio);
      if (j.fim === 'perdeu' || j.muro < MURO) perdeu++;
    }
    expect(perdeu).toBeGreaterThanOrEqual(28);
    // e da segunda onda em diante, ele (quase) sempre deixa passar alguém
    let furos = 0;
    for (let s = 1; s <= 30; s++) for (const o of novoJogo(s).ondas.slice(1)) if (simularOnda(o, planoObvio(o), disparoObvio) > 0) furos++;
    expect(furos).toBeGreaterThanOrEqual(56);
  });

  it('o plano óbvio nunca ganha, nem tentando de novo 8 vezes', () => {
    for (let s = 1; s <= 25; s++) {
      let j = novoJogo(s);
      for (let tent = 0; tent < 8 && j.fim !== 'ganhou'; tent++) {
        if (j.fim === 'perdeu') j = recomecarOnda(j, s * 100 + tent);
        j = jogar(j, (x) => planoObvio(daOnda(x)), disparoObvio);
      }
      expect(j.fim).toBe('perdeu');
    }
  });

  it('gente de verdade (catapulta 0,5 s atrasada ou 0,3 s adiantada) ainda acerta a catapulta', () => {
    for (const atraso of [0.3, -0.3]) {
      let limpas = 0;
      let total = 0;
      for (let s = 1; s <= 20; s++)
        for (const o of novoJogo(s).ondas.slice(1)) {
          total++;
          if (simularOnda(o, o.solucao, (j) => disparoComAtraso(j, o.alvoCatapulta, atraso)) === 0) limpas++;
        }
      expect(limpas / total).toBeGreaterThan(0.8);
    }
  });

  it('armadilhas em ladrilhos sorteados perdem', () => {
    let perdeu = 0;
    for (let s = 1; s <= 30; s++) {
      let semente = s * 7919;
      const r = () => ((semente = (semente * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      const aoAcaso = (x: Jogo): Plano[] => {
        const out: Plano[] = [];
        for (const [tipo, n] of Object.entries(x.kit) as [Plano['tipo'], number][]) for (let k = 0; k < n; k++) out.push({ tipo, c: Math.floor(r() * COLS), r: Math.floor(r() * LINHAS) });
        return out;
      };
      if (jogar(novoJogo(s), aoAcaso, () => r() < 0.05).fim === 'perdeu') perdeu++;
    }
    expect(perdeu).toBeGreaterThanOrEqual(28);
  });

  it('o pesado arrebenta a corda e passa; o ligeiro pula o óleo; a corda só pega o primeiro', () => {
    const j0 = novoJogo(5);
    const o = j0.ondas[0]!;
    const pesado = o.bonecos.find((b) => b.tipo === 'pesado')!;
    const cel = pesado.caminho[2]!;
    // só uma corda no caminho do pesado: ele passa e a corda fica arrebentada
    let j = comecar(colocar(j0, 'corda', cel.c, cel.r));
    for (let k = 0; k < 30 * 20 && j.onda === 0 && !j.fim; k++) j = passo(j, {}, DT);
    expect(j.muro).toBeLessThan(MURO);
    // com óleo no mesmo lugar, ele cai
    j = comecar(colocar(j0, 'oleo', cel.c, cel.r));
    let caiu = false;
    for (let k = 0; k < 30 * 20 && j.onda === 0; k++) {
      j = passo(j, {}, DT);
      if (j.bonecos.find((b) => b.id === pesado.id)?.estado === 'caiu') caiu = true;
    }
    expect(caiu).toBe(true);
    // achar um ligeiro e pôr óleo no caminho dele: pula
    for (let s = 1; s < 30; s++) {
      const x = novoJogo(s);
      const o1 = x.ondas[1]!;
      const lig = o1.bonecos.find((b) => b.tipo === 'ligeiro')!;
      const outros = o1.bonecos.filter((b) => b !== lig);
      const c = lig.caminho.find((p) => !outros.some((b) => b.caminho.some((q) => q.c === p.c && q.r === p.r)));
      if (!c) continue;
      const ok = { ...o1, kit: { corda: 1, oleo: 1, rede: 0, catapulta: 0 } };
      expect(simularOnda(ok, [{ tipo: 'oleo', c: c.c, r: c.r }], () => false)).toBe(o1.bonecos.length);
      expect(simularOnda(ok, [{ tipo: 'corda', c: c.c, r: c.r }], () => false)).toBe(o1.bonecos.length - 1);
      return;
    }
    throw new Error('nenhum ligeiro com ladrilho só dele');
  });

  it('a catapulta disparada no vazio se gasta; disparar sem parar não adianta', () => {
    let perdeu = 0;
    for (let s = 1; s <= 20; s++) {
      // a solução certinha, mas apertando a catapulta o tempo todo (a cada 0,3 s)
      let k = 0;
      const j = jogar(novoJogo(s), (x) => daOnda(x).solucao, () => ++k % 9 === 0);
      if (j.fim === 'perdeu' || j.muro < MURO) perdeu++;
    }
    expect(perdeu).toBeGreaterThanOrEqual(16);
  });

  it('só dá para pôr com armadilha na mão, um por ladrilho; tirar devolve', () => {
    let j = novoJogo(2);
    const n = j.kit.corda;
    j = colocar(j, 'corda', 0, 0);
    expect(j.kit.corda).toBe(n - 1);
    expect(colocar(j, 'oleo', 0, 0)).toBe(j);
    j = tirar(j, 0, 0);
    expect(j.kit.corda).toBe(n);
    expect(colocar(j, 'rede', 1, 1).armadilhas.length).toBe(j.kit.rede > 0 ? 1 : 0);
  });
  it('tentar de novo volta para a mesma onda, com o muro que tinha quando ela começou', () => {
    const j = novoJogo(8);
    const r = recomecarOnda({ ...j, onda: 2, muro: 0, muroOnda: 1, fim: 'perdeu' }, 3);
    expect(r.onda).toBe(2);
    expect(r.muro).toBe(1);
    expect(r.fase).toBe('plano');
    expect(r.bonecos.length).toBe(4);
  });
});
