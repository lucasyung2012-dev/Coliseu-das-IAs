import { useSyncExternalStore } from 'react';
import { IAS, type IaId } from './personagens';
import { variacaoTrofeus, type Modo } from './ligas';
import { coliseuEmUso, premiosNovos, type EscolhaColiseu, type TipoPremio, type VisualColiseu } from './coliseu';
import type { SaveHistoria } from './historia/saves';
import { historiaEmUso, type TipoPremioHistoria, type UsoHistoria, type VisualHistoria } from './premiosHistoria';
import { mesclarRoma, pacotesIguais, validarPacoteRoma, zerarRoma, type PacoteRoma } from './dadosRoma';

export interface Partida {
  id: string;
  quando: string;
  modo: Modo;
  ia: IaId;
  rival: IaId;
  venceu: boolean;
  /** Empate no Tribunal: sem troféus e metade do XP da vitória. */
  empate?: boolean;
  /** Partida de treino (jogador sem conta): não vale troféus nem XP. */
  treino?: boolean;
  trofeus: number;
  xp: number;
  dilema: string;
  /** Saiu no meio da partida: conta como derrota (para ninguém fugir quando está perdendo). */
  abandono?: boolean;
}

export interface PlacarModo {
  vitorias: number;
  derrotas: number;
  empates: number;
}

/** Números de cada IA para o perfil (só partidas que valem; treino não conta). */
export interface Estatisticas {
  duelo: PlacarModo;
  tribunal: PlacarModo;
  /** Vitórias seguidas agora e o recorde. */
  sequencia: number;
  melhorSequencia: number;
}

export interface Progresso {
  versao: 1;
  iaAtual: IaId;
  trofeus: Record<IaId, number>;
  xp: Record<IaId, number>;
  estatisticas: Record<IaId, Estatisticas>;
  partidas: Partida[];
  /** Meu baralho do Duelo: as 8 cartas escolhidas (ids). Conferido pelo motor do Duelo. */
  baralhoDuelo?: string[];
  /** Maior número de troféus que cada IA já teve: libera os prêmios do mapa (cair não tira). */
  recorde?: Partial<Record<IaId, number>>;
  /** Prêmios do mapa escolhidos por IA (arena, estandarte, comemoração). */
  coliseu?: Partial<Record<IaId, EscolhaColiseu>>;
  /** Saves do modo História (Coliseu). */
  historia?: SaveHistoria[];
  /** Os pedaços da chave do Hipogeu (um no final de cada caminho) e outros segredos da História. */
  historiaSegredos?: string[];
  /** Prêmios da História em uso no Arcade, por IA (arena, companheiro, título, comemoração). */
  historiaUso?: Partial<Record<IaId, UsoHistoria>>;
  /** Quando o progresso mudou pela última vez (ISO). Decide qual cópia vale ao sincronizar. */
  atualizadoEm?: string;
  /**
   * Só na cópia da NUVEM (opcional, 20/12/2026): o progresso da Roma 3D que fica em chaves próprias do aparelho
   * (caderno, missões, objetos...). Ver dadosRoma.ts. No aparelho ele continua nas chaves de sempre.
   */
  roma?: PacoteRoma;
}

const CHAVE = 'coliseu.progresso.v1';
const MAX_HISTORICO = 30;
export const XP_POR_NIVEL = 100;
export const NIVEL_MAXIMO = 100;
// XP de Maestria vem de todas as partidas que valem (decisão D4).
const XP_VITORIA = 40;
const XP_DERROTA = 20;
const XP_EMPATE = 20;

const zerado = (): Record<IaId, number> => ({ claude: 0, chatgpt: 0, gemini: 0 });
const placarZerado = (): PlacarModo => ({ vitorias: 0, derrotas: 0, empates: 0 });
export const estatisticasZeradas = (): Estatisticas => ({ duelo: placarZerado(), tribunal: placarZerado(), sequencia: 0, melhorSequencia: 0 });
const estatisticasDeTodas = (): Record<IaId, Estatisticas> => ({ claude: estatisticasZeradas(), chatgpt: estatisticasZeradas(), gemini: estatisticasZeradas() });

