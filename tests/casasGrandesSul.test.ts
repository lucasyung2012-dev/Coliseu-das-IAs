import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS_GRANDES_SUL } from '@/game/roma/plantasGrandesSul';
import { PLANTAS_SUL } from '@/game/roma/plantasSul';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { escadaNoAndar, lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar, tipoDeGuardado } from '@/game/roma/tamanhoMovel';
import { livrosDaEstante } from '@/game/roma/livrosDaEstante';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * AS CASAS GRANDES DO SUL (10/12/2026, o Lucas: "todas as casas diferentes", "bem gigante e bem detalhada").
 * As catorze casas do Palatino e da rua das Termas no jeito da casa da Lívia (o protótipo aprovado): o lugar de
 * trabalho grande na frente e a casa do dono atrás ou em cima (quarto, cozinha, sala de comer, latrina,
 * depósito). As regras que vieram dos testes do Lucas, para cada uma:
 * - corredor com 3 de largura, porta com 2 (3 nas do salão principal e do corredor), cômodo com 6 de chão;
 * - o que parece que dá para passar dá para passar; todo chão livre se alcança da porta da rua;
 * - nenhum móvel encostado em outro só pela quina; o 3D do móvel tem o tamanho da pegada;
 * - um baú só por cômodo, um tapete só, nada repetido demais (fora o que é do ofício: as camas do
 *   dormitório, as macas, os nichos do vestiário);
 * - nada da história sumiu (as falas, o que tem dentro, a cama, o assento e a coisa do prédio).
 */
const ro = criarRoma();
const IDS = Object.keys(PLANTAS_GRANDES_SUL);
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
/** O que pode repetir no mesmo cômodo (mais de duas vezes): é do ofício do lugar. */
const REPETE = /^(banco|cadeira|coluna-interna|caixas-velhas|barris-vinho|beliche|catre-guarda|cama-massagem|cama-hospedaria|nichos-vestiario|bancos-alunos|relogio-agua|gaiola-grande|poleiro|vasos-mudas|tambores-musica|harpa|banco-vestiario|mesa-taverna|leito-mesa|anforas-vinho|anforas-garum|barril|pedras-quentes|banco-suor|vaso-grande|lamparina-pendurada|afresco|castical|ninho-palha|secador-ramos|cabide-velas|prateleira-vidrinhos|vaso-girassol|vaso-oliveira)$/;

