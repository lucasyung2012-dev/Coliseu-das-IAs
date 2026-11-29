import { CHEFES_ACAO, novoChefeFeito } from '@/game/acao/chefesAcao';
import { novaLutaAcao, novaLutaHistoria, novoInimigo, passoAcao, SEM_ENTRADA, type Entrada, type EstadoAcao, type Inimigo } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';

/** Os chefões feitos à mão (29/11/2026): cada um com o truque dele. */
const DT = 1 / 60;
function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
  let s = s0;
  for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
  return s;
}
const tocar = (s: EstadoAcao, extra: Partial<Entrada> = {}) => rodar(rodar(s, { golpe: true, ...extra }, 0.05), extra, 0.02);
/** Uma arena com o chefão `id` (com as coisas do cenário dele), o herói em `hx` e o chefão em `x`. */
function arena(id: string, f: Partial<Inimigo> = {}, x = 12, hx = 8): EstadoAcao {
  const s = novaLutaAcao('cassius', 'chefe', id);
  return { ...s, heroi: { ...s.heroi, x: hx }, inimigos: [{ ...novoChefeFeito(id, x, 'chefe', 0), ...f }] };
}
const chefe = (s: EstadoAcao) => s.inimigos.find((i) => i.id === 'chefe')!;
/** Força o próximo golpe: o nome tem que estar na ordem da fase. */
function proximo(id: string, golpe: string, fase = 0): Partial<Inimigo> {
  const ordem = CHEFES_ACAO[id]!.ordem[fase]!;
  return { estado: 'anda', estadoAte: 0, vez: ordem.indexOf(golpe), fase };
}

describe('todos os chefões feitos à mão', () => {
  it('existem na história, têm golpes para cada nome da ordem e um aviso para cada golpe', () => {
    for (const [id, c] of Object.entries(CHEFES_ACAO)) {
      expect(INIMIGOS[id], id).toBeDefined();
      for (const fase of c.ordem) for (const g of fase) {
        expect(c.golpes[g], `${id}: ${g}`).toBeDefined();
        expect(c.avisos[g], `${id}: aviso de ${g}`).toBeTruthy();
      }
    }
  });
  it('na história, viram o chefão feito à mão (com as coisas do cenário dele)', () => {
    for (const id of Object.keys(CHEFES_ACAO)) {
      const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS[id]!] });
      expect(s.inimigos[0]!.tipo, id).toBe('feito');
      expect(s.inimigos[0]!.chefe).toBe(id);
      expect(s.inimigos[0]!.vida).toBe(CHEFES_ACAO[id]!.vida);
    }
  });
  it('cada um aguenta 25 segundos de luta sem quebrar (e machuca quem fica parado)', () => {
    for (const id of Object.keys(CHEFES_ACAO)) {
      for (const fase of [0, 1, 2]) {
        let s = arena(id, { fase, estadoAte: 0 });
        s = { ...s, naoPerde: true };
        s = rodar(s, {}, 25);
        expect(s.heroi.vida, `${id} fase ${fase + 1}`).toBeLessThan(s.heroi.vidaMax);
        expect(Number.isFinite(chefe(s).x), id).toBe(true);
      }
    }
  });
  it('cada um cai: a luta acaba em vitória', () => {
    for (const id of Object.keys(CHEFES_ACAO)) {
      let s = arena(id, { vida: 1, estado: 'atordoado', estadoAte: 99 }, 9, 8);
      s = rodar(tocar(s), {}, 0.6);
      expect(s.fim, id).toBe('vitoria');
    }
  });
});

