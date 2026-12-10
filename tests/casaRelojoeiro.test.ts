import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { CASA_RELOJOEIRO } from '@/game/roma/plantaCasaRelojoeiro';
import { lancesDaEscada, moveisDoAndar, portasDoAndar } from '@/game/roma/plantas';
import { portasDaSala } from '@/game/roma/mapaDaCasa';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDeParede } from '@/game/roma/tamanhoMovel';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * A CASA GRANDE DO RELOJOEIRO (a da Dona Calpúrnia e dos netos; até 10/12/2026 era "a casa da Lívia", que agora
 * mora na Biblioteca: tests/cantinhoDaLivia.test.ts), depois do teste do Lucas (09/12/2026):
 * 1. "Não dá para passar entre a mesa e a estante, parece que dá": todo chão livre da casa se alcança da porta,
 *    nenhum vão em diagonal entre dois móveis (parece passagem e não é), e o 3D de cada móvel tem o tamanho da
 *    pegada que bate (nem maior, nem bem menor);
 * 2. (depois) o jardim saiu da casa: jardim só nas casas que têm espaço de verdade na cidade;
 * 3. "Muito bagunçado, 2 baús no mesmo quarto, monte de brinquedo jogado": um baú por cômodo, os brinquedos
 *    juntos num canto.
 */
const ro = criarRoma();
const ID = 'casa-calpurnia';
const ids = CASA_RELOJOEIRO.andares.map((_, k) => (k === 0 ? `casa-${ID}` : `casa-${ID}-${k}`));
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;

/** Os quadradinhos onde se chega andando da porta da rua (as escadas ligam os andares): "k|x|y". */
function alcance() {
  const visto = new Set<string>();
  const fila: [number, number, number][] = [[0, CASA_RELOJOEIRO.porta, CASA_RELOJOEIRO.andares[0]!.h - 2]];
  while (fila.length) {
    const [k, x, y] = fila.pop()!;
    const ch = `${k}|${x}|${y}`;
    if (visto.has(ch)) continue;
    const s = ro.salas[ids[k]!]!;
    if (x < 0 || y < 0 || x >= s.w || y >= s.h || !anda(s.grade[y * s.w + x]!)) continue;
    visto.add(ch);
    fila.push([k, x + 1, y], [k, x - 1, y], [k, x, y + 1], [k, x, y - 1]);
    for (const e of CASA_RELOJOEIRO.escadas ?? []) if (x === e.x && y === e.y + 1) for (const [a, b] of lancesDaEscada(e)) if (a === k || b === k) fila.push([a === k ? b : a, x, y]);
  }
  return visto;
}

