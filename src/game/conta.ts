import { useSyncExternalStore } from 'react';
import { GOOGLE_CLIENT_ID, ROBO_URL } from '@/config';
import * as gd from '@/services/googleDrive';
import { aoMudarProgresso, obterProgresso, planejarSincronizacao, substituirProgresso } from './progresso';
import { aoMudarRoma, desempacotarRoma, empacotarRoma } from './dadosRoma';

/**
 * Conta do jogador na nuvem e sincronização do progresso. Com conta: partidas valendo troféus e progresso na
 * nuvem. Sem conta: Modo Treino, com dificuldade escolhida e sem troféus.
 *
 * A nuvem é o GOOGLE DRIVE (22/12/2026: o Dropbox saiu do jogo). O resto do jogo fala só com este arquivo. O
 * Drive guarda o progresso.json e a junção com o aparelho é a de sempre (planejarSincronizacao). A sincronização
 * só copia: nunca apaga um save do aparelho.
 *
 * Quem tinha uma conta do Dropbox guardada: ao abrir o jogo, o jogo esquece SÓ essa conta (nada do progresso) e
 * mostra uma vez um aviso na seção da conta (ver migrarContaDoDropbox).
 */

const CHAVE_CONTA = 'coliseu.conta';
const CHAVE_DIFICULDADE = 'coliseu.dificuldade';
const ARQUIVO = 'progresso.json';
const ESPERA_ENVIO = 2000;
/** Marca de "mostrar o aviso de que o Dropbox saiu" (some depois que o jogador vê o aviso). */
const CHAVE_AVISO_DROPBOX = 'coliseu.aviso.dropbox';
/** Restos do login do Dropbox (só o login; nada de progresso). */
const CHAVES_LOGIN_DROPBOX = ['coliseu.dbx.pendente'];

interface Conta {
  /** Sempre 'google'. Contas antigas sem o campo (ou com 'dropbox') eram do Dropbox: são esquecidas ao abrir. */
  provedor?: 'google' | 'dropbox';
  /**
   * Token de renovação do Google quando o robô está ligado (ROBO_URL). Vazio sem o robô (o login de antes não
   * tem renovação). Fica só neste aparelho.
   */
  renovacao: string;
  nome: string;
  email: string;
  /** Código da conta no Google (permissionId), para a "impressão digital" do Duelo online. */
  id?: string;
  /** Já juntou o progresso deste aparelho com o da nuvem pelo menos uma vez. */
  jaSincronizou: boolean;
}

/** 'reconectar' = o acesso ao Google venceu: um toque do jogador resolve (o progresso segue salvo aqui). */
export type Situacao = 'parado' | 'sincronizando' | 'ok' | 'erro' | 'reconectar';

export interface EstadoConta {
  conta: Conta | null;
  situacao: Situacao;
  erro: string | null;
  sincronizadoEm: string | null;
  /** O jogador usava o Dropbox: mostrar (uma vez) que ele saiu e que o progresso continua aqui. */
  avisoDropbox: boolean;
}

/**
 * O Dropbox saiu do jogo (22/12/2026). Uma conta do Dropbox guardada (provedor 'dropbox', ou sem provedor, como
 * as contas de antes do Google) é esquecida: só a conta, nunca o progresso, que continua todo neste aparelho.
 * Não chama o Dropbox (sem internet também funciona). Deixa marcado para mostrar o aviso uma vez.
 */
function migrarContaDoDropbox(c: Conta | null): Conta | null {
  if (!c || typeof c !== 'object' || c.provedor === 'google') return c;
  try {
    localStorage.removeItem(CHAVE_CONTA);
    CHAVES_LOGIN_DROPBOX.forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(CHAVE_AVISO_DROPBOX, '1');
  } catch {
    /* sem armazenamento */
  }
  return null;
}

function lerConta(): Conta | null {
  let c: Conta | null;
  try {
    c = JSON.parse(localStorage.getItem(CHAVE_CONTA) ?? 'null') as Conta | null;
  } catch {
    return null;
  }
  return migrarContaDoDropbox(c);
}

function lerAvisoDropbox(): boolean {
  try {
    return localStorage.getItem(CHAVE_AVISO_DROPBOX) === '1';
  } catch {
    return false;
  }
}

/** Lê a conta antes do aviso: a migração é quem deixa o aviso marcado. */
function estadoInicial(): EstadoConta {
  const conta = lerConta();
  return { conta, situacao: 'parado', erro: null, sincronizadoEm: null, avisoDropbox: lerAvisoDropbox() };
}

let estado: EstadoConta = estadoInicial();
const ouvintes = new Set<() => void>();

