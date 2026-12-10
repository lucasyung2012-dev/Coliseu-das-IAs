import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { ERROS_RIO, PLANTAS_GRANDES_RIO } from '@/game/roma/plantasGrandesRio';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDePisar, ehDeParede } from '@/game/roma/tamanhoMovel';
import { OLHAR_TIBRE } from '@/game/roma/tibre';
import { OLHAR_MARGENS } from '@/game/roma/margens';
import { OLHAR_CAMPO } from '@/game/roma/campoMarte';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * OS PRÉDIOS GRANDES DO RIO (10/12/2026): as casas-loja (a do barqueiro, a do pescador, a taberna da Pórcia, a
 * casa das curas, as tintas da Ênia, os arcos do Cílon, a taberna do peixe frito, a casa do faroleiro, a casa
 * das redes e o forno da Túlia) e os prédios grandes (as termas de Agripa, os templos de Esculápio, de Portuno
 * e de Jano, o estaleiro, o hórreo e o mercado dos bois), com as mesmas regras que o Lucas tirou testando a casa
 * da Lívia (tests/casaLivia.test.ts) e as casas grandes da Baixada (tests/casasGrandesBaixada1.test.ts):
 * 1. todo chão livre de todo andar se alcança da porta da rua, e nenhum vão em diagonal entre dois móveis;
 * 2. o 3D de cada móvel tem o tamanho da pegada que bate; o que é pendurado fica numa parede;
 * 3. corredor com 3 de largura, portas de 2 (3 nas do salão da frente e do corredor), cômodos com 6 de chão;
 * 4. um baú por cômodo, um tapete por cômodo, nada repetido à toa, cada cômodo nem vazio nem entulhado;
 * 5. sem jardim dentro de casa; escada (não elevador);
 * 6. nada da história sumiu (a fala de olhar que morava dentro do prédio continua, na casa nova).
 */
const ro = criarRoma();
const CASAS = ['casa-barqueiro', 'casa-pescador', 'taberna-trastevere', 'casa-curas', 'tinteiro', 'arqueiro', 'taberna-peixe', 'casa-faroleiro', 'casa-redes', 'forno-tulia'];
const GRANDES = ['termas-agripa', 'templo-esculapio', 'templo-portuno', 'templo-jano', 'estaleiro', 'horreo', 'mercado-boi'];
const TODOS = [...CASAS, ...GRANDES];
const VELHAS: Record<string, [number, number, string]> = { ...OLHAR_TIBRE, ...OLHAR_MARGENS, ...OLHAR_CAMPO };
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
const ehCorredor = (nome: string) => /corredor/.test(nome);
/** O que pode aparecer mais de duas vezes no mesmo cômodo (os lugares de sentar e as coisas do ofício em fila). */
const REPETE = /^(banco|cadeira|banco-comprido|banco-templo|banco-suor|banco-banho|banco-canto|mesa-taverna|mesa-peixe|leito-cura|catre|cama-palha|beliche|sacos-grao|anforas-trigo|cercado-boi|barris-vinho|barris-taverna|caixas-velhas|caixote-livros|tanque-frio|varal-roupa|varal-dentro|coluna-salao|tocheiro|bastidor-rede|casco-barco|cocho-boi|feno-mercado|ancora-votiva|alvo-tiro|baia-mula)$/;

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

