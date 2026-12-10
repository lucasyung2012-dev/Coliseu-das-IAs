import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS_DA_HISTORIA, MORADORES_DA_HISTORIA } from '@/game/roma/plantasDaHistoria';
import { PLANTAS_LUDUS_CASAS } from '@/game/roma/plantasLudusCasas';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { OLHAR } from '@/game/roma/interiores';
import { escadaNoAndar, lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { SALA, naSaida, novaRoma, sairDaSala, type EstadoRoma } from '@/game/roma/romaNova';
import { andaresDoPredio } from '@/game/roma/mapaDaCasa';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar, tipoDeGuardado } from '@/game/roma/tamanhoMovel';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * OS LUGARES DA HISTÓRIA POR DENTRO (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios"): o
 * Ludus (os quartos dos três, a cozinha, a enfermaria, a armaria, a casa do Brutus, o salão escuro), o
 * Observatório, o Tabulário, o Templo de Apolo e, em volta das salas feitas à mão que os atos usam (a Cúria, o
 * Cofre, as Celas, a Forja e a arena do Coliseu), o prédio inteiro. As mesmas regras da casa da Lívia:
 * - todo chão livre se alcança da porta da rua, em todo andar; nenhum vão em diagonal entre dois móveis;
 * - o 3D de cada móvel tem o tamanho da pegada que bate; o que é pendurado fica encostado numa parede;
 * - corredor com 3 de largura, portas de 2 (3 no corredor e no salão principal), cômodo com pelo menos 6;
 * - um baú e um tapete por cômodo, nada repetido à toa, chão coberto na medida (15% a 45%);
 * - sem jardim dentro; escada, não elevador; cama e banco com chão livre do lado;
 * - a sala feita à mão continua igual, com a porta de dentro que leva para ela e de volta.
 */
const ro = criarRoma();
const PREDIOS = Object.keys(PLANTAS_DA_HISTORIA);
const FEITOS = PREDIOS;
const PLANTAS_GRANDES_LESTE = PLANTAS_DA_HISTORIA;
/** Os lugares de trabalho ou de lembrar (sem morador): não precisam de cama, cozinha nem quarto. */
const PUBLICOS = new Set(PREDIOS.filter((id) => !MORADORES_DA_HISTORIA.has(id)));
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
/** O cômodo de passar (corredor, galeria): 3 de largura em vez de 6. */
const ehCorredor = (nome: string) => /corredor|galeria/i.test(nome);
/** As coisas que vêm em fileira de verdade. */
const EM_FILEIRA = /^(banco|cadeira|coluna-interna|caixas-velhas|cama-hospedaria|catre-guarda|beliche|mesa-copista|banco-templo|bancos-alunos|janela-arco|carta-constelacao|suporte-armas|suporte-lancas|manequim-armadura|leito-cura|tocheiro|incensario|armario-leis|tabuas-bronze|latrina|alvo-palha|pesos-pedra|estatua-guardiao|vaso-grande)$/;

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


describe('os lugares da história por dentro (Ludus, Cúria, Cofre, Coliseu, Observatório...)', () => {
  it('são eles que valem na cidade', () => {
    for (const id of PREDIOS) {
      expect(PLANTAS[id], id).toBe(PLANTAS_GRANDES_LESTE[id]);
      expect(ro.predios.find((p) => p.id === id)?.tipo, id).toBe('grande');
    }
  });

  it('cada um diferente dos outros (a planta e os nomes dos cômodos)', () => {
    // (as casas do Ludus e os lugares pequenos têm a mesma divisão de propósito: plantasLudusCasas.ts; o que
    // muda é o que tem em cada cômodo, e o nome)
    const jeitos = FEITOS.filter((id) => !(id in PLANTAS_LUDUS_CASAS)).map((id) => PLANTAS_GRANDES_LESTE[id]!.andares.map((a) => `${a.w}x${a.h}:${a.comodos.map((c) => c.r.join(',')).join('|')}`).join('/'));
    expect(new Set(jeitos).size).toBe(jeitos.length);
    const comuns = /^(corredor|cozinha|lavatório|latrina|despensa|sala de jantar|depósito|porão|sótão|escada|quarto|sala$)/i;
    const vistos = new Map<string, string>();
    for (const id of FEITOS)
      for (const a of PLANTAS_GRANDES_LESTE[id]!.andares)
        for (const c of a.comodos) {
          if (comuns.test(c.nome)) continue;
          const ja = vistos.get(c.nome);
          expect(ja === undefined || ja === id, `"${c.nome}" em ${ja} e em ${id}`).toBe(true);
          vistos.set(c.nome, id);
        }
  });

  for (const id of FEITOS) {
    const pl = PLANTAS_GRANDES_LESTE[id]!;
    describe(id, () => {
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);

      it('as regras de todas as plantas: móvel com chegada, frente das portas livre, coisa no meio, assento com chão na frente', () => {
        const erros: string[] = [];
        const anda = (k: number, x: number, y: number) => visto.has(`${k}|${x}|${y}`);
        pl.andares.forEach((a, k) => {
          const todos = moveisDoAndar(a);
          for (const m of todos) {
            if (ehDePisar(m.tipo)) continue;
            let chega = false;
            for (let y = m.y; y < m.y + m.h; y++) for (let x = m.x; x < m.x + m.w; x++) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (anda(k, x + dx!, y + dy!)) chega = true;
            if (!chega) erros.push(`${m.tipo} em ${m.x},${m.y} (andar ${k}) sem chegada`);
          }
          for (const pt of portasDoAndar(a))
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const x = pt.x + dx!;
              const y = pt.y + dy!;
              if (a.comodos.some((c) => x >= c.r[0] && x <= c.r[2] && y >= c.r[1] && y <= c.r[3]) && !anda(k, x, y)) erros.push(`frente da porta em ${x},${y} (andar ${k})`);
            }
          a.comodos.forEach((c, ci) => {
            const [x0, y0, x1, y1] = c.r;
            const ms = todos.filter((m) => m.comodo === ci && !ehDePisar(m.tipo));
            const escadas = (pl.escadas ?? []).filter((e) => escadaNoAndar(e, k) && e.x >= x0 && e.x <= x1 && e.y >= y0 && e.y <= y1).length;
            if (ms.length + escadas < 2) erros.push(`${c.nome}: só ${ms.length + escadas} móvel`);
            if (!ehCorredor(c.nome) && (x1 - x0 + 1) * (y1 - y0 + 1) >= 30 && !ms.some((m) => m.x > x0 && m.x + m.w - 1 < x1 && m.y > y0 && m.y + m.h - 1 < y1)) erros.push(`${c.nome} (andar ${k}): nada no meio`);
          });
        });
        for (const d of [...(pl.camas ?? []), ...(pl.sentar ?? [])]) if (!anda(d.andar, d.x, d.y + 1)) erros.push(`assento/cama em ${d.andar},${d.x},${d.y}: sem chão embaixo`);
        // os andares com esqueletos diferentes (nenhuma parede comprida deitada na mesma altura)
        const piso = (a: (typeof pl.andares)[number], x: number, y: number) => a.comodos.some((c) => x >= c.r[0] && x <= c.r[2] && y >= c.r[1] && y <= c.r[3]);
        const H = pl.andares.map((a) => {
          const hs: number[] = [];
          for (let y = 2; y < a.h - 2; y++) {
            let n = 0;
            for (let x = 1; x < a.w - 1; x++) if (!piso(a, x, y)) n++;
            if (n >= 0.6 * (a.w - 2)) hs.push(y);
          }
          return hs;
        });
        for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) if (H[i]!.some((h) => H[j]!.some((g) => Math.abs(g - h) <= 1))) erros.push(`andares ${i} e ${j} com parede deitada igual (${H[i]} / ${H[j]})`);
        expect(erros.map((e) => `${id}: ${e}`)).toEqual([]);
      });

      it('é grande e cheio de cômodos, com escada para outro andar (não elevador)', () => {
        const t = pl.andares[0]!;
        expect(t.w * t.h, 'o térreo').toBeGreaterThanOrEqual(600);
        expect(pl.andares.reduce((n, a) => n + a.comodos.length, 0), 'os cômodos').toBeGreaterThanOrEqual(9);
        expect(pl.andares.length, 'porão, sótão ou andar de cima').toBeGreaterThanOrEqual(2);
        expect(pl.elevador).toBeUndefined();
        expect(new Set(pl.andares.map((a) => a.nome)).size).toBe(pl.andares.length);
        // a porta da rua dá no primeiro cômodo
        const c0 = t.comodos[0]!;
        expect(pl.porta >= c0.r[0] && pl.porta <= c0.r[2] && t.h - 2 === c0.r[3], 'a porta da rua no primeiro cômodo').toBe(true);
        const nomes = pl.andares.flatMap((a) => a.comodos.map((c) => c.nome)).join(' | ');
        if (PUBLICOS.has(id)) expect(nomes, 'o quarto ou a sala de quem cuida').toMatch(/quarto|dormitório|descanso/);
        else {
          expect(nomes).toMatch(/quarto/);
          expect(nomes).toMatch(/sala/);
        }
        expect(nomes).toMatch(/lavatório|latrina/);
      });

      it('todo chão livre de todo cômodo, em todo andar, se alcança da porta da rua', () => {
        const presos: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (const c of a.comodos)
            for (let y = c.r[1]; y <= c.r[3]; y++)
              for (let x = c.r[0]; x <= c.r[2]; x++) if (anda(s.grade[y * s.w + x]!) && !visto.has(`${k}|${x}|${y}`)) presos.push(`${c.nome} (andar ${k}) ${x},${y}`);
          for (const p of portasDoAndar(a)) if (!visto.has(`${k}|${p.x}|${p.y}`)) presos.push(`porta ${a.comodos[p.de]!.nome}/${a.comodos[p.para]!.nome} (andar ${k}) ${p.x},${p.y}`);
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
            if (/jardim|horta|pomar|quintal/i.test(c.nome) || c.aoArLivre) erros.push(`${a.nome}: ${c.nome} é jardim`);
          }
          for (const m of moveisDoAndar(a)) if (/^(arvore-fruta|oliveira|cipreste|arbusto|cerca-viva|horta|canteiro-|poco$|banho-passaros)/.test(m.tipo)) erros.push(`${a.nome}: ${m.tipo} é de jardim`);
          expect(ro.salas[ids[k]!]!.aoArLivre).toBeUndefined();
          // nenhum cômodo sem porta (todos os cômodos de um andar ligados)
          a.comodos.forEach((c, i) => {
            const temPorta = portasDoAndar(a).some((p) => p.de === i || p.para === i);
            const temEscada = (pl.escadas ?? []).some((e) => escadaNoAndar(e, k) && e.x >= c.r[0] && e.x <= c.r[2] && e.y >= c.r[1] && e.y <= c.r[3]);
            const daRua = k === 0 && i === 0;
            if (!temPorta && !temEscada && !daRua) erros.push(`${a.nome}: ${c.nome} sem porta`);
          });
        });
        expect(erros).toEqual([]);
      });

      it('um baú e um tapete por cômodo, nada repetido à toa, e chão coberto na medida', () => {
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
            for (const [t, n] of conta) if (n > 2 && !EM_FILEIRA.test(t)) erros.push(`${nome}: ${n} ${t}`);
            // os móveis dentro do cômodo (nenhum pedaço na parede)
            for (const m of doC) if (m.x < c.r[0] || m.y < c.r[1] || m.x + m.w - 1 > c.r[2] || m.y + m.h - 1 > c.r[3]) erros.push(`${nome}: ${m.tipo} em ${m.x},${m.y} sai do cômodo`);
            const area = (c.r[2] - c.r[0] + 1) * (c.r[3] - c.r[1] + 1);
            const escadas = (pl.escadas ?? []).filter((e) => escadaNoAndar(e, k) && e.x >= c.r[0] && e.x <= c.r[2] && e.y >= c.r[1] && e.y <= c.r[3]).length;
            const coberto = (doC.filter((m) => !ehDePisar(m.tipo)).reduce((n, m) => n + m.w * m.h, 0) + escadas) / area;
            if (ehCorredor(c.nome) ? coberto > 0.3 : coberto < 0.15 || coberto > 0.45) erros.push(`${nome}: ${Math.round(coberto * 100)}% do chão coberto`);
          });
          // nenhum móvel em cima do outro (fora o tapete embaixo)
          const ocupado = new Map<string, string>();
          for (const m of ms) {
            if (ehDePisar(m.tipo)) continue;
            for (let y = m.y; y < m.y + m.h; y++)
              for (let x = m.x; x < m.x + m.w; x++) {
                const ch = `${x},${y}`;
                if (ocupado.has(ch)) erros.push(`${a.nome}: ${m.tipo} em cima de ${ocupado.get(ch)} (${ch})`);
                ocupado.set(ch, m.tipo);
              }
          }
        });
        expect(erros).toEqual([]);
      });

      it('a cama e o banco têm chão livre do lado (dá para deitar e sentar)', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const s = ro.salas[ids[k]!]!;
          for (const m of moveisDoAndar(a)) {
            if (!/^(cama|catre|beliche|camas-|sofa|diva|banco|cadeira|leito)/.test(m.tipo)) continue;
            let livres = 0;
            for (let y = m.y - 1; y <= m.y + m.h; y++)
              for (let x = m.x - 1; x <= m.x + m.w; x++) {
                const dentro = x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h;
                const quina = (x === m.x - 1 || x === m.x + m.w) && (y === m.y - 1 || y === m.y + m.h);
                if (!dentro && !quina && visto.has(`${k}|${x}|${y}`) && anda(s.grade[y * s.w + x]!)) livres++;
              }
            if (livres === 0) erros.push(`${a.nome}: ${m.tipo} em ${m.x},${m.y} sem chão do lado`);
          }
        });
        expect(erros).toEqual([]);
        for (const d of [...(pl.camas ?? []), ...(pl.sentar ?? [])]) {
          const perto = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${d.andar}|${d.x + dx!}|${d.y + dy!}`));
          expect(perto, `${id}: descanso em ${d.andar},${d.x},${d.y}`).toBe(true);
        }
      });

      it('nada da história sumiu: a fala de dentro do prédio antigo, as falas novas, as camas e os assentos', () => {
        const jeito = ro.predios.find((p) => p.id === id)!.jeito;
        const antiga = OLHAR[jeito];
        const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
        if (antiga) {
          const c = daCasa.find((q) => q.id === `dentro-${id}`);
          expect(c, `dentro-${id}`).toBeTruthy();
          expect(c!.falas[0]!.texto).toBe(antiga[2]);
          const m = pl.mover?.[`dentro-${id}`];
          expect(m, `dentro-${id} com lugar certo`).toBeTruthy();
          expect([c!.andar, c!.x, c!.y]).toEqual([`sala:${ids[m!.andar]}`, m!.x, m!.y]);
          const perto = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${m!.andar}|${m!.x + dx!}|${m!.y + dy!}`));
          expect(perto, `dentro-${id} sem chegada`).toBe(true);
        }
        // nenhuma coisa da rua ficou presa num canto sem chegada
        for (const c of daCasa) {
          const k = ids.findIndex((sid) => c.andar === `sala:${sid}`);
          const perto = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${k}|${c.x + dx!}|${c.y + dy!}`));
          expect(perto, `${c.id} em ${k},${c.x},${c.y} sem chegada`).toBe(true);
        }
        expect((pl.olhar ?? []).length, 'as falas novas').toBeGreaterThanOrEqual(5);
        for (let i = 0; i < (pl.olhar ?? []).length; i++) expect(daCasa.some((c) => c.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
        // o móvel de abrir escrito à mão fica em cima de um móvel de guardar
        (pl.olhar ?? []).forEach((o, i) => {
          if (!o.abrir) return;
          const embaixo = moveisDoAndar(pl.andares[o.andar]!).find((m) => o.x >= m.x && o.x < m.x + m.w && o.y >= m.y && o.y < m.y + m.h);
          expect(embaixo && tipoDeGuardado(embaixo.tipo), `${id}: ${o.abrir.titulo} (${i}) em cima de um móvel de guardar`).toBeTruthy();
        });
        if (!PUBLICOS.has(id)) expect((pl.camas ?? []).length).toBeGreaterThanOrEqual(1);
        const texto = JSON.stringify(pl);
        expect(texto).not.toMatch(/Subura/);
        expect(texto).not.toMatch(/\p{Extended_Pictographic}/u);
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
        for (const a of PLANTAS_GRANDES_LESTE[id]!.andares)
          for (const m of moveisDoAndar(a)) {
            const ch = `${m.tipo}|${m.w}x${m.h}|${m.frente}`;
            if (vistos.has(ch) || (deixaPassar(m.tipo) && !ehDeParede(m.tipo)) || m.tipo === 'coluna-interna' || m.tipo === 'telescopio-dourado') continue; // (o telescópio dourado é o da cena do Ato 1: inclinado para a frente)
            vistos.add(ch);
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

  // as salas feitas à mão dos atos (a Cúria, o Cofre, as Celas, a Forja, a arena): continuam lá, iguais, e a
  // porta de dentro leva para elas e de volta
  for (const id of PREDIOS.filter((q) => PLANTAS_DA_HISTORIA[q]!.alas?.length)) {
    it(`${id}: a sala dos atos continua igual, e a porta de dentro vai e volta`, () => {
      const pl = PLANTAS_DA_HISTORIA[id]!;
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);
      for (const ala of pl.alas!) {
        const velha = ro.salas[ala.sala]!;
        expect(velha, ala.sala).toBeTruthy();
        expect(velha.daCasa).toBe(ids[0]);
        // a porta de dentro fica onde se chega andando da rua
        expect(visto.has(`${ala.andar}|${ala.x}|${ala.y}`), `${id}: a porta da ${ala.sala}`).toBe(true);
        const s0: EstadoRoma = { ...novaRoma(ro), andar: `sala:${ids[ala.andar]}`, x: ala.x + 0.5, y: ala.y + 0.5, dir: 'cima' };
        expect(naSaida(ro, s0)).toBe(true);
        const dentro = sairDaSala(ro, s0);
        expect(dentro.andar).toBe(`sala:${ala.sala}`);
        expect([Math.floor(dentro.x), Math.floor(dentro.y)]).toEqual(velha.entrada);
        // saindo da sala pela porta de baixo, volta para a frente da porta de dentro (e não para a rua)
        let sx = -1;
        let sy = -1;
        for (let y = 0; y < velha.h; y++) for (let x = 0; x < velha.w; x++) if (velha.grade[y * velha.w + x] === SALA.SAIDA) [sx, sy] = [x, y];
        const s1: EstadoRoma = { ...dentro, x: sx + 0.5, y: sy + 0.5 };
        expect(naSaida(ro, s1)).toBe(true);
        const fora = sairDaSala(ro, s1);
        expect(fora.andar).toBe(`sala:${ids[ala.andar]}`);
        expect(Math.hypot(fora.x - ala.x - 0.5, fora.y - ala.y - 0.5)).toBeLessThan(1.5);
        expect(naSaida(ro, fora)).toBe(false);
        // no mapa, a sala aparece como um andar do prédio (com o nome dela no botão)
        const andares = andaresDoPredio(ro, ala.sala).map((a) => a.id);
        expect(andares).toEqual(expect.arrayContaining([...ids, ala.sala]));
        expect(andaresDoPredio(ro, ids[0]!).map((a) => a.id)).toContain(ala.sala);
      }
    });
  }
});