describe('o Pretor de Aço', () => {
  it('de frente, o escudo segura o golpe comum', () => {
    let s = arena('pretor-de-aco', { estado: 'anda', estadoAte: 99, dir: -1 }, 9, 8);
    s = rodar(tocar(s), {}, 0.2);
    expect(chefe(s).vida).toBe(CHEFES_ACAO['pretor-de-aco']!.vida);
    expect(s.eventos.some((ev) => ev.tipo === 'defendeu')).toBe(true);
  });
  it('pelas costas, entra', () => {
    let s = arena('pretor-de-aco', { estado: 'anda', estadoAte: 99, dir: 1 }, 9, 8);
    s = { ...s, heroi: { ...s.heroi, x: 8 } };
    // ele olha para longe (dir 1) e o herói bate nas costas: força o olhar no próximo quadro
    s = { ...s, inimigos: s.inimigos.map((i) => ({ ...i, estado: 'atordoado' as const, estadoAte: 0.05 })) };
    s = rodar(tocar(s), {}, 0.2);
    expect(chefe(s).vida).toBeLessThan(CHEFES_ACAO['pretor-de-aco']!.vida);
  });
  it('a investida que bate na coluna deixa ele tonto', () => {
    // coluna em 5: o herói em 3 (atrás da coluna), o Pretor vem da direita
    let s = arena('pretor-de-aco', proximo('pretor-de-aco', 'investida'), 12, 3);
    s = rodar(s, { pular: true }, 2.2);
    expect(s.eventos.some((ev) => ev.tipo === 'bateu') || chefe(s).estado === 'atordoado').toBe(true);
  });
  it('fase 3: chama os escudeiros', () => {
    let s = arena('pretor-de-aco', proximo('pretor-de-aco', 'testudo', 2));
    s = rodar(s, {}, 1.6);
    expect(s.inimigos.filter((i) => i.tipo === 'pretoriano').length).toBe(2);
  });
});

describe('o Titã (Censor)', () => {
  it('os pisões marcam e depois acertam quem ficou na marca', () => {
    let s = arena('censor-tita', proximo('censor-tita', 'pisoes'));
    s = rodar(s, {}, 0.5);
    expect(chefe(s).alvos?.length).toBe(3);
    s = rodar(s, {}, 1);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('o raio do olho varre o chão, e depois ele cansa', () => {
    let s = arena('censor-tita', proximo('censor-tita', 'raio'), 14, 4);
    s = rodar(s, {}, 1.4);
    expect(chefe(s).varre).toBeDefined();
    s = rodar(s, {}, 2);
    expect(s.eventos.some((ev) => ev.tipo === 'cansado') || chefe(s).estado === 'atordoado').toBe(true);
  });
  it('a Resposta Única: o golpe aprendido não entra e ele revida', () => {
    let s = arena('censor-tita', { estado: 'atordoado', estadoAte: 99 }, 9, 8);
    s = { ...s, memoria: { ultimos: [], aprendidos: ['golpe'] } };
    s = rodar(tocar(s), {}, 0.2);
    expect(chefe(s).vida).toBe(CHEFES_ACAO['censor-tita']!.vida);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('a versão do Octavius joga correntes em leque (baixa, alta, baixa)', () => {
    let s = arena('censor-tita-octavius', proximo('censor-tita-octavius', 'correntes'), 18, 2);
    s = rodar(s, {}, 1.2);
    const alturas = s.projeteis.filter((p) => p.forma === 'corrente').map((p) => p.y);
    expect(alturas.length).toBeGreaterThanOrEqual(2);
    expect(alturas.some((y) => y > 1.5)).toBe(true);
  });
  it('a versão do Helios é no escuro e se copia (a luz do espelho desfaz)', () => {
    let s = arena('censor-tita-helios', proximo('censor-tita-helios', 'copias', 1));
    expect(s.escuro).toBe(true);
    s = rodar(s, {}, 1.2);
    expect(s.inimigos.filter((i) => i.copia).length).toBeGreaterThanOrEqual(1);
  });
});

describe('as cópias dos chefões feitos à mão', () => {
  it('bater na cópia: era falsa; bater no verdadeiro: as cópias somem e ele cansa', () => {
    let s = arena('censor-tita-helios', { estado: 'anda', estadoAte: 99 }, 9, 8);
    s = { ...s, inimigos: [...s.inimigos, { ...novoInimigo('feito', 15, 'copia-a', 99), chefe: 'censor-tita-helios', vida: 1, vidaMax: 1, copia: true, alvoX: 99 }] };
    s = rodar(tocar(s), {}, 0.2);
    expect(s.eventos.some((ev) => ev.tipo === 'achou')).toBe(true);
    expect(s.inimigos.find((i) => i.id === 'copia-a')!.estado).toBe('morto');
  });
});
