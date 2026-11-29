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
/** Onde está a coisa do cenário (cada arena tem a sua largura: as coisas vão junto, proporcionais). */
const ondeEsta = (id: string, desenho: string) => novaLutaAcao('cassius', 'chefe', id).aderecos.filter((a) => a.def.desenho === desenho).map((a) => a.x);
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
      s = { ...s, aderecos: s.aderecos.map((a) => ({ ...a, luzAte: 99 })) }; // o Gigante so apanha na luz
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
  it('cansado (depois de bater na coluna), entra', () => {
    let s = arena('pretor-de-aco', { estado: 'atordoado', estadoAte: 99, dir: -1 }, 9, 8);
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
  it('a versão do Helios é no escuro, com reflexos de luz vindo dos dois lados (baixo e alto)', () => {
    let s = arena('censor-tita-helios', proximo('censor-tita-helios', 'reflexos', 1), 10, 8);
    expect(s.escuro).toBe(true);
    s = rodar(s, {}, 1);
    const luz = s.projeteis.filter((p) => p.forma === 'luz');
    expect(luz.some((p) => p.vx > 0 && p.y < 1)).toBe(true);
    expect(luz.some((p) => p.vx < 0 && p.y > 1.5)).toBe(true);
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

describe('os chefões do mar', () => {
  it('Ferrugem: a âncora cai na marca e a corrente puxa quem fica no chão', () => {
    let s = arena('almirante-ferrugem', proximo('almirante-ferrugem', 'ancora'), 14, 4);
    s = rodar(s, {}, 1.5);
    expect(s.eventos.some((ev) => ev.tipo === 'cai' && ev.texto === 'ancora') || chefe(s).alvoX !== undefined).toBe(true);
    const antes = s.heroi.x;
    s = rodar(s, {}, 2.5);
    expect(s.heroi.x).toBeGreaterThan(antes + 3);
  });
  it('Ferrugem: os caixotes seguram a rajada', () => {
    // caixotes em 5: o herói em 3 (atrás), o Almirante em 14
    let s = arena('almirante-ferrugem', proximo('almirante-ferrugem', 'rajada'), 14, 3);
    s = rodar(s, {}, 2.4);
    expect(s.heroi.vida).toBe(s.heroi.vidaMax);
    expect(s.eventos.some((ev) => ev.tipo === 'bloqueio')).toBe(true);
  });
  it('Feitor: as ondas vêm no ritmo do tambor (a terceira é grande)', () => {
    let s = arena('feitor-tambor', { estado: 'anda', estadoAte: 99 }, 12, 3);
    s = rodar(s, {}, 3.6);
    expect(chefe(s).medidor).toBeGreaterThanOrEqual(1);
    expect(s.projeteis.some((p) => p.tipo === 'onda') || s.heroi.vida < s.heroi.vidaMax).toBe(true);
  });
  it('Feitor: bater no tambor quebra o ritmo e ele cansa', () => {
    // o herói logo à esquerda do tambor, olhando para a direita
    const tx = ondeEsta('feitor-tambor', 'tambor')[0]!;
    let s = arena('feitor-tambor', { estado: 'anda', estadoAte: 99 }, 6, tx - 1);
    s = { ...s, heroi: { ...s.heroi, dir: 1 } };
    s = rodar(tocar(s), {}, 0.2);
    expect(chefe(s).estado).toBe('atordoado');
  });
  it('Almirante de Aço: o mastro segura a rajada', () => {
    let s = arena('almirante-aco', proximo('almirante-aco', 'rajada'), 17, 4.5);
    s = rodar(s, {}, 3);
    expect(s.eventos.some((ev) => ev.tipo === 'bloqueio')).toBe(true);
  });
  it('Leviatã: mergulha (não apanha), a sombra segue, ele sai e cansa', () => {
    let s = arena('leviata', proximo('leviata', 'mergulho'), 12, 6);
    s = rodar(s, {}, 1.2);
    expect(chefe(s).escondido).toBe(true);
    const vida = chefe(s).vida;
    s = rodar(s, {}, 3.4);
    expect(chefe(s).escondido).toBe(false);
    expect(chefe(s).vida).toBe(vida);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
});

describe('os chefões da noite', () => {
  it('Cobrador: o golpe dele rouba o Ânimo e enche a cobiça', () => {
    let s = arena('cobrador', proximo('cobrador', 'cobranca'), 10, 7);
    s = { ...s, heroi: { ...s.heroi, animo: 60 } };
    s = rodar(s, {}, 1.4);
    expect(s.heroi.animo).toBeLessThan(60);
    expect(chefe(s).medidor).toBeGreaterThan(0);
  });
  it('Cobrador: nos sacos, ele vira saco e as cópias também', () => {
    let s = arena('cobrador', proximo('cobrador', 'sacos'));
    s = rodar(s, {}, 1.2);
    expect(chefe(s).forma).toBe('saco');
    expect(s.inimigos.filter((i) => i.copia).length).toBe(2);
  });
  it('Eclipse: apaga (não apanha) e volta atrás de você', () => {
    let s = arena('eclipse', proximo('eclipse', 'apagar'), 14, 8);
    s = rodar(s, {}, 1);
    expect(chefe(s).escondido).toBe(true);
    s = rodar(s, {}, 2);
    expect(chefe(s).escondido).toBe(false);
    expect(Math.abs(chefe(s).x - s.heroi.x)).toBeLessThan(4.5);
  });
  it('Eclipse: a lanterna mostra ele apagado e ele cansa', () => {
    // lanterna em 5: o herói em 4 olhando para a direita
    let s = arena('eclipse', proximo('eclipse', 'apagar'), 14, 4);
    s = rodar(s, {}, 0.9);
    s = { ...s, heroi: { ...s.heroi, dir: 1 } };
    s = rodar(tocar(s), {}, 0.2);
    expect(chefe(s).estado).toBe('atordoado');
  });
  it('Caçador: o bote perto da chaminé termina nela (ele fica tonto)', () => {
    // chaminé em 6: o herói em 6.5
    let s = arena('cacador-sombras', proximo('cacador-sombras', 'bote'), 13, 6.5);
    s = rodar(s, {}, 1.2);
    expect(s.eventos.some((ev) => ev.tipo === 'bateu') || chefe(s).estado === 'atordoado').toBe(true);
  });
  it('Guardião: a comporta devolve o jato e ele cansa', () => {
    // o herói logo à esquerda da comporta, olhando para a direita; o jato vem
    const cx = ondeEsta('guardiao-aqueduto', 'comporta')[0]!;
    let s = arena('guardiao-aqueduto', proximo('guardiao-aqueduto', 'jato'), 14 * 1.3, cx - 1);
    s = rodar(s, {}, 1.2);
    expect(chefe(s).varre).toBeDefined();
    s = { ...s, heroi: { ...s.heroi, dir: 1 } };
    s = rodar(tocar(s), {}, 0.2);
    expect(chefe(s).estado).toBe('atordoado');
    expect(chefe(s).vida).toBeLessThan(CHEFES_ACAO['guardiao-aqueduto']!.vida);
  });
  it('Guardião: o redemoinho puxa quem fica parado', () => {
    let s = arena('guardiao-aqueduto', proximo('guardiao-aqueduto', 'redemoinho', 2), 14, 8);
    const x0 = s.heroi.x;
    s = rodar(s, {}, 2.2);
    expect(s.heroi.x).toBeGreaterThan(x0 + 1);
  });
});

describe('os chefões finais', () => {
  it('Sibila: a profecia cai nas marcas numa ordem (e ao contrário na fase 3)', () => {
    let s = arena('sibila-corrompida', proximo('sibila-corrompida', 'profecia'), 14, 8);
    s = rodar(s, {}, 0.5);
    const marcas = [...(chefe(s).alvos ?? [])];
    expect(marcas.length).toBe(3);
    s = rodar(s, {}, 1.2);
    const primeiro = s.eventos.find((ev) => ev.tipo === 'pilar');
    expect(primeiro?.x).toBeCloseTo(marcas[0]!, 3);
    let e = arena('sibila-corrompida', proximo('sibila-corrompida', 'profecia', 2), 14, 8);
    e = rodar(e, {}, 0.5);
    const m2 = [...(chefe(e).alvos ?? [])];
    e = rodar(e, {}, 1.1);
    expect(e.eventos.find((ev) => ev.tipo === 'pilar')?.x).toBeCloseTo(m2[2]!, 3);
  });
  it('Gigante: no escuro o golpe não entra; perto do espelho aceso, entra', () => {
    let s = arena('gigante-sombras', { estado: 'atordoado', estadoAte: 99 }, 8.3, 7.3);
    s = rodar(tocar(s), {}, 0.2);
    expect(chefe(s).vida).toBe(CHEFES_ACAO['gigante-sombras']!.vida);
    expect(s.eventos.some((ev) => ev.tipo === 'escuro')).toBe(true);
    const meio = ondeEsta('gigante-sombras', 'espelho').sort((a, b) => Math.abs(a - 12) - Math.abs(b - 12))[0]!;
    let l = arena('gigante-sombras', { estado: 'atordoado', estadoAte: 99 }, meio - 1, meio - 2);
    l = { ...l, aderecos: l.aderecos.map((a) => (a.x === meio ? { ...a, luzAte: 99 } : a)) };
    l = rodar(tocar(l), {}, 0.2);
    expect(chefe(l).vida).toBeLessThan(CHEFES_ACAO['gigante-sombras']!.vida);
  });
  it('Gigante: bater no espelho acende a luz', () => {
    // espelho em 4: o herói em 3 olhando para a direita
    let s = arena('gigante-sombras', { estado: 'anda', estadoAte: 99 }, 14, 3);
    s = { ...s, heroi: { ...s.heroi, dir: 1 } };
    s = rodar(tocar(s), {}, 0.2);
    expect(s.aderecos.some((a) => (a.luzAte ?? 0) > s.t)).toBe(true);
  });
  it('Núcleo: usa o truque de vários chefões', () => {
    const c = CHEFES_ACAO.nucleo!;
    expect(Object.keys(c.golpes)).toEqual(expect.arrayContaining(['bafo', 'paginas', 'ancora', 'raio', 'mergulho', 'copias']));
    let s = arena('nucleo', proximo('nucleo', 'mergulho', 1), 12, 6);
    s = rodar(s, {}, 1.2);
    expect(chefe(s).escondido).toBe(true);
  });
});

describe('menos cópias (29/11/2026): só o Arquivista, o Cobrador e o Núcleo se copiam', () => {
  it('quem se copia', () => {
    const copiam = Object.entries(CHEFES_ACAO).filter(([, c]) => Object.values(c.golpes).some((g) => String(g.comeca).includes('chamarCopias'))).map(([id]) => id);
    expect(copiam.sort()).toEqual(['cobrador', 'nucleo']);
  });
  it('Caçador: sobe no telhado (some) e as telhas caem nas marcas', () => {
    let s = arena('cacador-sombras', proximo('cacador-sombras', 'telhas'), 13, 8);
    s = rodar(s, {}, 1.2);
    expect(chefe(s).escondido).toBe(true);
    s = rodar(s, {}, 1.4);
    expect(chefe(s).escondido).toBe(false);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('Sibila: a visão passa alto (quem fica no chão não leva)', () => {
    let s = arena('sibila-corrompida', proximo('sibila-corrompida', 'visao'), 14, 6);
    s = rodar(s, {}, 2.6);
    expect(s.heroi.vida).toBe(s.heroi.vidaMax);
  });
});

describe('cada chefão com golpes só dele (29/11/2026)', () => {
  it('Sibila: os olhos saem das duas pontas do templo ao mesmo tempo', () => {
    let s = arena('sibila-corrompida', proximo('sibila-corrompida', 'orbes'), 14, 8);
    s = rodar(s, {}, 1);
    const xs = s.projeteis.filter((p) => p.de === 'inimigo').map((p) => p.vx);
    expect(xs.some((v) => v > 0) && xs.some((v) => v < 0)).toBe(true);
  });
  it('Eclipse: os orbes vão atrás de você', () => {
    let s = arena('eclipse', proximo('eclipse', 'orbes'), 14, 4);
    s = rodar(s, {}, 1.6);
    const orbes = s.projeteis.filter((p) => p.acertou.includes('segue'));
    expect(orbes.length).toBeGreaterThan(0);
    expect(orbes.every((p) => p.vx < 0)).toBe(true);
  });
  it('Ferrugem: o gancho vai e volta', () => {
    let s = arena('almirante-ferrugem', proximo('almirante-ferrugem', 'rajada'), 14, 8);
    s = { ...s, aderecos: [] };
    s = rodar(s, { pular: true }, 1.7);
    expect(s.projeteis.some((p) => p.acertou.includes('volta') && p.vx > 0) || s.eventos.some((ev) => ev.tipo === 'dano')).toBe(true);
  });
  it('Leviatã: a onda gigante só passa esquivando', () => {
    let s = arena('leviata', proximo('leviata', 'jato'), 14, 9);
    s = rodar(s, { pular: true }, 1.6);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
  it('Gigante: a sombra que engole deixa só perto dos espelhos', () => {
    const espelhos = ondeEsta('gigante-sombras', 'espelho');
    let s = arena('gigante-sombras', proximo('gigante-sombras', 'circulos'), 16, espelhos[1]! + 0.2);
    s = rodar(s, {}, 0.8);
    const alvos = chefe(s).alvos ?? [];
    expect(alvos.length).toBeGreaterThanOrEqual(5);
    expect(alvos.every((x) => espelhos.every((e) => Math.abs(x - e) >= 1.7))).toBe(true);
  });
});

describe('o Leão Mecânico: a arena entra na luta', () => {
  const leao = (s: EstadoAcao) => s.inimigos.find((i) => i.tipo === 'leao')!;
  it('tem as grades dos portões nas pontas', () => {
    const s = novaLutaAcao('cassius', 'chefe', 'leao');
    expect(s.aderecos.filter((a) => a.def.desenho === 'grade').length).toBe(2);
  });
  it('a investida que bate na parede embaixo da grade: a grade cai nele', () => {
    let s = novaLutaAcao('cassius', 'chefe', 'leao');
    const l = leao(s);
    s = { ...s, heroi: { ...s.heroi, x: 6 }, inimigos: [{ ...l, x: 3, dir: -1, estado: 'ataca', ataque: 'investida', estadoAte: 99, vx: -10 }] };
    s = rodar(s, {}, 0.4);
    expect(s.eventos.some((ev) => ev.tipo === 'grade')).toBe(true);
    expect(leao(s).vida).toBeLessThan(l.vidaMax - 30);
  });
  it('a plateia cheia joga flores (vida)', () => {
    let s = novaLutaAcao('cassius', 'chefe', 'leao');
    s = { ...s, heroi: { ...s.heroi, vida: 50 }, inimigos: [{ ...leao(s), plateia: 99.5, estado: 'atordoado', estadoAte: 99 }] };
    s = { ...s, eventos: [...s.eventos, { id: 9999, tipo: 'perfeito', x: 5, y: 2, t: s.t }] };
    s = rodar(s, {}, 0.1);
    expect(s.heroi.vida).toBeGreaterThan(50);
    expect(s.eventos.some((ev) => ev.tipo === 'plateia')).toBe(true);
  });
  it('fase 3: os portões abrem (filhotes) e o chão em brasa queima', () => {
    let s = novaLutaAcao('cassius', 'chefe', 'leao');
    s = { ...s, heroi: { ...s.heroi, x: 5 }, inimigos: [{ ...leao(s), fase: 2, estado: 'atordoado', estadoAte: 99 }], chamas: [{ x: 5, desde: 0, ate: 99 }] };
    s = rodar(s, {}, 0.3);
    expect(s.inimigos.filter((i) => i.tipo === 'rato').length).toBe(2);
    expect(s.heroi.vida).toBeLessThan(s.heroi.vidaMax);
  });
});

describe('revisão (29/11/2026)', () => {
  const leao = (s: EstadoAcao) => s.inimigos.find((i) => i.tipo === 'leao')!;
  it('defender em cima da brasa não tira vida a cada quadro', () => {
    let s = novaLutaAcao('cassius', 'chefe', 'leao');
    s = { ...s, heroi: { ...s.heroi, x: 5, dir: 1 }, inimigos: [{ ...leao(s), x: 15, estado: 'atordoado', estadoAte: 99 }], chamas: [{ x: 5.3, desde: 0, ate: 99 }] };
    s = rodar(s, { defesa: true }, 1);
    expect(s.heroi.vida).toBeGreaterThan(s.heroi.vidaMax - 15);
  });
  it('a investida que começa encostada na parede, indo para longe dela, não para na hora', () => {
    let s = novaLutaAcao('cassius', 'chefe', 'leao');
    s = { ...s, heroi: { ...s.heroi, x: 10 }, inimigos: [{ ...leao(s), x: 1.2, dir: 1, estado: 'ataca', ataque: 'investida', estadoAte: 99, vx: 10 }] };
    s = rodar(s, {}, 0.1);
    expect(s.eventos.some((ev) => ev.tipo === 'grade')).toBe(false);
  });
});