export function progressoInicial(): Progresso {
  return { versao: 1, iaAtual: 'claude', trofeus: zerado(), xp: zerado(), estatisticas: estatisticasDeTodas(), partidas: [] };
}

/** Confere e completa um progresso vindo do aparelho ou da nuvem; null se não for válido. */
export function validarProgresso(bruto: unknown): Progresso | null {
  const p = bruto as Partial<Progresso> | null;
  if (!p || p.versao !== 1 || !p.iaAtual || !IAS.includes(p.iaAtual)) return null;
  return {
    ...progressoInicial(),
    ...p,
    trofeus: { ...zerado(), ...p.trofeus },
    xp: { ...zerado(), ...p.xp },
    estatisticas: Object.fromEntries(IAS.map((ia) => [ia, { ...estatisticasZeradas(), ...p.estatisticas?.[ia] }])) as Record<IaId, Estatisticas>,
    partidas: Array.isArray(p.partidas) ? p.partidas : [],
    historia: savesValidos(p.historia),
    historiaSegredos: Array.isArray(p.historiaSegredos) ? p.historiaSegredos.filter((x): x is string => typeof x === 'string') : undefined,
  } as Progresso;
}

/**
 * Os saves da História conferidos: o que não é save (null, número, sem id) sai da lista, e o save sem
 * as datas ou sem a lista de capítulos terminados ganha o que falta (o resto fica igual). Um save
 * estragado não derruba mais a tela da História.
 */
function savesValidos(bruto: unknown): SaveHistoria[] | undefined {
  if (bruto === undefined) return undefined;
  const lista = Array.isArray(bruto) ? bruto : bruto && typeof bruto === 'object' ? Object.values(bruto) : [];
  return lista
    .filter((s): s is SaveHistoria => !!s && typeof s === 'object' && !Array.isArray(s) && typeof (s as { id?: unknown }).id === 'string')
    .map((s) => {
      const certo = Array.isArray(s.concluidos) && typeof s.criadoEm === 'string' && typeof s.atualizadoEm === 'string';
      if (certo) return s;
      const criadoEm = typeof s.criadoEm === 'string' ? s.criadoEm : typeof s.atualizadoEm === 'string' ? s.atualizadoEm : '';
      return { ...s, concluidos: Array.isArray(s.concluidos) ? s.concluidos : [], criadoEm, atualizadoEm: typeof s.atualizadoEm === 'string' ? s.atualizadoEm : criadoEm };
    });
}

// O progresso fica salvo neste aparelho e, com a conta (Google Drive ou Dropbox), também na nuvem.
// Se o navegador bloquear o armazenamento, o jogo segue funcionando e só não guarda.
function ler(): Progresso {
  try {
    const bruto = localStorage.getItem(CHAVE);
    return (bruto && validarProgresso(JSON.parse(bruto))) || progressoInicial();
  } catch {
    return progressoInicial();
  }
}

let atual: Progresso | null = null;
const ouvintes = new Set<() => void>();
const aoMudarOuvintes = new Set<() => void>();

export function obterProgresso(): Progresso {
  if (!atual) atual = ler();
  return atual;
}

function gravar(novo: Progresso) {
  atual = novo;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {
    /* sem armazenamento: fica só na memória */
  }
  ouvintes.forEach((f) => f());
}

/** Toda mudança feita pelo jogador: grava com a hora e avisa a sincronização. */
function salvar(novo: Progresso) {
  gravar({ ...novo, atualizadoEm: new Date().toISOString() });
  aoMudarOuvintes.forEach((f) => f());
}

/** Troca o progresso inteiro pela cópia da nuvem (sem avisar a sincronização de volta). */
export function substituirProgresso(p: Progresso) {
  gravar(p);
}

/** A sincronização se inscreve aqui para enviar à nuvem depois de cada mudança. */
export function aoMudarProgresso(f: () => void): () => void {
  aoMudarOuvintes.add(f);
  return () => aoMudarOuvintes.delete(f);
}

export function useProgresso(): Progresso {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    obterProgresso,
    obterProgresso,
  );
}

export function escolherIa(ia: IaId) {
  salvar({ ...obterProgresso(), iaAtual: ia });
}

