import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS_GRANDES_MAQUINAS } from '@/game/roma/plantasGrandesMaquinas';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { OLHAR_MAQUINAS } from '@/game/roma/maquinas';
import { OLHAR_CAMPO_NORTE } from '@/game/roma/campoNorte';
import { OLHAR_CAMPO } from '@/game/roma/campoMarte';
import { lancesDaEscada, moveisDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { portasDaSala } from '@/game/roma/mapaDaCasa';
import { SALA } from '@/game/roma/romaNova';
import { NUM_FRENTE, deixaPassar, ehDeParede, ehDePisar, tipoDeGuardado } from '@/game/roma/tamanhoMovel';
import { DONOS } from '@/game/roma/objetosDaHistoria';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * AS CASAS GRANDES DO BAIRRO DAS MÁQUINAS E DO CAMPO DE MARTE (10/12/2026): os dezesseis prédios que ainda
 * tinham o lado de dentro antigo (um cômodo só) ganham planta grande, do jeito da casa da Lívia e das casas
 * grandes da Baixada. As mesmas regras que o Lucas tirou testando a casa da Lívia, para cada uma:
 * - grande e cheia de cômodos (as casas com quarto, cozinha, sala e lavatório), com porão ou andar de cima;
 * - todo chão livre se alcança da porta da rua, em todo andar; nenhum vão em diagonal entre dois móveis;
 * - o 3D de cada móvel tem o tamanho da pegada que bate; o que é pendurado fica encostado numa parede;
 * - corredor com 3 de largura, portas de 2 (3 no corredor e no salão da frente), cômodo com pelo menos 6;
 * - um baú e um tapete por cômodo, nada repetido à toa, chão coberto na medida, sem jardim dentro de casa;
 * - estante de livros só onde se lê (nada de livro na oficina), e as casas dos livros com estantes escritas;
 * - nada da história sumiu (a fala antiga de cada prédio, a caixa de imagens do Herão, a casa da Dédala).
 */
const ro = criarRoma();
const CASAS = Object.entries(PLANTAS_GRANDES_MAQUINAS);
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
/** O cômodo de passar (corredor, galeria): 3 de largura em vez de 6. */
const ehCorredor = (nome: string) => /corredor|galeria/i.test(nome);
/** As coisas do ofício que vêm em fileira de verdade. */
const EM_FILEIRA = /^(banco|banco-comprido|cadeira|mascaras-na-parede|relogios-na-parede|peles-na-parede|estante-copias|mesa-copista|banco-templo|caixas-velhas|nicho-deus|coluna-salao|bancos-alunos-ret|mesa-copiar|peles-esticadas|tina-cal|boneco-corda|pilha-sucata|relogios-parede|clepsidra-grande|estante-salvos|estante-alta|estante-tabuinhas|moldes-areia|maquina-coberta|figurinos|cama|catre|beliche|banco-panteao|mascaras-parede|janela-arco|carteira-dupla|caixote-livros)$/;
/** Os públicos: o Panteão e a escola (os outros são casa-loja, com a casa do dono). */
const PUBLICOS = new Set(['panteao', 'escola-retorica']);
/** As casas dos livros: estantes escritas à mão. */
const DE_LIVROS = ['copistas', 'encadernador', 'livros-salvos', 'casa-bibliotecaria', 'escola-retorica'];
/** Onde não se guarda livro (oficina, forja...). */
const OFICIO_SUJO = /oficina|fundi|fornalha|moldes|sucata|ferro|forja|tinas|raspar|eixo|roda grande|caldeira|depósito das peças|pátio/i;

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

describe('as casas grandes do Bairro das Máquinas e do Campo de Marte', () => {
  it('são as dezesseis, e são elas que valem na cidade', () => {
    expect(CASAS.map(([id]) => id).sort()).toEqual(
      ['copistas', 'pergaminheiro', 'panteao', 'escola-retorica', 'casa-atores', 'loja-mascaras', 'encadernador', 'livros-salvos', 'casa-bibliotecaria', 'casa-escrivao', 'oficina-engrenagens', 'fundicao', 'relojoeiro', 'casa-automatos', 'ferro-velho', 'oficina-lacrada'].sort(),
    );
    for (const [id, pl] of CASAS) {
      expect(PLANTAS[id], id).toBe(pl);
      expect(ro.predios.find((p) => p.id === id)?.tipo, id).toBe('grande');
    }
  });

  it('cada casa é diferente das outras (nenhum térreo com o mesmo tamanho e os mesmos cômodos)', () => {
    const jeitos = CASAS.map(([, pl]) => pl.andares[0]!.comodos.map((c) => c.r.join(',')).join('|'));
    expect(new Set(jeitos).size).toBe(CASAS.length);
    const nomes = CASAS.map(([, pl]) => pl.andares[0]!.comodos.map((c) => c.nome).sort().join('|'));
    expect(new Set(nomes).size).toBe(CASAS.length);
  });

  for (const [id, pl] of CASAS) {
    describe(id, () => {
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);

      it('é grande e cheia de cômodos, com porão ou andar de cima (escada, não elevador)', () => {
        const t = pl.andares[0]!;
        expect(t.w * t.h, 'o térreo').toBeGreaterThanOrEqual(1250);
        expect(t.comodos.length).toBeGreaterThanOrEqual(9);
        expect(pl.andares.length, 'porão ou andar de cima').toBeGreaterThanOrEqual(2);
        expect(new Set(pl.andares.map((a) => a.nome)).size).toBe(pl.andares.length);
        expect(pl.elevador).toBeUndefined();
        const nomes = pl.andares.flatMap((a) => a.comodos.map((c) => c.nome)).join(' | ');
        expect(nomes).toMatch(/quarto/);
        expect(nomes).toMatch(/cozinha/);
        expect(nomes).toMatch(/sala/);
        expect(nomes).toMatch(/lavatório|latrina/);
        if (!PUBLICOS.has(id)) expect(nomes, 'a casa do dono: a sala de jantar ou de comer').toMatch(/jantar|refeitório|copa/);
        // a porta da rua dá no primeiro cômodo (a loja, a oficina, o vestíbulo)
        const c0 = t.comodos[0]!;
        expect(pl.porta >= c0.r[0] && pl.porta <= c0.r[2] && t.h - 2 === c0.r[3], 'a porta da rua no primeiro cômodo').toBe(true);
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
          if (principais.size > 0) expect(an.larguraPrincipal ?? 0, `${an.nome}: as portas principais`).toBeGreaterThanOrEqual(3);
          expect(an.larguraDasPortas ?? 1, `${an.nome}: as portas`).toBeGreaterThanOrEqual(2);
          const s = ro.salas[ids[k]!]!;
          for (const p of portasDoAndar(an)) expect(anda(s.grade[p.y * s.w + p.x]!), `${an.nome}: porta em ${p.x},${p.y}`).toBe(true);
          for (const c of an.comodos) expect(Math.min(c.r[2] - c.r[0], c.r[3] - c.r[1]) + 1, `${an.nome}: ${c.nome}`).toBeGreaterThanOrEqual(ehCorredor(c.nome) ? 3 : 6);
          const de3 = [...pares].filter(([, n]) => n >= 3).length;
          expect(portasDaSala(s).filter((p) => p.n === 3).length, `${an.nome}: as portas de 3 no mapa`).toBeGreaterThanOrEqual(Math.ceil(de3 / 2));
        });
      });

      it('um baú e um tapete por cômodo, nada repetido à toa, e chão coberto na medida', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          const ms = moveisDoAndar(a);
          a.comodos.forEach((c, ci) => {
            const daqui = ms.filter((m) => m.comodo === ci);
            const baus = daqui.filter((m) => /^bau/.test(m.tipo));
            if (baus.length > 1) erros.push(`${c.nome} (andar ${k}): ${baus.length} baús`);
            if (daqui.filter((m) => ehDePisar(m.tipo)).length > 1) erros.push(`${c.nome} (andar ${k}): mais de um tapete`);
            const conta = new Map<string, number>();
            for (const m of daqui) if (!deixaPassar(m.tipo)) conta.set(m.tipo, (conta.get(m.tipo) ?? 0) + 1);
            for (const [t, n] of conta) if (n > 2 && !EM_FILEIRA.test(t)) erros.push(`${c.nome} (andar ${k}): ${n} ${t}`);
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

      it('estante de livros só onde se lê: nada de livro na oficina', () => {
        const erros: string[] = [];
        pl.andares.forEach((a, k) => {
          for (const m of moveisDoAndar(a)) {
            const c = a.comodos[m.comodo]!.nome;
            if (tipoDeGuardado(m.tipo) === 'estante' && OFICIO_SUJO.test(c)) erros.push(`${m.tipo} em "${c}" (andar ${k})`);
          }
        });
        expect(erros).toEqual([]);
        // as estantes escritas ficam em cima de uma estante de verdade, e a coisa de abrir mostra os livros
        for (const e of pl.estantes ?? []) {
          const m = moveisDoAndar(pl.andares[e.andar]!).find((q) => q.x === e.x && q.y === e.y);
          expect(m && tipoDeGuardado(m.tipo), `estante escrita em ${e.andar},${e.x},${e.y}`).toBe('estante');
          const c = ro.coisas.find((q) => q.id === `guardado-${id}-${e.andar}-${e.x}-${e.y}`);
          expect(c?.guardado?.partes.flatMap((p) => p.livros ?? []).map((l) => l.id), `${id}: a estante ${e.titulo}`).toEqual(e.livros.flat().map((l) => l.id));
        }
        if (DE_LIVROS.includes(id)) expect((pl.estantes ?? []).length, `${id}: as estantes escritas à mão`).toBeGreaterThanOrEqual(2);
      });

      it('nada da história sumiu: a fala antiga, as coisas que moravam dentro, a cama e as falas novas', () => {
        const daCasa = ro.coisas.filter((c) => ids.some((sid) => c.andar === `sala:${sid}`));
        // a fala antiga do prédio (o lado de dentro de um cômodo só) continua, igual, no lugar que a planta diz
        const p = ro.predios.find((q) => q.id === id)!;
        const antiga = { ...OLHAR_CAMPO, ...OLHAR_CAMPO_NORTE, ...OLHAR_MAQUINAS }[p.jeito];
        expect(antiga, `${id}: tinha fala antiga`).toBeTruthy();
        const c = daCasa.find((q) => q.id === `dentro-${id}`);
        expect(c?.falas[0]?.texto, `${id}: a fala antiga`).toBe(antiga![2]);
        expect(pl.mover?.[`dentro-${id}`], `${id}: a fala antiga num lugar escolhido`).toBeTruthy();
        for (const [cid, m] of Object.entries(pl.mover ?? {})) {
          const q = daCasa.find((k) => k.id === cid);
          expect(q, cid).toBeTruthy();
          expect([q!.andar, q!.x, q!.y], cid).toEqual([`sala:${ids[m.andar]}`, m.x, m.y]);
          const perto = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${m.andar}|${m.x + dx!}|${m.y + dy!}`));
          expect(perto, `${cid}: onde se chega`).toBe(true);
        }
        expect((pl.camas ?? []).length).toBeGreaterThanOrEqual(1);
        expect(ro.descansos.some((d) => d.id === `cama-${id}-0` && d.andar === `sala:${ids[pl.camas![0]!.andar]}`)).toBe(true);
        expect((pl.olhar ?? []).length, `${id}: falas novas`).toBeGreaterThanOrEqual(4);
        for (let i = 0; i < (pl.olhar ?? []).length; i++) expect(daCasa.some((q) => q.id === `planta-${id}-${i}`), `planta-${id}-${i}`).toBe(true);
        (pl.olhar ?? []).forEach((o, i) => {
          if (!o.abrir) return;
          const embaixo = moveisDoAndar(pl.andares[o.andar]!).find((m) => o.x >= m.x && o.x < m.x + m.w && o.y >= m.y && o.y < m.y + m.h);
          expect(embaixo && tipoDeGuardado(embaixo.tipo), `${id}: ${o.abrir.titulo} (${i}) em cima de um móvel de guardar`).toBeTruthy();
        });
        const texto = JSON.stringify(pl);
        expect(texto).not.toMatch(/Subura/);
        expect(texto).not.toMatch(/\p{Extended_Pictographic}/u);
      });
    });
  }

  it('a caixa de imagens do Herão continua ligando, em cima da caixa dela, na casa dos bonecos', () => {
    const pl = PLANTAS_GRANDES_MAQUINAS['casa-automatos']!;
    const c = ro.coisas.find((q) => q.id === 'caixa-imagens')!;
    expect(c.caixaImagens).toBe(true);
    expect(c.andar.startsWith('sala:casa-casa-automatos')).toBe(true);
    const k = pl.mover!['caixa-imagens']!.andar;
    expect(moveisDoAndar(pl.andares[k]!).some((m) => m.tipo === 'caixa-imagens' && c.x >= m.x && c.x < m.x + m.w && c.y >= m.y && c.y < m.y + m.h)).toBe(true);
  });

  it('a oficina da Dédala é a casa dela (o que tem lá dentro é dela) e guarda o lugar vazio da engrenagem número 1', () => {
    expect(DONOS.dedala.casas).toContain('oficina-engrenagens');
    const pl = PLANTAS_GRANDES_MAQUINAS['oficina-engrenagens']!;
    expect(moveisDoAndar(pl.andares[0]!).some((m) => m.tipo === 'quadro-engrenagens')).toBe(true);
    expect(JSON.stringify(pl.olhar)).toMatch(/gancho está vazio/);
  });
});
