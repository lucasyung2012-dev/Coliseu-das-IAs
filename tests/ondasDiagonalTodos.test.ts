import { dentroDoOval, passoAcao, SEM_ENTRADA, type EstadoAcao } from '@/game/acao/motor';
import { LISTA_DAS_ONDAS, montarOndas, ondaDaLista, ONDAS_NA_FILA } from '@/game/historia/ondasColiseu';
import { criarSaveUnica } from '@/game/historia/saves';

/**
 * A ARENA NA DIAGONAL COM CADA UM DOS 96 (07/12/2026, o Lucas: "cada ataque de cada um... nada bugando").
 * Cada inimigo luta sozinho contra o gladiador (que anda em volta) e nada pode quebrar: ninguém sai da arena,
 * nenhum número vira NaN, e o inimigo consegue chegar perto e acertar.
 */
const DT = 1 / 30;
const save = () => ({ ...criarSaveUnica(), teste: true, pecas: 0 });
const ondaDe = (id: string) => {
  // da onda 1 em diante (no treino, o terceiro só entra de reforço; a onda 1 tem os mesmos e mais)
  for (let n = 1; n < ONDAS_NA_FILA; n++) if (ondaDaLista(n).ids.includes(id)) return n;
  return 1;
};
const ok = (v: number | undefined) => v === undefined || Number.isFinite(v);

describe('Ondas na diagonal: cada um dos 96 luta sem quebrar', () => {
  for (const id of LISTA_DAS_ONDAS) {
    it(id, () => {
      const n = ondaDe(id);
      let s: EstadoAcao = montarOndas(save(), 'cassius', n);
      const um = s.inimigos.filter((i) => i.id.startsWith(`onda-${id}-`)).slice(0, 1);
      expect(um.length).toBe(1);
      s = { ...s, naoPerde: true, semFim: undefined, inimigos: um, heroi: { ...s.heroi, vida: 99999, vidaMax: 99999 } };
      const L = s.largura!;
      const P = s.profundo!;
      let perto = false;
      let apanhou = false;
      let vida = s.heroi.vida;
      for (let k = 0; k < 40 / DT; k++) {
        // o gladiador anda em volta (assim os ataques de longe e de perto aparecem)
        // anda 1 segundo e para 2 (como quem luta de verdade), cada vez para um lado
        const fase = Math.floor((k * DT) / 3) % 4;
        const anda = (k * DT) % 3 < 1;
        s = passoAcao(s, { ...SEM_ENTRADA, dir: anda && fase === 0, cima: anda && fase === 1, esq: anda && fase === 2, baixo: anda && fase === 3 }, DT);
        const h = s.heroi;
        if (h.vida < vida) apanhou = true;
        vida = h.vida;
        expect(ok(h.x) && ok(h.z) && ok(h.y)).toBe(true);
        expect(h.x).toBeGreaterThanOrEqual(0);
        expect(h.x).toBeLessThanOrEqual(L);
        expect(h.z ?? 0).toBeGreaterThanOrEqual(0);
        expect(h.z ?? 0).toBeLessThanOrEqual(P);
        expect(dentroDoOval(L, P, h.x, h.z ?? 0, 0.5).fora, 'o gladiador ficou dentro do Coliseu').toBe(false);
        for (const i of s.inimigos) {
          if (!(ok(i.x) && ok(i.z) && ok(i.y))) throw new Error(`${i.id} NaN em ${(k * DT).toFixed(1)}s (${i.estado} ${i.ataque ?? i.golpe ?? ''})`);
          if (i.x < -0.6 || i.x > L + 0.6 || (i.z ?? 0) < -0.6 || (i.z ?? 0) > P + 0.6) throw new Error(`${i.id} saiu da arena: x ${i.x.toFixed(1)} z ${(i.z ?? 0).toFixed(1)} (${i.estado} ${i.ataque ?? i.golpe ?? ''})`);
          if (dentroDoOval(L, P, i.x, i.z ?? 0, -0.3).fora) throw new Error(`${i.id} passou do muro: x ${i.x.toFixed(1)} z ${(i.z ?? 0).toFixed(1)} (${i.estado} ${i.ataque ?? i.golpe ?? ''})`);
          if (Math.hypot(i.x - h.x, (i.z ?? 0) - (h.z ?? 0)) < 3) perto = true;
        }
        for (const p of s.projeteis) if (!(ok(p.x) && ok(p.y) && ok(p.z))) throw new Error(`tiro NaN (${p.forma ?? p.tipo})`);
      }
      expect(perto, 'chegou perto do gladiador').toBe(true);
      expect(apanhou, 'acertou o gladiador').toBe(true);
    });
  }
});