/** Salva o meu baralho do Duelo (fica para os próximos combates e vai para a nuvem). */
export function escolherBaralho(cartas: string[]) {
  salvar({ ...obterProgresso(), baralhoDuelo: [...cartas] });
}

/** Recorde de troféus da IA (nunca menor que os troféus de agora). */
export function recordeDe(p: Progresso, ia: IaId): number {
  return Math.max(p.recorde?.[ia] ?? 0, p.trofeus[ia]);
}

/** O visual do Coliseu em uso por esta IA. */
export function coliseuDe(p: Progresso, ia: IaId): VisualColiseu {
  return coliseuEmUso(ia, recordeDe(p, ia), p.coliseu?.[ia]);
}

export function useColiseu(ia: IaId): VisualColiseu {
  return coliseuDe(useProgresso(), ia);
}

/** Os prêmios da História em uso por esta IA (arena, companheiro, título, Os Três). */
export function historiaDe(p: Progresso, ia: IaId): VisualHistoria {
  return historiaEmUso(ia, p.historia, p.historiaUso?.[ia]);
}

export function useHistoriaVisual(ia: IaId): VisualHistoria {
  return historiaDe(useProgresso(), ia);
}

/** USAR (ou tirar, com null) um prêmio da História nesta IA. */
export function usarPremioHistoria(ia: IaId, tipo: TipoPremioHistoria, id: string | null) {
  const p = obterProgresso();
  const atual = { ...p.historiaUso?.[ia] };
  if (id) atual[tipo] = id;
  else delete atual[tipo];
  salvar({ ...p, historiaUso: { ...p.historiaUso, [ia]: atual } });
}

/** Grava (cria ou atualiza) um save do modo História. */
export function gravarSaveHistoria(s: SaveHistoria) {
  const p = obterProgresso();
  const lista = p.historia ?? [];
  const existe = lista.some((x) => x.id === s.id);
  salvar({ ...p, historia: existe ? lista.map((x) => (x.id === s.id ? s : x)) : [...lista, s] });
}

/** Guarda um segredo da História (vale para a conta toda, não para um save só). */
export function ganharSegredoHistoria(id: string) {
  const p = obterProgresso();
  if ((p.historiaSegredos ?? []).includes(id)) return;
  salvar({ ...p, historiaSegredos: [...(p.historiaSegredos ?? []), id] });
}

/** Apaga um save do modo História (a tela pede confirmação antes). */
export function apagarSaveHistoria(id: string) {
  const p = obterProgresso();
  salvar({ ...p, historia: (p.historia ?? []).filter((x) => x.id !== id) });
}

/** Escolhe no mapa um prêmio já ganho para usar (vale só para esta IA). */
export function escolherPremio(ia: IaId, tipo: TipoPremio, id: string) {
  const p = obterProgresso();
  salvar({ ...p, coliseu: { ...p.coliseu, [ia]: { ...p.coliseu?.[ia], [tipo]: id } } });
}

export function nivelMaestria(xp: number): number {
  return Math.min(NIVEL_MAXIMO, Math.floor(xp / XP_POR_NIVEL) + 1);
}

