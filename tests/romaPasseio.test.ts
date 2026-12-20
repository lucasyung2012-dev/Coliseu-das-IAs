import { describe, expect, it } from 'vitest';
import type { EntradaMundo } from '@/game/historia/mundo';
import { criarRoma } from '@/game/roma/criarRoma';
import { baseDe, corredorEstreito, novaRoma, passoRoma, presente, sairDaSala, type EstadoRoma } from '@/game/roma/romaNova';

/**
 * O PASSEIO PELOS BAIRROS (20/12/2026). Andando de verdade (passo a passo, com as pessoas andando também),
 * dois jeitos de ficar preso que o mapa parado não mostra:
 * - SAIR EM CIMA DE ALGUÉM: muita gente passa na frente de uma porta. Saindo da casa bem na hora, o gladiador
 *   aparecia dentro da pessoa; ela para quando ele chega perto, e ele não conseguia mais andar.
 * - O CORREDOR FECHADO: no beco dos fundos das Termas (um quadradinho de largura) cinco pessoas vão e vêm.
 *   Paradas olhando para ele, fechavam o caminho das portas do fundo.
 */
const ro = criarRoma();
const nada: EntradaMundo = { cima: false, baixo: false, esq: false, dir: false };
const andar = (s: EstadoRoma, e: Partial<EntradaMundo>, ms: number) => {
  for (let t = 0; t < ms; t += 50) s = passoRoma(ro, s, { ...nada, ...e }, 50);
  return s;
};

describe('o passeio pelos bairros: andar sem ficar preso nas pessoas', () => {
  it('saindo de uma porta em cima de alguém, o gladiador sai andando', () => {
    const erros: string[] = [];
    for (const predio of ro.predios) {
      if (predio.porta === undefined || !predio.sala || !ro.salas[predio.sala]) continue;
      const porta: [number, number] = [predio.porta, baseDe(predio)];
      const quem = ro.pessoas.find((p) => p.andar === 'rua' && p.rota.some(([x, y]) => x === porta[0] && y === porta[1]));
      if (!quem) continue;
      const s0 = novaRoma(ro);
      if (!presente(quem, s0)) continue;
      // a pessoa parada bem na frente da porta, e o gladiador saindo da sala
      const dentro = { ...s0, andar: `sala:${predio.sala}` as const, x: 1, y: 1 };
      let s = sairDaSala(ro, dentro);
      s = { ...s, pessoas: { ...s.pessoas, [quem.id]: { ...s.pessoas[quem.id]!, x: porta[0] + 0.5, y: porta[1] + 0.8 } } };
      const antes = [s.x, s.y] as const;
      const depois = [andar(s, { baixo: true }, 800), andar(s, { esq: true }, 800), andar(s, { dir: true }, 800)];
      if (!depois.some((d) => Math.hypot(d.x - antes[0], d.y - antes[1]) > 0.5)) erros.push(`${predio.id} (com ${quem.id} na porta)`);
    }
    expect(erros).toEqual([]);
  });

  it('o beco dos fundos das Termas se atravessa inteiro, mesmo com gente indo e vindo', () => {
    expect(corredorEstreito(ro, 'rua', 139.5, 209.5), 'o beco tem pilares que apertam').toBe(true);
    // como uma pessoa jogando: vai para a esquerda e, se travar, desvia um pouco para baixo ou para cima
    let s: EstadoRoma = { ...novaRoma(ro), x: 171.5, y: 209.8, dir: 'esq' };
    let desvio = 0;
    for (let t = 0; t < 40000 && s.x >= 127; t += 500) {
      const x0 = s.x;
      s = andar(s, { esq: true }, 500);
      if (x0 - s.x < 0.3) s = andar(s, desvio++ % 2 ? { cima: true, esq: true } : { baixo: true, esq: true }, 400);
    }
    expect(s.x).toBeLessThan(127);
  });
});
