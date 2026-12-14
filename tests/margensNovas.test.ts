import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { ERROS_MARGENS_NOVAS as ERROS_RECANTOS, PLANTAS_MARGENS as PLANTAS_RECANTOS } from '@/game/roma/plantasMargens';
import { COISAS_MARGENS_NOVAS, ENFEITES_MOVIDOS, PESSOAS_MARGENS_NOVAS, PREDIOS_MARGENS_NOVOS } from '@/game/roma/margensNovas';
import { PAGINAS, PAO, VAZIO, tarefaComCoisa, tarefaComPessoa, type EstadoTarefas } from '@/game/roma/tarefas';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { LARGURA, RUA, SALA, baseDe, ruaSolida } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDePisar, ehDeParede, tipoDeGuardado } from '@/game/roma/tamanhoMovel';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * A BEIRA DO RIO E DO MAR (14/12/2026, o Lucas: "Todos têm que ficar com 10"): a vila do Pesqueiro, as casas da
 * Margem Velha e as de Óstia. Cada casa abre da rua, com a sua planta, nas mesmas regras das casas dos recantos
 * (tests/casasRecantos.test.ts). E mais: as pessoas novas estão na rua, os enfeites que mudaram de lugar
 * continuam com o mesmo id, e os pedidos da beira do rio (tarefas.ts) andam do começo ao fim.
 */
const ro = criarRoma();
const CASAS = PREDIOS_MARGENS_NOVOS.map((p) => p.id);
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
const ehCorredor = (nome: string) => /corredor/.test(nome);
/** O que pode aparecer mais de duas vezes no mesmo cômodo (os lugares de sentar e as coisas do ofício em fila). */
const REPETE = /^(banco|cadeira|banco-comprido|banco-banho|cama-palha|cama-crianca|sacos-grao|barris-vinho|caixas-velhas|varal-roupa|rolos-corda|barril|feixes-vime|cestos-empilhados|colchoes-empilhados|cesto-uvas|vasos-mudas|jarros-oleo|anforas-pontudas|sinos-bronze|tabuas-empilhadas|feno|sacos-farinha|caixote-livros|vasos-secando|relogio-de-sol|cavalete-pintor)$/;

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

/** Até onde se chega andando pela rua, saindo do começo do jogo. */
function alcanceDaRua() {
  const rua = ro.grades.rua;
  const W = LARGURA;
  const H = rua.length / W;
  const chega = new Uint8Array(W * H);
  const [x0, y0] = ro.inicio;
  const fila = [y0 * W + x0];
  chega[fila[0]!] = 1;
  while (fila.length) {
    const q = fila.pop()!;
    const x = q % W;
    const y = (q / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (chega[j] || ruaSolida(rua[j]!)) continue;
      chega[j] = 1;
      fila.push(j);
    }
  }
  return (x: number, y: number) => chega[y * W + x] === 1;
}