/** Registra o resultado e devolve a partida com a variação de troféus e XP aplicada. */
export function registrarPartida(dados: Pick<Partida, 'modo' | 'ia' | 'rival' | 'venceu' | 'empate' | 'treino' | 'dilema' | 'abandono'>): Partida {
  // A partida acabou de verdade: não está mais "em andamento".
  fecharPartidaAberta();
  const p = obterProgresso();
  const trofeus = dados.treino || dados.empate ? 0 : variacaoTrofeus(dados.modo, p.trofeus[dados.ia], dados.venceu);
  const xp = dados.treino ? 0 : dados.empate ? XP_EMPATE : dados.venceu ? XP_VITORIA : XP_DERROTA;
  const partida: Partida = {
    ...dados,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    quando: new Date().toISOString(),
    trofeus,
    xp,
  };
  // Recorde novo: os prêmios novos entram sozinhos (tira a escolha antiga daquele tipo).
  const recordeAntes = recordeDe(p, dados.ia);
  const recordeDepois = Math.max(recordeAntes, p.trofeus[dados.ia] + trofeus);
  const escolha: EscolhaColiseu = { ...p.coliseu?.[dados.ia] };
  for (const premio of premiosNovos(dados.ia, recordeAntes, recordeDepois)) delete escolha[premio.tipo];
  salvar({
    ...p,
    trofeus: { ...p.trofeus, [dados.ia]: p.trofeus[dados.ia] + trofeus },
    recorde: { ...p.recorde, [dados.ia]: recordeDepois },
    coliseu: { ...p.coliseu, [dados.ia]: escolha },
    xp: { ...p.xp, [dados.ia]: p.xp[dados.ia] + xp },
    estatisticas: dados.treino ? p.estatisticas : { ...p.estatisticas, [dados.ia]: somarResultado(p.estatisticas[dados.ia], dados) },
    partidas: [partida, ...p.partidas].slice(0, MAX_HISTORICO),
  });
  return partida;
}

function somarResultado(e: Estatisticas, d: Pick<Partida, 'modo' | 'venceu' | 'empate'>): Estatisticas {
  const placar = { ...e[d.modo] };
  if (d.empate) placar.empates++;
  else if (d.venceu) placar.vitorias++;
  else placar.derrotas++;
  // Empate não quebra nem aumenta a sequência de vitórias.
  const sequencia = d.empate ? e.sequencia : d.venceu ? e.sequencia + 1 : 0;
  return { ...e, [d.modo]: placar, sequencia, melhorSequencia: Math.max(e.melhorSequencia, sequencia) };
}

/** Total de partidas que valem, somando os dois modos. */
export function totalPartidas(e: Estatisticas): number {
  return [e.duelo, e.tribunal].reduce((s, m) => s + m.vitorias + m.derrotas + m.empates, 0);
}

/** Apaga tudo (com conta, a cópia zerada também vai para a nuvem, por ser a mais nova). */
export function redefinirProgresso() {
  // Também o progresso da Roma 3D (caderno, missões, objetos...). As preferências do aparelho ficam.
  zerarRoma();
  salvar(progressoInicial());
}

/**
 * Junta duas cópias do progresso. Na primeira sincronização de um aparelho, soma
 * o melhor dos dois (maior troféu e XP de cada IA, histórico unido), para nada se
 * perder. Depois disso vale a cópia alterada por último.
 */
export function juntarProgresso(local: Progresso, nuvem: Progresso, primeiraVez: boolean): Progresso {
  if (!primeiraVez) return (nuvem.atualizadoEm ?? '') > (local.atualizadoEm ?? '') ? nuvem : local;
  const maior = (a: Record<IaId, number>, b: Record<IaId, number>) =>
    Object.fromEntries(IAS.map((ia) => [ia, Math.max(a[ia], b[ia])])) as Record<IaId, number>;
  const vistas = new Set<string>();
  const partidas = [...local.partidas, ...nuvem.partidas]
    .filter((pt) => (vistas.has(pt.id) ? false : (vistas.add(pt.id), true)))
    .sort((a, b) => b.quando.localeCompare(a.quando))
    .slice(0, MAX_HISTORICO);
  const maisNovo = (nuvem.atualizadoEm ?? '') > (local.atualizadoEm ?? '') ? nuvem : local;
  return {
    ...maisNovo,
    trofeus: maior(local.trofeus, nuvem.trofeus),
    xp: maior(local.xp, nuvem.xp),
    recorde: Object.fromEntries(IAS.map((ia) => [ia, Math.max(recordeDe(local, ia), recordeDe(nuvem, ia))])) as Record<IaId, number>,
    // Segredos da História: junta os dos dois aparelhos.
    historiaSegredos: [...new Set([...(nuvem.historiaSegredos ?? []), ...(local.historiaSegredos ?? [])])],
    // Saves da História: junta os dos dois aparelhos; o mesmo save fica com a versão mais nova.
    historia: Object.values(
      Object.fromEntries(
        [...(nuvem.historia ?? []), ...(local.historia ?? [])]
          .sort((a, b) => (a.atualizadoEm ?? '').localeCompare(b.atualizadoEm ?? ''))
          .map((s) => [s.id, s]),
      ),
    ),
    // Estatísticas: fica a cópia com mais partidas jogadas de cada IA.
    estatisticas: Object.fromEntries(
      IAS.map((ia) => [ia, totalPartidas(nuvem.estatisticas[ia]) > totalPartidas(local.estatisticas[ia]) ? nuvem.estatisticas[ia] : local.estatisticas[ia]]),
    ) as Record<IaId, Estatisticas>,
    partidas,
    atualizadoEm: new Date().toISOString(),
  };
}

