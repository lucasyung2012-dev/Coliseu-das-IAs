import { aberto, aindaLa, altura, andarDoElevador, baseDe, dentroDe, ehSala, passagemLivre, presente, type AlvoRoma, type Andar, type CoisaRoma, type EstadoRoma, type Guardado, type Passagem, type Roma } from './romaNova';

/**
 * AS COISAS QUE DÁ PARA USAR SE MOSTRAM (21/12/2026, os cinco jogadores de teste: "ninguém achou os barris, os
 * porões, as portas dos fundos nem as mesas de xadrez"; "o botão só diz CHEGUE PERTO").
 *
 * - `rotuloDoAlvo`: o botão de usar diz o verbo e o nome do que está na frente ("ABRIR BARRIL", "JOGAR XADREZ",
 *   "DESCER AO ESGOTO", "ENTRAR PELOS FUNDOS"). Uma porta que leva ao esgoto diz isso no botão.
 * - `interativosPerto`: a poucos passos dele, as 1 a 3 coisas mais perto que dá para usar (porta, porta dos
 *   fundos, alçapão, bueiro, barril, baú, mesa de xadrez, placa, pessoa...), cada uma com o seu ícone em pixel
 *   (Icones.tsx). A tela põe o ícone em cima de cada uma.
 * - `mesmoAlvo` / `aindaAlcanca`: o botão usa o que ele MOSTRA (num aparelho lento, entre o desenho do botão e o
 *   toque, o gladiador escorregava e a porta virava o bueiro do lado: a Sofia "entrou numa casa" e caiu no esgoto).
 *
 * Os textos novos são RASCUNHO.
 */

/** O nome curto de cada móvel que abre (para o botão: "ABRIR BARRIL"). RASCUNHO */
const NOME_DO_MOVEL: Record<Guardado['tipo'], string> = {
  barril: 'BARRIL',
  bau: 'BAÚ',
  estante: 'ESTANTE',
  despensa: 'ARMÁRIO',
  gaveteiro: 'GAVETAS',
  forno: 'FORNO',
};
/** O ícone de cada móvel que abre. */
const ICONE_DO_MOVEL: Record<Guardado['tipo'], string> = {
  barril: 'barril',
  bau: 'bau',
  estante: 'livro',
  despensa: 'armario',
  gaveteiro: 'armario',
  forno: 'fogo',
};

/** Leva a um porão (ou à adega): a sala de baixo da casa. */
function ehPorao(r: Roma, a: Andar): boolean {
  if (!ehSala(a)) return false;
  const sala = r.salas[a.slice(5)];
  return !!sala && ((sala.nivel ?? 0) < 0 || sala.estilo === 'porao' || /porão|adega/i.test(sala.nome));
}

/** Para onde a passagem leva, olhando da ponta em que ele está. */
function destinoDa(g: Passagem, s: Pick<EstadoRoma, 'andar' | 'x' | 'y'>) {
  return g.a.andar === s.andar && Math.hypot(g.a.x + 0.5 - s.x, g.a.y + 0.6 - s.y) < 1.2 ? g.b : g.b.andar === s.andar && Math.hypot(g.b.x + 0.5 - s.x, g.b.y + 0.6 - s.y) < 1.2 ? g.a : g.a.andar === s.andar ? g.b : g.a;
}

/** O texto e o ícone da passagem (o escrito do botão e o desenho em cima dela). */
function rotuloDaPassagem(r: Roma, g: Passagem, sobe: boolean, para: Andar): { icone: string; texto: string } {
  if (g.tipo === 'barco') return { icone: 'barco', texto: 'EMBARCAR' };
  // RASCUNHO: os nomes de para onde vai
  if (para === 'baixo') return { icone: g.tipo === 'bueiro' ? 'bueiro' : 'alcapao', texto: 'DESCER AO ESGOTO' };
  if (para === 'telhado') return { icone: 'escada', texto: 'SUBIR AO TELHADO' };
  if (para === 'rua' && !sobe) return { icone: 'escada', texto: 'DESCER À RUA' };
  if (para === 'rua') return { icone: g.tipo === 'bueiro' ? 'bueiro' : 'escada', texto: 'SUBIR À RUA' };
  // RASCUNHO: nas catacumbas, o botão diz o nome do lugar ("DESCER AO OSSÁRIO"), não "porão"
  const salaDestino = ehSala(para) ? r.salas[para.slice(5)] : undefined;
  if (!sobe && salaDestino?.estilo === 'catacumbas') {
    const m = /^(O|A|Os|As) (.+)$/.exec(salaDestino.nome);
    const artigo = m ? { O: 'AO', A: 'À', Os: 'AOS', As: 'ÀS' }[m[1] as 'O' | 'A' | 'Os' | 'As'] : 'PARA';
    return { icone: 'alcapao', texto: `DESCER ${artigo} ${(m?.[2] ?? salaDestino.nome).toUpperCase()}` };
  }
  if (!sobe && ehPorao(r, para)) return { icone: 'alcapao', texto: 'DESCER AO PORÃO' };
  return { icone: g.tipo === 'descida' && !sobe ? 'alcapao' : 'escada', texto: sobe ? 'SUBIR' : 'DESCER' };
}

