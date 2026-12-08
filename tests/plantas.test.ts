import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { LARGURA_DO_ELEVADOR, escadaNoAndar, lancesDaEscada, moveisDoAndar, nivelDoAndar, portasDoAndar, type Planta } from '@/game/roma/plantas';
import { SALA, novaRoma, pertoRoma, type EstadoRoma } from '@/game/roma/romaNova';
import { ehDeParede, ehDePisar, tipoDeGuardado } from '@/game/roma/tamanhoMovel';
import { DENTRO_DE, jeitoDoMovel } from '@/game/roma/guardadosDaCasa';
import type { AndarDaPlanta } from '@/game/roma/plantas';

/**
 * As casas com planta (07/12/2026): toda casa tem que dar para andar inteira (todo cômodo, todo andar),
 * as coisas de olhar e de abrir ficam onde o gladiador chega, e nada da história some.
 */
const ro = criarRoma();
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
/** Os quadradinhos onde se chega andando da porta (as escadas ligam os andares): "k|x|y". */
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
/** O cômodo é corredor (ou patamar, galeria): só passadeira e umas coisas de parede. */
const ehCorredor = (nome: string) => /corredor|patamar|passagem|galeria|vestíbulo|hall|escada/i.test(nome);

describe('plantas das casas', () => {
  for (const [id, pl] of Object.entries(PLANTAS)) {
    it(`${id}: dá para andar a casa inteira`, () => {
      const p = ro.predios.find((q) => q.id === id);
      expect(p, `o prédio ${id} existe`).toBeTruthy();
      expect(p!.tipo).toBe('grande');
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);
      // todo cômodo tem pelo menos um quadradinho onde se chega
      pl.andares.forEach((a, k) =>
        a.comodos.forEach((c) => {
          let tem = false;
          for (let y = c.r[1]; y <= c.r[3]; y++) for (let x = c.r[0]; x <= c.r[2]; x++) if (visto.has(`${k}|${x}|${y}`)) tem = true;
          expect(tem, `${id}: o cômodo "${c.nome}" (andar ${k}) tem que ter chegada`).toBe(true);
        }),
      );
      // o que olhar/abrir fica num chão onde se chega (ou do lado de um)
      const perto = (k: number, x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${k}|${x + dx!}|${y + dy!}`));
      for (const o of pl.olhar ?? []) expect(perto(o.andar, o.x, o.y), `${id}: olhar em ${o.andar},${o.x},${o.y} sem chegada`).toBe(true);
      for (const c of [...(pl.camas ?? []), ...(pl.sentar ?? [])]) expect(perto(c.andar, c.x, c.y), `${id}: cama/assento em ${c.andar},${c.x},${c.y} sem chegada`).toBe(true);
      // a entrada de cada andar é chão
      ids.forEach((sid) => {
        const s = ro.salas[sid]!;
        const [ex, ey] = s.entrada;
        expect(anda(s.grade[ey * s.w + ex]!), `${sid}: entrada ${ex},${ey} tem que ser chão`).toBe(true);
      });
      // 08/12 (o Lucas: "tamanho de um bloco só, pequenininho"): cada móvel com a pegada de verdade, inteira
      // dentro do cômodo dele, sem encavalar em outro (o tapete fica embaixo, não conta), um tapete só por
      // cômodo, e todo móvel com um chão do lado onde se chega
      pl.andares.forEach((a, k) => {
        const s = ro.salas[ids[k]!]!;
        const dono = new Map<string, string>();
        for (const e of pl.escadas ?? []) if (escadaNoAndar(e, k)) dono.set(`${e.x}|${e.y}`, 'escada');
        if (pl.elevador) for (let dx = 0; dx < LARGURA_DO_ELEVADOR; dx++) dono.set(`${pl.elevador.x + dx}|${pl.elevador.y}`, 'elevador');
        const tapetes = new Map<number, number>();
        for (const m of moveisDoAndar(a)) {
          const c = a.comodos[m.comodo]!;
          const onde = `${id}: ${m.tipo} em ${m.x},${m.y} ("${c.nome}", andar ${k})`;
          expect(m.x >= c.r[0] && m.x + m.w - 1 <= c.r[2] && m.y >= c.r[1] && m.y + m.h - 1 <= c.r[3], `${onde}: a pegada ${m.w}x${m.h} sai do cômodo`).toBe(true);
          if (ehDePisar(m.tipo)) {
            tapetes.set(m.comodo, (tapetes.get(m.comodo) ?? 0) + 1);
            continue;
          }
          let chega = false;
          for (let y = m.y; y < m.y + m.h; y++)
            for (let x = m.x; x < m.x + m.w; x++) {
              const ja = dono.get(`${x}|${y}`);
              expect(ja, `${onde}: encavala em ${ja} (${x},${y})`).toBeUndefined();
              dono.set(`${x}|${y}`, m.tipo);
              // 09/12: o que fica pendurado na parede (o quadro, a lamparina) deixa passar embaixo
              if (ehDeParede(m.tipo)) expect(anda(s.grade[y * s.w + x]!), `${onde}: embaixo do que é pendurado se passa`).toBe(true);
              else expect(s.grade[y * s.w + x], `${onde}: a pegada não deixa passar`).toBe(SALA.MOVEL);
              for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (visto.has(`${k}|${x + dx!}|${y + dy!}`)) chega = true;
            }
          expect(chega, `${onde}: sem chão do lado onde se chega`).toBe(true);
        }
        for (const [ci, n] of tapetes) expect(n, `${id}: "${a.comodos[ci]!.nome}" (andar ${k}) com ${n} tapetes`).toBeLessThanOrEqual(1);
        // as portas entre os cômodos, a porta da rua e o pé da escada ficam livres
        const livre = (x: number, y: number, o: string) => expect(anda(s.grade[y * s.w + x]!), `${id} (andar ${k}): ${o} em ${x},${y} tem que ficar livre`).toBe(true);
        for (const pt of portasDoAndar(a)) {
          livre(pt.x, pt.y, 'a porta');
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const x = pt.x + dx!;
            const y = pt.y + dy!;
            if (a.comodos.some((c) => x >= c.r[0] && x <= c.r[2] && y >= c.r[1] && y <= c.r[3])) livre(x, y, 'a frente da porta');
          }
        }
        if (k === 0) livre(pl.porta, a.h - 2, 'a entrada');
        for (const e of pl.escadas ?? []) if (escadaNoAndar(e, k)) livre(e.x, e.y + 1, 'o pé da escada');
      });
    });
  }

  // 08/12/2026, o Lucas: "Nenhum cômodo pode ficar sem móveis" e, no mesmo dia, "carpete bagunçado em qualquer
  // lugar, móvel em qualquer lugar". Agora conta o CHÃO coberto pelas pegadas (o tapete não conta): o cômodo
  // normal fica mobiliado sem ficar entulhado (de 15% a 45% do chão), o corredor fica com pouca coisa (até 30%),
  // todo cômodo tem pelo menos 2 móveis e o cômodo grande (30 quadradinhos ou mais, sem ser corredor) tem
  // alguma coisa no meio, longe das paredes (a mesa com os bancos, o tanque, o tear).
  it('cada cômodo mobiliado na medida: nem vazio nem entulhado, e coisa no meio dos grandes', () => {
    const erros: string[] = [];
    for (const [id, pl] of Object.entries(PLANTAS))
      pl.andares.forEach((a, k) => {
        const todos = moveisDoAndar(a);
        a.comodos.forEach((c, ci) => {
          const [x0, y0, x1, y1] = c.r;
          const area = (x1 - x0 + 1) * (y1 - y0 + 1);
          const ms = todos.filter((m) => m.comodo === ci && !ehDePisar(m.tipo));
          // a escada e o elevador contam como móvel do cômodo onde ficam
          const fixos = [
            ...(pl.escadas ?? []).filter((e) => escadaNoAndar(e, k)).map((e) => ({ x: e.x, y: e.y, w: 1, h: 1 })),
            ...(pl.elevador ? [{ x: pl.elevador.x, y: pl.elevador.y, w: LARGURA_DO_ELEVADOR, h: 1 }] : []),
          ].filter((f) => f.x >= x0 && f.x <= x1 && f.y >= y0 && f.y <= y1);
          const coberto = [...ms, ...fixos].reduce((n, m) => n + m.w * m.h, 0) / area;
          const nome = `${id} "${c.nome}" (andar ${k})`;
          if (ms.length + fixos.length < 2) erros.push(`${nome}: só ${ms.length + fixos.length} móvel`);
          if (ehCorredor(c.nome)) {
            if (coberto > 0.3) erros.push(`${nome}: corredor entulhado (${Math.round(coberto * 100)}%)`);
            return;
          }
          if (coberto < 0.15) erros.push(`${nome}: vazio (${Math.round(coberto * 100)}% do chão)`);
          if (coberto > 0.45) erros.push(`${nome}: entulhado (${Math.round(coberto * 100)}% do chão)`);
          if (area >= 30 && !ms.some((m) => m.x > x0 && m.x + m.w - 1 < x1 && m.y > y0 && m.y + m.h - 1 < y1)) erros.push(`${nome}: nada no meio`);
        });
      });
    expect(erros).toEqual([]);
  });

  // 08/12/2026 (o Lucas: os baús que não abriam): todo móvel de guardar abre (baú, cômoda, despensa, armário,
  // gaveteiro, estante), com uma coisa de ABRIR em cima dele, onde o gladiador chega
  it('todo baú, cômoda, despensa e estante abre', () => {
    for (const [id, pl] of Object.entries(PLANTAS)) {
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);
      pl.andares.forEach((a, k) => {
        for (const m of moveisDoAndar(a)) {
          if (!tipoDeGuardado(m.tipo)) continue;
          const c = ro.coisas.find((q) => q.andar === `sala:${ids[k]}` && q.guardado && q.x >= m.x - 1 && q.x <= m.x + m.w && q.y >= m.y - 1 && q.y <= m.y + m.h && (q.id === `guardado-${id}-${k}-${m.x}-${m.y}` || (q.x >= m.x && q.x < m.x + m.w && q.y >= m.y && q.y < m.y + m.h)));
          expect(c, `${id}: ${m.tipo} em ${m.x},${m.y} (andar ${k}) não abre`).toBeTruthy();
          expect(c!.guardado!.partes.some((pt) => pt.itens.length > 0), `${id}: ${m.tipo} vazio`).toBe(true);
          // de um chão do lado, virado para ele, o botão é o de ABRIR este móvel
          const lados = [[1, 0, 'esq'], [-1, 0, 'dir'], [0, 1, 'cima'], [0, -1, 'baixo']] as const;
          const abre = lados.some(([dx, dy, dir]) => {
            if (!visto.has(`${k}|${c!.x + dx}|${c!.y + dy}`)) return false;
            const s0: EstadoRoma = { ...novaRoma(ro), andar: `sala:${ids[k]}`, x: c!.x + dx + 0.5, y: c!.y + dy + 0.8, dir };
            const alvo = pertoRoma(ro, s0);
            return alvo?.tipo === 'coisa' && alvo.c.id === c!.id;
          });
          expect(abre, `${id}: o ${m.tipo} em ${m.x},${m.y} (andar ${k}) não dá para abrir de onde se chega`).toBe(true);
        }
      });
    }
  });

  // 08/12/2026: o elevador de verdade nos prédios de três andares ou mais. Refeito no mesmo dia (o Lucas: "ele
  // tá no meio do nada"): o poço fica encostado na parede de cima de um cômodo em todo andar, com 2 de
  // largura, os dois quadradinhos de embarcar livres na frente, e eles se alcançam pela escada (o elevador
  // quebrado também: ele é só enfeite, e a escada continua sendo o caminho).
  // Mudado no mesmo dia (o Lucas: "começa pelo elevador e a escada"): elevador SÓ nos prédios altos de
  // apartamento (as ínsulas); a livraria, a taverna, o moinho, a hospedaria... ficam só com a escada.
  it('só as ínsulas têm elevador', () => {
    const com = Object.entries(PLANTAS).filter(([, pl]) => pl.elevador).map(([id]) => id).sort();
    expect(com).toEqual(['insula-escura', 'insula-flores', 'insula-pombos', 'insula-rachada', 'insula-remendada', 'insula-varais']);
    expect((ro.elevadores ?? []).map((e) => e.id).sort()).toEqual(com.map((id) => `elevador-${id}`));
  });

  it('as ínsulas têm elevador na parede, e dá para embarcar em todo andar', () => {
    for (const [id, pl] of Object.entries(PLANTAS)) {
      if (!id.startsWith('insula-')) continue;
      expect(pl.andares.length, `${id}: ínsula alta`).toBeGreaterThanOrEqual(3);
      const el = pl.elevador;
      expect(el, `${id}: tem que ter elevador`).toBeTruthy();
      const { x, y } = el!;
      const ids = idsDe(id, pl);
      const visto = alcance(id, pl);
      pl.andares.forEach((a, k) => {
        const s = ro.salas[ids[k]!]!;
        const comodo = (xx: number, yy: number) => a.comodos.findIndex((c) => xx >= c.r[0] && xx <= c.r[2] && yy >= c.r[1] && yy <= c.r[3]);
        for (let dx = 0; dx < LARGURA_DO_ELEVADOR; dx++) {
          expect(comodo(x + dx, y), `${id}: o elevador (andar ${k}) fica dentro de um cômodo`).toBeGreaterThanOrEqual(0);
          expect(comodo(x + dx, y), `${id}: o elevador inteiro no mesmo cômodo (andar ${k})`).toBe(comodo(x, y));
          expect(s.grade[(y - 1) * s.w + x + dx], `${id}: as costas do elevador na parede (andar ${k})`).toBe(SALA.PAREDE);
          expect(s.grade[y * s.w + x + dx], `${id}: o poço não deixa passar (andar ${k})`).toBe(SALA.MOVEL);
          expect(s.grade[(y + 1) * s.w + x + dx], `${id}: o embarque (andar ${k}) é chão`).toBe(SALA.PISO);
          expect(visto.has(`${k}|${x + dx}|${y + 1}`), `${id}: o embarque (andar ${k}) se alcança`).toBe(true);
        }
        const aqui = s.moveis.filter((m) => m.y === y && m.x === x);
        expect(aqui.map((m) => m.tipo), `${id}: o elevador em ${x},${y} (andar ${k})`).toEqual([el!.foraDeServico ? 'elevador-quebrado' : 'elevador']);
        // nada da planta (olhar, cama, assento) e nenhuma coisa da história no embarque
        const sid = `sala:${ids[k]}`;
        expect([...ro.coisas, ...ro.descansos].filter((c) => (c.andar ?? 'rua') === sid && c.y === y + 1 && c.x >= x && c.x < x + LARGURA_DO_ELEVADOR).map((c) => c.id), `${id}: embarque ocupado (andar ${k})`).toEqual([]);
      });
      // o elevador da cidade liga todos os andares, na ordem, com o nome de cada um
      const e = ro.elevadores?.find((q) => q.id === `elevador-${id}`);
      expect(e, `${id}: o elevador está na cidade`).toBeTruthy();
      expect(e!.w).toBe(LARGURA_DO_ELEVADOR);
      expect(e!.andares.map((a) => a.nome)).toEqual(pl.andares.map((a) => a.nome));
      expect(e!.andares.map((a) => a.andar)).toEqual(ids.map((sid) => `sala:${sid}`));
    }
  });

  it('o elevador da ínsula rachada está fora de serviço (pausa para o almoço)', () => {
    expect(PLANTAS['insula-rachada']!.elevador?.foraDeServico).toMatch(/FORA DE SERVIÇO/);
    expect(ro.elevadores?.find((e) => e.id === 'elevador-insula-rachada')?.foraDeServico).toMatch(/almoço/);
  });

  it('as coisas que moravam dentro dos prédios com planta continuam existindo, dentro da casa', () => {
    for (const id of Object.keys(PLANTAS)) {
      const p = ro.predios.find((q) => q.id === id)!;
      const naRua = ro.coisas.filter((c) => c.andar === 'rua' && c.x >= p.x && c.x < p.x + p.w && c.y >= p.y && c.y < p.y + p.h - 1);
      expect(naRua.map((c) => c.id), `${id}: nada pode ficar no chão de rua de dentro`).toEqual([]);
    }
  });

  // 08/12/2026, o Lucas: "todas as casas estão com a mesma planta nos andares". O esqueleto de um andar são as
  // paredes compridas de dentro (as que atravessam 60% do andar ou mais). Dois andares do mesmo prédio não podem
  // ter uma parede comprida deitada na mesma altura (com 1 de folga) nem o mesmo esqueleto inteiro.
  it('cada andar de um prédio tem uma planta diferente dos outros', () => {
    const piso = (a: AndarDaPlanta, x: number, y: number) => a.comodos.some((c) => x >= c.r[0] && x <= c.r[2] && y >= c.r[1] && y <= c.r[3]);
    const esqueleto = (a: AndarDaPlanta) => {
      const H: number[] = [];
      const V: number[] = [];
      for (let y = 2; y < a.h - 2; y++) {
        let n = 0;
        for (let x = 1; x < a.w - 1; x++) if (!piso(a, x, y)) n++;
        if (n >= 0.6 * (a.w - 2)) H.push(y);
      }
      for (let x = 2; x < a.w - 2; x++) {
        let n = 0;
        for (let y = 1; y < a.h - 1; y++) if (!piso(a, x, y)) n++;
        if (n >= 0.6 * (a.h - 2)) V.push(x);
      }
      return { H, V };
    };
    const parecido = (p: number[], q: number[]) => p.length === q.length && p.every((v, i) => Math.abs(v - q[i]!) <= 1);
    const erros: string[] = [];
    for (const [id, pl] of Object.entries(PLANTAS)) {
      const es = pl.andares.map(esqueleto);
      const rets = pl.andares.map((a) => a.comodos.map((c) => c.r.join(',')).sort().join('|'));
      for (let i = 0; i < es.length; i++)
        for (let j = i + 1; j < es.length; j++) {
          const [a, b] = [es[i]!, es[j]!];
          if (rets[i] === rets[j]) erros.push(`${id}: andares ${i} e ${j} com os mesmos cômodos`);
          else if (a.H.some((h) => b.H.some((g) => Math.abs(g - h) <= 1))) erros.push(`${id}: andares ${i} e ${j} com a mesma parede deitada (${a.H} / ${b.H})`);
          else if (parecido(a.H, b.H) && parecido(a.V, b.V)) erros.push(`${id}: andares ${i} e ${j} com o mesmo esqueleto`);
        }
    }
    expect(erros).toEqual([]);
  });

  // 08/12/2026, o Lucas: "a escada só fala pra descer em todos os lugares. Não tem subida, não tem sinalização
  // de andar". No pé da escada o botão diz SUBIR ou DESCER de verdade; no andar do meio, onde a mesma escada
  // sobe e desce, vem as duas direções (o botão grande sobe, o pequeno desce). E cada andar tem a placa.
  it('a escada diz SUBIR e DESCER certo, e cada andar tem a placa com o nome', () => {
    for (const [id, pl] of Object.entries(PLANTAS)) {
      const ids = idsDe(id, pl);
      ids.forEach((sid, k) => {
        const placa = ro.salas[sid]!.placaDoAndar;
        const n = nivelDoAndar(pl, k);
        if (pl.andares.length < 2) expect(placa, `${sid}: casa de um andar só, sem placa`).toBeUndefined();
        else expect(placa, `${sid}: a placa do andar`).toBe(`${n === 0 ? 'TÉRREO' : n < 0 ? 'SUBSOLO' : `${n}º ANDAR`} - ${pl.andares[k]!.nome.toUpperCase()}`);
      });
      for (const e of pl.escadas ?? [])
        for (let k = e.de; k <= e.ate; k++) {
          if (!escadaNoAndar(e, k)) continue;
          // os andares que as escadas deste quadradinho ligam a este (em cima ou embaixo de verdade)
          const outros = (pl.escadas ?? []).filter((q) => q.x === e.x && q.y === e.y).flatMap((q) => lancesDaEscada(q).filter((l) => l.includes(k)).map(([a, b]) => (a === k ? b : a)));
          const temCima = outros.some((j) => nivelDoAndar(pl, j) > nivelDoAndar(pl, k));
          const temBaixo = outros.some((j) => nivelDoAndar(pl, j) < nivelDoAndar(pl, k));
          const s0: EstadoRoma = { ...novaRoma(ro), andar: `sala:${ids[k]}`, x: e.x + 0.5, y: e.y + 1.6, dir: 'cima' };
          const alvo = pertoRoma(ro, s0);
          expect(alvo?.tipo, `${id} (andar ${k}): no pé da escada o botão é o da escada`).toBe('passagem');
          if (alvo?.tipo !== 'passagem') continue;
          if (temCima && temBaixo) {
            expect(alvo.sobe, `${id} (andar ${k}): o botão grande SOBE`).toBe(true);
            expect(alvo.outra?.sobe, `${id} (andar ${k}): o botão pequeno DESCE`).toBe(false);
          } else {
            expect(alvo.sobe, `${id} (andar ${k}): ${temCima ? 'só sobe' : 'só desce'}`).toBe(temCima);
            expect(alvo.outra, `${id} (andar ${k}): uma direção só`).toBeUndefined();
          }
        }
    }
    // a adega dos vinhos fica embaixo: do térreo, DESCE
    const pe = PLANTAS.vinhos!.escadas![0]!;
    const s0: EstadoRoma = { ...novaRoma(ro), andar: 'sala:casa-vinhos', x: pe.x + 0.5, y: pe.y + 1.6, dir: 'cima' };
    expect(pertoRoma(ro, s0)).toMatchObject({ tipo: 'passagem', sobe: false });
  });

  // 08/12/2026, o Lucas: "a fonte no meio do nada" (o tanque do átrio) e "a estante tem uma tigela e um sino".
  it('nada fora do lugar: sem fonte no meio da casa, e o que tem dentro combina com o móvel', () => {
    const erros: string[] = [];
    const DE_LIVRO = new Set(['livro', 'pagina', 'quadro', 'mapa', 'globo']);
    const ESTANTE_DE_LIVRO = /^(estante|estante-(alta|copias|nova|salvos|hermes|cadernos|tabuinhas)|caixote-livros)$/;
    for (const [id, pl] of Object.entries(PLANTAS)) {
      const ids = idsDe(id, pl);
      pl.andares.forEach((a, k) => {
        for (const m of moveisDoAndar(a)) {
          const c = a.comodos[m.comodo]!.nome;
          if (m.tipo === 'impluvio') erros.push(`${id} "${c}": o tanque da chuva saiu das casas`);
          if (m.tipo === 'tanque-frio' && !/banho|piscina|tepid|frigid|fria|cald/i.test(c)) erros.push(`${id} "${c}": piscina fora da sala de banho`);
          const tipo = tipoDeGuardado(m.tipo);
          if (!tipo) continue;
          const g = ro.coisas.find((q) => q.andar === `sala:${ids[k]}` && q.guardado && (q.id === `guardado-${id}-${k}-${m.x}-${m.y}` || (q.x >= m.x && q.x < m.x + m.w && q.y >= m.y && q.y < m.y + m.h)));
          if (!g?.guardado) continue;
          const itens = g.guardado.partes.flatMap((p) => p.itens).filter((i) => i.nome !== 'De perto');
          if (g.id.startsWith('guardado-')) {
            // o que o jogo sorteou: só da lista do jeito do móvel
            const pode = new Set(DENTRO_DE[jeitoDoMovel(m.tipo, tipo)].map(([n]) => n));
            for (const i of itens) if (!pode.has(i.nome)) erros.push(`${id} "${c}": ${i.nome} não se guarda em ${m.tipo}`);
          } else if (ESTANTE_DE_LIVRO.test(m.tipo)) {
            // a estante que a planta escreveu: livro, rolo, tabuinha e mapa (e no máximo uma coisinha de quem lê)
            const fora = itens.filter((i) => !DE_LIVRO.has(i.icone));
            if (fora.length > 1 || fora.length === itens.length) erros.push(`${id} "${g.guardado.titulo}": estante com ${fora.map((i) => i.nome).join(', ')}`);
          } else if (tipo === 'despensa' && /despensa/.test(m.tipo)) {
            for (const i of itens) if (!['gota', 'folha', 'saco', 'tomate', 'corda', 'barril', 'pedra', 'brasa', 'fogo'].includes(i.icone)) erros.push(`${id} "${g.guardado.titulo}": ${i.nome} na despensa`);
          }
        }
      });
    }
    expect(erros).toEqual([]);
  });
});