export interface PlanoSincronizacao {
  /** O progresso que fica neste aparelho (é o mesmo objeto `local` quando nada mudou). */
  progresso: Progresso;
  /** O pedaço da Roma juntado (gravar no aparelho com desempacotarRoma). */
  roma: PacoteRoma;
  /** O texto para gravar na nuvem, ou null se a nuvem já está igual. */
  enviar: string | null;
}

/**
 * Decide o que fica no aparelho e o que vai para a nuvem (sem tocar em nada: quem grava é a conta).
 * `nuvemBruta` é o progress.json lido (já com JSON.parse), ou null se ainda não existe.
 * Progresso velho sem o pedaço `roma` continua valendo: a Roma do aparelho sobe junto.
 */
export function planejarSincronizacao(local: Progresso, romaLocal: PacoteRoma, nuvemBruta: unknown, primeiraVez: boolean): PlanoSincronizacao {
  const nuvemToda = validarProgresso(nuvemBruta);
  if (!nuvemToda) return { progresso: local, roma: romaLocal, enviar: JSON.stringify({ ...semRoma(local), roma: romaLocal }) };
  const romaNuvem = validarPacoteRoma(nuvemToda.roma);
  const nuvem = semRoma(nuvemToda);
  const localLimpo = semRoma(local);
  const junto = juntarProgresso(localLimpo, nuvem, primeiraVez);
  const roma = mesclarRoma(romaLocal, romaNuvem, primeiraVez);
  const progresso = junto === localLimpo ? local : junto;
  const enviar = junto !== nuvem || !pacotesIguais(roma, romaNuvem) ? JSON.stringify({ ...junto, roma }) : null;
  return { progresso, roma, enviar };
}

function semRoma(p: Progresso): Progresso {
  if (!('roma' in p)) return p;
  const resto = { ...p };
  delete resto.roma;
  return resto;
}

// ---------- Sair no meio = derrota ----------
// Ao começar uma partida, ela fica marcada como "em andamento" neste aparelho.
// Se o jogador sair (voltar ao Arcade, fechar o app ou recarregar) antes do fim,
// a partida vale como derrota: assim ninguém foge quando está perdendo.

const CHAVE_ABERTA = 'coliseu.partida.aberta';
type PartidaAberta = Pick<Partida, 'modo' | 'ia' | 'rival' | 'treino' | 'dilema'>;

export function marcarPartidaAberta(dados: PartidaAberta) {
  try {
    localStorage.setItem(CHAVE_ABERTA, JSON.stringify(dados));
  } catch {
    /* sem armazenamento: não dá para marcar */
  }
}

export function fecharPartidaAberta() {
  try {
    localStorage.removeItem(CHAVE_ABERTA);
  } catch {
    /* nada a fazer */
  }
}

export function temPartidaAberta(): boolean {
  try {
    return localStorage.getItem(CHAVE_ABERTA) !== null;
  } catch {
    return false;
  }
}

/** Se ficou uma partida em andamento, registra como derrota (abandono). */
export function registrarAbandono(): Partida | null {
  let dados: PartidaAberta | null = null;
  try {
    const bruto = localStorage.getItem(CHAVE_ABERTA);
    dados = bruto ? (JSON.parse(bruto) as PartidaAberta) : null;
  } catch {
    dados = null;
  }
  if (!dados || !IAS.includes(dados.ia) || !IAS.includes(dados.rival)) {
    fecharPartidaAberta();
    return null;
  }
  return registrarPartida({ ...dados, venceu: false, empate: false, abandono: true });
}
