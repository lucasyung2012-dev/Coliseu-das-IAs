import { render, screen } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createElement } from 'react';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { APARTAMENTOS_DOS_PREDIOS, PLANTAS_APARTAMENTOS } from '@/game/roma/plantasApartamentos';
import { LARGURA_DO_ELEVADOR, escadaNoAndar, lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar } from '@/game/roma/tamanhoMovel';
import { movel3d } from '@/features/roma/moveis3d';
import PainelElevador from '@/features/roma/PainelElevador';

/**
 * OS PRÉDIOS DE APARTAMENTO (10/12/2026): as ínsulas da Baixada por dentro, com as mesmas regras da casa da
 * Lívia (o Lucas: corredor largo, porta larga, cômodo com espaço, nada de vão em diagonal, o 3D do tamanho da
 * pegada, um baú por cômodo, sem jardim dentro de casa) e mais as dos apartamentos: cada andar com 2 a 4
 * apartamentos de gente diferente, o nome de quem mora no painel do elevador, e a escada em todos os andares.
 */
const ro = criarRoma();
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const ehCorredor = (nome: string) => /corredor|patamar/i.test(nome);
const PREDIOS = Object.entries(PLANTAS_APARTAMENTOS);
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));

function alcance(id: string, pl: Planta) {
  const ids = idsDe(id, pl);
  const visto = new Set<string>();
  const fila: [number, number, number][] = [[0, pl.porta, pl.andares[0]!.h - 2]];
  while (fila.length) {
    const [k, x, y] = fila.pop()!;
    const ch = `${k}|${x}|${y}`;
    if (visto.has(ch)) continue;
    const s = ro.salas[ids[k]!]!;
    if (x < 0 || y < 0 || x >= s.w || y >= s.h || !anda(s.grade[y * s.w + x]!)) continue;
    visto.add(ch);
    fila.push([k, x + 1, y], [k, x - 1, y], [k, x, y + 1], [k, x, y - 1]);
    for (const e of pl.escadas ?? []) if (x === e.x && y === e.y + 1) for (const [a, b] of lancesDaEscada(e)) if (a === k || b === k) fila.push([a === k ? b : a, x, y]);
  }
  return visto;
}

