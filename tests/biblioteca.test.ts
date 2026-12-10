import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { BIBLIOTECA } from '@/game/roma/plantaBiblioteca';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { lancesDaEscada, moveisDoAndar, portasDoAndar } from '@/game/roma/plantas';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar } from '@/game/roma/tamanhoMovel';
import { movel3d } from '@/features/roma/moveis3d';
import { montarSala } from '@/features/roma/interiores3d';

/**
 * A GRANDE BIBLIOTECA, DE ENTRAR (10/12/2026, o Lucas: "Lembra que a gente tem que fazer a biblioteca também.").
 * Por fora, a mesma cúpula azul no Campo de Marte; por dentro, três andares (o térreo com o salão de leitura, a
 * galeria em cima e o porão dos livros salvos). As regras das casas grandes valem aqui também.
 */
const ro = criarRoma();
const pl = BIBLIOTECA;
const ids = pl.andares.map((_, k) => (k === 0 ? 'casa-biblioteca' : `casa-biblioteca-${k}`));
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const ehCorredor = (nome: string) => /corredor|galeria/i.test(nome);
/** Numa biblioteca, estante vem em fileira de verdade (e as colunas, as mesas de ler, os andaimes e os varais). */
const EM_FILEIRA = /^(banco|cadeira|estante-alta|estante-salvos|estante-queimada|estante-nova|andaime|coluna-salao|mesa-leitura|varal-dentro|caixas-velhas|pedestal-vazio|livros-chao|escada-biblioteca|castical|busto-poeta|vaso-grande|estandarte-livro|vaso-oliveira|banco-marmore|mesa-copista|tocheiro|estante|arquivo-gaveteiro|balde|cinzas|catalogo|varal-roupa|mesa-copiar)$/;

