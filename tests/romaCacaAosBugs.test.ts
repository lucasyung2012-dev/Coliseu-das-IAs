import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { ALTURA, CAMA_DE, CIMA, FACHADA, LARGURA, RUA, SALA, baseDe, ehSala, ladrilho, livreRoma, solido, tamanhoDo, topoDe, type Andar } from '@/game/roma/romaNova';
import { PARADAS } from '@/game/roma/barco';
import { BAIRROS } from '@/features/roma/MapaRoma';
import { oQueTem } from '@/features/roma/arredores3d';
import { caixaDoEnfeite } from '@/features/roma/desenhoRoma';
import { noTelhado } from '@/features/roma/telhado3d';
import { alturaDoChao } from '@/features/roma/relevo';

/**
 * A CAÇA AOS BUGS, BAIRRO POR BAIRRO (10/12/2026, o Lucas: "barreiras invisíveis, sobreposições, Coliseu, Ludus,
 * rio"). Uma varredura da Roma inteira, de todos os andares, que pega as famílias de bug que já apareceram:
 * - BARREIRA INVISÍVEL: um quadradinho que não deixa passar, encostado no caminho, sem nada em pé desenhado nele;
 * - ATRAVESSAR AS COISAS: um enfeite em pé (barco, banca, barril, árvore) num chão de andar;
 * - LUGAR SEM CHEGADA: chão de andar (rua, telhado, esgoto ou sala) que não se alcança do começo;
 * - PORTA PARA LUGAR NENHUM: porta que não se alcança, sala sem saída, entrada em cima de parede;
 * - GENTE PRESA: quem anda numa rota que passa por dentro de parede ou de móvel, ou fica onde não se chega;
 * - SOBREPOSIÇÃO: dois prédios no mesmo lugar, enfeite dentro de prédio, móvel de sala sem desenho.
 * Cada erro diz o bairro (o nome mais perto no mapa), para achar logo onde é.
 */
const ro = criarRoma();
const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

const bairro = (x: number, y: number) => {
  let nome = '';
  let d = Infinity;
  for (const b of BAIRROS) {
    if (b.andar) continue;
    const dd = Math.hypot(b.x - x, b.y - y);
    if (dd < d) {
      d = dd;
      nome = b.nome;
    }
  }
  return nome;
};
const onde = (a: Andar, x: number, y: number) => (ehSala(a) ? `${a} ${x},${y}` : `${a} ${x},${y} (${bairro(x, y)})`);

