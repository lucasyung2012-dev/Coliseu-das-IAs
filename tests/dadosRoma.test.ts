import {
  CHAVES_DO_APARELHO,
  CHAVES_SINCRONIZADAS,
  aoMudarRoma,
  desempacotarRoma,
  ehSincronizada,
  empacotarRoma,
  mesclarRoma,
  pacotesIguais,
  validarPacoteRoma,
  zerarRoma,
  type PacoteRoma,
} from '@/game/dadosRoma';
import { planejarSincronizacao, progressoInicial, redefinirProgresso, validarProgresso, type Progresso } from '@/game/progresso';
import { anotar, CHAVE_CADERNO } from '@/game/roma/caderno';
import { CHAVE_MISSOES, fazerMissao } from '@/game/roma/missoes';

const pac = (chaves: Record<string, string>, zeradoEm?: string): PacoteRoma => ({ versao: 1, chaves, ...(zeradoEm ? { zeradoEm } : {}) });
const J = JSON.stringify;

/** Um localStorage de mentira (para não depender do do jsdom). */
function falso(inicial: Record<string, string> = {}) {
  const m = new Map(Object.entries(inicial));
  return {
    m,
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe('as chaves do aparelho e as da nuvem', () => {
  it('progresso da Roma vai; preferências e conta ficam no aparelho', () => {
    for (const k of ['coliseu.roma-nova.caminhos', 'coliseu.roma-nova.dia', 'coliseu.roma-nova.objetos', 'coliseu.roma-nova.caderno', 'coliseu-tutoriais-vistos', 'coliseu.tutorial.duelo', 'coliseu.mapa.visto.claude'])
      expect(ehSincronizada(k)).toBe(true);
    for (const k of CHAVES_DO_APARELHO) expect(ehSincronizada(k)).toBe(false);
    expect(ehSincronizada('coliseu.progresso.v1')).toBe(false);
    expect(ehSincronizada('coliseu.tutorial.')).toBe(false);
  });

  it('as constantes das chaves batem com as dos módulos', () => {
    expect(CHAVES_SINCRONIZADAS[CHAVE_CADERNO]).toBe('lista');
    expect(CHAVES_SINCRONIZADAS[CHAVE_MISSOES]).toBe('lista');
  });
});

describe('empacotar e desempacotar', () => {
  it('copia o texto exato das chaves de progresso e nada mais', () => {
    const g = falso({ 'coliseu.roma-nova.dia': '3', 'coliseu.roma-nova.caderno': J(['a']), 'coliseu.mapa.visto.gemini': '120', 'coliseu.som.volume': '0.2', 'coliseu.conta': '{"x":1}' });
    const p = empacotarRoma(g);
    expect(p.chaves).toEqual({ 'coliseu.roma-nova.dia': '3', 'coliseu.roma-nova.caderno': J(['a']), 'coliseu.mapa.visto.gemini': '120' });
    expect(p.zeradoEm).toBeUndefined();
    expect(g.m.size).toBe(5); // só leu
  });

  it('ida e volta: o aparelho novo fica igual ao velho', () => {
    const velho = falso({ 'coliseu.roma-nova.caminhos': J({ quem: 'helios', abertos: ['porta-1'] }), 'coliseu.roma-nova.treinos': J({ cassius: 4 }) });
    const novo = falso({ 'coliseu.som.volume': '0.5' });
    const vindo = validarPacoteRoma(JSON.parse(J(empacotarRoma(velho))))!;
    expect(desempacotarRoma(mesclarRoma(empacotarRoma(novo), vindo, true), novo)).toBe(true);
    expect(novo.getItem('coliseu.roma-nova.caminhos')).toBe(velho.getItem('coliseu.roma-nova.caminhos'));
    expect(novo.getItem('coliseu.roma-nova.treinos')).toBe(J({ cassius: 4 }));
    expect(novo.getItem('coliseu.som.volume')).toBe('0.5');
  });

  it('não escreve nada quando já está igual', () => {
    const g = falso({ 'coliseu.roma-nova.caderno': J(['a']) });
    expect(desempacotarRoma(empacotarRoma(g), g)).toBe(false);
  });

  it('uma nuvem estranha não escreve chave fora da lista', () => {
    const v = validarPacoteRoma({ versao: 1, chaves: { 'coliseu.conta': '{"renovacao":"x"}', 'coliseu.progresso.v1': '{}', 'coliseu.roma-nova.dia': '2', 'coliseu.roma-nova.cenas': 5 } })!;
    expect(v.chaves).toEqual({ 'coliseu.roma-nova.dia': '2' });
    const g = falso();
    desempacotarRoma({ versao: 1, chaves: { 'coliseu.conta': 'x', 'coliseu.roma-nova.dia': '2' } }, g);
    expect(g.getItem('coliseu.conta')).toBeNull();
    expect(validarPacoteRoma(null)).toBeNull();
    expect(validarPacoteRoma({ versao: 2, chaves: {} })).toBeNull();
    expect(validarPacoteRoma({ versao: 1, chaves: [] })).toBeNull();
  });
});

describe('juntar o aparelho com a nuvem sem perder nada', () => {
  it('listas somam (caderno, missões, cenas, tutoriais)', () => {
    const j = mesclarRoma(pac({ 'coliseu.roma-nova.caderno': J(['a', 'b']), 'coliseu-tutoriais-vistos': J(['mochila']) }), pac({ 'coliseu.roma-nova.caderno': J(['b', 'c']), 'coliseu.roma-nova.missoes': J(['f1']) }));
    expect(JSON.parse(j.chaves['coliseu.roma-nova.caderno']!)).toEqual(['a', 'b', 'c']);
    expect(j.chaves['coliseu.roma-nova.missoes']).toBe(J(['f1']));
    expect(j.chaves['coliseu-tutoriais-vistos']).toBe(J(['mochila']));
  });

  it('tarefas somam campo por campo; treinos ficam com o maior de cada um', () => {
    const j = mesclarRoma(
      pac({ 'coliseu.roma-nova.tarefas': J({ pedidas: ['pao'], passos: [], feitas: [] }), 'coliseu.roma-nova.treinos': J({ cassius: 5, helios: 1 }) }),
      pac({ 'coliseu.roma-nova.tarefas': J({ pedidas: ['pao', 'paginas'], passos: ['pao-entregue'], feitas: ['pao'] }), 'coliseu.roma-nova.treinos': J({ cassius: 2, octavius: 3 }) }),
    );
    expect(JSON.parse(j.chaves['coliseu.roma-nova.tarefas']!)).toEqual({ pedidas: ['pao', 'paginas'], passos: ['pao-entregue'], feitas: ['pao'] });
    expect(JSON.parse(j.chaves['coliseu.roma-nova.treinos']!)).toEqual({ cassius: 5, helios: 1, octavius: 3 });
  });

  it('objetos da história: fica a cópia inteira que andou mais (empate: a do aparelho)', () => {
    const pouco = J({ tem: ['chave'], emprestados: [], foram: [], marcos: [] });
    const muito = J({ tem: [], emprestados: [], foram: ['chave'], marcos: ['caixinha'], bau: { lampada: 'cassius' } });
    expect(mesclarRoma(pac({ 'coliseu.roma-nova.objetos': pouco }), pac({ 'coliseu.roma-nova.objetos': muito })).chaves['coliseu.roma-nova.objetos']).toBe(muito);
    expect(mesclarRoma(pac({ 'coliseu.roma-nova.objetos': muito }), pac({ 'coliseu.roma-nova.objetos': pouco })).chaves['coliseu.roma-nova.objetos']).toBe(muito);
    const outro = J({ tem: ['pedra'], emprestados: [], foram: [], marcos: [] });
    expect(mesclarRoma(pac({ 'coliseu.roma-nova.objetos': pouco }), pac({ 'coliseu.roma-nova.objetos': outro })).chaves['coliseu.roma-nova.objetos']).toBe(pouco);
  });

  it('caminhos: portas abertas somam; o gladiador é o do aparelho', () => {
    const j = mesclarRoma(pac({ 'coliseu.roma-nova.caminhos': J({ quem: 'cassius', abertos: ['a'] }) }), pac({ 'coliseu.roma-nova.caminhos': J({ quem: 'helios', abertos: ['b'] }) }));
    expect(JSON.parse(j.chaves['coliseu.roma-nova.caminhos']!)).toEqual({ quem: 'cassius', abertos: ['a', 'b'] });
  });

  it('dia e marca do mapa: são do aparelho; só vêm da nuvem num aparelho sem nada', () => {
    const nuvem = pac({ 'coliseu.roma-nova.dia': '5', 'coliseu.roma-nova.marca': J({ x: 1, y: 2, andar: 'rua' }), 'coliseu.roma-nova.caderno': J(['a']) });
    const usado = mesclarRoma(pac({ 'coliseu.roma-nova.dia': '2', 'coliseu.roma-nova.caderno': J(['a']) }), nuvem);
    expect(usado.chaves['coliseu.roma-nova.dia']).toBe('2');
    expect(usado.chaves['coliseu.roma-nova.marca']).toBeUndefined(); // chegou lá: a marca sumiu, não volta
    const novo = mesclarRoma(pac({}), nuvem);
    expect(novo.chaves['coliseu.roma-nova.dia']).toBe('5');
    expect(novo.chaves['coliseu.roma-nova.marca']).toBeDefined();
  });

  it('tutorial visto e mapa visto: vale o mais adiantado', () => {
    const j = mesclarRoma(pac({ 'coliseu.mapa.visto.claude': '100', 'coliseu.tutorial.duelo': '0' }), pac({ 'coliseu.mapa.visto.claude': '300', 'coliseu.tutorial.duelo': '1' }));
    expect(j.chaves['coliseu.mapa.visto.claude']).toBe('300');
    expect(j.chaves['coliseu.tutorial.duelo']).toBe('1');
  });

  it('chave estragada de um lado: fica a boa', () => {
    expect(mesclarRoma(pac({ 'coliseu.roma-nova.caderno': '{{' }), pac({ 'coliseu.roma-nova.caderno': J(['a']) })).chaves['coliseu.roma-nova.caderno']).toBe(J(['a']));
    expect(mesclarRoma(pac({ 'coliseu.roma-nova.caderno': J(['a']) }), pac({ 'coliseu.roma-nova.caderno': '{{' })).chaves['coliseu.roma-nova.caderno']).toBe(J(['a']));
  });

  it('juntar é estável: juntar de novo não muda nada', () => {
    const a = pac({ 'coliseu.roma-nova.caderno': J(['a']), 'coliseu.roma-nova.treinos': J({ cassius: 1 }) });
    const b = pac({ 'coliseu.roma-nova.caderno': J(['b']), 'coliseu.roma-nova.treinos': J({ helios: 2 }) });
    const j = mesclarRoma(a, b);
    expect(pacotesIguais(mesclarRoma(j, j), j)).toBe(true);
    expect(pacotesIguais(mesclarRoma(j, b), j)).toBe(true);
  });
});

describe('APAGAR PROGRESSO e a nuvem', () => {
  it('zerar tira só o progresso e marca a hora; preferências ficam', () => {
    const g = falso({ 'coliseu.roma-nova.caderno': J(['a']), 'coliseu.tutorial.duelo': '1', 'coliseu.som.volume': '0.3', 'coliseu.luta.modo': 'acao' });
    zerarRoma(g, '2026-12-20T10:00:00Z');
    expect(empacotarRoma(g)).toEqual(pac({ 'coliseu.tutorial.duelo': '1' }, '2026-12-20T10:00:00Z'));
    expect(g.getItem('coliseu.som.volume')).toBe('0.3');
    expect(g.getItem('coliseu.luta.modo')).toBe('acao');
  });

  it('a cópia de antes do APAGAR não volta (dos dois lados)', () => {
    const apagado = pac({ 'coliseu.roma-nova.caderno': J(['novo']) }, '2026-12-20T10:00:00Z');
    const velho = pac({ 'coliseu.roma-nova.caderno': J(['a', 'b']) });
    expect(mesclarRoma(apagado, velho)).toEqual(apagado);
    expect(mesclarRoma(velho, apagado)).toEqual(apagado);
    // O outro aparelho recebe o apagado: as chaves velhas dele saem.
    const outro = falso({ 'coliseu.roma-nova.caderno': J(['a', 'b']), 'coliseu.roma-nova.dia': '4', 'coliseu.som.volume': '1' });
    desempacotarRoma(mesclarRoma(empacotarRoma(outro), apagado), outro);
    expect(empacotarRoma(outro)).toEqual(apagado);
    expect(outro.getItem('coliseu.som.volume')).toBe('1');
  });

  it('na primeira vez de um aparelho, o que ele jogou antes de entrar na conta não some', () => {
    const apagadoNaNuvem = pac({ 'coliseu.roma-nova.caderno': J(['x']) }, '2026-12-01T00:00:00Z');
    const aparelho = pac({ 'coliseu.roma-nova.caderno': J(['meu']) });
    const j = mesclarRoma(aparelho, apagadoNaNuvem, true);
    expect(JSON.parse(j.chaves['coliseu.roma-nova.caderno']!)).toEqual(['meu', 'x']);
    expect(j.zeradoEm).toBe('2026-12-01T00:00:00Z');
  });
});

describe('planejar a sincronização (progress.json)', () => {
  const com = (over: Partial<Progresso>): Progresso => ({ ...progressoInicial(), ...over });

  it('progresso antigo da nuvem, sem o pedaço roma, continua abrindo e a Roma sobe junto', () => {
    const local = com({ atualizadoEm: '2026-12-19T00:00:00Z' });
    const nuvemAntiga = com({ trofeus: { claude: 300, chatgpt: 0, gemini: 0 }, atualizadoEm: '2026-12-20T00:00:00Z' });
    const romaAqui = pac({ 'coliseu.roma-nova.caderno': J(['a']) });
    const plano = planejarSincronizacao(local, romaAqui, JSON.parse(J(nuvemAntiga)), false);
    expect(plano.progresso.trofeus.claude).toBe(300);
    expect(plano.progresso.roma).toBeUndefined(); // no aparelho a Roma fica nas chaves de sempre
    expect(plano.roma).toEqual(romaAqui);
    const enviado = JSON.parse(plano.enviar!);
    expect(enviado.trofeus.claude).toBe(300);
    expect(enviado.roma).toEqual(romaAqui);
    expect(validarProgresso(enviado)).not.toBeNull();
  });

  it('a nuvem já tem tudo: não grava nada lá', () => {
    const p = com({ atualizadoEm: '2026-12-19T00:00:00Z' });
    const nuvem = com({ trofeus: { claude: 9, chatgpt: 0, gemini: 0 }, atualizadoEm: '2026-12-20T00:00:00Z' });
    const roma = pac({ 'coliseu.roma-nova.dia': '1' });
    const plano = planejarSincronizacao(p, roma, JSON.parse(J({ ...nuvem, roma })), false);
    expect(plano.enviar).toBeNull();
    expect(plano.progresso.trofeus.claude).toBe(9);
    expect(plano.progresso.roma).toBeUndefined();
  });

  it('só a Roma mudou: o progresso fica, a nuvem recebe a Roma somada', () => {
    const p = com({ atualizadoEm: '2026-12-20T00:00:00Z' });
    const plano = planejarSincronizacao(p, pac({ 'coliseu.roma-nova.caderno': J(['b']) }), JSON.parse(J({ ...p, roma: pac({ 'coliseu.roma-nova.caderno': J(['a']) }) })), false);
    expect(plano.progresso).toBe(p);
    expect(JSON.parse(JSON.parse(plano.enviar!).roma.chaves['coliseu.roma-nova.caderno'])).toEqual(['b', 'a']);
  });

  it('sem nada na nuvem: manda tudo', () => {
    const p = com({});
    const plano = planejarSincronizacao(p, pac({ 'coliseu.roma-nova.dia': '3' }), null, true);
    expect(JSON.parse(plano.enviar!).roma.chaves['coliseu.roma-nova.dia']).toBe('3');
  });
});

describe('no navegador de verdade (jsdom)', () => {
  beforeEach(() => localStorage.clear());

  it('anotar no caderno e fazer missão avisam a sincronização', () => {
    const vistos: boolean[] = [];
    const parar = aoMudarRoma((deFora) => vistos.push(deFora));
    anotar('curiosidade-1');
    fazerMissao('foragido-x');
    parar();
    expect(vistos).toEqual([false, false]);
    expect(Object.keys(empacotarRoma().chaves).sort()).toEqual([CHAVE_CADERNO, CHAVE_MISSOES].sort());
  });

  it('APAGAR PROGRESSO também zera o caderno e as missões, e deixa o volume', () => {
    anotar('curiosidade-1');
    localStorage.setItem('coliseu.som.volume', '0.4');
    redefinirProgresso();
    expect(localStorage.getItem(CHAVE_CADERNO)).toBeNull();
    expect(localStorage.getItem('coliseu.som.volume')).toBe('0.4');
    expect(empacotarRoma().zeradoEm).toBeTruthy();
  });
});