describe('os prédios grandes do rio', () => {
  it('são os dezessete, e são eles que valem na cidade', () => {
    expect(Object.keys(PLANTAS_GRANDES_RIO).sort()).toEqual([...TODOS].sort());
    for (const id of TODOS) expect(PLANTAS[id], id).toBe(PLANTAS_GRANDES_RIO[id]);
  });

  it('o montador das plantas não achou nada de errado', () => {
    expect(ERROS_RIO).toEqual([]);
  });

  it('cada um com uma planta diferente (nenhum térreo repete o desenho de outro)', () => {
    const desenhos = TODOS.filter((id) => PLANTAS_GRANDES_RIO[id]).map((id) => PLANTAS_GRANDES_RIO[id]!.andares[0]!.comodos.map((c) => c.r.join(',')).join('|'));
    expect(new Set(desenhos).size).toBe(desenhos.length);
  });

  for (const id of TODOS.filter((c) => PLANTAS_GRANDES_RIO[c])) {
    const pl = PLANTAS_GRANDES_RIO[id]!;
    const ids = idsDe(id, pl);
    describe(id, () => {
      it('grande: um térreo enorme, muitos cômodos, e escada para o porão ou o sótão', () => {
        const a = pl.andares[0]!;
        expect(a.w * a.h, 'o térreo bem maior que as casas pequenas').toBeGreaterThanOrEqual(1100);
        expect(a.comodos.length, 'muitos cômodos no térreo').toBeGreaterThanOrEqual(9);
        const nomes = pl.andares.flatMap((an) => an.comodos.map((c) => c.nome)).join(' | ');
        if (CASAS.includes(id)) {
          // a casa-loja: o ofício na frente e a casa do dono atrás
          expect(nomes).toMatch(/quarto/);
          expect(nomes).toMatch(/cozinha/);
          expect(nomes).toMatch(/sala/);
          expect(nomes).toMatch(/lavatório|latrina/);
        } else {
          // o prédio grande: os cômodos de quem trabalha lá
          expect(nomes).toMatch(/quarto|alojamento|funcionários/);
          expect(nomes).toMatch(/cozinha|latrina|lavatório/);
        }
        expect(pl.andares.length, 'porão ou sótão').toBeGreaterThanOrEqual(2);
        expect(pl.elevador).toBeUndefined();
        const c0 = a.comodos[0]!;
        expect(pl.porta >= c0.r[0] && pl.porta <= c0.r[2] && a.h - 2 === c0.r[3], 'a porta da rua no cômodo da frente').toBe(true);
      });

      it('todo chão livre de todo cômodo, em todo andar, se alcança da porta da rua', () => {
        const visto = alcance(id, pl);
        const presos: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (const c of a.comodos)
            for (let y = c.r[1]; y <= c.r[3]; y++)
              for (let x = c.r[0]; x <= c.r[2]; x++) if (anda(s.grade[y * s.w + x]!) && !visto.has(`${k}|${x}|${y}`)) presos.push(`${c.nome} (andar ${k}) ${x},${y}`);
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

      it('o que fica pendurado está encostado numa parede', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (const m of moveisDoAndar(a)) {
            if (!ehDeParede(m.tipo)) continue;
            for (let i = 0; i < Math.max(m.w, m.h); i++) {
              const [bx, by] = m.frente === 'sul' || m.frente === 'norte' ? [m.x + i, m.y] : [m.x, m.y + i];
              const atras = m.frente === 'sul' ? [bx, by - 1] : m.frente === 'norte' ? [bx, by + m.h] : m.frente === 'leste' ? [bx - 1, by] : [bx + m.w, by];
              if (s.grade[atras[1]! * s.w + atras[0]!] !== SALA.PAREDE) erros.push(`${m.tipo} em ${m.x},${m.y} (andar ${k}) no meio do cômodo`);
            }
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
            const principal = principais.has(i) || principais.has(j) || nomes.some(ehCorredor);
            expect(n, `${an.nome}: a porta ${nomes.join(' / ')}`).toBeGreaterThanOrEqual(principal ? 3 : 2);
          }
          const s = ro.salas[ids[k]!]!;
          for (const p of portasDoAndar(an)) expect(anda(s.grade[p.y * s.w + p.x]!), `${an.nome}: porta em ${p.x},${p.y}`).toBe(true);
          for (const c of an.comodos) {
            const menor = Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1;
            expect(menor, `${an.nome}: ${c.nome}`).toBeGreaterThanOrEqual(ehCorredor(c.nome) ? 3 : 6);
          }
          if (principais.size > 0) expect(an.larguraPrincipal ?? 0, `${an.nome}: as portas principais`).toBeGreaterThanOrEqual(3);
          expect(an.larguraDasPortas ?? 1, `${an.nome}: as portas`).toBeGreaterThanOrEqual(2);
        });
      });

      it('um baú e um tapete por cômodo, nada repetido à toa, e cada cômodo nem vazio nem entulhado', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const ms = moveisDoAndar(a);
          a.comodos.forEach((c, ci) => {
            const daqui = ms.filter((m) => m.comodo === ci);
            const baus = daqui.filter((m) => /^bau/.test(m.tipo));
            if (baus.length > 1) erros.push(`${c.nome} (andar ${k}): ${baus.length} baús`);
            const tapetes = daqui.filter((m) => ehDePisar(m.tipo));
            if (tapetes.length > 1) erros.push(`${c.nome} (andar ${k}): ${tapetes.length} tapetes`);
            const conta = new Map<string, number>();
            for (const m of daqui) if (!deixaPassar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
            for (const [t, n] of conta) if (n > 2 && !REPETE.test(t)) erros.push(`${c.nome} (andar ${k}): ${n} ${t}`);
            const area = (c.r[2] - c.r[0] + 1) * (c.r[3] - c.r[1] + 1);
            const escadas = (pl.escadas ?? []).filter((e) => [e.de, e.ate].includes(k) && e.x >= c.r[0] && e.x <= c.r[2] && e.y >= c.r[1] && e.y <= c.r[3]).length;
            const coberto = (daqui.filter((m) => !ehDePisar(m.tipo)).reduce((n, m) => n + m.w * m.h, 0) + escadas) / area;
            if (ehCorredor(c.nome)) {
              if (coberto > 0.3) erros.push(`${c.nome} (andar ${k}): corredor entulhado ${Math.round(coberto * 100)}%`);
            } else if (coberto < 0.15 || coberto > 0.45) erros.push(`${c.nome} (andar ${k}): ${Math.round(coberto * 100)}% do chão coberto`);
          });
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
          pl.andares.forEach((a) => {
            for (const m of moveisDoAndar(a)) {
              const ch = `${m.tipo}|${m.w}x${m.h}|${m.frente}`;
              if (vistos.has(ch) || (deixaPassar(m.tipo) && !ehDeParede(m.tipo))) continue;
              vistos.add(ch);
              const g = movel3d(m.tipo, m.x, m.y, 0, NUM_FRENTE[m.frente], m.w, m.h);
              if (!g) {
                erros.push(`${ch}: sem modelo 3D`);
                continue;
              }
              const b = corpo(g);
              if (b.isEmpty()) continue;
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

      it('nada da história sumiu: a fala que morava dentro do prédio, as falas novas, a cama e o assento', () => {
        const visto = alcance(id, pl);
        const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
        // a fala de olhar do prédio pequeno de antes, com o mesmo texto, perto de um chão onde se chega
        const velha = daCasa.find((c) => c.id === `dentro-${id}`);
        expect(velha, `dentro-${id}`).toBeTruthy();
        expect(velha!.falas[0]!.texto).toBe(VELHAS[id]![2]);
        const m = pl.mover?.[`dentro-${id}`];
        expect(m, 'a planta diz onde fica a fala de antes').toBeTruthy();
        expect([velha!.andar, velha!.x, velha!.y]).toEqual([`sala:${ids[m!.andar]}`, m!.x, m!.y]);
        const perto = (k: number, x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${k}|${x + dx!}|${y + dy!}`));
        expect(perto(m!.andar, m!.x, m!.y), 'a fala de antes sem chegada').toBe(true);
        // cada fala nova vira uma coisa da cidade, perto de um chão onde se chega
        (pl.olhar ?? []).forEach((o, i) => {
          expect(daCasa.some((c) => c.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
          expect(perto(o.andar, o.x, o.y), `${id}: fala ${i} sem chegada`).toBe(true);
        });
        expect((pl.olhar ?? []).length, 'falas novas').toBeGreaterThanOrEqual(3);
        // a cama e o assento
        expect(ro.descansos.some((d) => d.id === `cama-${id}-0` && d.andar?.startsWith(`sala:casa-${id}`))).toBe(true);
        expect(ro.descansos.some((d) => d.id === `sentar-${id}-0` && d.andar?.startsWith(`sala:casa-${id}`))).toBe(true);
        // nada de Subura nem de emoji no que o jogador lê
        const tudo = JSON.stringify(pl);
        expect(tudo).not.toMatch(/Subura/);
        expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
      });
    });
  }
});