/** Tudo o que se alcança andando do começo, usando escadas, bueiros, portas, elevadores e (se `barco`) o barco. */
function alcance(barco = true, de: [number, number] = ro.inicio) {
  const chave = (a: Andar, x: number, y: number) => `${a}|${x}|${y}`;
  const pulos = new Map<string, [Andar, number, number][]>();
  const liga = (a: [Andar, number, number], b: [Andar, number, number]) => {
    const k = chave(...a);
    (pulos.get(k) ?? pulos.set(k, []).get(k)!).push(b);
  };
  for (const g of ro.passagens) {
    liga([g.a.andar, g.a.x, g.a.y], [g.b.andar, g.b.x, g.b.y]);
    liga([g.b.andar, g.b.x, g.b.y], [g.a.andar, g.a.x, g.a.y]);
  }
  for (const p of ro.predios) {
    if (p.porta === undefined) continue;
    const s = p.sala ? ro.salas[p.sala] : undefined;
    if (s) {
      liga(['rua', p.porta, baseDe(p)], [`sala:${s.id}`, s.entrada[0], s.entrada[1]]);
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.grade[y * s.w + x] === SALA.SAIDA) liga([`sala:${s.id}`, x, y], ['rua', p.porta, baseDe(p)]);
    }
    if (p.tipo === 'pequeno') liga(['rua', p.porta, baseDe(p)], ['rua', p.porta, baseDe(p) - 2]);
  }
  // 10/12: as portas de dentro (a do prédio com planta que leva à sala da história, a ala) e a volta pela saída da ala
  for (const [id, sala] of Object.entries(ro.salas))
    for (const q of sala.portas ?? []) {
      liga([`sala:${id}`, q.x, q.y], [q.para.andar, q.para.x, q.para.y]);
      const ala = ehSala(q.para.andar) ? ro.salas[q.para.andar.slice(5)] : undefined;
      if (ala) for (let y = 0; y < ala.h; y++) for (let x = 0; x < ala.w; x++) if (ala.grade[y * ala.w + x] === SALA.SAIDA) liga([q.para.andar, x, y], [`sala:${id}`, q.x, q.y]);
    }
  for (const e of ro.elevadores ?? []) for (const a of e.andares) for (const b of e.andares) if (a !== b) liga([a.andar, e.x, e.y + 1], [b.andar, e.x, e.y + 1]);
  if (barco) for (const a of PARADAS) for (const b of PARADAS) if (a !== b) liga(['rua', a.x, a.y], ['rua', b.x, b.y]);
  const visto = new Set<string>();
  const fila: [Andar, number, number][] = [];
  const poe = (a: Andar, x: number, y: number) => {
    const k = chave(a, x, y);
    const [w, h] = tamanhoDo(ro, a);
    if (visto.has(k) || x < 0 || y < 0 || x >= w || y >= h || solido(ro, a, x + 0.5, y + 0.5)) return;
    visto.add(k);
    fila.push([a, x, y]);
  };
  poe('rua', de[0], de[1]);
  while (fila.length) {
    const [a, x, y] = fila.pop()!;
    for (const [dx, dy] of VIZ) poe(a, x + dx, y + dy);
    for (const b of pulos.get(chave(a, x, y)) ?? []) poe(...b);
  }
  return (a: Andar, x: number, y: number) => visto.has(chave(a, x, y));
}
const chega = alcance();
const andares: Andar[] = ['rua', 'telhado', 'baixo', ...Object.keys(ro.salas).map((s) => `sala:${s}` as Andar)];

