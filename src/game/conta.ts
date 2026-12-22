import { useSyncExternalStore } from 'react';
import { DROPBOX_APP_KEY, GOOGLE_CLIENT_ID } from '@/config';
import * as dbx from '@/services/dropbox';
import * as gd from '@/services/googleDrive';
import { aoMudarProgresso, obterProgresso, planejarSincronizacao, substituirProgresso } from './progresso';
import { aoMudarRoma, desempacotarRoma, empacotarRoma } from './dadosRoma';

/**
 * Conta do jogador na nuvem e sincronização do progresso. Com conta: partidas valendo troféus e progresso na
 * nuvem. Sem conta: Modo Treino, com dificuldade escolhida e sem troféus.
 *
 * Dois lugares para salvar (22/12/2026): o GOOGLE DRIVE (o principal) e o DROPBOX (o de antes, continua igual).
 * O resto do jogo fala só com este arquivo: os dois guardam o mesmo progresso.json, do mesmo jeito, e a junção
 * com o aparelho é a mesma (planejarSincronizacao). A sincronização só copia: nunca apaga um save do aparelho.
 */

const CHAVE_CONTA = 'coliseu.conta';
const CHAVE_DIFICULDADE = 'coliseu.dificuldade';
const ARQUIVO = 'progresso.json';
const ESPERA_ENVIO = 2000;

export type Provedor = 'dropbox' | 'google';
export const NOME_PROVEDOR: Record<Provedor, string> = { google: 'Google Drive', dropbox: 'Dropbox' };

interface Conta {
  /** Onde fica a nuvem. Contas antigas (sem o campo) são do Dropbox. */
  provedor?: Provedor;
  /** Token de renovação do Dropbox (vazio no Google, que não tem). */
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
}

export const provedorDa = (c: Pick<Conta, 'provedor'>): Provedor => (c.provedor === 'google' ? 'google' : 'dropbox');

function lerConta(): Conta | null {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CONTA) ?? 'null') as Conta | null;
  } catch {
    return null;
  }
}

let estado: EstadoConta = { conta: lerConta(), situacao: 'parado', erro: null, sincronizadoEm: null };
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
export const dropboxConfigurado = () => DROPBOX_APP_KEY.length > 0;

/** A conta só existe depois que o app for registrado no Google ou no Dropbox (chaves em src/config.ts). */
export const contaConfigurada = () => googleConfigurado() || dropboxConfigurado();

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
    if (provedorDa(c) === 'google') {
      let id = c.id ?? '';
      const t = id ? null : gd.tokenValido();
      if (!id && t) id = (await gd.quemSou(t)).id;
      return id ? await resumo(`coliseu:google:${id}`) : null;
    }
    const { id } = await dbx.quemSou(await dbx.tokenDeAcesso(DROPBOX_APP_KEY, c.renovacao));
    return id ? await resumo(`coliseu:${id}`) : null;
  } catch {
    return null;
  }
}

// ---------- A nuvem (os dois lugares com a mesma cara) ----------

interface Nuvem {
  ler(nome: string): Promise<string | null>;
  gravar(nome: string, texto: string): Promise<void>;
}

/**
 * Abre a nuvem da conta. No Google, sem token válido: com um toque do jogador (`porToque`), tenta de novo em
 * silêncio (a janelinha abre ainda dentro do toque); sem toque, pede para reconectar (nunca abre janela sozinho).
 */
async function abrirNuvem(conta: Conta, porToque: boolean): Promise<Nuvem> {
  if (provedorDa(conta) === 'google') {
    let t = gd.tokenValido();
    if (!t) {
      if (!porToque) throw new Error(gd.ERRO_RECONECTAR);
      t = await gd.pedirAcesso(GOOGLE_CLIENT_ID, '', conta.email || undefined);
    }
    const token = t;
    return { ler: (n) => gd.lerArquivo(token, n), gravar: (n, x) => gd.gravarArquivo(token, n, x) };
  }
  const t = await dbx.tokenDeAcesso(DROPBOX_APP_KEY, conta.renovacao);
  return { ler: (n) => dbx.lerArquivo(t, n), gravar: (n, x) => dbx.gravarArquivo(t, n, x) };
}

// ---------- Login ----------

export async function entrarNoDropbox(modo: dbx.ModoLogin) {
  if (!dropboxConfigurado()) return;
  mudar({ erro: null });
  await dbx.abrirLogin(DROPBOX_APP_KEY, modo);
}

