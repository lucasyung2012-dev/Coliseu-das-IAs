import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { FAIXAS_SOLIDAS } from '@/game/roma/mapaNovo';
import { LARGURA, RUA, baseDe, ruaSolida, topoDe } from '@/game/roma/romaNova';

/**
 * A FAIXA ATRÁS DOS PRÉDIOS (14/12/2026). No passo 6b do mapa, a faixa embaixo do telhado de cada prédio vira o
 * chão que está logo atrás dela. Se logo atrás tem uma coisa que não se atravessa (uma coluna de pérgola, uma
 * árvore, um banco), a faixa não pode virar uma fileira dela, escondida embaixo do telhado: uma parede que
 * ninguém vê. O passo 6b agora pega o chão do lado da coisa (sem passar por muro) e anota em FAIXAS_SOLIDAS o
 * que ainda assim virasse sólido. Aqui se confere, na cidade inteira, pelas duas pontas: a anotação e o mapa pronto.
 */
const ro = criarRoma();

describe('a faixa atrás dos prédios', () => {
  it('em nenhum bairro a faixa vira uma fileira de coisa que não se atravessa (o que o mapa anota)', () => {
    for (const f of FAIXAS_SOLIDAS) expect(f).toMatch(/^[\w-]+: \d+,\d+ virou \d+/);
    expect(FAIXAS_SOLIDAS).toEqual([]);
  });

  it('no mapa pronto, nenhuma faixa repete a coisa sólida que está logo atrás dela (fora o que foi posto ali de propósito)', () => {
    const coberto = new Set<number>();
    for (const p of ro.predios) for (let y = p.y; y < baseDe(p); y++) for (let x = p.x; x < p.x + p.w; x++) coberto.add(y * LARGURA + x);
    // um enfeite posto na faixa (a máquina coberta no quintal da Oficina Lacrada) é de propósito, não cópia
    for (const e of ro.enfeites) {
      const { w = 1, h = 1 } = e as { w?: number; h?: number };
      for (let y = e.y; y < e.y + h; y++) for (let x = e.x; x < e.x + w; x++) coberto.add(y * LARGURA + x);
    }
    const erros: string[] = [];
    for (const p of ro.predios) {
      if (p.jeito === 'coliseu') continue;
      const atras = topoDe(p) - 1;
      if (atras < 0) continue;
      for (let x = p.x; x < p.x + p.w; x++) {
        const v = ro.grades.rua[atras * LARGURA + x]!;
        if (!ruaSolida(v) || v === RUA.PAREDE || v === RUA.MURO || v === RUA.FORA) continue;
        for (let y = topoDe(p); y < p.y; y++) if (!coberto.has(y * LARGURA + x) && ro.grades.rua[y * LARGURA + x] === v) erros.push(`${p.id}: ${x},${y} é ${v}, igual a ${x},${atras}`);
      }
    }
    expect(erros).toEqual([]);
  });
});
