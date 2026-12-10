import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS_GRANDES_FORUM } from '@/game/roma/plantasGrandesForum';
import { PLANTAS_FORUM } from '@/game/roma/plantasForum';
import { PLANTAS_SUL } from '@/game/roma/plantasSul';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { escadaNoAndar, lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar, tipoDeGuardado } from '@/game/roma/tamanhoMovel';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * O FÓRUM POR DENTRO, GRANDE (10/12/2026): os prédios do Fórum no jeito da casa da Lívia (o protótipo
 * aprovado pelo Lucas). As mesmas conferências da casa da Lívia, prédio por prédio:
 * - todo chão livre se alcança da porta da rua (todo andar), sem vão em diagonal entre dois móveis;
 * - o 3D de cada móvel do tamanho da pegada; o pendurado encostado na parede;
 * - corredor com 3, porta com 2 (3 nos salões e corredores), cômodo com 6 de chão ou mais;
 * - um baú e um tapete por cômodo, nada repetido demais, nem vazio nem entulhado;
 * - sem jardim dentro; nada da história sumiu; e bem maior que antes.
 */
const ro = criarRoma();
const ANTES: Record<string, Planta> = { ...PLANTAS_FORUM, augures: PLANTAS_SUL.augures! };
const PREDIOS = ['concordia', 'basilica', 'lamparinas', 'vesta', 'livreiro', 'perfumista', 'vinhos', 'bronze', 'escriba', 'tinturaria', 'augures'];
/** Os que já têm a planta grande (todos, no fim; o primeiro teste confere). */
const FEITOS = PREDIOS.filter((id) => PLANTAS_GRANDES_FORUM[id]);
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
const ehCorredor = (nome: string) => /corredor|passagem|galeria/i.test(nome);
/** O que pode repetir mais de 2 vezes no mesmo cômodo (as fileiras: bancos, colunas, mesas de copiar, tinas, panos secando). */
const REPETE = /^(banco|cadeira|coluna-interna|caixas-velhas|barris-vinho|mesa-copista|mesa-cambio|banco-templo|tocheiro|tina-azul|tina-vermelha|tina-amarela|anforas-pontudas|beliche|lamparina-votiva|cama-hospedaria|gaiola-galinhas|estante-salvos|jarro-sagrado|panos-secando)$/;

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
const chao = (pl: Planta) => pl.andares.reduce((n, a) => n + a.comodos.reduce((m, c) => m + (c.r[2] - c.r[0] + 1) * (c.r[3] - c.r[1] + 1), 0), 0);

