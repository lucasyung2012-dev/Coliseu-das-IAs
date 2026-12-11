import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { SALA } from '@/game/roma/romaNova';
import { LICOES } from '@/game/roma/licoesDoBrutus';
import { MARCAS_DAS_ONDAS, PEDIDO_DAS_ONDAS, PLACA_DAS_ONDAS, cenaDasOndas, ondasAqui, pedidoDasOndas } from '@/game/roma/dicaDasOndas';
import { montarSala } from '@/features/roma/interiores3d';
import { CHAO_DA_CAMERA, olharDeBaixo } from '@/features/roma/camera3d';

/**
 * ONDE FICAM AS ONDAS (11/12/2026, o Lucas: "o Brutus tem que dar uma direção de onde ficam as Ondas"):
 * o Brutus conta uma vez, o pedido fica na Mochila até vencer uma onda, e dentro do Coliseu tem placa,
 * setas no chão e a marca do gongo no minimapa, tudo no lugar certo.
 */
const ro = criarRoma();
const ladrilho = (id: string, x: number, y: number) => {
  const s = ro.salas[id]!;
  return s.grade[y * s.w + x];
};
const todas = LICOES.map((l) => l.id);
const PERTO: [number, number] = [291, 144];

describe('a cena do Brutus sobre as Ondas', () => {
  it('só depois das lições do Brutus, só com as Ondas liberadas, uma vez só, na rua', () => {
    expect(ondasAqui(...PERTO, 'rua', todas, 'cassius', true)?.id).toBe('brutus-ondas');
    expect(ondasAqui(...PERTO, 'rua', todas, 'cassius', false)).toBeNull();
    expect(ondasAqui(...PERTO, 'rua', todas.slice(1), 'cassius', true)).toBeNull();
    expect(ondasAqui(...PERTO, 'rua', [...todas, 'brutus-ondas'], 'cassius', true)).toBeNull();
    expect(ondasAqui(...PERTO, 'baixo', todas, 'cassius', true)).toBeNull();
    expect(ondasAqui(PERTO[0] + 10, PERTO[1], 'rua', todas, 'cassius', true)).toBeNull();
  });

  it('o Brutus fala do Coliseu, da galeria de baixo e do gongo, e cada herói responde do seu jeito', () => {
    for (const h of ['cassius', 'octavius', 'helios'] as const) {
      const c = cenaDasOndas(h);
      const tudo = c.falas.map((f) => f.texto).join(' ');
      expect(tudo).toMatch(/Coliseu/);
      expect(tudo).toMatch(/galeria de baixo/);
      expect(tudo).toMatch(/gongo/);
      expect(c.falas.some((f) => f.quem === h)).toBe(true);
      expect(tudo).not.toMatch(/Subura/i);
    }
  });

  it('a cena fica numa calçada da rua (dá para chegar lá andando)', () => {
    const c = cenaDasOndas('cassius');
    expect(c.perto).toEqual(PERTO);
  });
});

describe('o pedido das Ondas na Mochila', () => {
  it('aparece enquanto ninguém venceu uma onda, e só com as Ondas liberadas', () => {
    expect(pedidoDasOndas(true, undefined)).toEqual([PEDIDO_DAS_ONDAS]);
    expect(pedidoDasOndas(true, 0)).toEqual([PEDIDO_DAS_ONDAS]);
    expect(pedidoDasOndas(true, 3)).toEqual([]);
    expect(pedidoDasOndas(false, undefined)).toEqual([]);
    expect(PEDIDO_DAS_ONDAS.texto).toMatch(/ARENA/);
  });
});

describe('as placas, as setas e as marcas no lugar certo', () => {
  it('a marca do térreo fica na porta da arena e a marca da arena fica no gongo', () => {
    const t = MARCAS_DAS_ONDAS['casa-coliseu']!;
    expect(ladrilho('casa-coliseu', t.x, t.y)).toBe(SALA.SAIDA);
    expect((ro.salas['casa-coliseu']!.portas ?? []).some((p) => p.x === t.x && p.y === t.y && p.para.andar === 'sala:arena')).toBe(true);
    const a = MARCAS_DAS_ONDAS.arena!;
    expect(ro.coisas.some((c) => c.id === 'gongo-ondas' && c.andar === 'sala:arena' && c.x === a.x && c.y === a.y)).toBe(true);
  });

  it('a placa de madeira fica numa coluna e as setas pintadas ficam em chão livre', () => {
    for (const p of PLACA_DAS_ONDAS.colunas) expect(ladrilho(p.sala, p.x, p.y)).toBe(SALA.MOVEL);
    for (const s of PLACA_DAS_ONDAS.setas)
      for (const [x, y] of s.pontos) expect([SALA.PISO, SALA.TAPETE]).toContain(ladrilho(s.sala, x, y));
  });
});

describe('o 3D do Coliseu', () => {
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });
  afterAll(() => vi.restoreAllMocks());

  const nomes = (g: THREE.Object3D) => {
    const n: string[] = [];
    g.traverse((o) => o.name && n.push(o.name));
    return n;
  };

  it('a arena tem as arquibancadas e o céu em volta (nada de preto), e poucas malhas', () => {
    const sala = ro.salas.arena!;
    const passagens = ro.passagens.filter((g) => g.b.andar === 'sala:arena').map((g) => g.b);
    const m = montarSala(sala, passagens);
    expect(nomes(m.g)).toEqual(expect.arrayContaining(['coliseu-em-volta', 'ceu-da-arena']));
    expect(typeof m.fundo?.(0.3)).toBe('string');
    let malhas = 0;
    m.g.traverse((o) => void ((o as THREE.Mesh).isMesh && malhas++));
    expect(malhas).toBeLessThan(80);
  });

  it('o térreo do Coliseu tem tochas, arcos e a placa das Ondas', () => {
    const sala = ro.salas['casa-coliseu']!;
    const passagens = ro.passagens.filter((g) => g.b.andar === 'sala:casa-coliseu').map((g) => g.b);
    const m = montarSala(sala, passagens);
    expect(nomes(m.g)).toEqual(expect.arrayContaining(['arcos-e-teto', 'enfeites', 'placa-das-ondas', 'chamas']));
  });
});

describe('a câmera olhando para cima na arena', () => {
  it('não afunda no chão: para baixo do chão, ela levanta o olhar', () => {
    expect(olharDeBaixo(2, 1)).toEqual({ camY: 2, olharY: 1 });
    const r = olharDeBaixo(-1, 1);
    expect(r.camY).toBe(CHAO_DA_CAMERA);
    expect(r.olharY).toBeGreaterThan(1);
  });
});
