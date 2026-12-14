import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { BANCAS_D, CASAS_D, COISAS_D, PAPOS_PROPRIOS, PESSOAS_D } from '@/game/roma/bairrosD';
import { nivelDoQuadradinho } from '@/game/roma/morros';
import { PLANTAS_BAIRROS_D } from '@/game/roma/plantasBairrosD';
import { ERROS_RECANTOS } from '@/game/roma/plantasRecantos';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { PARADAS } from '@/game/roma/barco';
import { LARGURA, RUA, baseDe, falasDaCoisa, ruaSolida } from '@/game/roma/romaNova';
import { BAIRROS } from '@/features/roma/MapaRoma';
import { ehBicho } from '@/ui/pixel/bichos';
import { montarPessoa } from '@/ui/pixel/gente';

/**
 * OS SEIS LUGARES DO GRUPO D (14/12/2026): o Beco das Bancas, a Rua dos Ofícios, o Morro do Célio, o Jardim
 * do Lago e o Pomar, a Ilha do Tibre e o Cais dos Armazéns (bairrosD.ts). Gente com rotina em todos, bichos,
 * quatro casas novas de entrar e uma tarefa pequena em cada um (a coisa que só conta tudo depois de ver as
 * pistas, `depoisDeVer`).
 */
const ro = criarRoma();
const W = LARGURA;
const rua = ro.grades.rua;

/** Até onde se chega andando pela rua, saindo do começo do jogo. */
function alcanceDaRua() {
  const H = rua.length / W;
  const chega = new Uint8Array(W * H);
  const [x0, y0] = ro.inicio;
  const fila = [y0 * W + x0];
  chega[fila[0]!] = 1;
  while (fila.length) {
    const q = fila.pop()!;
    const x = q % W;
    const y = (q / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (chega[j] || ruaSolida(rua[j]!)) continue;
      chega[j] = 1;
      fila.push(j);
    }
  }
  return (x: number, y: number) => chega[y * W + x] === 1;
}
const chega = alcanceDaRua();

/** Os retângulos do grupo D (nada sai deles). */
const AREAS: [number, number, number, number][] = [
  [216, 104, 264, 120], // o Beco das Bancas
  [112, 92, 190, 104], // a Rua dos Ofícios
  [224, 165, 264, 196], // o Morro do Célio
  [170, 130, 224, 182], // o Jardim do Lago e o Pomar
  [54, 112, 96, 172], // a Ilha do Tibre
  [82, 110, 124, 194], // o Cais dos Armazéns (com o píer no rio)
];
const naArea = (x: number, y: number) => AREAS.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);