/** O que a coisa faz (o verbo e o ícone). */
function rotuloDaCoisa(c: CoisaRoma): { icone: string; texto: string; marca: string } {
  if (c.barco) return { icone: 'barco', texto: 'NAVEGAR', marca: 'barco' };
  if (c.bauDe) return { icone: 'bau', texto: 'ABRIR BAÚ', marca: 'bau' };
  if (c.guardado) return { icone: 'mao', texto: `ABRIR ${NOME_DO_MOVEL[c.guardado.tipo] ?? ''}`.trim(), marca: ICONE_DO_MOVEL[c.guardado.tipo] ?? 'mao' };
  if (c.caixaImagens) return { icone: 'olho', texto: 'LIGAR', marca: 'olho' };
  if (c.jogo === 'xadrez') return { icone: 'xadrez', texto: 'JOGAR XADREZ', marca: 'xadrez' };
  if (c.mirante) return { icone: 'luneta-mirante', texto: 'OLHAR', marca: 'luneta-mirante' };
  if (c.treino) return { icone: 'gladio', texto: 'TREINAR', marca: 'gladio' };
  return { icone: 'lupa', texto: 'EXAMINAR', marca: 'placa' };
}

/** O botão de usar: o desenho e a palavra mudam com o que está na frente (e dizem o nome da coisa). */
export function rotuloDoAlvo(r: Roma, a: AlvoRoma | null, s: Pick<EstadoRoma, 'andar' | 'x' | 'y'>): { icone: string; texto: string } {
  // (20/12) apagado, ele diz o que fazer: chegar perto de alguém ou de uma porta
  if (!a) return { icone: 'acao', texto: 'CHEGUE PERTO' };
  if (a.tipo === 'pessoa') return { icone: 'balao', texto: 'FALAR' };
  if (a.tipo === 'coisa') {
    const { icone, texto } = rotuloDaCoisa(a.c);
    return { icone, texto };
  }
  if (a.tipo === 'porta') {
    // RASCUNHO: a porta de trás e a do lado
    if (a.pelos) return { icone: 'porta', texto: a.pelos.lado === 'fundo' ? 'ENTRAR PELOS FUNDOS' : 'ENTRAR PELO LADO' };
    const sala = a.predio.sala ? r.salas[a.predio.sala] : undefined;
    return { icone: 'porta', texto: sala?.embaixo ? 'ENTRAR E DESCER' : 'ENTRAR' };
  }
  if (a.tipo === 'descanso') return a.d.cama ? { icone: 'lua', texto: 'DEITAR' } : { icone: 'relogio', texto: 'ESPERAR' };
  if (a.tipo === 'obstaculo') return { icone: a.o.quem === 'cassius' ? 'mao' : a.o.quem === 'octavius' ? 'corda' : 'olho', texto: a.o.quem === 'cassius' ? 'EMPURRAR' : a.o.quem === 'octavius' ? 'SUBIR' : 'REPARAR' };
  if (a.tipo === 'elevador') return a.e.foraDeServico ? { icone: 'lupa', texto: 'LER PLACA' } : { icone: 'engrenagem', texto: 'ELEVADOR' };
  const { texto } = rotuloDaPassagem(r, a.g, a.sobe, destinoDa(a.g, s).andar);
  return { icone: a.g.tipo === 'barco' ? 'barco' : a.sobe ? 'cima' : 'baixo', texto };
}

/** Uma coisa por perto que dá para usar, com o ícone que aparece em cima dela. */
export interface Interativo {
  /** Um nome único (para a tela). */
  id: string;
  /** Onde fica no mapa (o ícone vai em cima) e a altura dele. A pessoa: o pé dela (a tela põe o ícone em cima da cabeça). */
  x: number;
  y: number;
  alt: number;
  icone: string;
  /** A distância até o gladiador (quadradinhos). */
  d: number;
  alvo: AlvoRoma;
}

/** A poucos passos: até onde os ícones aparecem (quadradinhos). */
export const RAIO_DOS_ICONES = 4;
/** As pessoas já se veem andando: o balão só bem perto. */
const RAIO_DAS_PESSOAS = 2.2;