function mudar(parcial: Partial<EstadoConta>) {
  estado = { ...estado, ...parcial };
  if ('conta' in parcial) {
    try {
      if (estado.conta) localStorage.setItem(CHAVE_CONTA, JSON.stringify(estado.conta));
      else localStorage.removeItem(CHAVE_CONTA);
    } catch {
      /* sem armazenamento: vale só nesta visita */
    }
  }
  ouvintes.forEach((f) => f());
}

/** O estado da conta agora (fora do React). */
export const estadoDaConta = (): EstadoConta => estado;

export function useConta(): EstadoConta {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => estado,
    () => estado,
  );
}

export const googleConfigurado = () => GOOGLE_CLIENT_ID.length > 0;
/** O login do Google que dura (o robô na Cloudflare renova o acesso sozinho). */
export const roboLigado = () => ROBO_URL.length > 0;

/** A conta só existe com o app registrado no Google (GOOGLE_CLIENT_ID em src/config.ts). */
export const contaConfigurada = googleConfigurado;

/**
 * O jogador viu o aviso de que o Dropbox saiu: não mostra de novo nas próximas visitas. Nesta visita o aviso
 * continua na tela (até ele fechar ou entrar com o Google).
 */
export function avisoDropboxVisto() {
  try {
    localStorage.removeItem(CHAVE_AVISO_DROPBOX);
  } catch {
    /* sem armazenamento */
  }
}

/** Fecha o aviso de que o Dropbox saiu (o botão ENTENDI, ou entrou com o Google). */
export function fecharAvisoDropbox() {
  avisoDropboxVisto();
  if (estado.avisoDropbox) mudar({ avisoDropbox: false });
}

/** Partidas valendo troféus: com conta conectada (ou enquanto a conta nem existe no jogo). */
export function modoRanqueado(e: EstadoConta = estado): boolean {
  return !contaConfigurada() || e.conta !== null;
}

