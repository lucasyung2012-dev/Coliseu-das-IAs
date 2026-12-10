import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS_GRANDES_BAIXADA_2 } from '@/game/roma/plantasGrandesBaixada2';
import { PLANTAS_BAIXADA } from '@/game/roma/plantasBaixada';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { portasDaSala } from '@/game/roma/mapaDaCasa';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar } from '@/game/roma/tamanhoMovel';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * AS CASAS GRANDES DA BAIXADA, LEVA 2 (10/12/2026): o pombal, a comida de rua do Prisco, a ervanária da Ópia, a
 * escola do Mestre Lino, a carpintaria, o estábulo, a oficina dos canos do Plúmbio, a casa do Aquário Caio, o
 * moinho da Ceres e o Castelo da Água, do tamanho da casa da Lívia. As mesmas regras que o Lucas tirou testando a
 * casa da Lívia (tests/casaLivia.test.ts), para cada uma:
 * - todo chão livre se alcança da porta da rua, em todo andar; nenhum vão em diagonal entre dois móveis;
 * - o 3D de cada móvel tem o tamanho da pegada que bate; o que é pendurado fica encostado numa parede;
 * - corredor com 3 de largura, portas de 2 (3 no corredor e no salão principal), cômodo com pelo menos 6;
 * - um baú por cômodo, nada repetido à toa, sem jardim dentro de casa;
 * - nada da história sumiu (as falas de antes, na mesma ordem, o que tem dentro dos móveis, a cama).
 */
const ro = criarRoma();
const CASAS = Object.entries(PLANTAS_GRANDES_BAIXADA_2);
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
/** O cômodo de passar (corredor, galeria): 3 de largura em vez de 6. */
const ehCorredor = (nome: string) => /corredor|galeria/i.test(nome);
/** As coisas do ofício que vêm em fileira de verdade: os ninhos do pombal, as baias, as carteiras da escola, as saídas de água. */
const EM_FILEIRA = /^(banco|cadeira|caixas-velhas|barris-vinho|ninhos-pombo|baia-mula|baia-corrida|bancos-escola|carteira-dupla|varal-ervas|arreios|feno|moldes-areia|coluna-salao|sacos-moinho|sacos-farinha|canos-saida|janela-arco)$/;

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