describe('a casa grande do relojoeiro', () => {
  it('todo chão livre de todo cômodo, em todo andar, se alcança da porta da rua', () => {
    const visto = alcance();
    const presos: string[] = [];
    CASA_RELOJOEIRO.andares.forEach((a, k) => {
      const s = ro.salas[ids[k]!]!;
      for (const c of a.comodos)
        for (let y = c.r[1]; y <= c.r[3]; y++)
          for (let x = c.r[0]; x <= c.r[2]; x++) if (anda(s.grade[y * s.w + x]!) && !visto.has(`${k}|${x}|${y}`)) presos.push(`${c.nome} (andar ${k}) ${x},${y}`);
    });
    expect(presos).toEqual([]);
  });

  it('nenhum vão em diagonal entre dois móveis (parece passagem e não passa)', () => {
    const erros: string[] = [];
    CASA_RELOJOEIRO.andares.forEach((a, k) => {
      const s = ro.salas[ids[k]!]!;
      const v = (x: number, y: number) => s.grade[y * s.w + x]!;
      const fechado = (x: number, y: number) => v(x, y) === SALA.MOVEL || v(x, y) === SALA.PAREDE;
      for (let y = 0; y < s.h - 1; y++)
        for (let x = 0; x < s.w - 1; x++)
          for (const [p, q, r, t] of [
            [[x, y], [x + 1, y + 1], [x + 1, y], [x, y + 1]],
            [[x + 1, y], [x, y + 1], [x, y], [x + 1, y + 1]],
          ] as const) {
            // dois quadradinhos fechados encostados só pela quina, com os outros dois livres: o vão em diagonal
            if (!fechado(p[0], p[1]) || !fechado(q[0], q[1]) || fechado(r[0], r[1]) || fechado(t[0], t[1])) continue;
            if (v(p[0], p[1]) !== SALA.MOVEL && v(q[0], q[1]) !== SALA.MOVEL) continue;
            erros.push(`${a.nome}: entre ${p} e ${q}`);
          }
    });
    expect(erros).toEqual([]);
  });

  describe('o 3D de cada móvel tem o tamanho da pegada que bate', () => {
    // sem o pacote canvas no jsdom: as texturas ficam vazias (só as medidas importam)
    beforeAll(() => {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    });
    afterAll(() => vi.restoreAllMocks());
    /** A caixa do corpo do móvel (o que fica na altura de quem anda: a copa da árvore e a viga lá em cima não contam). */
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
    it('nem maior que a pegada (não se atravessa o desenho), nem um fiapo dentro dela (não bate no vazio)', () => {
      const erros: string[] = [];
      const vistos = new Set<string>();
      CASA_RELOJOEIRO.andares.forEach((a) => {
        for (const m of moveisDoAndar(a)) {
          const ch = `${m.tipo}|${m.w}x${m.h}|${m.frente}`;
          if (vistos.has(ch) || deixaPassar(m.tipo) && !ehDeParede(m.tipo)) continue;
          vistos.add(ch);
          if (m.tipo === 'coluna-interna') continue; // a coluna é montada em interiores3d.ts: um cilindro de 0,68 no meio do quadradinho
          const g = movel3d(m.tipo, m.x, m.y, 0, NUM_FRENTE[m.frente], m.w, m.h);
          if (!g) {
            erros.push(`${ch}: sem modelo 3D`);
            continue;
          }
          const b = corpo(g);
          const sobra = Math.max(m.x - b.min.x, b.max.x - (m.x + m.w), m.y - b.min.z, b.max.z - (m.y + m.h));
          if (sobra > 0.15) erros.push(`${ch}: o desenho sai ${sobra.toFixed(2)} da pegada`);
          if (ehDeParede(m.tipo)) {
            // o pendurado é fino e fica colado na parede (por isso deixa passar embaixo)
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

  it('o que fica pendurado está encostado numa parede', () => {
    const erros: string[] = [];
    CASA_RELOJOEIRO.andares.forEach((a, k) => {
      const s = ro.salas[ids[k]!]!;
      for (const m of moveisDoAndar(a)) {
        if (!ehDeParede(m.tipo)) continue;
        const atras = m.frente === 'sul' ? [m.x, m.y - 1] : m.frente === 'norte' ? [m.x, m.y + 1] : m.frente === 'leste' ? [m.x - 1, m.y] : [m.x + 1, m.y];
        if (s.grade[atras[1]! * s.w + atras[0]!] !== SALA.PAREDE) erros.push(`${m.tipo} em ${m.x},${m.y} (andar ${k}) no meio do cômodo`);
      }
    });
    expect(erros).toEqual([]);
  });

  it('sem jardim dentro de casa (o Lucas: jardim só nas casas com espaço de verdade na cidade)', () => {
    for (const a of CASA_RELOJOEIRO.andares) for (const c of a.comodos) {
      expect(c.nome).not.toMatch(/jardim/i);
      expect(c.aoArLivre).toBeFalsy();
    }
    for (const sid of ids) expect(ro.salas[sid]!.aoArLivre).toBeUndefined();
    // as marcas de altura (que eram da oliveira, depois do batente do quarto) foram com a Lívia para a Biblioteca
    expect(JSON.stringify(CASA_RELOJOEIRO.olhar)).not.toMatch(/marcas|alturas de uma/i);
    expect(JSON.stringify(CASA_RELOJOEIRO.olhar)).not.toMatch(/oliveira|poço|horta|passarinhos/i);
  });

  // 09/12/2026, o Lucas: "os corredores e as passagens são estreitos demais" (e a câmera de trás precisa de espaço)
  it('corredor largo, portas largas e cômodos com espaço', () => {
    const a = CASA_RELOJOEIRO.andares[0]!;
    const corredor = a.comodos.find((c) => c.nome === 'corredor')!;
    expect(Math.min(corredor.r[2] - corredor.r[0], corredor.r[3] - corredor.r[1]) + 1, 'o corredor com 3 de largura').toBeGreaterThanOrEqual(3);
    CASA_RELOJOEIRO.andares.forEach((an, k) => {
      // cada porta entre dois cômodos: pelo menos 2; as do átrio e do corredor, 3
      const portas = portasDoAndar(an);
      const pares = new Map<string, number>();
      for (const p of portas) pares.set(`${p.de}-${p.para}`, (pares.get(`${p.de}-${p.para}`) ?? 0) + 1);
      for (const [par, n] of pares) {
        const [i, j] = par.split('-').map(Number) as [number, number];
        const nomes = [an.comodos[i]!.nome, an.comodos[j]!.nome];
        const principal = nomes.some((nm) => nm === 'átrio' || nm === 'corredor');
        expect(n, `${an.nome}: a porta ${nomes.join(' / ')}`).toBeGreaterThanOrEqual(principal ? 3 : 2);
      }
      // e cada porta está aberta de verdade na sala (todos os quadradinhos)
      const s = ro.salas[ids[k]!]!;
      for (const p of portas) expect(anda(s.grade[p.y * s.w + p.x]!), `${an.nome}: porta em ${p.x},${p.y}`).toBe(true);
      // nenhum cômodo estreito: pelo menos 6 de chão de um lado ao outro (fora o corredor, que tem 3)
      for (const c of an.comodos) {
        if (c.nome === 'corredor') continue;
        expect(Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1, `${an.nome}: ${c.nome}`).toBeGreaterThanOrEqual(6);
      }
    });
    // o mapa da casa acha as portas largas inteiras
    const doMapa = portasDaSala(ro.salas[ids[0]!]!);
    expect(doMapa.filter((p) => p.n === 3).length).toBeGreaterThanOrEqual(7);
  });

  it('um baú por cômodo, e os brinquedos do quarto dos netos juntos num canto', () => {
    CASA_RELOJOEIRO.andares.forEach((a, k) => {
      const ms = moveisDoAndar(a);
      a.comodos.forEach((c, ci) => {
        const baus = ms.filter((m) => m.comodo === ci && /^bau/.test(m.tipo));
        expect(baus.length, `${c.nome} (andar ${k}): ${baus.map((m) => m.tipo).join(', ')}`).toBeLessThanOrEqual(1);
        // nada repetido demais no mesmo cômodo (fora os bancos da mesa, as tinas e os pares de vaso e de vela)
        const conta = new Map<string, number>();
        for (const m of ms) if (m.comodo === ci && !deixaPassar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
        for (const [t, n] of conta) if (!/^(banco|cadeira|coluna-interna|cerca-viva|canteiro-flores|arbusto|caixas-velhas|barris-vinho)$/.test(t)) expect(n, `${c.nome} (andar ${k}): ${n} ${t}`).toBeLessThanOrEqual(2);
      });
    });
    const a = CASA_RELOJOEIRO.andares[0]!;
    const qi = a.comodos.findIndex((c) => c.nome === 'quarto dos netos');
    const doQuarto = moveisDoAndar(a).filter((m) => m.comodo === qi);
    expect(doQuarto.filter((m) => /^bau/.test(m.tipo))).toHaveLength(1);
    expect(doQuarto.some((m) => m.tipo === 'livros-chao')).toBe(false);
    const cesto = doQuarto.find((m) => m.tipo === 'cesto-brinquedos')!;
    const prateleira = doQuarto.find((m) => m.tipo === 'prateleira-brinquedos')!;
    expect(Math.abs(cesto.x - prateleira.x) + Math.abs(cesto.y - prateleira.y), 'o cesto do lado da prateleira dos brinquedos').toBe(1);
  });

  it('nada da história sumiu: as falas, a cama, o assento e o esconderijo; e o que é da Lívia foi com ela', () => {
    const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
    for (let i = 0; i < (CASA_RELOJOEIRO.olhar ?? []).length; i++) expect(daCasa.some((c) => c.id === `planta-${ID}-${i}`), `planta-${ID}-${i}`).toBe(true);
    const tipos = new Set(CASA_RELOJOEIRO.andares.flatMap((a) => moveisDoAndar(a).map((m) => m.tipo)));
    for (const t of ['estante-salvos', 'cama', 'barris-vinho', 'telescopio-pequeno', 'tear']) expect(tipos.has(t as never), t).toBe(true);
    expect(JSON.stringify(CASA_RELOJOEIRO)).not.toMatch(/Subura/);
    // a casa é da Dona Calpúrnia: nenhum cômodo, móvel ou gaveta com o nome da Lívia, nada dos "pais"
    for (const a of CASA_RELOJOEIRO.andares) for (const c of a.comodos) expect(c.nome).not.toMatch(/Lívia|pais|mãe/);
    for (const t of ['retrato-livia', 'bau-livia']) expect(tipos.has(t as never), t).toBe(false);
    for (const o of CASA_RELOJOEIRO.olhar ?? []) expect(o.abrir?.titulo ?? '').not.toMatch(/Lívia|pais/);
    expect(daCasa.some((c) => c.id === 'estante-livia')).toBe(false);
    expect(ro.predios.find((p) => p.id === ID)?.nome).toBe('Casa do Relojoeiro');
  });
});