describe('os prédios de apartamento', () => {
  it('são as seis ínsulas da Baixada, e a cidade usa estas plantas', () => {
    expect(PREDIOS.map(([id]) => id).sort()).toEqual(['insula-escura', 'insula-flores', 'insula-pombos', 'insula-rachada', 'insula-remendada', 'insula-varais']);
    for (const [id, pl] of PREDIOS) expect(PLANTAS[id], id).toBe(pl);
  });

  for (const [id, pl] of PREDIOS) {
    describe(id, () => {
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);

      it('todo chão livre de todo cômodo, em todo andar, se alcança da porta da rua (pela escada)', () => {
        const presos: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (const c of a.comodos)
            for (let y = c.r[1]; y <= c.r[3]; y++) for (let x = c.r[0]; x <= c.r[2]; x++) if (anda(s.grade[y * s.w + x]!) && !visto.has(`${k}|${x}|${y}`)) presos.push(`${c.nome} (andar ${k}) ${x},${y}`);
        });
        expect(presos).toEqual([]);
      });

      it('a escada sobe por todos os andares, no mesmo lugar', () => {
        pl.andares.forEach((_, k) => expect((pl.escadas ?? []).some((e) => escadaNoAndar(e, k)), `andar ${k}`).toBe(true));
      });

      it('nenhum vão em diagonal entre dois móveis', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          const v = (x: number, y: number) => s.grade[y * s.w + x]!;
          const fechado = (x: number, y: number) => v(x, y) === SALA.MOVEL || v(x, y) === SALA.PAREDE;
          for (let y = 0; y < s.h - 1; y++)
            for (let x = 0; x < s.w - 1; x++)
              for (const [p, q, r, t] of [
                [[x, y], [x + 1, y + 1], [x + 1, y], [x, y + 1]],
                [[x + 1, y], [x, y + 1], [x, y], [x + 1, y + 1]],
              ] as const) {
                if (!fechado(p[0], p[1]) || !fechado(q[0], q[1]) || fechado(r[0], r[1]) || fechado(t[0], t[1])) continue;
                if (v(p[0], p[1]) !== SALA.MOVEL && v(q[0], q[1]) !== SALA.MOVEL) continue;
                erros.push(`${a.nome} (andar ${k}): entre ${p} e ${q}`);
              }
        });
        expect(erros).toEqual([]);
      });

      it('o que fica pendurado está encostado numa parede', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (const m of moveisDoAndar(a)) {
            if (!ehDeParede(m.tipo)) continue;
            const atras = m.frente === 'sul' ? [m.x, m.y - 1] : m.frente === 'norte' ? [m.x, m.y + 1] : m.frente === 'leste' ? [m.x - 1, m.y] : [m.x + 1, m.y];
            if (s.grade[atras[1]! * s.w + atras[0]!] !== SALA.PAREDE) erros.push(`${m.tipo} em ${m.x},${m.y} (andar ${k})`);
          }
        });
        expect(erros).toEqual([]);
      });

      it('corredor com 3, portas com 2 (as do patamar e do corredor com 3), cômodo com 6 de chão', () => {
        pl.andares.forEach((an, k) => {
          const portas = portasDoAndar(an);
          const pares = new Map<string, number>();
          for (const p of portas) pares.set(`${p.de}-${p.para}`, (pares.get(`${p.de}-${p.para}`) ?? 0) + 1);
          for (const [par, n] of pares) {
            const [i, j] = par.split('-').map(Number) as [number, number];
            const nomes = [an.comodos[i]!.nome, an.comodos[j]!.nome];
            expect(n, `${an.nome}: a porta ${nomes.join(' / ')}`).toBeGreaterThanOrEqual(nomes.some(ehCorredor) ? 3 : 2);
          }
          const s = ro.salas[ids[k]!]!;
          for (const p of portas) expect(anda(s.grade[p.y * s.w + p.x]!), `${an.nome}: porta em ${p.x},${p.y}`).toBe(true);
          for (const c of an.comodos) expect(Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1, `${an.nome}: ${c.nome}`).toBeGreaterThanOrEqual(ehCorredor(c.nome) ? 3 : 6);
        });
      });

      it('um baú por cômodo, nada repetido demais, sem jardim dentro de casa', () => {
        pl.andares.forEach((a, k) => {
          const ms = moveisDoAndar(a);
          a.comodos.forEach((c, ci) => {
            expect(c.nome, 'sem jardim').not.toMatch(/jardim|horta|quintal/i);
            expect(c.aoArLivre).toBeFalsy();
            const baus = ms.filter((m) => m.comodo === ci && /^bau/.test(m.tipo));
            expect(baus.length, `${c.nome} (andar ${k})`).toBeLessThanOrEqual(1);
            const conta = new Map<string, number>();
            for (const m of ms) if (m.comodo === ci && !deixaPassar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
            for (const [t, n] of conta) if (!/^(banco|cadeira)$/.test(t)) expect(n, `${c.nome} (andar ${k}): ${n} ${t}`).toBeLessThanOrEqual(2);
          });
        });
        expect(JSON.stringify(pl)).not.toMatch(/Subura/i);
        expect(JSON.stringify(pl)).not.toMatch(/\p{Extended_Pictographic}/u);
      });

      it('cada andar tem de 2 a 4 apartamentos, de gente diferente, com os cômodos de cada um', () => {
        const aptos = APARTAMENTOS_DOS_PREDIOS[id]!;
        expect(aptos.length).toBe(pl.andares.length);
        const todos = new Set<string>();
        pl.andares.forEach((a, k) => {
          const doAndar = aptos[k]!;
          expect(doAndar.length, `${a.nome}: apartamentos`).toBeGreaterThanOrEqual(2);
          expect(doAndar.length, `${a.nome}: apartamentos`).toBeLessThanOrEqual(4);
          for (const ap of doAndar) {
            expect(ap.quem.length, `${a.nome}: quem mora`).toBeGreaterThan(2);
            expect(todos.has(ap.quem), `${ap.quem} mora em dois lugares`).toBe(false);
            todos.add(ap.quem);
            expect(a.moradores, `${a.nome}: o painel diz quem mora`).toContain(ap.quem);
            for (const nome of ap.comodos) expect(a.comodos.some((c) => c.nome === nome), nome).toBe(true);
          }
          // os cômodos de apartamentos diferentes não se abrem um no outro
          const deQuem = (i: number) => doAndar.findIndex((ap) => ap.comodos.includes(a.comodos[i]!.nome));
          for (const p of portasDoAndar(a)) {
            const [da, db] = [deQuem(p.de), deQuem(p.para)];
            if (da >= 0 && db >= 0) expect(da, `${a.nome}: porta entre ${a.comodos[p.de]!.nome} e ${a.comodos[p.para]!.nome}`).toBe(db);
          }
          // cada apartamento tem UMA porta para fora (o patamar ou o corredor)
          for (const ap of doAndar) {
            const fora = new Set(portasDoAndar(a).filter((p) => (ap.comodos.includes(a.comodos[p.de]!.nome) ? deQuem(p.para) < 0 : ap.comodos.includes(a.comodos[p.para]!.nome) && deQuem(p.de) < 0)).map((p) => `${p.de}-${p.para}`));
            expect(fora.size, `${a.nome}: as portas de fora de ${ap.quem}`).toBe(1);
          }
        });
      });

      it('o elevador fica onde estava (só nas ínsulas) e o painel mostra quem mora em cada andar', () => {
        const e = ro.elevadores?.find((q) => q.id === `elevador-${id}`);
        expect(e).toBeTruthy();
        expect(e!.andares.map((a) => a.andar)).toEqual(ids.map((sid) => `sala:${sid}`));
        e!.andares.forEach((a, k) => expect(a.moradores).toEqual(pl.andares[k]!.moradores));
        // o embarque livre em todo andar, e se chega nele
        pl.andares.forEach((_, k) => {
          for (let dx = 0; dx < LARGURA_DO_ELEVADOR; dx++) expect(visto.has(`${k}|${pl.elevador!.x + dx}|${pl.elevador!.y + 1}`), `andar ${k}`).toBe(true);
        });
        if (e!.foraDeServico) return;
        const { unmount } = render(createElement(PainelElevador, { e: e!, de: 0, onIr: () => {}, onFechar: () => {} }));
        for (const a of pl.andares) for (const q of a.moradores ?? []) expect(screen.getAllByText((t) => t.includes(q)).length, q).toBeGreaterThan(0);
        unmount();
      });

      it('nada da história sumiu: a coisa de dentro do prédio continua lá dentro, onde se chega', () => {
        const c = ro.coisas.find((q) => q.id === `dentro-${id}`)!;
        expect(c, `dentro-${id}`).toBeTruthy();
        expect(ids.map((sid) => `sala:${sid}`)).toContain(c.andar);
        const k = ids.findIndex((sid) => `sala:${sid}` === c.andar);
        expect([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${k}|${c.x + dx!}|${c.y + dy!}`))).toBe(true);
        for (let i = 0; i < (pl.olhar ?? []).length; i++) expect(ro.coisas.some((q) => q.id === `planta-${id}-${i}`)).toBe(true);
      });
    });
  }

  describe('o 3D de cada móvel tem o tamanho da pegada', () => {
    beforeAll(() => {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    });
    afterAll(() => vi.restoreAllMocks());
    function corpo(g: THREE.Object3D) {
      g.updateMatrixWorld(true);
      const b = new THREE.Box3();
      g.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const m = new THREE.Box3().setFromObject(o);
        if (m.min.y < 1.2) b.union(m);
      });
      return b;
    }
    it('nem maior que a pegada, nem um fiapo dentro dela', () => {
      const erros: string[] = [];
      const vistos = new Set<string>();
      for (const [, pl] of PREDIOS)
        pl.andares.forEach((a) => {
          for (const m of moveisDoAndar(a)) {
            const ch = `${m.tipo}|${m.w}x${m.h}|${m.frente}`;
            if (vistos.has(ch) || (deixaPassar(m.tipo) && !ehDeParede(m.tipo)) || ehDePisar(m.tipo)) continue;
            vistos.add(ch);
            const g = movel3d(m.tipo, m.x, m.y, 0, NUM_FRENTE[m.frente], m.w, m.h);
            if (!g) {
              erros.push(`${ch}: sem modelo 3D`);
              continue;
            }
            const b = corpo(g);
            const sobra = Math.max(m.x - b.min.x, b.max.x - (m.x + m.w), m.y - b.min.z, b.max.z - (m.y + m.h));
            if (sobra > 0.15) erros.push(`${ch}: o desenho sai ${sobra.toFixed(2)} da pegada`);
            if (ehDeParede(m.tipo)) {
              const fundo = m.frente === 'sul' || m.frente === 'norte' ? b.max.z - b.min.z : b.max.x - b.min.x;
              if (fundo > 0.62) erros.push(`${ch}: pendurado, mas com ${fundo.toFixed(2)} de fundo`);
              continue;
            }
            const lx = (b.max.x - b.min.x) / m.w;
            const lz = (b.max.z - b.min.z) / m.h;
            if (lx < 0.28 || lz < 0.28) erros.push(`${ch}: o desenho enche só ${lx.toFixed(2)} x ${lz.toFixed(2)} da pegada`);
          }
        });
      expect(erros).toEqual([]);
    });
  });
});