/** O ícone em cima de um alvo (o mesmo desenho do botão, mas a porta é uma porta, o bueiro é uma grade...). */
export function iconeDoAlvo(r: Roma, a: AlvoRoma, s: Pick<EstadoRoma, 'andar' | 'x' | 'y'>): string {
  if (a.tipo === 'pessoa') return 'balao';
  if (a.tipo === 'coisa') return rotuloDaCoisa(a.c).marca;
  if (a.tipo === 'porta') return 'porta';
  if (a.tipo === 'descanso') return a.d.cama ? 'lua' : 'relogio';
  if (a.tipo === 'obstaculo') return a.o.quem === 'cassius' ? 'mao' : a.o.quem === 'octavius' ? 'corda' : 'olho';
  if (a.tipo === 'elevador') return 'engrenagem';
  return rotuloDaPassagem(r, a.g, a.sobe, destinoDa(a.g, s).andar).icone;
}

/** Um nome único do alvo (para saber se o botão ainda mostra a mesma coisa). */
export function chaveDoAlvo(a: AlvoRoma): string {
  switch (a.tipo) {
    case 'pessoa':
      return `p:${a.p.id}`;
    case 'coisa':
      return `c:${a.c.id}`;
    case 'porta':
      return `d:${a.predio.id}:${a.pelos ? `${a.pelos.lado}${a.pelos.u}` : 'frente'}`;
    case 'descanso':
      return `b:${a.d.id}`;
    case 'obstaculo':
      return `o:${a.o.id}`;
    case 'elevador':
      return `e:${a.e.id}`;
    default:
      return `g:${a.g.id}:${a.sobe ? 's' : 'd'}`;
  }
}
export const mesmoAlvo = (a: AlvoRoma | null, b: AlvoRoma | null) => !!a && !!b && chaveDoAlvo(a) === chaveDoAlvo(b);

/** Onde o alvo fica no mapa (o ponto que o jogo mede para saber se está perto). */
export function pontoDoAlvo(s: Pick<EstadoRoma, 'pessoas' | 'andar'>, a: AlvoRoma): { x: number; y: number; alt: number } {
  switch (a.tipo) {
    case 'pessoa': {
      const at = s.pessoas[a.p.id];
      return { x: at?.x ?? a.p.rota[0]![0] + 0.5, y: at?.y ?? a.p.rota[0]![1] + 0.8, alt: 2.4 };
    }
    case 'coisa':
      return { x: a.c.x + 0.5, y: a.c.y + 0.5, alt: a.c.noAlto ? 2.2 : 1.1 };
    case 'porta':
      return a.pelos ? { x: a.pelos.ponto[0], y: a.pelos.ponto[1], alt: 2.3 } : { x: a.predio.porta! + 0.5, y: baseDe(a.predio) - 0.2, alt: 2.3 };
    case 'descanso':
      return { x: a.d.x + 0.5, y: a.d.y + 0.5, alt: 1.2 };
    case 'obstaculo':
      return { x: a.o.x + 0.5, y: a.o.y + 0.5, alt: 1.6 };
    case 'elevador':
      return { x: a.e.x + (a.e.w ?? 1) / 2, y: a.e.y + 0.5, alt: 2.4 };
    default: {
      const ponta = a.g.a.andar === s.andar ? a.g.a : a.g.b;
      return { x: ponta.x + 0.5, y: ponta.y + 0.6, alt: 0.9 };
    }
  }
}

/**
 * O botão ainda alcança o que ele mostra? (Uma folga maior que a do pertoRoma: o dedo tocou no botão que dizia
 * ENTRAR, a porta continua valendo mesmo que ele tenha escorregado um pouquinho.)
 */
export function aindaAlcanca(r: Roma, s: EstadoRoma, a: AlvoRoma, folga = 2): boolean {
  if (a.tipo === 'pessoa') {
    if (a.p.andar !== s.andar || !presente(a.p, s)) return false;
  } else if (a.tipo === 'coisa') {
    if (a.c.andar !== s.andar || !aindaLa(a.c, s)) return false;
  } else if (a.tipo === 'porta') {
    if (s.andar !== 'rua' || dentroDe(r, s)) return false;
  } else if (a.tipo === 'descanso') {
    if ((a.d.andar ?? 'rua') !== s.andar) return false;
  } else if (a.tipo === 'obstaculo') {
    if (a.o.andar !== s.andar || aberto(s, a.o.id)) return false;
  } else if (a.tipo === 'elevador') {
    if (andarDoElevador(a.e, s.andar) < 0) return false;
  } else {
    if (!passagemLivre(r, s, a.g)) return false;
    const ponta = a.g.a.andar === s.andar ? a.g.a : a.g.b.andar === s.andar ? a.g.b : null;
    if (!ponta) return false;
    return Math.hypot(ponta.x + 0.5 - s.x, ponta.y + 0.6 - s.y) < folga * 0.75;
  }
  const p = pontoDoAlvo(s, a);
  return Math.hypot(p.x - s.x, p.y - (s.y - 0.3)) < folga;
}

