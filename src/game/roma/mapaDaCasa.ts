import { SALA, ehSala, type Roma, type SalaRoma } from './romaNova';
import { ehDePisar } from './tamanhoMovel';

/**
 * O MAPA DE DENTRO DA CASA (08/12/2026, o Lucas, com o vídeo: dentro da casa da Lívia, abrir o mapa grande
 * mostrava a CIDADE). Dentro de um prédio, o mapa mostra a planta daquele andar: os cômodos com o nome, as
 * paredes, as portas, as escadas, os móveis e você. Quando o prédio tem mais de um andar (porão, térreo,
 * sótão), dá para trocar de andar no mapa. Aqui fica só a conta (sem desenho), para dar para testar.
 */

/** Um andar do prédio, para o botão de trocar. */
export interface AndarDoMapa {
  /** O id da sala (sem o "sala:"). */
  id: string;
  /** O nome curto do botão: SÓTÃO, TÉRREO, PORÃO... */
  rotulo: string;
  nivel: number;
}

/** O id da sala do térreo de uma casa com planta e o número do andar (casa-<prédio> é o 0, casa-<prédio>-2 é o 2). */
function andarDaCasa(ro: Roma, id: string): { base: string; k: number } | null {
  // a ala feita à mão de um prédio com planta (a Cúria, a arena): conta como um andar dele
  const daCasa = ro.salas[id]?.daCasa;
  if (daCasa) return { base: daCasa, k: -1 };
  for (const p of ro.predios) {
    if (!p.sala || p.sala !== `casa-${p.id}`) continue;
    if (id === p.sala) return { base: p.sala, k: 0 };
    if (id.startsWith(`${p.sala}-`) && /^\d+$/.test(id.slice(p.sala.length + 1))) return { base: p.sala, k: Number(id.slice(p.sala.length + 1)) };
  }
  return null;
}

/** O nome curto do andar no botão (o térreo é sempre TÉRREO; os outros, o nome do andar na planta). */
export function rotuloDoAndar(sala: SalaRoma): string {
  if (sala.rotuloNoMapa) return sala.rotuloNoMapa;
  const nivel = sala.nivel ?? 0;
  if (nivel === 0) return 'TÉRREO';
  const nome = sala.placaDoAndar?.split(' - ').slice(1).join(' - ').trim() || sala.nome.split(':').pop()!.trim();
  const curto = nome.toUpperCase();
  if (curto.length <= 10) return curto;
  return nivel > 0 ? `${nivel}º ANDAR` : nivel === -1 ? 'SUBSOLO' : `${-nivel}º SUBSOLO`;
}

/**
 * Os andares do prédio onde fica a sala, de cima para baixo (o sótão em cima, o porão embaixo). Nas casas com
 * planta, todos os andares da planta; nas outras salas, as que se ligam a ela por escada sem passar pela rua.
 */
export function andaresDoPredio(ro: Roma, salaId: string): AndarDoMapa[] {
  const ids: string[] = [];
  const casa = andarDaCasa(ro, salaId);
  if (casa) {
    if (ro.salas[casa.base]) ids.push(casa.base);
    for (let k = 1; k < 64; k++) {
      const id = `${casa.base}-${k}`;
      if (!ro.salas[id]) break;
      ids.push(id);
    }
    // as alas feitas à mão (a Cúria, a arena...) logo depois dos andares da planta
    for (const s of Object.values(ro.salas)) if (s.daCasa === casa.base) ids.push(s.id);
  } else if (ro.salas[salaId]) {
    // as salas ligadas por passagem de sala para sala (o farol: o pé, o meio e o fogo)
    const vistos = new Set([salaId]);
    const fila = [salaId];
    while (fila.length) {
      const atual = `sala:${fila.shift()!}`;
      for (const g of ro.passagens) {
        const outro = g.a.andar === atual ? g.b.andar : g.b.andar === atual ? g.a.andar : null;
        if (!outro || !ehSala(outro)) continue;
        const id = outro.slice(5);
        if (vistos.has(id) || !ro.salas[id]) continue;
        vistos.add(id);
        fila.push(id);
      }
    }
    ids.push(...vistos);
  }
  if (!ids.includes(salaId) && ro.salas[salaId]) ids.push(salaId);
  return ids
    .map((id) => ({ id, rotulo: rotuloDoAndar(ro.salas[id]!), nivel: ro.salas[id]!.nivel ?? 0 }))
    .sort((a, b) => b.nivel - a.nivel);
}

/** Os nomes que o mapa escreve em cima de cada cômodo (no meio do chão dele), em maiúsculas. */
export function nomesDosComodos(sala: SalaRoma): { nome: string; x: number; y: number; w: number; h: number }[] {
  if (sala.comodos?.length)
    return sala.comodos.map((c) => ({ nome: c.nome.toUpperCase(), x: (c.x0 + c.x1 + 1) / 2, y: (c.y0 + c.y1 + 1) / 2, w: c.x1 - c.x0 + 1, h: c.y1 - c.y0 + 1 }));
  // a sala sem planta: o nome dela no meio
  const nome = (sala.placaDoAndar?.split(' - ').slice(1).join(' - ') || sala.nome).toUpperCase();
  return [{ nome, x: sala.w / 2, y: sala.h / 2, w: sala.w, h: sala.h }];
}