describe('o grupo D: o Beco, os Ofícios, o Célio, o Jardim, a Ilha e o Cais', () => {
  it('as cinco casas novas abrem da rua, com planta, e o montador não achou nada de errado', () => {
    expect(ERROS_RECANTOS).toEqual([]);
    for (const c of CASAS_D) {
      expect(PLANTAS[c.id], c.id).toBe(PLANTAS_BAIRROS_D[c.id]);
      const p = ro.predios.find((q) => q.id === c.id)!;
      expect(p, c.id).toBeTruthy();
      expect(p.tipo, c.id).toBe('grande');
      const [x, y] = [p.porta!, baseDe(p)];
      expect(ruaSolida(rua[y * W + x]!), `${c.id}: a frente da porta`).toBe(false);
      expect(chega(x, y), `${c.id}: chega-se andando na porta`).toBe(true);
      expect(naArea(p.x, p.y) && naArea(p.x + p.w - 1, p.y + p.h - 1), c.id).toBe(true);
    }
  });

  it('cada pessoa e cada bicho anda em chão de andar, alcançável, dentro do seu lugar', () => {
    for (const p of PESSOAS_D) {
      const daCidade = ro.pessoas.find((q) => q.id === p.id);
      expect(daCidade, p.id).toBeTruthy();
      for (const [x, y] of p.rota) {
        expect(ruaSolida(rua[y * W + x]!), `${p.id} em ${x},${y}`).toBe(false);
        expect(chega(x, y), `${p.id} chega em ${x},${y}`).toBe(true);
        expect(naArea(x, y), `${p.id} em ${x},${y}`).toBe(true);
      }
    }
  });

  it('gente em todos os seis lugares (de seis a dez pessoas, e bichos)', () => {
    const conta = AREAS.map(() => 0);
    for (const p of PESSOAS_D) {
      const [x, y] = p.rota[0]!;
      const i = AREAS.findIndex(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
      if (!ehBicho(p.visual!.corpo)) conta[i]!++;
    }
    for (const n of conta) expect(n).toBeGreaterThanOrEqual(4);
    expect(PESSOAS_D.filter((p) => ehBicho(p.visual!.corpo)).length).toBeGreaterThanOrEqual(8);
  });

  it('os bichos têm desenho de bicho (nada de gente de quatro patas)', () => {
    for (const p of PESSOAS_D.filter((q) => ehBicho(q.visual!.corpo))) {
      const d = montarPessoa(p.visual!);
      expect(d.grade.length, p.id).toBeGreaterThan(0);
      expect(d.grade.join('').replace(/\./g, '').length, p.id).toBeGreaterThan(20);
    }
  });

  it('as coisas ficam em chão livre, e as tarefas só contam tudo depois de ver as pistas', () => {
    for (const c of COISAS_D) {
      expect(ro.coisas.some((q) => q.id === c.id), c.id).toBe(true);
      expect(naArea(c.x, c.y), c.id).toBe(true);
      expect(c.id.startsWith('curiosidade-'), c.id).toBe(false);
    }
    const tarefas = COISAS_D.filter((c) => c.depoisDeVer);
    expect(tarefas.length).toBeGreaterThanOrEqual(6);
    for (const c of tarefas) {
      const vistos = c.depoisDeVer!.vistos;
      for (const id of vistos) expect(ro.coisas.some((q) => q.id === id) || ro.pessoas.some((q) => q.id === id), `${c.id}: ${id}`).toBe(true);
      const antes = falasDaCoisa(c, { achados: [], relogio: 0, vistos: vistos.slice(1) });
      const depois = falasDaCoisa(c, { achados: [], relogio: 0, vistos });
      expect(antes, c.id).toEqual(c.depoisDeVer!.antes);
      expect(depois, c.id).not.toEqual(c.depoisDeVer!.antes);
    }
  });

  it('a Ala Velha da Villa fica num patamar plano do Célio (o desnível fica nas trilhas)', () => {
    const p = ro.predios.find((q) => q.id === 'celio-ala')!;
    const n0 = nivelDoQuadradinho(p.porta!, baseDe(p));
    for (let y = p.y - 1; y <= baseDe(p); y++) for (let x = p.x - 1; x <= p.x + p.w; x++) expect(nivelDoQuadradinho(x, y), `${x},${y}`).toBe(n0);
  });

  it('cada lugar tem gente de noite, e as bancas do Beco abrem para mostrar o que vendem', () => {
    const deNoite = PESSOAS_D.filter((p) => p.turno?.includes('noite'));
    for (const [a, b, c, d] of AREAS) expect(deNoite.some((p) => p.rota.some(([x, y]) => x >= a && x <= c && y >= b && y <= d)), `${a},${b}`).toBe(true);
    for (const id of Object.keys(BANCAS_D)) expect(ro.coisas.find((c) => c.id === id)?.guardado, id).toBe(BANCAS_D[id]);
    for (const c of COISAS_D.filter((q) => q.porDia)) expect(c.porDia!.length, c.id).toBe(7);
  });

  it('as conversas próprias são de gente que existe', () => {
    for (const id of Object.keys(PAPOS_PROPRIOS)) expect(PESSOAS_D.some((p) => p.id === id), id).toBe(true);
  });

  it('o nome da Ilha do Tibre no mapa grande fica em cima da ilha, e o barco ainda desce na ilha', () => {
    const b = BAIRROS.find((q) => q.nome === 'ILHA DO TIBRE')!;
    expect(rua[b.y * W + b.x]).toBe(RUA.ILHA);
    const ilha = PARADAS.find((p) => p.id === 'ilha')!;
    expect(ruaSolida(rua[ilha.y * W + ilha.x]!)).toBe(false);
    expect(chega(ilha.x, ilha.y)).toBe(true);
  });
});