describe('as casas grandes da Baixada (leva 2)', () => {
  it('são as dez, e ficam no lugar das plantas antigas', () => {
    expect(CASAS.map(([id]) => id).sort()).toEqual(['carpintaria', 'casa-aquario', 'castelo-agua', 'ervanaria', 'escola', 'estabulo', 'moinho', 'oficina-canos', 'pombal', 'termopolio']);
    for (const [id, pl] of CASAS) {
      expect(PLANTAS[id], id).toBe(pl);
      expect(ro.predios.find((p) => p.id === id)?.tipo, id).toBe('grande');
    }
  });

  for (const [id, pl] of CASAS) {
    describe(id, () => {
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);

      it('é grande e cheia de cômodos (o térreo do tamanho da casa da Lívia, com pelo menos 9 cômodos)', () => {
        const t = pl.andares[0]!;
        expect(t.w * t.h, 'o térreo').toBeGreaterThanOrEqual(1250);
        expect(t.comodos.length).toBeGreaterThanOrEqual(9);
        // cada andar com um nome diferente e a placa certa
        expect(new Set(pl.andares.map((a) => a.nome)).size).toBe(pl.andares.length);
      });

      it('todo chão livre de todo cômodo, em todo andar, se alcança da porta da rua', () => {
        const presos: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (anda(s.grade[y * s.w + x]!) && !visto.has(`${k}|${x}|${y}`)) presos.push(`${a.nome} ${x},${y}`);
        });
        expect(presos).toEqual([]);
      });

      it('nenhum vão em diagonal entre dois móveis (parece passagem e não passa)', () => {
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
                erros.push(`${a.nome}: entre ${p} e ${q}`);
              }
        });
        expect(erros).toEqual([]);
      });

      describe('o 3D de cada móvel tem o tamanho da pegada que bate', () => {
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
          for (const a of pl.andares)
            for (const m of moveisDoAndar(a)) {
              const ch = `${m.tipo}|${m.w}x${m.h}|${m.frente}`;
              if (vistos.has(ch) || (deixaPassar(m.tipo) && !ehDeParede(m.tipo))) continue;
              vistos.add(ch);
              if (m.tipo === 'coluna-interna') continue;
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
          expect(erros).toEqual([]);
        });
      });

      it('o que fica pendurado está encostado numa parede', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (const m of moveisDoAndar(a)) {
            if (!ehDeParede(m.tipo)) continue;
            const atras = m.frente === 'sul' ? [m.x, m.y - 1] : m.frente === 'norte' ? [m.x, m.y + m.h] : m.frente === 'leste' ? [m.x - 1, m.y] : [m.x + m.w, m.y];
            if (s.grade[atras[1]! * s.w + atras[0]!] !== SALA.PAREDE) erros.push(`${m.tipo} em ${m.x},${m.y} (andar ${k}) no meio do cômodo`);
          }
        });
        expect(erros).toEqual([]);
      });

      it('sem jardim dentro de casa', () => {
        for (const a of pl.andares)
          for (const c of a.comodos) {
            expect(c.nome).not.toMatch(/jardim|horta|quintal/i);
            expect(c.aoArLivre).toBeFalsy();
          }
        for (const sid of ids) expect(ro.salas[sid]!.aoArLivre).toBeUndefined();
      });

      it('corredor largo, portas largas e cômodos com espaço', () => {
        pl.andares.forEach((an, k) => {
          const principais = new Set(an.portasPrincipais ?? []);
          const pares = new Map<string, number>();
          for (const p of portasDoAndar(an)) pares.set(`${p.de}-${p.para}`, (pares.get(`${p.de}-${p.para}`) ?? 0) + 1);
          for (const [par, n] of pares) {
            const [i, j] = par.split('-').map(Number) as [number, number];
            const nomes = [an.comodos[i]!.nome, an.comodos[j]!.nome];
            const principal = principais.has(i) || principais.has(j);
            expect(n, `${an.nome}: a porta ${nomes.join(' / ')}`).toBeGreaterThanOrEqual(principal ? 3 : 2);
          }
          // todo corredor é porta principal (3 de largura)
          an.comodos.forEach((c, ci) => {
            if (ehCorredor(c.nome)) expect(principais.has(ci), `${an.nome}: o ${c.nome} com as portas de 3`).toBe(true);
          });
          const s = ro.salas[ids[k]!]!;
          for (const p of portasDoAndar(an)) expect(anda(s.grade[p.y * s.w + p.x]!), `${an.nome}: porta em ${p.x},${p.y}`).toBe(true);
          for (const c of an.comodos) expect(Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1, `${an.nome}: ${c.nome}`).toBeGreaterThanOrEqual(ehCorredor(c.nome) ? 3 : 6);
          // o mapa da casa acha as portas de 3 inteiras (a do fim de um corredor de 3, da largura dele, o mapa
          // desenha como corredor)
          const de3 = [...pares].filter(([, n]) => n >= 3).length;
          expect(portasDaSala(s).filter((p) => p.n === 3).length, `${an.nome}: as portas de 3 no mapa`).toBeGreaterThanOrEqual(Math.ceil(de3 / 2));
        });
      });

      it('um baú por cômodo, um tapete por cômodo, nada repetido à toa, e chão coberto na medida', () => {
        pl.andares.forEach((a, k) => {
          const ms = moveisDoAndar(a);
          a.comodos.forEach((c, ci) => {
            const doComodo = ms.filter((m) => m.comodo === ci);
            const baus = doComodo.filter((m) => /^bau/.test(m.tipo));
            expect(baus.length, `${c.nome} (andar ${k}): ${baus.map((m) => m.tipo).join(', ')}`).toBeLessThanOrEqual(1);
            expect(doComodo.filter((m) => ehDePisar(m.tipo)).length, `${c.nome} (andar ${k}): tapetes`).toBeLessThanOrEqual(1);
            const conta = new Map<string, number>();
            for (const m of doComodo) if (!deixaPassar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
            for (const [t, n] of conta) if (!EM_FILEIRA.test(t)) expect(n, `${c.nome} (andar ${k}): ${n} ${t}`).toBeLessThanOrEqual(2);
          });
        });
      });

      it('nada da história sumiu: as falas de antes (na mesma ordem), os móveis de abrir, a cama e o que morava dentro', () => {
        const velha = PLANTAS_BAIXADA[id]!;
        const antes = velha.olhar ?? [];
        const agora = pl.olhar ?? [];
        expect(agora.length).toBeGreaterThanOrEqual(antes.length);
        antes.forEach((o, i) => {
          expect(agora[i]!.texto, `${id}: a fala ${i}`).toBe(o.texto);
          expect(agora[i]!.escondida, `${id}: a fala ${i} escondida`).toBe(o.escondida);
          expect(agora[i]!.abrir?.titulo, `${id}: o móvel de abrir ${i}`).toBe(o.abrir?.titulo);
          expect(JSON.stringify(agora[i]!.abrir?.partes ?? []), `${id}: o que tem dentro ${i}`).toBe(JSON.stringify(o.abrir?.partes ?? []));
        });
        expect(Object.keys(pl.mover ?? {}).sort()).toEqual(Object.keys(velha.mover ?? {}).sort());
        expect((pl.camas ?? []).length).toBeGreaterThanOrEqual(1);
        const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
        for (let i = 0; i < agora.length; i++) expect(daCasa.some((c) => c.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
        for (const chave of Object.keys(pl.mover ?? {})) expect(daCasa.some((c) => c.id === chave), chave).toBe(true);
        // o móvel de abrir da história fica em cima de um móvel de guardar
        agora.forEach((o, i) => {
          if (!o.abrir) return;
          const embaixo = moveisDoAndar(pl.andares[o.andar]!).find((m) => o.x >= m.x && o.x < m.x + m.w && o.y >= m.y && o.y < m.y + m.h);
          expect(embaixo, `${id}: ${o.abrir.titulo} (${i}) em cima de um móvel`).toBeTruthy();
        });
        expect(JSON.stringify(pl)).not.toMatch(/Subura/);
      });
    });
  }
});