/** Em que cômodo fica o ponto (x, y) da sala (o nome, em maiúsculas), ou null no corredor de porta. */
export function comodoEm(sala: SalaRoma, x: number, y: number): string | null {
  const fx = Math.floor(x);
  const fy = Math.floor(y);
  const c = sala.comodos?.find((q) => fx >= q.x0 && fx <= q.x1 && fy >= q.y0 && fy <= q.y1);
  return c ? c.nome.toUpperCase() : null;
}

/**
 * A parede maciça (sem chão em nenhum dos oito vizinhos): o resto do retângulo da sala que não é casa (o
 * sótão só ocupa metade da largura). O mapa não pinta ela, para aparecer o contorno de verdade da casa.
 */
export function ehParedeMacica(sala: SalaRoma, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const v = ladrilhoDa(sala, x + dx, y + dy);
      if (v !== SALA.PAREDE && v !== SALA.NADA) return false;
    }
  return true;
}

/** O retângulo da casa de verdade na sala (o chão e a parede em volta), para o mapa abrir mostrando ele. */
export function caixaDaCasa(sala: SalaRoma): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = sala.w;
  let y0 = sala.h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      if (ehParedeMacica(sala, x, y)) continue;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  return x1 < 0 ? { x0: 0, y0: 0, x1: sala.w - 1, y1: sala.h - 1 } : { x0, y0, x1, y1 };
}