describe('as casas novas da beira do rio e do mar', () => {
  it('são as vinte e cinco, e são elas que valem na cidade', () => {
    expect(CASAS.length).toBe(25);
    expect(Object.keys(PLANTAS_RECANTOS).sort()).toEqual([...CASAS].sort());
    for (const id of CASAS) expect(PLANTAS[id], id).toBe(PLANTAS_RECANTOS[id]);
  });

  it('o montador das plantas não achou nada de errado', () => {
    expect(ERROS_RECANTOS).toEqual([]);
  });

  it('cada uma com uma planta diferente (nenhum térreo repete o desenho de outro)', () => {
    const desenhos = CASAS.filter((id) => PLANTAS_RECANTOS[id]).map((id) => PLANTAS_RECANTOS[id]!.andares[0]!.comodos.map((c) => c.r.join(',')).join('|'));
    expect(new Set(desenhos).size).toBe(desenhos.length);
  });

  it('cada porta abre da rua: o prédio vira de porta, e a frente da porta é rua onde se chega andando', () => {
    const chega = alcanceDaRua();
    const W = LARGURA;
    for (const id of CASAS) {
      const p = ro.predios.find((q) => q.id === id)!;
      expect(p, id).toBeTruthy();
      expect(p.tipo, id).toBe('grande');
      expect(p.sala, id).toBe(`casa-${id}`);
      const [x, y] = [p.porta!, baseDe(p)];
      expect(ruaSolida(ro.grades.rua[y * W + x]!), `${id}: a frente da porta (${x},${y}) é de andar`).toBe(false);
      expect(ro.grades.rua[y * W + x], `${id}: a frente da porta não é névoa`).not.toBe(RUA.FORA);
      expect(chega(x, y), `${id}: chega-se andando na frente da porta (${x},${y})`).toBe(true);
    }
  });

  it('a porta da rua não diz mais que está fechada', () => {
    for (const id of CASAS) expect(ro.predios.find((p) => p.id === id)!.fechada, id).toBeUndefined();
  });

  for (const id of CASAS.filter((c) => PLANTAS_RECANTOS[c])) {
    const pl = PLANTAS_RECANTOS[id]!;
    const ids = idsDe(id, pl);
    describe(id, () => {
      it('uma casa de verdade: grande por dentro, o ofício na frente e a casa atrás', () => {
        const a = pl.andares[0]!;
        expect(a.w, 'a largura').toBeGreaterThanOrEqual(30);
        expect(a.h, 'a fundura').toBeGreaterThanOrEqual(24);
        expect(a.w * a.h, 'o térreo grande').toBeGreaterThanOrEqual(780);
        expect(a.comodos.length, 'cômodos no térreo').toBeGreaterThanOrEqual(7);
        const nomes = pl.andares.flatMap((an) => an.comodos.map((c) => c.nome)).join(' | ');
        expect(nomes).toMatch(/quarto/);
        expect(nomes).toMatch(/cozinha/);
        expect(nomes).toMatch(/sala/);
        expect(nomes).toMatch(/lavatório|latrina/);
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

      it('sem jardim dentro de casa, e sem livro na oficina nem na loja', () => {
        for (const a of pl.andares)
          for (const c of a.comodos) {
            expect(c.nome).not.toMatch(/jardim|horta|quintal|pomar/i);
            expect(c.aoArLivre).toBeFalsy();
          }
        for (const sid of ids) expect(ro.salas[sid]!.aoArLivre).toBeUndefined();
        pl.andares.forEach((a) => {
          for (const m of moveisDoAndar(a)) {
            const nome = a.comodos[m.comodo]!.nome;
            if (/oficina|loja|banca|fundição|cordoaria|ateliê/.test(nome)) expect(tipoDeGuardado(m.tipo) === 'estante' || /livro|rolos-pergaminho|pilha-rolos/.test(m.tipo), `${nome}: ${m.tipo}`).toBe(false);
          }
        });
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
          if (k === 0) expect(principais.size, 'o cômodo da frente é principal').toBeGreaterThan(0);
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

      it('a cama e o assento têm chão livre na frente', () => {
        const s = ro.salas[ids[pl.camas![0]!.andar]!]!;
        const livre = (x: number, y: number) => anda(s.grade[y * s.w + x]!);
        const c = pl.camas![0]!;
        expect([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => livre(c.x + dx!, c.y + dy!)), 'a cama').toBe(true);
        const a = pl.sentar![0]!;
        const sa = ro.salas[ids[a.andar]!]!;
        expect(anda(sa.grade[(a.y + 1) * sa.w + a.x]!), 'na frente do assento').toBe(true);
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

      it('quem mora nela: as falas de olhar, a cama e o assento, onde se chega', () => {
        const visto = alcance(id, pl);
        const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
        const perto = (k: number, x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${k}|${x + dx!}|${y + dy!}`));
        (pl.olhar ?? []).forEach((o, i) => {
          expect(daCasa.some((c) => c.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
          expect(perto(o.andar, o.x, o.y), `${id}: fala ${i} sem chegada`).toBe(true);
        });
        const falas = (pl.olhar ?? []).filter((o) => o.texto);
        expect(falas.length, 'falas de olhar').toBeGreaterThanOrEqual(3);
        expect(falas.length, 'falas de olhar').toBeLessThanOrEqual(5);
        expect(ro.descansos.some((d) => d.id === `cama-${id}-0` && d.andar?.startsWith(`sala:casa-${id}`))).toBe(true);
        expect(ro.descansos.some((d) => d.id === `sentar-${id}-0` && d.andar?.startsWith(`sala:casa-${id}`))).toBe(true);
        const tudo = JSON.stringify(pl);
        expect(tudo).not.toMatch(/Subura/i);
        expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
      });
    });
  }

  it('as pessoas novas estão na rua, cada uma com o seu desenho, e as coisas novas também', () => {
    for (const p of PESSOAS_MARGENS_NOVAS) {
      const q = ro.pessoas.find((k) => k.id === p.id);
      expect(q, p.id).toBeTruthy();
      expect(q!.visual, p.id).toBeDefined();
      expect(q!.falas.length, p.id).toBeGreaterThanOrEqual(2);
    }
    for (const c of COISAS_MARGENS_NOVAS) expect(ro.coisas.some((k) => k.id === c.id), c.id).toBe(true);
    const tudo = JSON.stringify([PESSOAS_MARGENS_NOVAS, COISAS_MARGENS_NOVAS, PREDIOS_MARGENS_NOVOS]);
    expect(tudo).not.toMatch(/Subura/i);
    expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('os enfeites que mudaram de lugar continuam com o mesmo id, no lugar novo', () => {
    for (const [id, [x, y]] of Object.entries(ENFEITES_MOVIDOS)) {
      const e = ro.enfeites.find((k) => k.id === id);
      expect(e, id).toBeTruthy();
      expect([e!.x, e!.y], id).toEqual([x, y]);
    }
  });

  it('as páginas do rio: o Lino pede, as três páginas se acham, e o Lino agradece', () => {
    let e: EstadoTarefas = VAZIO;
    // antes do pedido, a página é só uma coisa estranha (fala o de sempre)
    expect(tarefaComCoisa(e, 'tarefa-pagina-juncos')).toBeNull();
    const pede = tarefaComPessoa(e, 'lino')!;
    expect(pede.e.pedidas).toContain(PAGINAS);
    e = pede.e;
    expect(tarefaComPessoa(e, 'lino')!.fechou).toBeFalsy();
    for (const id of ['tarefa-pagina-juncos', 'tarefa-pagina-moinho', 'tarefa-pagina-molhe']) {
      expect(ro.coisas.some((c) => c.id === id), id).toBe(true);
      e = tarefaComCoisa(e, id)!.e;
      expect(tarefaComCoisa(e, id)!.e, 'a mesma página não conta duas vezes').toEqual(e);
    }
    const fecha = tarefaComPessoa(e, 'lino')!;
    expect(fecha.fechou).toBe(true);
    expect(fecha.e.feitas).toContain(PAGINAS);
    // depois de feito, o Lino volta a falar o de sempre
    expect(tarefaComPessoa(fecha.e, 'lino')).toBeNull();
    expect(tarefaComCoisa(fecha.e, 'tarefa-pagina-juncos')).toBeNull();
  });

  it('o pão das três estrelas: a Túlia pede, o faroleiro recebe, a Túlia fecha', () => {
    let e: EstadoTarefas = VAZIO;
    expect(tarefaComPessoa(e, 'aurelio'), 'sem o pedido, o faroleiro fala o de sempre').toBeNull();
    e = tarefaComPessoa(e, 'tulia')!.e;
    expect(e.pedidas).toContain(PAO);
    expect(tarefaComPessoa(e, 'tulia')!.fechou).toBeFalsy();
    e = tarefaComPessoa(e, 'aurelio')!.e;
    expect(e.passos).toContain('pao-entregue');
    expect(tarefaComPessoa(e, 'aurelio')).toBeNull();
    const fecha = tarefaComPessoa(e, 'tulia')!;
    expect(fecha.fechou).toBe(true);
    expect(tarefaComPessoa(fecha.e, 'tulia')).toBeNull();
    for (const id of ['tulia', 'aurelio', 'lino']) expect(ro.pessoas.some((p) => p.id === id), id).toBe(true);
  });
});