describe('o Fórum por dentro, grande', () => {
  it('os onze prédios do Fórum estão na cidade com a planta grande', () => {
    expect(Object.keys(PLANTAS_GRANDES_FORUM).sort()).toEqual([...PREDIOS].sort());
    for (const id of PREDIOS) {
      expect(PLANTAS[id], id).toBe(PLANTAS_GRANDES_FORUM[id]);
      expect(ro.predios.find((p) => p.id === id)?.tipo, id).toBe('grande');
    }
  });

  it('bem maiores que antes (pelo menos o dobro de chão) e cada um diferente dos outros', () => {
    for (const id of FEITOS) expect(chao(PLANTAS_GRANDES_FORUM[id]!), id).toBeGreaterThanOrEqual(2 * chao(ANTES[id]!));
    const jeitos = FEITOS.map((id) => PLANTAS_GRANDES_FORUM[id]!.andares.map((a) => `${a.w}x${a.h}:${a.comodos.map((c) => c.r.join(',')).join('|')}`).join('/'));
    expect(new Set(jeitos).size).toBe(FEITOS.length);
    // e os nomes dos cômodos também não se repetem de um prédio para o outro (fora os de toda casa)
    const comuns = /^(corredor|cozinha|lavatório|latrina|despensa|sala de jantar|depósito|porão|sótão|escada|quarto)/i;
    const vistos = new Map<string, string>();
    for (const id of FEITOS)
      for (const a of PLANTAS_GRANDES_FORUM[id]!.andares)
        for (const c of a.comodos) {
          if (comuns.test(c.nome)) continue;
          const ja = vistos.get(c.nome);
          expect(ja === undefined || ja === id, `"${c.nome}" em ${ja} e em ${id}`).toBe(true);
          vistos.set(c.nome, id);
        }
  });

  for (const id of FEITOS) {
    describe(id, () => {
      const pl = PLANTAS_GRANDES_FORUM[id]!;
      const ids = idsDe(id, pl);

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
            const atras = m.frente === 'sul' ? [m.x, m.y - 1] : m.frente === 'norte' ? [m.x, m.y + 1] : m.frente === 'leste' ? [m.x - 1, m.y] : [m.x + 1, m.y];
            if (s.grade[atras[1]! * s.w + atras[0]!] !== SALA.PAREDE) erros.push(`${m.tipo} em ${m.x},${m.y} (andar ${k}) no meio do cômodo`);
          }
        });
        expect(erros).toEqual([]);
      });

      it('corredor largo, portas largas, cômodos com espaço, e nada de jardim', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const pares = new Map<string, number>();
          for (const p of portasDoAndar(a)) pares.set(`${p.de}-${p.para}`, (pares.get(`${p.de}-${p.para}`) ?? 0) + 1);
          const principais = new Set(a.portasPrincipais ?? []);
          for (const [par, n] of pares) {
            const [i, j] = par.split('-').map(Number) as [number, number];
            const quer = principais.has(i) || principais.has(j) || ehCorredor(a.comodos[i]!.nome) || ehCorredor(a.comodos[j]!.nome) ? 3 : 2;
            if (n < quer) erros.push(`${a.nome}: a porta ${a.comodos[i]!.nome} / ${a.comodos[j]!.nome} com ${n}`);
          }
          for (const c of a.comodos) {
            const menor = Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1;
            if (menor < (ehCorredor(c.nome) ? 3 : 6)) erros.push(`${a.nome}: ${c.nome} com ${menor} de chão`);
            if (/jardim|horta|pomar/i.test(c.nome) || c.aoArLivre) erros.push(`${a.nome}: ${c.nome} é jardim`);
          }
          for (const m of moveisDoAndar(a)) if (/^(arvore-fruta|oliveira|cipreste|arbusto|cerca-viva|horta|canteiro-|poco$|banho-passaros)/.test(m.tipo)) erros.push(`${a.nome}: ${m.tipo} é de jardim`);
          if (k > 0) expect(ro.salas[ids[k]!]!.aoArLivre).toBeUndefined();
        });
        expect(erros).toEqual([]);
      });

      it('um baú e um tapete por cômodo, nada repetido demais, nem vazio nem entulhado', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const ms = moveisDoAndar(a);
          a.comodos.forEach((c, ci) => {
            const doC = ms.filter((m) => m.comodo === ci);
            const nome = `${c.nome} (andar ${k})`;
            if (doC.filter((m) => /^bau/.test(m.tipo)).length > 1) erros.push(`${nome}: mais de um baú`);
            if (doC.filter((m) => ehDePisar(m.tipo)).length > 1) erros.push(`${nome}: mais de um tapete`);
            const conta = new Map<string, number>();
            for (const m of doC) if (!deixaPassar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
            for (const [t, n] of conta) if (n > 2 && !REPETE.test(t)) erros.push(`${nome}: ${n} ${t}`);
            const area = (c.r[2] - c.r[0] + 1) * (c.r[3] - c.r[1] + 1);
            const escadas = (pl.escadas ?? []).filter((e) => escadaNoAndar(e, k) && e.x >= c.r[0] && e.x <= c.r[2] && e.y >= c.r[1] && e.y <= c.r[3]).length;
            const coberto = (doC.filter((m) => !ehDePisar(m.tipo)).reduce((n, m) => n + m.w * m.h, 0) + escadas) / area;
            if (ehCorredor(c.nome) ? coberto > 0.3 : coberto < 0.15 || coberto > 0.45) erros.push(`${nome}: ${Math.round(coberto * 100)}% do chão coberto`);
          });
        });
        expect(erros).toEqual([]);
      });

      it('nada da história sumiu: as falas antigas, as coisas de dentro, as camas e os assentos', () => {
        const antes = ANTES[id]!;
        const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
        // as falas antigas continuam, no mesmo número
        (antes.olhar ?? []).forEach((o, i) => {
          expect(pl.olhar?.[i]?.texto, `${id}: fala ${i}`).toBe(o.texto);
          expect(daCasa.some((c) => c.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
        });
        for (let i = 0; i < (pl.olhar ?? []).length; i++) expect(daCasa.some((c) => c.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
        // o que morava dentro do prédio continua dentro (no lugar que a planta diz)
        for (const [cid, onde] of Object.entries(antes.mover ?? {})) {
          const c = daCasa.find((q) => q.id === cid);
          expect(c, cid).toBeTruthy();
          expect(pl.mover?.[cid], cid).toBeTruthy();
          expect(c!.andar).toBe(`sala:${ids[pl.mover![cid]!.andar]}`);
          void onde;
        }
        expect((pl.camas ?? []).length).toBeGreaterThanOrEqual((antes.camas ?? []).length);
        expect((pl.sentar ?? []).length).toBeGreaterThanOrEqual((antes.sentar ?? []).length);
        expect(JSON.stringify(pl)).not.toMatch(/Subura/);
      });
    });
  }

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
      for (const id of FEITOS)
        for (const a of PLANTAS_GRANDES_FORUM[id]!.andares)
          for (const m of moveisDoAndar(a)) {
            const ch = `${m.tipo}|${m.w}x${m.h}|${m.frente}`;
            if (vistos.has(ch) || (deixaPassar(m.tipo) && !ehDeParede(m.tipo))) continue;
            vistos.add(ch);
            if (m.tipo === 'coluna-interna') continue;
            const g = movel3d(m.tipo, m.x, m.y, 0, NUM_FRENTE[m.frente], m.w, m.h);
            if (!g) {
              erros.push(`${ch} (${id}): sem modelo 3D`);
              continue;
            }
            const b = corpo(g);
            const sobra = Math.max(m.x - b.min.x, b.max.x - (m.x + m.w), m.y - b.min.z, b.max.z - (m.y + m.h));
            if (sobra > 0.15) erros.push(`${ch} (${id}): o desenho sai ${sobra.toFixed(2)} da pegada`);
            if (ehDeParede(m.tipo)) {
              const fundo = m.frente === 'sul' || m.frente === 'norte' ? b.max.z - b.min.z : b.max.x - b.min.x;
              if (fundo > 0.62) erros.push(`${ch} (${id}): pendurado, mas com ${fundo.toFixed(2)} de fundo`);
              continue;
            }
            const lx = (b.max.x - b.min.x) / m.w;
            const lz = (b.max.z - b.min.z) / m.h;
            if (lx < 0.28 || lz < 0.28) erros.push(`${ch} (${id}): o desenho enche só ${lx.toFixed(2)} x ${lz.toFixed(2)} da pegada`);
          }
      expect(erros).toEqual([]);
    });
  });

  it('a livraria e os escribas têm estantes de verdade, com livros escritos à mão', () => {
    for (const id of ['livreiro', 'escriba']) {
      if (!FEITOS.includes(id)) continue;
      const pl = PLANTAS_GRANDES_FORUM[id]!;
      expect((pl.estantes ?? []).length, id).toBeGreaterThanOrEqual(3);
      for (const e of pl.estantes ?? []) {
        const m = moveisDoAndar(pl.andares[e.andar]!).find((q) => q.x === e.x && q.y === e.y);
        expect(m && tipoDeGuardado(m.tipo), `${id}: estante em ${e.andar},${e.x},${e.y}`).toBe('estante');
        expect(e.livros.flat().length).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