const ladrilhoDa =(sala: SalaRoma, x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
const ehParede = (v: number) => v === SALA.PAREDE || v === SALA.NADA;

/**
 * As portas entre os cômodos: o chão no meio de uma parede (parede dos dois lados). `deitada`: a parede é
 * de leste a oeste (passa-se de cima para baixo); sem isso, a parede é de cima para baixo. (x, y) é o primeiro
 * quadradinho da porta e `n` a largura (09/12/2026: as portas largas da casa da Lívia, de 2 e de 3).
 */
export function portasDaSala(sala: SalaRoma): { x: number; y: number; deitada: boolean; n: number }[] {
  const portas: { x: number; y: number; deitada: boolean; n: number }[] = [];
  const t = (x: number, y: number) => ladrilhoDa(sala, x, y);
  const chao = (x: number, y: number) => t(x, y) === SALA.PISO || t(x, y) === SALA.TAPETE;
  for (const deitada of [true, false]) {
    // (u, v): u corre ao longo da parede, v atravessa a porta
    const em = (u: number, v: number) => (deitada ? [u, v] : [v, u]) as [number, number];
    const U = deitada ? sala.w : sala.h;
    const V = deitada ? sala.h : sala.w;
    for (let v = 1; v < V - 1; v++)
      for (let u = 1; u < U - 1; u++) {
        if (!chao(...em(u, v)) || !ehParede(t(...em(u - 1, v)))) continue;
        let n = 0;
        while (u + n < U - 1 && chao(...em(u + n, v)) && !ehParede(t(...em(u + n, v - 1))) && !ehParede(t(...em(u + n, v + 1)))) n++;
        if (n < 1 || n > 3 || !ehParede(t(...em(u + n, v)))) continue;
        // a de 2 ou 3: a parede de pelo menos um lado é fina (cômodo dos dois lados), para a fatia de um corredor largo não virar porta
        const fina = (w: number) => !ehParede(t(...em(w, v - 1))) && !ehParede(t(...em(w, v + 1)));
        if (n > 1 && !fina(u - 1) && !fina(u + n)) continue;
        const [x, y] = em(u, v);
        portas.push({ x, y, deitada, n });
      }
  }
  return portas.sort((p, q) => p.y - q.y || p.x - q.x);
}

/**
 * As janelas: na parede de fora (a beirada da sala), de quatro em quatro, só onde do lado de dentro tem chão.
 * Embaixo da terra (o porão, a adega) não tem janela. `lado`: em que beirada fica.
 */
export function janelasDaSala(sala: SalaRoma): { x: number; y: number; lado: 'cima' | 'baixo' | 'esq' | 'dir' }[] {
  if ((sala.nivel ?? 0) < 0 || sala.embaixo) return [];
  const chao = (x: number, y: number) => !ehParede(ladrilhoDa(sala, x, y)) && ladrilhoDa(sala, x, y) !== SALA.SAIDA;
  const perto = (x: number, y: number) => [-1, 0, 1].some((d) => ladrilhoDa(sala, x + d, y) === SALA.SAIDA);
  const j: { x: number; y: number; lado: 'cima' | 'baixo' | 'esq' | 'dir' }[] = [];
  for (let x = 1; x < sala.w - 1; x++) {
    if (x % 4 !== 2) continue;
    if (ehParede(ladrilhoDa(sala, x, 0)) && chao(x, 1)) j.push({ x, y: 0, lado: 'cima' });
    if (ehParede(ladrilhoDa(sala, x, sala.h - 1)) && chao(x, sala.h - 2) && !perto(x, sala.h - 1)) j.push({ x, y: sala.h - 1, lado: 'baixo' });
  }
  for (let y = 1; y < sala.h - 1; y++) {
    if (y % 4 !== 2) continue;
    if (ehParede(ladrilhoDa(sala, 0, y)) && chao(1, y)) j.push({ x: 0, y, lado: 'esq' });
    if (ehParede(ladrilhoDa(sala, sala.w - 1, y)) && chao(sala.w - 2, y)) j.push({ x: sala.w - 1, y, lado: 'dir' });
  }
  return j;
}

/** É escada (a da planta, que liga andares) ou elevador: o mapa desenha o ícone em vez do móvel. */
export const ehSubida = (m: { tipo: string; escada?: unknown }) => m.escada !== undefined || m.tipo === 'elevador' || m.tipo === 'elevador-quebrado';

/** O jeito de desenhar o móvel no mapa (uma forma pequena na cor dele, vista de cima). */
export type FormaNoMapa = 'tapete' | 'cama' | 'mesa' | 'assento' | 'guardar' | 'planta' | 'agua' | 'fogo' | 'luz' | 'vaso' | 'estatua' | 'parede' | 'caixa';

/** Regras na ordem: a primeira que bate decide a forma e as cores. */
const REGRAS: [RegExp, FormaNoMapa, string, string][] = [
  [/^tapete-azul/, 'tapete', '#3a5a8a', '#c8d4e8'],
  [/^tapete/, 'tapete', '#8a2a2a', '#e8c070'],
  [/^passadeira/, 'tapete', '#7a2a3a', '#d8b060'],
  [/^esteira/, 'tapete', '#c8b070', '#8a7040'],
  [/^(elevador|escada)/, 'caixa', '#5a4a3a', '#d8c8a0'],
  [/^(cama|beliche|catre|leito-cura|rede-cama|maca|bercinho|berco|rede-octavius|camas-)/, 'cama', '#4a6aa8', '#7a5434'],
  [/^(sofa|diva|leito-mesa)/, 'cama', '#8a3a4a', '#6a4424'],
  [/(oliveira|girassol|flores|florida|mudas|ervas|papiro|louro|rosas|ramos|guirlanda|coroas-flores|petalas|planta)/, 'planta', '#4a8a3a', '#2a5a22'],
  [/(tanque|piscina|banheira|impluvio|bacia|balde|bebedouro|cocho|latrina|tina|jarros?-agua|relogio-agua|fonte)/, 'agua', '#4a8ac8', '#2a4a6a'],
  [/(fogao|forno|forja|fornalha|braseiro|lareira|fogareiro|caldeirao|fogo|grelha|cadinho|alambique|tacho)/, 'fogo', '#4a4440', '#e8762a'],
  [/(lamparina|castical|tocha|tocheiro|lanterna|lampiao|lampada|vela|incensario|luz-oculo)/, 'luz', '#f2c14e', '#8a5a1a'],
  [/(estatua|busto|pedestal|larario|altar|lapide|coluna|tripe|ex-voto|nicho-deus)/, 'estatua', '#d8d0c0', '#8a8478'],
  [/(afresco|retrato|mapa|lousa|quadro|espelho|janela|ferramentas-parede|escudos?-parede|parede|pendurad|tabela|placa|partituras|mascaras|relevo|selo|cortina|estandarte|bandeir|ganchos)/, 'parede', '#c8a868', '#5a3a1e'],
  [/(vaso|vasos|anfora|jarra|jarro|pote|urna|barril|tonel|barrilete)/, 'vaso', '#b8683a', '#6a3418'],
  [/^(estante|prateleira|armario|arquivo|nichos|despensa|comoda|bau|gaveta|gaveteiro|caixa|caixote|cofre|porta-cofre|cofrinho|bauleiros|malas)/, 'guardar', '#7a5030', '#3a2410'],
  [/^(cadeira|banco|bancos|banquinho|poleiro|trono)/, 'assento', '#9a6a3a', '#4a2a14'],
  [/^(mesa|escrivaninha|bancada|balcao|tribuna|pulpito|bigorna|tear|prensa|roda|torno|mo-|maquina|andaime)/, 'mesa', '#a87a4a', '#5a3a1e'],
  [/(cesto|cesta|saco|sacos|fardo|feno|lenha|pilha|monte|novelos|rolos|tabuas|livros|sucata|toalhas)/, 'caixa', '#c8a060', '#6a4a24'],
];

/** A forma e as duas cores (a de dentro e a da borda) do móvel no mapa. */
export function corDoMovel(tipo: string): { forma: FormaNoMapa; cor: string; borda: string } {
  for (const [re, forma, cor, borda] of REGRAS) if (re.test(tipo)) return { forma, cor, borda };
  return { forma: ehDePisar(tipo) ? 'tapete' : 'caixa', cor: '#8a6440', borda: '#3a2410' };
}
