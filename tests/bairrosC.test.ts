import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { RUA, livreRoma, ruaSolida } from '@/game/roma/romaNova';
import { NADA, contexto, falarCom, pedidosAtivos, usarPonto } from '@/game/roma/objetosDaHistoria';
import { CURIOSIDADES } from '@/game/roma/curiosidades';
import { elevDaZona, zonaDaCurva } from '@/features/roma/relevo';
import { temModelo3d } from '@/features/roma/moveis3d';

/**
 * OS BAIRROS A 10 (14/12/2026): o Tabulário vira o bairro da Lei (o Pátio dos Registros, o Depósito, o Posto
 * da Guarda, as Tábuas da Lei, o Muro dos Apagados), o Bairro das Máquinas ganha o quintal das oficinas e o
 * cais da grua, o Observatório ganha a Casa dos Astrônomos, o Salão das Estrelas, o Jardim dos Instrumentos e
 * o Terraço do Céu, e o Aqueduto ganha a vida embaixo dos arcos e a câmera que não entra nos telhados.
 */
const ro = criarRoma();
const W = 320;
const t = (x: number, y: number) => ro.grades.rua[y * W + x]!;

describe('os bairros a 10 (o grupo C)', () => {
  it('os prédios novos existem, têm planta e dá para entrar pela porta', () => {
    for (const id of ['deposito-registros', 'posto-guarda-tabulario', 'casa-astronomos', 'salao-estrelas', 'oficina-vapor']) {
      const p = ro.predios.find((q) => q.id === id);
      expect(p, id).toBeTruthy();
      expect(PLANTAS[id], id).toBeTruthy();
      expect(p!.tipo, id).toBe('grande');
      // a frente da porta é chão de andar
      expect(livreRoma(ro, 'rua', p!.porta! + 0.5, p!.y + p!.h + 0.8), `${id}: a frente da porta`).toBe(true);
    }
  });

  it('cada peça da rua tem o modelo 3D e é sólida (ninguém atravessa a bigorna)', () => {
    const pecas = ro.enfeites.filter((e) => e.tipo === 'peca');
    expect(pecas.length).toBeGreaterThanOrEqual(20);
    for (const e of pecas) {
      expect(temModelo3d(e.modelo!.tipo), `${e.id}: ${e.modelo!.tipo}`).toBe(true);
      for (let dy = 0; dy < (e.modelo!.h ?? 1); dy++) for (let dx = 0; dx < (e.modelo!.w ?? 1); dx++) expect(ruaSolida(t(e.x + dx, e.y + dy)), `${e.id} em ${e.x + dx},${e.y + dy}`).toBe(true);
    }
  });

  it('o Pátio dos Registros liga o Tabulário ao Depósito (sem sair do Tabulário)', () => {
    // o corredor do lado do Tabulário e o pátio são chão
    for (const [x, y] of [[7, 50], [7, 44], [7, 43], [6, 42], [3, 41], [10, 42]] as const) expect(livreRoma(ro, 'rua', x + 0.5, y + 0.8), `${x},${y}`).toBe(true);
    // e o Pesqueiro (x 12 a 60, y 8 a 40) não foi tocado pelo pátio
    for (let y = 34; y <= 40; y++) for (let x = 12; x <= 14; x++) expect(t(x, y) === RUA.PEDRA && y < 40, `${x},${y}`).toBe(false);
  });

  it('atrás das oficinas não fica poste invisível: a faixa de trás vira o chão do lado da engrenagem', () => {
    for (const [x, y] of [[20, 72], [20, 73], [5, 72], [12, 73], [35, 73]] as const) expect(ruaSolida(t(x, y)), `${x},${y}`).toBe(false);
  });

  it('as três coisas perdidas: achar, levar para o dono, e o pedido aparece na mochila', () => {
    const casos: [string, string, string, string][] = [
      ['registro-no-monte', 'registro-da-eco', 'fio-oficina', 'registro-da-eco-salvo'],
      ['tabuinha-no-brejo', 'tabuinha-da-agua', 'caio-aquario', 'tabuinha-devolvida'],
      ['pagina-no-terraco', 'pagina-do-ceu', 'urania', 'pagina-do-ceu-devolvida'],
    ];
    for (const [ponto, objeto, pessoa, marco] of casos) {
      const c = ro.coisas.find((k) => k.historia === ponto)!;
      expect(c, ponto).toBeTruthy();
      expect(c.objetoNoChao).toBe(objeto);
      expect(livreRoma(ro, 'rua', c.x + 0.5, c.y + 0.8), `${ponto}: onde o gladiador chega`).toBe(true);
      const r = usarPonto(ponto, NADA, contexto('cassius', null, false, 0))!;
      expect(r.pegou).toBe(objeto);
      expect(r.e.tem).toContain(objeto);
      expect(pedidosAtivos(r.e).some((p) => p.id === objeto), `${objeto}: o pedido`).toBe(true);
      // pegar de novo não dá outro
      expect(usarPonto(ponto, r.e, contexto('cassius', null, false, 0))).toBeNull();
      expect(ro.pessoas.some((p) => p.id === pessoa), pessoa).toBe(true);
      const d = falarCom(pessoa, r.e, 'cassius')!;
      expect(d.e.tem).not.toContain(objeto);
      expect(d.e.foram).toContain(objeto);
      expect(d.e.marcos).toContain(marco);
      expect(pedidosAtivos(d.e).some((p) => p.id === objeto)).toBe(false);
    }
  });

  it('as curiosidades novas ficam perto de um prédio que existe', () => {
    for (const id of ['maquinas-relogio', 'maquinas-boneco', 'ceu-relogio-sol', 'eco-apagados']) {
      const c = CURIOSIDADES.find((k) => k.id === id)!;
      expect(ro.predios.some((p) => p.id === c.perto), id).toBe(true);
      expect(ro.coisas.some((k) => k.id === `curiosidade-${id}`), id).toBe(true);
    }
  });

  it('na rua do Aqueduto a câmera fica de frente e mais alta (não entra nos telhados da Baixada)', () => {
    for (const [x, y] of [[195, 67], [220, 67], [245, 66]] as const) {
      const z = zonaDaCurva(x, y);
      expect(z?.zona.id, `${x},${y}`).toBe('aqueduto');
      expect(z!.zona.giro).toBe(0);
      expect(z!.zona.elev!).toBeGreaterThan((50 * Math.PI) / 180);
    }
    // e a Baixada de baixo continua com a curva dela
    expect(zonaDaCurva(220, 90)?.zona.id).toBe('baixada');
  });

  it('no brejo atrás dos arcos a câmera sobe (vê por cima dos arcos); na rua ela fica como estava', () => {
    const noBrejo = zonaDaCurva(244, 62)!;
    expect(noBrejo.zona.id).toBe('aqueduto');
    expect(elevDaZona(noBrejo.zona, 244, 62)!).toBeGreaterThan((70 * Math.PI) / 180);
    const naRua = zonaDaCurva(244, 67)!;
    expect(elevDaZona(naRua.zona, 244, 67)).toBeCloseTo(naRua.zona.elev!, 5);
    // a ponta oeste da rua (longe do brejo) também não muda
    expect(elevDaZona(noBrejo.zona, 200, 62)).toBeCloseTo(noBrejo.zona.elev!, 5);
  });

  it('a praça do Tabulário não é um bloco só: meio-fio, o Caminho da Lei e a fila do escrivão', () => {
    expect(t(10, 57)).toBe(RUA.TRAVERTINO);
    expect(t(16, 54)).toBe(RUA.BASALTO);
    expect(t(31, 54)).toBe(RUA.LAJOTA);
    expect(t(22, 55)).toBe(RUA.MARMORE);
    // a mesa dos pesos da Lei é sólida e se olha de perto
    expect(ruaSolida(t(34, 56))).toBe(true);
    expect(ro.coisas.some((c) => c.id === 'mesa-dos-pesos')).toBe(true);
  });

  it('o vapor das oficinas: a têmpera da fundição e a eolípila na porta da Oficina do Vapor', () => {
    const vapores = ro.enfeites.filter((e) => e.tipo === 'vapor-forte');
    expect(vapores.map((e) => e.id).sort()).toEqual(['vapor-eolipila', 'vapor-fundicao']);
    expect(ro.enfeites.find((e) => e.id === 'eolipila-patio')?.modelo?.tipo).toBe('eolipila');
    expect(temModelo3d('eolipila')).toBe(true);
  });

  it('as lunetas públicas voltaram para a beira do jardim, com a luneta tampada logo na frente', () => {
    const l = ro.enfeites.find((e) => e.id === 'luneta-1')!;
    const c = ro.coisas.find((k) => k.id === 'luneta-tampada')!;
    expect(Math.abs(c.x - l.x) + Math.abs(c.y - l.y)).toBe(1);
    expect(livreRoma(ro, 'rua', c.x + 0.5, c.y + 0.8)).toBe(true);
    // e o Lívio, que espia pelo furinho, passa por ali
    const livio = ro.pessoas.find((p) => p.id === 'livio-luneta')!;
    expect(livio.rota.some(([x, y]) => Math.abs(x - c.x) <= 2 && Math.abs(y - c.y) <= 2)).toBe(true);
  });

  it('cada pessoa nova tem um caminho e um jeito próprio', () => {
    const novas = ['eolia', 'decimo-escriba', 'fabia', 'murena', 'quinta-escriba', 'estacio', 'opimia', 'gneu', 'sosia', 'arato', 'antonia-terraco', 'lavinia', 'poncio'];
    for (const id of novas) {
      const p = ro.pessoas.find((q) => q.id === id)!;
      expect(p, id).toBeTruthy();
      expect(p.visual, id).toBeTruthy();
      expect(p.rota.length, id).toBeGreaterThanOrEqual(2);
      expect(p.falas.length, id).toBeGreaterThanOrEqual(2);
    }
  });
});