/** Termina o login do Dropbox com o código (o que voltou sozinho ou o colado pelo jogador). */
export async function concluirLogin(code: string) {
  try {
    mudar({ situacao: 'sincronizando', erro: null });
    const renovacao = await dbx.terminarLogin(DROPBOX_APP_KEY, code);
    const quem = await dbx.quemSou(await dbx.tokenDeAcesso(DROPBOX_APP_KEY, renovacao)).catch(() => ({ nome: '', email: '' }));
    mudar({ conta: { provedor: 'dropbox', renovacao, nome: quem.nome, email: quem.email, jaSincronizou: false } });
    await sincronizar();
  } catch {
    mudar({ situacao: 'erro', erro: 'Não deu para entrar no Dropbox. Tente de novo ou use "Entrar com código".' });
  }
}

const MENSAGEM_GOOGLE: Record<string, string> = {
  [gd.ERRO_JANELA]: 'O navegador não abriu a janela do Google. Toque de novo em ENTRAR COM GOOGLE.',
  [gd.ERRO_CANCELADO]: 'A entrada no Google foi cancelada. Para salvar no Drive, toque de novo e aceite.',
};

/**
 * Entra com o Google (chamar direto do toque: com o script carregado, a janelinha abre na hora). Na primeira
 * vez, o progresso do aparelho é JUNTADO com o que já estiver no Drive (jaSincronizou: false), como no Dropbox:
 * nada some de nenhum dos dois lados.
 */
export async function entrarNoGoogle(trocar = false) {
  if (!googleConfigurado()) return;
  try {
    mudar({ erro: null });
    const t = await gd.pedirAcesso(GOOGLE_CLIENT_ID, trocar ? 'select_account' : '');
    mudar({ situacao: 'sincronizando' });
    const quem = await gd.quemSou(t).catch(() => ({ nome: '', email: '', id: '' }));
    const antes = estado.conta;
    const mesma = !!antes && provedorDa(antes) === 'google' && !!quem.id && antes.id === quem.id;
    // Outra conta (ou outro lugar): os IDs de arquivo guardados eram da conta de antes.
    if (!mesma) gd.esquecerArquivos();
    mudar({ conta: { provedor: 'google', renovacao: '', nome: quem.nome, email: quem.email, id: quem.id || undefined, jaSincronizou: mesma && antes!.jaSincronizou } });
    await sincronizar(true);
  } catch (e) {
    const m = e instanceof Error ? MENSAGEM_GOOGLE[e.message] : undefined;
    mudar({ situacao: estado.situacao === 'sincronizando' ? 'parado' : estado.situacao, erro: m ?? 'Não deu para entrar no Google agora. Tente de novo daqui a pouco.' });
  }
}

/** Deixa a janelinha do Google pronta para abrir na hora do toque (só para quem já escolheu o Google). */
export function prepararGoogle() {
  if (estado.conta && provedorDa(estado.conta) === 'google') void gd.carregarGoogle().catch(() => undefined);
}

export async function desconectar() {
  const c = estado.conta;
  mudar({ conta: null, situacao: 'parado', erro: null, sincronizadoEm: null });
  if (!c) return;
  if (provedorDa(c) === 'google') await gd.sair();
  else await dbx.sair(DROPBOX_APP_KEY, c.renovacao);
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
    const google = provedorDa(conta) === 'google';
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
      if (estado.conta && provedorDa(estado.conta) === provedorDa(conta)) {
        mudar({ conta: { ...estado.conta, jaSincronizou: true }, situacao: 'ok', erro: null, sincronizadoEm: new Date().toISOString() });
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      if (!estado.conta) {
        mudar({ situacao: 'parado' });
      } else if (msg === 'dbx-expirado') {
        mudar({ conta: null, situacao: 'erro', erro: 'O acesso ao Dropbox expirou. Entre de novo.' });
      } else if (google && (msg === gd.ERRO_RECONECTAR || msg === gd.ERRO_CANCELADO || msg === gd.ERRO_JANELA)) {
        // O Google pede um toque de vez em quando (o acesso dura cerca de 1 hora). Nada se perde: continua tudo aqui.
        mudar({ situacao: 'reconectar', erro: null });
      } else {
        mudar({ situacao: 'erro', erro: `Sem conexão com o ${NOME_PROVEDOR[provedorDa(conta)]} agora. O progresso continua salvo aqui e sobe depois.` });
      }
    } finally {
      emAndamento = null;
    }
  })();
  return emAndamento;
}

/**
 * Chamado uma vez ao abrir o jogo, antes do roteador: pega a volta do login do Dropbox,
 * sincroniza ao abrir, depois de cada mudança (com uma pequena espera) e ao voltar para o jogo.
 */
export function iniciarConta() {
  if (!contaConfigurada()) return;
  if (dropboxConfigurado()) dbx.capturarVolta();
  void sincronizar();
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
  estado = { conta: lerConta(), situacao: 'parado', erro: null, sincronizadoEm: null };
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