describe('a caça aos bugs da Roma nova, bairro por bairro', () => {
  it('nenhum chão de andar sem chegada, em nenhum andar (rua, telhado, esgoto e cada sala)', () => {
    const erros: string[] = [];
    for (const a of andares) {
      const [w, h] = tamanhoDo(ro, a);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!solido(ro, a, x + 0.5, y + 0.5) && !chega(a, x, y)) erros.push(onde(a, x, y));
    }
    expect(erros.slice(0, 20), `${erros.length} quadradinhos sem chegada`).toEqual([]);
  });

  it('nenhuma barreira invisível: o que não deixa passar, do lado do caminho, tem desenho em pé', () => {
    // os que viram bloco em pé (solidos3d.ts), árvore (arredores3d.ts) ou água no chão
    const desenhado = new Set<number>([RUA.MURO, RUA.MURETA, RUA.PAREDE, RUA.SEBE, RUA.BANCO, RUA.FONTE, RUA.COLUNA, RUA.ENTULHO, RUA.BANCA, RUA.MOVEL, RUA.ARVORE, RUA.RIO, RUA.PISCINA, RUA.LAGO]);
    const coberto = new Set<number>();
    for (const p of ro.predios) for (let y = p.y; y < baseDe(p); y++) for (let x = p.x; x < p.x + p.w; x++) coberto.add(y * LARGURA + x);
    for (const e of ro.enfeites) coberto.add(e.y * LARGURA + e.x);
    for (const o of ro.obstaculos) if (o.andar === 'rua') coberto.add(o.y * LARGURA + o.x);
    const erros: string[] = [];
    for (let y = 0; y < ALTURA; y++)
      for (let x = 0; x < LARGURA; x++) {
        const t = ro.grades.rua[y * LARGURA + x]!;
        if (!solido(ro, 'rua', x + 0.5, y + 0.5) || coberto.has(y * LARGURA + x) || desenhado.has(t)) continue;
        if (!VIZ.some(([dx, dy]) => chega('rua', x + dx, y + dy))) continue;
        // a beira do mundo: o mar e o rio de fora são água (dá para ver que não se anda)
        if (t === RUA.FORA && (oQueTem(x, y) === 'mar' || oQueTem(x, y) === 'rio')) continue;
        erros.push(`${onde('rua', x, y)}: ladrilho ${t}${t === RUA.FORA ? ` (parece ${oQueTem(x, y)})` : ''}`);
      }
    expect(erros).toEqual([]);
  });

  it('não se atravessa o que está em pé: todo enfeite fica num chão que não deixa passar', () => {
    // o que passa por cima (o varal, o cartaz no muro, o arco) ou é baixinho (o junco)
    const deixa = new Set(['varal', 'cartaz', 'junco', 'arco-viga']);
    const erros = ro.enfeites.filter((e) => !deixa.has(e.tipo) && !solido(ro, 'rua', e.x + 0.5, e.y + 0.5)).map((e) => `${e.id} (${e.tipo}) em ${onde('rua', e.x, e.y)}`);
    expect(erros).toEqual([]);
  });

  it('as bancas, a carga, as carroças e os barcos na areia ocupam o chão inteiro deles', () => {
    const cheios = new Set(['banca', 'barris', 'carroca']);
    const erros: string[] = [];
    for (const e of ro.enfeites) {
      const naAreia = e.tipo === 'barco-rio' && ro.grades.rua[e.y * LARGURA + e.x] !== RUA.FORA && ro.grades.rua[e.y * LARGURA + e.x] !== RUA.RIO;
      if (!cheios.has(e.tipo) && !naAreia) continue;
      const c = caixaDoEnfeite(e);
      for (let x = Math.floor(e.x + c.dx); x < Math.ceil(e.x + c.dx + c.w); x++) if (!solido(ro, 'rua', x + 0.5, e.y + 0.5)) erros.push(`${e.id} (${e.tipo}): ${onde('rua', x, e.y)} deixa passar`);
    }
    expect(erros).toEqual([]);
  });

  it('toda porta leva a algum lugar: se alcança, a sala existe, tem saída e a entrada não é parede', () => {
    const erros: string[] = [];
    for (const p of ro.predios) {
      if (p.tipo === 'fundo' || p.porta === undefined) continue;
      if (!chega('rua', p.porta, baseDe(p))) erros.push(`porta de ${p.id}: ${onde('rua', p.porta, baseDe(p))} sem chegada`);
      if (p.tipo === 'pequeno' && solido(ro, 'rua', p.porta + 0.5, baseDe(p) - 1.2)) erros.push(`${p.id}: o lado de dentro da porta é parede`);
      if (p.tipo !== 'grande') continue;
      const s = p.sala ? ro.salas[p.sala] : undefined;
      if (!s) {
        erros.push(`${p.id}: porta grande sem sala`);
        continue;
      }
      if (solido(ro, `sala:${s.id}`, s.entrada[0] + 0.5, s.entrada[1] + 0.8)) erros.push(`${s.id}: a entrada é parede`);
      if (!s.grade.includes(SALA.SAIDA)) erros.push(`${s.id}: sem saída`);
    }
    // e toda sala tem um jeito de chegar (porta, escada ou elevador)
    for (const s of Object.values(ro.salas)) {
      const a = `sala:${s.id}`;
      const ligada = ro.predios.some((p) => p.sala === s.id) || Object.values(ro.salas).some((o) => o.portas?.some((q) => q.para.andar === a)) || ro.passagens.some((g) => g.a.andar === a || g.b.andar === a) || (ro.elevadores ?? []).some((e) => e.andares.some((q) => q.andar === a));
      if (!ligada) erros.push(`${s.id}: sala sem porta, escada nem elevador`);
    }
    expect(erros).toEqual([]);
  });

  it('ninguém fica preso: toda rota se alcança e vai em linha reta sem passar por parede nem por móvel', () => {
    const erros: string[] = [];
    for (const p of ro.pessoas) {
      for (const [x, y] of p.rota) if (!chega(p.andar, x, y)) erros.push(`${p.id}: o ponto ${onde(p.andar, x, y)} sem chegada`);
      if (p.rota.length < 2) continue;
      p.rota.forEach(([ax, ay], i) => {
        const [bx, by] = p.rota[(i + 1) % p.rota.length]!;
        const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 4);
        for (let k = 0; k <= n; k++) {
          const t = k / Math.max(1, n);
          const x = ax + 0.5 + (bx - ax) * t;
          const y = ay + 0.7 + (by - ay) * t;
          if ([-0.25, 0, 0.25].some((dx) => solido(ro, p.andar, x + dx, y))) {
            erros.push(`${p.id}: de ${ax},${ay} até ${bx},${by} passa por dentro de ${onde(p.andar, Math.floor(x), Math.floor(y))}`);
            break;
          }
        }
      });
    }
    expect(erros).toEqual([]);
  });

  it('toda coisa de tocar fica perto de um chão onde se chega', () => {
    const erros = ro.coisas.filter((c) => ![[0, 0], ...VIZ].some(([dx, dy]) => chega(c.andar, c.x + dx, c.y + dy))).map((c) => `${c.id} em ${onde(c.andar, c.x, c.y)}`);
    expect(erros).toEqual([]);
  });

  it('nada em cima do outro: prédios não se encostam por dentro, enfeite não fica dentro de prédio', () => {
    const erros: string[] = [];
    const ps = ro.predios;
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i]!;
        const b = ps[j]!;
        if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) erros.push(`${a.id} e ${b.id} no mesmo lugar (${bairro(a.x, a.y)})`);
      }
    for (const e of ro.enfeites) {
      const p = ps.find((q) => q.tipo !== 'pequeno' && e.x >= q.x && e.x < q.x + q.w && e.y >= q.y && e.y < baseDe(q));
      if (p) erros.push(`${e.id} (${e.tipo}) dentro de ${p.id} (${bairro(e.x, e.y)})`);
    }
    expect(erros).toEqual([]);
  });

  it('nas salas, todo móvel que não deixa passar tem desenho (nenhum móvel invisível)', () => {
    const erros: string[] = [];
    for (const s of Object.values(ro.salas)) {
      const cob = new Set<number>();
      for (const m of s.moveis) for (let y = m.y; y < m.y + (m.h ?? 1); y++) for (let x = m.x; x < m.x + (m.w ?? 1); x++) cob.add(y * s.w + x);
      s.grade.forEach((v, i) => {
        if (v === SALA.MOVEL && !cob.has(i)) erros.push(`sala:${s.id} ${i % s.w},${Math.floor(i / s.w)}`);
      });
    }
    expect(erros).toEqual([]);
  });

  it('cada bairro do mapa tem chão onde se chega andando, perto do nome dele', () => {
    for (const b of BAIRROS) {
      const a: Andar = b.andar ?? 'rua';
      let achou = false;
      for (let y = b.y - 12; y <= b.y + 12 && !achou; y++) for (let x = b.x - 12; x <= b.x + 12 && !achou; x++) achou = chega(a, x, y);
      expect(achou, b.nome).toBe(true);
    }
  });
  // 20/12/2026 (o passeio pelos bairros): o que a varredura de cima ainda não pegava
  it('todo bairro se alcança A PÉ a partir do Ludus (sem o barco)', () => {
    const ludus = BAIRROS.find((b) => b.nome === 'LUDUS')!;
    const aPe = alcance(false, [ludus.x, ludus.y]);
    expect(aPe('rua', ludus.x, ludus.y), 'o Ludus tem chão onde se pisa').toBe(true);
    const longe = BAIRROS.filter((b) => {
      const a: Andar = b.andar ?? 'rua';
      for (let y = b.y - 12; y <= b.y + 12; y++) for (let x = b.x - 12; x <= b.x + 12; x++) if (aPe(a, x, y)) return false;
      return true;
    }).map((b) => b.nome);
    expect(longe).toEqual([]);
  });

  it('chegar não prende: toda escada, bueiro, porta, elevador, barco e cama deixa o gladiador num lugar livre', () => {
    const erros: string[] = [];
    const livre = (o: string, a: Andar, x: number, y: number) => {
      if (!livreRoma(ro, a, x, y)) erros.push(`${o}: chega preso em ${onde(a, Math.floor(x), Math.floor(y))}`);
    };
    livre('o começo', 'rua', ro.inicio[0] + 0.5, ro.inicio[1] + 0.8);
    for (const g of ro.passagens) for (const p of [g.a, g.b]) livre(`${g.id} (${g.tipo})`, p.andar, p.x + 0.5, p.y + 0.8);
    for (const p of ro.predios) {
      if (p.porta === undefined || p.tipo === 'fundo') continue;
      if (p.tipo === 'pequeno') livre(`entrar em ${p.id}`, 'rua', p.porta + 0.5, baseDe(p) - 1.2);
      const s = p.sala ? ro.salas[p.sala] : undefined;
      if (!s) continue;
      livre(`entrar em ${s.id}`, `sala:${s.id}`, s.entrada[0] + 0.5, s.entrada[1] + 0.8);
      livre(`sair de ${s.id}`, 'rua', p.porta + 0.5, baseDe(p) + 0.85);
      // entrar em cima da saída: a sala devolve o gladiador para a rua no mesmo instante (vai e volta)
      if (ladrilho(ro, `sala:${s.id}`, s.entrada[0] + 0.5, s.entrada[1] + 0.7) === SALA.SAIDA) erros.push(`${s.id}: a entrada fica em cima da saída`);
    }
    for (const [id, s] of Object.entries(ro.salas))
      for (const q of s.portas ?? []) {
        livre(`porta de dentro de ${id}`, q.para.andar, q.para.x + 0.5, q.para.y + 0.8);
        // a SAÍDA só existe dentro das salas (na rua o mesmo número é a GRAMA)
        if (q.para.andar.startsWith('sala:') && ladrilho(ro, q.para.andar, q.para.x + 0.5, q.para.y + 0.7) === SALA.SAIDA) erros.push(`porta de dentro de ${id}: chega em cima de uma saída`);
      }
    for (const e of ro.elevadores ?? []) for (const a of e.andares) livre(`elevador ${e.id}`, a.andar, e.x + (e.w ?? 1) / 2, e.y + 1.8);
    for (const p of PARADAS) livre(`barco ${p.id}`, 'rua', p.x + 0.5, p.y + 0.8);
    for (const [h, c] of Object.entries(CAMA_DE)) livre(`cama de ${h}`, c.andar, c.x + 0.5, c.y + 1.8);
    expect(erros).toEqual([]);
  });

  it('lá em cima não se anda no ar nem no chão: todo chão do andar de cima fica num telhado, numa tábua ou no canal', () => {
    const erros: string[] = [];
    const emCima = new Set<number>();
    for (const p of ro.predios) if (p.andavel) for (let y = Math.max(0, Math.ceil(topoDe(p))); y < baseDe(p) - FACHADA; y++) for (let x = p.x; x < p.x + p.w; x++) emCima.add(y * LARGURA + x);
    for (let y = 0; y < ALTURA; y++)
      for (let x = 0; x < LARGURA; x++) {
        const t = ro.grades.telhado[y * LARGURA + x]!;
        if (emCima.has(y * LARGURA + x) || t === CIMA.CANAL || solido(ro, 'telhado', x + 0.5, y + 0.5)) continue;
        const n = noTelhado(ro, x + 0.5, y + 0.5);
        if (Math.abs(n.alt - alturaDoChao(x + 0.5, y + 0.5)) < 0.5) erros.push(`telhado ${x},${y} (${bairro(x, y)}): fica na altura do chão`);
        else if (t === CIMA.TELHA) erros.push(`telhado ${x},${y} (${bairro(x, y)}): telha sem prédio de telhado andável`);
      }
    expect(erros).toEqual([]);
  });

  it('ninguém fala em branco: toda pessoa e toda coisa de tocar tem o que dizer', () => {
    const erros: string[] = [];
    for (const p of ro.pessoas) if (!p.falas.length || p.falas.some((f) => !f.texto.trim())) erros.push(`${p.id} (${onde(p.andar, p.rota[0]![0], p.rota[0]![1])})`);
    for (const c of ro.coisas) {
      if (c.guardado || c.mirante || c.porDia?.length || c.treino || c.barco) continue;
      if (!c.falas.length || c.falas.some((f) => !f.texto.trim())) erros.push(`${c.id} (${onde(c.andar, c.x, c.y)})`);
    }
    expect(erros).toEqual([]);
  });
});
