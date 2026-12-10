import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { baseDe, livreRoma, solido } from '@/game/roma/romaNova';
import { montarPredio } from '@/features/roma/predios3d';
import { ZONAS_DA_CURVA } from '@/features/roma/relevo';
import { FAROL } from '@/game/roma/geografia';

/**
 * O FAROL DE ÓSTIA (10/12/2026, o Lucas: "farol visível, entrar e funcionar"): a porta do lado do mar, o térreo
 * de entrar, a escada em caracol até a sala do fogo lá no alto, o fogo e a luz que gira de noite (no ar e por
 * cima da água) e a torre que não some na névoa (de longe ela continua lá).
 */
const ro = criarRoma();
const farol = ro.predios.find((p) => p.id === 'farol')!;

describe('o farol de Óstia', () => {
  it('tem porta, e por dentro dá para andar até o pé da escada', () => {
    expect(farol).toBeDefined();
    expect(farol.tipo).toBe('pequeno');
    expect(farol.porta).toBe(FAROL.x);
    // a frente da porta (do lado do mar, na plataforma do molhe) e o lado de dentro são chão de andar
    expect(livreRoma(ro, 'rua', farol.porta! + 0.5, baseDe(farol) + 0.8)).toBe(true);
    expect(solido(ro, 'rua', farol.porta! + 0.5, baseDe(farol) - 1.2)).toBe(false);
    const pe = ro.passagens.find((g) => g.id === 'farol-sobe-1')!;
    expect(pe.a.andar).toBe('rua');
    expect(pe.a.x >= farol.x && pe.a.x < farol.x + farol.w && pe.a.y >= farol.y && pe.a.y < baseDe(farol)).toBe(true);
    expect(solido(ro, 'rua', pe.a.x + 0.5, pe.a.y + 0.5)).toBe(false);
  });

  it('a escada em caracol sobe do térreo ao meio da torre e do meio até a sala do fogo', () => {
    const um = ro.passagens.find((g) => g.id === 'farol-sobe-1')!;
    const dois = ro.passagens.find((g) => g.id === 'farol-sobe-2')!;
    expect(um.b.andar).toBe('sala:farol-meio');
    expect(dois.a.andar).toBe('sala:farol-meio');
    expect(dois.b.andar).toBe('sala:farol-fogo');
    for (const p of [um.b, dois.a, dois.b]) expect(solido(ro, p.andar, p.x + 0.5, p.y + 0.5), `${p.andar} ${p.x},${p.y}`).toBe(false);
    expect(ro.salas['farol-fogo']!.moveis.map((m) => m.tipo)).toEqual(expect.arrayContaining(['braseiro-farol', 'espelho-farol']));
  });

  it('a câmera chega para trás perto do farol, para a torre caber', () => {
    const z = ZONAS_DA_CURVA.find((q) => q.id === 'farol')!;
    expect(z.longe).toBeGreaterThan(10);
    expect(FAROL.x >= z.x0 && FAROL.x <= z.x1 && FAROL.y >= z.y0 && FAROL.y <= z.y1).toBe(true);
  });

  describe('em 3D', () => {
    beforeAll(() => {
      // um pincel de mentira: aceita tudo e não pinta nada (o teste só olha as peças do 3D)
      const guardado: Record<string | symbol, unknown> = {};
      const pincel: unknown = new Proxy(guardado, {
        get: (t, k) => (k in t ? t[k] : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 0 }) : () => pincel),
        set: (t, k, v) => ((t[k] = v), true),
      });
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(pincel as CanvasRenderingContext2D);
    });
    afterAll(() => vi.restoreAllMocks());

    it('tem o fogo, a luz que gira no ar e a faixa de luz por cima do mar, e a torre não some na névoa', () => {
      const g = montarPredio(farol);
      expect(g.getObjectByName('fogo-do-farol')).toBeDefined();
      const feixe = g.getObjectByName('feixe-do-farol')!;
      expect(feixe).toBeDefined();
      expect(feixe.visible).toBe(false); // de dia apagado: o Mundo3D acende e gira de tarde e de noite
      const faixa = feixe.getObjectByName('faixa-do-farol') as THREE.Mesh;
      expect(faixa).toBeDefined();
      // a faixa fica deitada perto da água (abaixo do chão do molhe), não lá no alto
      g.updateMatrixWorld(true);
      expect(faixa.getWorldPosition(new THREE.Vector3()).y).toBeLessThan(0.2);
      let comNevoa = 0;
      g.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) if ((m as THREE.MeshBasicMaterial).fog) comNevoa++;
      });
      expect(comNevoa).toBe(0);
    });
  });
});