function alcance(pl: Planta, ids: string[]) {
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

describe('as casas grandes do sul', () => {
  it('são as catorze, registradas no lugar das plantas antigas', () => {
    expect(IDS.sort()).toEqual(
      ['casa-sibila', 'viveiro', 'escola-musica', 'afrescos', 'cozinha-palacio', 'guarita', 'jardineiro', 'velas', 'ex-votos', 'termas-palatino', 'vestiario-termas', 'oleos-flavia', 'massagem-ticio', 'taberna-vapor'].sort(),
    );
    for (const id of IDS) expect(PLANTAS[id], id).toBe(PLANTAS_GRANDES_SUL[id]);
  });

  for (const id of IDS) {
    const pl = PLANTAS_GRANDES_SUL[id]!;
    const ids = idsDe(id, pl);
    describe(id, () => {
      it('grande de verdade: muitos cômodos, térreo grande, e a casa com cozinha, quarto e latrina', () => {
        const a0 = pl.andares[0]!;
        expect(a0.w * a0.h, 'o térreo').toBeGreaterThanOrEqual(1000);
        const nomes = pl.andares.flatMap((a) => a.comodos.map((c) => c.nome)).join(' | ');
        expect(pl.andares.flatMap((a) => a.comodos).length, nomes).toBeGreaterThanOrEqual(10);
        expect(nomes).toMatch(/cozinha|copa/);
        expect(nomes).toMatch(/quarto|dormitório/);
        expect(nomes).toMatch(/latrina|lavatório/);
        // sem elevador (escada, só nas ínsulas tem elevador) e sem jardim dentro (o Lucas: jardim só onde a
        // cidade tem espaço de verdade atrás do prédio; aqui não tem)
        expect(pl.elevador).toBeUndefined();
        for (const a of pl.andares) for (const c of a.comodos) {
          expect(c.nome).not.toMatch(/jardim/i);
          expect(c.aoArLivre).toBeFalsy();
        }
      });

      it('todo chão livre de todo cômodo, em todo andar, se alcança da porta da rua', () => {
        const visto = alcance(pl, ids);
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
            if (s.grade[atras[1]! * s.w + atras[0]!] !== SALA.PAREDE) erros.push(`${m.tipo} em ${m.x},${m.y} (andar ${k}) no meio do cômodo`);
          }
        });
        expect(erros).toEqual([]);
      });

      it('corredor com 3, portas com 2 (3 nas principais) e cômodos com 6 de chão', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const portas = portasDoAndar(a);
          const principais = new Set(a.portasPrincipais ?? []);
          const pares = new Map<string, number>();
          for (const p of portas) pares.set(`${p.de}-${p.para}`, (pares.get(`${p.de}-${p.para}`) ?? 0) + 1);
          for (const [par, n] of pares) {
            const [i, j] = par.split('-').map(Number) as [number, number];
            const quer = principais.has(i) || principais.has(j) ? 3 : 2;
            if (n < quer) erros.push(`${a.nome}: a porta ${a.comodos[i]!.nome} / ${a.comodos[j]!.nome} com ${n}`);
          }
          for (const c of a.comodos) {
            const menor = Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1;
            if (menor < (/corredor/.test(c.nome) ? 3 : 6)) erros.push(`${a.nome} (andar ${k}): ${c.nome} com ${menor} de largura`);
          }
          // nenhum cômodo solto (sem porta nenhuma, fora o que tem a escada)
          a.comodos.forEach((c, ci) => {
            const temEscada = (pl.escadas ?? []).some((e) => escadaNoAndar(e, k) && e.x >= c.r[0] && e.x <= c.r[2] && e.y >= c.r[1] && e.y <= c.r[3]);
            if (!temEscada && !portas.some((p) => p.de === ci || p.para === ci) && !(k === 0 && ci === 0)) erros.push(`${a.nome}: ${c.nome} sem porta`);
          });
        });
        expect(erros).toEqual([]);
      });

      it('um baú por cômodo, um tapete, nada repetido demais, e de 15% a 45% do chão com móvel', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const ms = moveisDoAndar(a);
          a.comodos.forEach((c, ci) => {
            const aqui = ms.filter((m) => m.comodo === ci);
            const baus = aqui.filter((m) => tipoDeGuardado(m.tipo) === 'bau');
            if (baus.length > 1) erros.push(`${c.nome} (andar ${k}): ${baus.map((m) => m.tipo).join(', ')}`);
            if (aqui.filter((m) => ehDePisar(m.tipo)).length > 1) erros.push(`${c.nome} (andar ${k}): mais de um tapete`);
            const conta = new Map<string, number>();
            for (const m of aqui) if (!ehDePisar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
            for (const [t, n] of conta) if (n > (REPETE.test(t) ? 6 : 2)) erros.push(`${c.nome} (andar ${k}): ${n} ${t}`);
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
              // (o pendurado lá no alto, como a lamparina, não tem nada na altura de quem anda: tudo bem)
              if (b.isEmpty()) {
                if (ehDeParede(m.tipo)) continue;
                erros.push(`${ch}: nada na altura de quem anda`);
                continue;
              }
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

      it('nada da história sumiu: as falas no mesmo número, o que tem dentro, a cama, o assento e a coisa do prédio', () => {
        const antiga = PLANTAS_SUL[id]!;
        const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
        (antiga.olhar ?? []).forEach((o, i) => {
          const nova = pl.olhar![i]!;
          expect(nova.texto, `${id}: a fala ${i}`).toBe(o.texto);
          expect(nova.andar, `${id}: a fala ${i} no mesmo andar`).toBe(o.andar);
          expect(Boolean(nova.escondida), `${id}: a fala ${i} escondida`).toBe(Boolean(o.escondida));
          expect(JSON.stringify(nova.abrir ?? null), `${id}: o que tem dentro (${i})`).toBe(JSON.stringify(o.abrir ?? null));
        });
        for (let i = 0; i < (pl.olhar ?? []).length; i++) expect(daCasa.some((c) => c.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
        expect(pl.camas?.length).toBeGreaterThanOrEqual(1);
        expect(pl.sentar?.length).toBeGreaterThanOrEqual(1);
        expect(Object.keys(pl.mover ?? {})).toEqual(Object.keys(antiga.mover ?? {}));
        for (const [cid, m] of Object.entries(pl.mover ?? {})) {
          const c = daCasa.find((q) => q.id === cid);
          expect(c?.andar, cid).toBe(`sala:${ids[m.andar]}`);
        }
        // o que estava escrito em cima de um móvel de guardar continua em cima de um igual
        (antiga.olhar ?? []).forEach((o, i) => {
          if (!o.abrir) return;
          const tipoDe = (p: Planta, k: number, x: number, y: number) => moveisDoAndar(p.andares[k]!).find((m) => x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h)?.tipo;
          const nova = pl.olhar![i]!;
          expect(tipoDe(pl, nova.andar, nova.x, nova.y), `${id}: o móvel de ${o.abrir.titulo}`).toBe(tipoDe(antiga, o.andar, o.x, o.y));
        });
        const tudo = JSON.stringify(pl);
        expect(tudo).not.toMatch(/Subura|cortina/i);
        expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
      });
    });
  }

  it('a casa da Sibila é especial: os livros escritos à mão, o porão escondido e a escada do meio que sobe e desce', () => {
    const pl = PLANTAS_GRANDES_SUL['casa-sibila']!;
    expect(pl.estantes?.length).toBeGreaterThanOrEqual(3);
    const ids = idsDe('casa-sibila', pl);
    const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`) && c.guardado?.tipo === 'estante');
    const titulos = daCasa.flatMap((c) => livrosDaEstante(c.guardado!).map((l) => l.titulo));
    for (const e of pl.estantes!) for (const p of e.livros) for (const l of p) expect(titulos, l.titulo).toContain(l.titulo);
    expect(pl.andares.some((a) => (a.nivel ?? 0) < 0)).toBe(true);
    expect(ro.salas['casa-casa-sibila-1']!.moveis.find((m) => m.escada)?.escada).toBe('ambos');
  });
});