/**
 * As coisas que dá para usar a poucos passos dele (as `max` mais perto, de 1 a 3), cada uma com o ícone dela.
 * As que ficam escondidas de propósito (os easter eggs, o que está lá no alto, as três estrelas dos segredos)
 * não entram: elas têm o brilho delas.
 */
export function interativosPerto(r: Roma, s: EstadoRoma, max = 3, raio = RAIO_DOS_ICONES): Interativo[] {
  const lista: Interativo[] = [];
  const hx = s.x;
  const hy = s.y - 0.3;
  const por = (a: AlvoRoma, x: number, y: number, alt: number, lim = raio) => {
    const d = Math.hypot(x - hx, y - hy);
    if (d > lim) return;
    lista.push({ id: chaveDoAlvo(a), x, y, alt, icone: iconeDoAlvo(r, a, s), d, alvo: a });
  };
  for (const p of r.pessoas) {
    if (p.inimigo || p.andar !== s.andar || !presente(p, s)) continue;
    const at = s.pessoas[p.id];
    if (!at) continue;
    // (23/12) o ícone da pessoa vai no PÉ dela (a tela põe em cima da cabeça, no desenho inclinado: IconesPerto)
    const d = Math.hypot(at.x - hx, at.y - 0.3 - hy);
    const a: AlvoRoma = { tipo: 'pessoa', p };
    if (d <= RAIO_DAS_PESSOAS) lista.push({ id: chaveDoAlvo(a), x: at.x, y: at.y, alt: 0, icone: iconeDoAlvo(r, a, s), d, alvo: a });
  }
  for (const c of r.coisas) {
    if (c.andar !== s.andar || c.escondida || c.noAlto || c.segredo || !aindaLa(c, s)) continue;
    por({ tipo: 'coisa', c }, c.x + 0.5, c.y + 0.5, 1.3);
  }
  for (const g of r.passagens) {
    if (!passagemLivre(r, s, g)) continue;
    for (const [ponta, outra] of [
      [g.a, g.b],
      [g.b, g.a],
    ] as const) {
      if (ponta.andar !== s.andar) continue;
      const a: AlvoRoma = { tipo: 'passagem', g, sobe: altura(r, outra.andar) > altura(r, ponta.andar) };
      const d = Math.hypot(ponta.x + 0.5 - hx, ponta.y + 0.6 - hy);
      if (d > raio) continue;
      lista.push({ id: chaveDoAlvo(a), x: ponta.x + 0.5, y: ponta.y + 0.6, alt: 0.9, icone: rotuloDaPassagem(r, g, a.sobe, outra.andar).icone, d, alvo: a });
    }
  }
  for (const e of r.elevadores ?? []) if (andarDoElevador(e, s.andar) >= 0 && !e.foraDeServico) por({ tipo: 'elevador', e, andar: andarDoElevador(e, s.andar) }, e.x + (e.w ?? 1) / 2, e.y + 0.5, 2.4);
  if (s.andar === 'rua' && !dentroDe(r, s))
    for (const p of r.predios) {
      if (p.tipo === 'casa' || p.tipo === 'fundo' || p.porta === undefined) continue;
      por({ tipo: 'porta', predio: p }, p.porta + 0.5, baseDe(p) - 0.2, 2.3);
      for (const q of p.portasDeFora ?? []) por({ tipo: 'porta', predio: p, pelos: q }, q.ponto[0], q.ponto[1], 2.3);
    }
  lista.sort((a, b) => a.d - b.d);
  // a mesma coisa só uma vez (a escada do andar do meio aparece nas duas direções)
  const vistos = new Set<string>();
  const fora: Interativo[] = [];
  for (const it of lista) {
    const k = `${it.x.toFixed(1)},${it.y.toFixed(1)}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    fora.push(it);
    if (fora.length >= max) break;
  }
  return fora;
}

/**
 * O que o botão de usar faz agora: o que ele está MOSTRANDO (`mostrado`, o do último desenho), se ainda alcança;
 * senão, o que está na frente agora (`agora`, o pertoRoma).
 */
export function escolherAlvo(r: Roma, s: EstadoRoma, mostrado: AlvoRoma | null, agora: AlvoRoma | null): AlvoRoma | null {
  if (mostrado && !mesmoAlvo(mostrado, agora) && aindaAlcanca(r, s, mostrado)) return mostrado;
  return agora;
}