async function resumo(id: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
  return [...new Uint8Array(hash)]
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * "Impressão digital" da conta para o Duelo online: um código que identifica a conta
 * sem mostrar nome nem e-mail (para a mesma conta não jogar contra ela mesma).
 * null = sem conta (ou sem internet para conferir).
 */
export async function impressaoDaConta(): Promise<string | null> {
  const c = estado.conta;
  if (!c) return null;
  try {
    let id = c.id ?? '';
    const t = id ? null : gd.tokenValido();
    if (!id && t) id = (await gd.quemSou(t)).id;
    return id ? await resumo(`coliseu:google:${id}`) : null;
  } catch {
    return null;
  }
}

// ---------- A nuvem (o Google Drive) ----------

interface Nuvem {
  ler(nome: string): Promise<string | null>;
  gravar(nome: string, texto: string): Promise<void>;
}

/** Pega um acesso novo do Google pelo robô, em silêncio. Se a renovação não vale mais, esquece ela. */
async function renovarGoogle(conta: Conta): Promise<string> {
  try {
    const r = await gd.renovarAcesso(ROBO_URL, conta.renovacao);
    if (r.renovacao !== conta.renovacao && estado.conta) mudar({ conta: { ...estado.conta, renovacao: r.renovacao } });
    return r.token;
  } catch (e) {
    if (e instanceof Error && e.message === gd.ERRO_RECONECTAR && estado.conta) {
      mudar({ conta: { ...estado.conta, renovacao: '' } });
    }
    throw e;
  }
}

/**
 * Abre o Drive da conta. Sem token válido: com o robô, renova em silêncio (sem toque, sem janela);
 * sem o robô, com um toque do jogador (`porToque`) tenta de novo em silêncio (a janelinha abre ainda dentro do
 * toque) e, sem toque, pede para reconectar (nunca abre janela sozinho).
 */
async function abrirNuvem(conta: Conta, porToque: boolean): Promise<Nuvem> {
  if (roboLigado()) {
    // Sem renovação (nunca entrou pelo robô, ou o Google tirou o acesso): só entrando de novo.
    if (!conta.renovacao && !gd.tokenValido()) throw new Error(gd.ERRO_RECONECTAR);
    let token = gd.tokenValido() ?? (await renovarGoogle(conta));
    let renovou = false;
    // O Drive recusou o acesso no meio (401): renova uma vez e tenta de novo.
    const tentar = async <T>(f: (t: string) => Promise<T>): Promise<T> => {
      try {
        return await f(token);
      } catch (e) {
        if (renovou || !conta.renovacao || !(e instanceof Error) || e.message !== gd.ERRO_RECONECTAR) throw e;
        renovou = true;
        token = await renovarGoogle(conta);
        return f(token);
      }
    };
    return { ler: (n) => tentar((t) => gd.lerArquivo(t, n)), gravar: (n, x) => tentar((t) => gd.gravarArquivo(t, n, x)) };
  }
  let t = gd.tokenValido();
  if (!t) {
    if (!porToque) throw new Error(gd.ERRO_RECONECTAR);
    t = await gd.pedirAcesso(GOOGLE_CLIENT_ID, '', conta.email || undefined);
  }
  const token = t;
  return { ler: (n) => gd.lerArquivo(token, n), gravar: (n, x) => gd.gravarArquivo(token, n, x) };
}

// ---------- Login ----------

const MENSAGEM_GOOGLE: Record<string, string> = {
  [gd.ERRO_JANELA]: 'O navegador não abriu a janela do Google. Toque de novo em ENTRAR COM GOOGLE.',
  [gd.ERRO_CANCELADO]: 'A entrada no Google foi cancelada. Para salvar no Drive, toque de novo e aceite.',
};

/**
 * Com o acesso do Google na mão: guarda a conta e sincroniza. Na primeira vez, o progresso do aparelho é JUNTADO
 * com o que já estiver no Drive (jaSincronizou: false): nada some de nenhum dos dois lados.
 */
async function conectarGoogle(t: string, renovacao: string) {
  mudar({ situacao: 'sincronizando' });
  const quem = await gd.quemSou(t).catch(() => ({ nome: '', email: '', id: '' }));
  const antes = estado.conta;
  const mesma = !!antes && !!quem.id && antes.id === quem.id;
  // Outra conta: os IDs de arquivo guardados eram da conta de antes.
  if (!mesma) gd.esquecerArquivos();
  mudar({ conta: { provedor: 'google', renovacao, nome: quem.nome, email: quem.email, id: quem.id || undefined, jaSincronizou: mesma && antes!.jaSincronizou } });
  // Quem vinha do Dropbox voltou a ter nuvem: o aviso já não precisa ficar.
  fecharAvisoDropbox();
  await sincronizar(true);
}

/**
 * Entra com o Google (chamar direto do toque). Sem o robô: com o script carregado, a janelinha abre na hora.
 * Com o robô: a página sai para o Google e volta sozinha para a mesma tela (concluirVoltaDoGoogle termina).
 */
export async function entrarNoGoogle(trocar = false) {
  if (!googleConfigurado()) return;
  try {
    mudar({ erro: null });
    if (roboLigado()) {
      const antes = estado.conta;
      const dica = antes ? antes.email || undefined : undefined;
      await gd.abrirLoginComRobo(GOOGLE_CLIENT_ID, { trocar, dica });
      return;
    }
    const t = await gd.pedirAcesso(GOOGLE_CLIENT_ID, trocar ? 'select_account' : '');
    await conectarGoogle(t, '');
  } catch (e) {
    const m = e instanceof Error ? MENSAGEM_GOOGLE[e.message] : undefined;
    mudar({ situacao: estado.situacao === 'sincronizando' ? 'parado' : estado.situacao, erro: m ?? 'Não deu para entrar no Google agora. Tente de novo daqui a pouco.' });
  }
}

/** Voltou da página do Google (com o robô): troca o código pelo acesso e a renovação, e sincroniza. */
export async function concluirVoltaDoGoogle() {
  const volta = gd.pegarVoltaDoGoogle();
  if (!volta) return;
  if (!volta.codigo || !volta.prova) {
    mudar({ erro: volta.erro === 'access_denied' ? MENSAGEM_GOOGLE[gd.ERRO_CANCELADO]! : 'Não deu para entrar no Google agora. Tente de novo.' });
    return;
  }
  try {
    mudar({ situacao: 'sincronizando', erro: null });
    const r = await gd.trocarCodigo(ROBO_URL, { codigo: volta.codigo, prova: volta.prova });
    await conectarGoogle(r.token, r.renovacao);
  } catch (e) {
    const m = e instanceof Error ? MENSAGEM_GOOGLE[e.message] : undefined;
    mudar({ situacao: 'parado', erro: m ?? 'Não deu para entrar no Google agora. Tente de novo daqui a pouco.' });
  }
}

/**
 * "TOQUE PARA RECONECTAR". Com o robô, a renovação não vale mais (o jogador tirou o acesso): entra de novo pela
 * página do Google. Sem o robô: tenta em silêncio pela janelinha.
 */
export function reconectar(): Promise<void> {
  if (estado.conta && roboLigado()) return entrarNoGoogle();
  return sincronizar(true);
}

/** Deixa a janelinha do Google pronta para abrir na hora do toque (só para quem já escolheu o Google, sem o robô). */
export function prepararGoogle() {
  if (roboLigado()) return;
  if (estado.conta) void gd.carregarGoogle().catch(() => undefined);
}

export async function desconectar() {
  const c = estado.conta;
  mudar({ conta: null, situacao: 'parado', erro: null, sincronizadoEm: null });
  if (c) await gd.sair(c.renovacao);
}

// ---------- Sincronização ----------

let emAndamento: Promise<void> | null = null;

/**
 * Junta o progresso deste aparelho com o da nuvem e grava o resultado nos dois lugares.
 * `porToque` = o jogador tocou num botão (SALVAR AGORA, RECONECTAR): no Google, pode abrir a janelinha.
 */
export function sincronizar(porToque = false): Promise<void> {
  if (!estado.conta || !contaConfigurada()) return Promise.resolve();
  if (emAndamento) return emAndamento;
  emAndamento = (async () => {
    const conta = estado.conta!;
    mudar({ situacao: 'sincronizando' });
    try {
      const nuvem = await abrirNuvem(conta, porToque);
      const texto = await nuvem.ler(ARQUIVO);
      // Lido só depois da nuvem responder (o que foi jogado durante a espera também entra). Daqui até gravar no
      // aparelho é tudo sem esperar: nada do jogador fica para trás.
      const local = obterProgresso();
      // O progresso principal (Arcade e saves da História) e o pedaço da Roma 3D, que mora em chaves próprias.
      const plano = planejarSincronizacao(local, empacotarRoma(), texto ? JSON.parse(texto) : null, !conta.jaSincronizou);
      if (plano.progresso !== local) substituirProgresso(plano.progresso);
      desempacotarRoma(plano.roma);
      if (plano.enviar) await nuvem.gravar(ARQUIVO, plano.enviar);
      // A conta pode ter sido trocada ou desconectada durante a espera: aí não mexe nela.
      if (estado.conta) {
        mudar({ conta: { ...estado.conta, jaSincronizou: true }, situacao: 'ok', erro: null, sincronizadoEm: new Date().toISOString() });
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      if (!estado.conta) {
        mudar({ situacao: 'parado' });
      } else if (msg === gd.ERRO_RECONECTAR || msg === gd.ERRO_CANCELADO || msg === gd.ERRO_JANELA) {
        // Sem o robô, o Google pede um toque de vez em quando (o acesso dura cerca de 1 hora); com o robô, só se o
        // jogador tirar o acesso. Nada se perde: continua tudo aqui.
        mudar({ situacao: 'reconectar', erro: null });
      } else {
        mudar({ situacao: 'erro', erro: `Sem conexão com o Google Drive agora. O progresso continua salvo aqui e sobe depois.` });
      }
    } finally {
      emAndamento = null;
    }
  })();
  return emAndamento;
}

/**
 * Chamado uma vez ao abrir o jogo, antes do roteador: pega a volta do login do Google (com o robô), sincroniza ao abrir, depois de cada mudança (com uma pequena espera) e ao voltar para o jogo.
 */
export function iniciarConta() {
  if (!contaConfigurada()) return;
  const voltouDoGoogle = roboLigado() && gd.capturarVoltaDoGoogle();
  void (voltouDoGoogle ? concluirVoltaDoGoogle() : sincronizar());
  let espera: number | undefined;
  const depois = () => {
    window.clearTimeout(espera);
    espera = window.setTimeout(() => void sincronizar(), ESPERA_ENVIO);
  };
  aoMudarProgresso(depois);
  // A Roma 3D grava nas chaves dela: também sobe (o que veio da própria nuvem não precisa voltar).
  aoMudarRoma((deFora) => {
    if (!deFora) depois();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void sincronizar();
  });
  // A internet voltou: manda o que foi jogado sem conexão.
  window.addEventListener('online', () => void sincronizar());
}

/** Só para os testes: relê a conta guardada e zera o estado. */
export function _recarregarContaParaTestes() {
  emAndamento = null;
  estado = estadoInicial();
}

// ---------- Dificuldade do Modo Treino ----------

export type Dificuldade = 'facil' | 'medio' | 'dificil';

/** No treino, a dificuldade decide quanto o rival acerta a melhor carta. */
export const ACERTO_TREINO: Record<Dificuldade, number> = { facil: 0.3, medio: 0.6, dificil: 0.9 };
export const NOMES_DIFICULDADE: Record<Dificuldade, string> = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

function lerDificuldade(): Dificuldade {
  try {
    const d = localStorage.getItem(CHAVE_DIFICULDADE);
    return d === 'facil' || d === 'dificil' ? d : 'medio';
  } catch {
    return 'medio';
  }
}

let dificuldade: Dificuldade = lerDificuldade();
const ouvintesDificuldade = new Set<() => void>();

export function escolherDificuldade(d: Dificuldade) {
  dificuldade = d;
  try {
    localStorage.setItem(CHAVE_DIFICULDADE, d);
  } catch {
    /* vale só nesta visita */
  }
  ouvintesDificuldade.forEach((f) => f());
}

export function useDificuldade(): Dificuldade {
  return useSyncExternalStore(
    (f) => {
      ouvintesDificuldade.add(f);
      return () => ouvintesDificuldade.delete(f);
    },
    () => dificuldade,
    () => dificuldade,
  );
}