function alcance() {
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

describe('a Grande Biblioteca, de entrar', () => {
  const visto = alcance();

  it('é um prédio de entrar com três andares (a galeria em cima, o porão embaixo), e por fora continua a cúpula', () => {
    expect(PLANTAS.biblioteca).toBe(pl);
    const p = ro.predios.find((q) => q.id === 'biblioteca')!;
    expect(p.tipo).toBe('grande');
    expect(p.jeito).toBe('biblioteca');
    expect(pl.andares.map((a) => a.nivel ?? 0)).toEqual([0, 1, -1]);
    for (const sid of ids) expect(ro.salas[sid], sid).toBeDefined();
    const t = pl.andares[0]!;
    expect(t.w * t.h).toBeGreaterThan(p.w * p.h * 4);
    expect(t.comodos.length).toBeGreaterThanOrEqual(10);
    // os nomes dos andares cabem no botão do mapa da casa
    for (const a of pl.andares) expect(a.nome.length, a.nome).toBeLessThanOrEqual(10);
  });

  it('a rua não tem mais as estantes desenhadas no lugar (a Biblioteca travava a cena)', () => {
    const p = ro.predios.find((q) => q.id === 'biblioteca')!;
    const dentro = ro.moveis.filter((m) => m.x > p.x && m.x < p.x + p.w - 1 && m.y > p.y && m.y < p.y + p.h - 1);
    expect(dentro).toEqual([]);
    // a fala da estátua mudou para dentro, em cima da estátua
    const est = ro.coisas.find((c) => c.id === 'dentro-biblioteca')!;
    expect(est.andar).toBe('sala:casa-biblioteca');
    expect(est.falas[0]!.texto).toMatch(/estátua de bronze/);
  });

  it('todo chão livre, em todo andar, se alcança da porta da rua', () => {
    const presos: string[] = [];
    pl.andares.forEach((a, k) => {
      const s = ro.salas[ids[k]!]!;
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (anda(s.grade[y * s.w + x]!) && !visto.has(`${k}|${x}|${y}`)) presos.push(`${a.nome} ${x},${y}`);
    });
    expect(presos).toEqual([]);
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
            erros.push(`${a.nome}: entre ${p} e ${q}`);
          }
    });
    expect(erros).toEqual([]);
  });

  describe('o 3D', () => {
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
    it('cada móvel tem o tamanho da pegada que bate', () => {
      const erros: string[] = [];
      const vistos = new Set<string>();
      for (const a of pl.andares)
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
          const sobra = Math.max(m.x - b.min.x, b.max.x - (m.x + m.w), m.y - b.min.z, b.max.z - (m.y + m.h));
          if (sobra > 0.15) erros.push(`${ch}: o desenho sai ${sobra.toFixed(2)} da pegada`);
          if (ehDeParede(m.tipo)) continue;
          const lx = (b.max.x - b.min.x) / m.w;
          const lz = (b.max.z - b.min.z) / m.h;
          if (lx < 0.28 || lz < 0.28) erros.push(`${ch}: o desenho enche só ${lx.toFixed(2)} x ${lz.toFixed(2)} da pegada`);
        }
      expect(erros).toEqual([]);
    });

    it('os móveis vão juntos (poucas peças na cena, mesmo com centenas de estantes)', () => {
      for (const sid of ids) {
        const s = ro.salas[sid]!;
        const i = montarSala(s, []);
        let pecas = 0;
        i.g.traverse((o) => {
          if (o instanceof THREE.Mesh) pecas++;
        });
        // a Biblioteca antiga, desenhada no lugar, punha uns 11.500 pedaços na cena
        expect(pecas, `${sid}: ${s.moveis.length} móveis, ${pecas} pedaços`).toBeLessThan(1500);
      }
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

  it('corredor largo, portas largas, cômodos com espaço e sem jardim dentro', () => {
    pl.andares.forEach((an) => {
      const principais = new Set(an.portasPrincipais ?? []);
      const pares = new Map<string, number>();
      for (const p of portasDoAndar(an)) pares.set(`${p.de}-${p.para}`, (pares.get(`${p.de}-${p.para}`) ?? 0) + 1);
      for (const [par, n] of pares) {
        const [i, j] = par.split('-').map(Number) as [number, number];
        expect(n, `${an.nome}: a porta ${an.comodos[i]!.nome} / ${an.comodos[j]!.nome}`).toBeGreaterThanOrEqual(principais.has(i) || principais.has(j) ? 3 : 2);
      }
      an.comodos.forEach((c, ci) => {
        expect(c.nome).not.toMatch(/jardim|horta|quintal/i);
        if (ehCorredor(c.nome)) expect(principais.has(ci), `${an.nome}: o ${c.nome}`).toBe(true);
        expect(Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1, `${an.nome}: ${c.nome}`).toBeGreaterThanOrEqual(ehCorredor(c.nome) ? 3 : 6);
      });
    });
  });

  it('um baú e um tapete por cômodo, nada repetido à toa', () => {
    pl.andares.forEach((a, k) => {
      const ms = moveisDoAndar(a);
      a.comodos.forEach((c, ci) => {
        const doComodo = ms.filter((m) => m.comodo === ci);
        expect(doComodo.filter((m) => /^bau/.test(m.tipo)).length, `${c.nome} (andar ${k})`).toBeLessThanOrEqual(1);
        expect(doComodo.filter((m) => ehDePisar(m.tipo)).length, `${c.nome} (andar ${k}): tapetes`).toBeLessThanOrEqual(1);
        const conta = new Map<string, number>();
        for (const m of doComodo) if (!deixaPassar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
        for (const [t, n] of conta) if (!EM_FILEIRA.test(t)) expect(n, `${c.nome} (andar ${k}): ${n} ${t}`).toBeLessThanOrEqual(2);
      });
    });
  });

  it('a história está lá dentro: o salão, a ala queimada, o quarto da Lívia, o posto do guardião, os proibidos e a grade', () => {
    const nomes = pl.andares.flatMap((a) => a.comodos.map((c) => c.nome));
    for (const n of ['salão de leitura', 'ala queimada', 'quarto da Lívia', 'posto do guardião', 'sala dos proibidos', 'corredor sem janelas', 'depósito dos salvos', 'sala da grade'])
      expect(nomes, n).toContain(n);
    const textos = (pl.olhar ?? []).map((o) => o.texto).join(' ');
    expect(textos).toMatch(/catacumbas/);
    expect(textos).toMatch(/cúpula/);
    const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
    for (let i = 0; i < (pl.olhar ?? []).length; i++) expect(daCasa.some((c) => c.id === `planta-biblioteca-${i}`), `planta-biblioteca-${i}`).toBe(true);
  });

  it('as estantes de ler têm os livros novos, e a sala dos proibidos está vazia', () => {
    for (const e of pl.estantes ?? []) {
      const c = ro.coisas.find((q) => q.andar === `sala:${ids[e.andar]}` && q.x === e.x && q.y === e.y && q.guardado);
      expect(c, e.titulo).toBeDefined();
      const livros = c!.guardado!.partes.flatMap((p) => p.livros ?? []);
      expect(livros.length, e.titulo).toBeGreaterThanOrEqual(2);
    }
    const proibidos = pl.andares[1]!.comodos.findIndex((c) => c.nome === 'sala dos proibidos');
    const estantes = moveisDoAndar(pl.andares[1]!).filter((m) => m.comodo === proibidos && /^estante/.test(m.tipo));
    for (const m of estantes) {
      const c = ro.coisas.find((q) => q.andar === `sala:${ids[1]}` && q.x >= m.x && q.x < m.x + m.w && q.y >= m.y && q.y < m.y + m.h && q.guardado);
      const livros = c?.guardado?.partes.flatMap((p) => p.livros ?? []) ?? [];
      expect(livros, `${m.x},${m.y}`).toEqual([]);
    }
  });

  it('sem o nome antigo do bairro e sem emoji', () => {
    const tudo = JSON.stringify(pl) + JSON.stringify(ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`)));
    expect(tudo).not.toMatch(/Subura/);
    expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
