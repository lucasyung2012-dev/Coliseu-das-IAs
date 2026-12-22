/**
 * GOOGLE DRIVE NO NAVEGADOR, SEM SERVIDOR (22/12/2026). Usa o "modelo de token" do Google Identity Services:
 * o jogo pede um token de acesso numa janelinha do Google e fala direto com a API do Drive.
 *
 * - Só o escopo drive.appdata: o jogo enxerga apenas a pasta escondida do app no Drive do jogador
 *   (appDataFolder), nunca os outros arquivos dele.
 * - Não existe chave secreta (o ID do cliente fica em src/config.ts e é público).
 * - O token vale cerca de 1 hora e não há token de renovação. Ele fica na memória e no sessionStorage (com a
 *   hora em que vence). Vencido, o jogo tenta de novo em silêncio (prompt '') quando o jogador toca num botão;
 *   sem toque, só avisa "toque para reconectar". O progresso nunca para de ser salvo no aparelho.
 * - O script do Google (accounts.google.com/gsi/client) só é carregado quando precisa: ao tocar em
 *   "Entrar com Google" (ou ao abrir a seção da conta já conectada ao Google, para o "reconectar" ser na hora).
 *
 * COM O ROBÔ (ROBO_URL em src/config.ts, worker/robo.js): o login que dura. O jogo sai para a página do Google
 * (código + PKCE, "acesso offline") e volta com um código; o robô, que guarda a chave secreta, troca o código por
 * um acesso e uma renovação. A renovação fica neste aparelho (na conta, como a do Dropbox) e o robô renova o
 * acesso em silêncio quando ele vence. O progresso nunca passa pelo robô: o jogo fala direto com o Drive.
 */

export const ESCOPO_DRIVE = 'https://www.googleapis.com/auth/drive.appdata';
const SCRIPT_GIS = 'https://accounts.google.com/gsi/client';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const REVOGAR = 'https://oauth2.googleapis.com/revoke';
const CHAVE_TOKEN = 'coliseu.gd.token';
/** Os IDs dos arquivos na pasta do app (nome -> id), para não precisar procurar toda vez. */
const CHAVE_ARQUIVOS = 'coliseu.gd.arquivos';

/** Erro que pede um toque do jogador (token vencido ou recusado). */
export const ERRO_RECONECTAR = 'gd-reconectar';
/** A janelinha do Google não abriu (o navegador bloqueou): tocar de novo resolve. */
export const ERRO_JANELA = 'gd-janela';
/** O jogador fechou a janelinha sem entrar. */
export const ERRO_CANCELADO = 'gd-cancelado';
/** O robô não respondeu direito (sem internet, fora do ar): o progresso fica aqui e sobe depois. */
export const ERRO_ROBO = 'gd-robo';

// ---------------------------------------------------------------------------------------- o pedaço do Google
// Só o que o jogo usa do google.accounts.oauth2 (para não depender de tipos de fora).

interface RespostaToken {
  access_token?: string;
  expires_in?: number | string;
  scope?: string;
  error?: string;
  error_description?: string;
}

interface ErroGis {
  type?: string;
  message?: string;
}

interface ClienteToken {
  requestAccessToken(opcoes?: { prompt?: string; login_hint?: string }): void;
}

interface Oauth2Gis {
  initTokenClient(config: {
    client_id: string;
    scope: string;
    callback: (r: RespostaToken) => void;
    error_callback?: (e: ErroGis) => void;
  }): ClienteToken;
  hasGrantedAllScopes?: (r: RespostaToken, escopo: string, ...outros: string[]) => boolean;
  revoke?: (token: string, feito?: () => void) => void;
}

function oauth2(): Oauth2Gis | null {
  const g = (window as unknown as { google?: { accounts?: { oauth2?: Oauth2Gis } } }).google;
  return g?.accounts?.oauth2 ?? null;
}

let carregando: Promise<void> | null = null;

/** Carrega o script do Google uma vez (só quando o jogador precisa dele). */
export function carregarGoogle(): Promise<void> {
  if (oauth2()) return Promise.resolve();
  if (carregando) return carregando;
  carregando = new Promise<void>((ok, falhou) => {
    const s = document.createElement('script');
    s.src = SCRIPT_GIS;
    s.async = true;
    s.onload = () => (oauth2() ? ok() : falhou(new Error('gd-script')));
    s.onerror = () => falhou(new Error('gd-script'));
    document.head.appendChild(s);
  }).catch((e: unknown) => {
    carregando = null;
    throw e;
  });
  return carregando;
}

/** Já dá para abrir a janelinha do Google na hora do toque (sem esperar carregar nada). */
export const googleCarregado = () => oauth2() !== null;

// ---------------------------------------------------------------------------------------------- o token

interface Token {
  valor: string;
  /** Hora (ms) em que vence. */
  ate: number;
}

let token: Token | null = null;

function lerTokenGuardado(): Token | null {
  try {
    const t = JSON.parse(sessionStorage.getItem(CHAVE_TOKEN) ?? 'null') as Token | null;
    return t && typeof t.valor === 'string' && typeof t.ate === 'number' ? t : null;
  } catch {
    return null;
  }
}

function guardarToken(t: Token | null) {
  token = t;
  try {
    if (t) sessionStorage.setItem(CHAVE_TOKEN, JSON.stringify(t));
    else sessionStorage.removeItem(CHAVE_TOKEN);
  } catch {
    /* sem armazenamento: fica só na memória */
  }
}

/** O token de acesso, se ainda vale por mais um minuto; null se venceu (ou nunca houve). */
export function tokenValido(agora = Date.now()): string | null {
  const t = token ?? lerTokenGuardado();
  if (!t || agora >= t.ate - 60_000) return null;
  token = t;
  return t.valor;
}

/** Esquece o token (ex.: o Drive respondeu 401). */
export function esquecerToken() {
  guardarToken(null);
}

let cliente: { id: string; c: ClienteToken } | null = null;
let pendente: { ok: (t: string) => void; falhou: (e: Error) => void } | null = null;

function terminarPedido(f: (p: NonNullable<typeof pendente>) => void) {
  const p = pendente;
  pendente = null;
  if (p) f(p);
}

function clienteDe(clientId: string, g: Oauth2Gis): ClienteToken {
  if (cliente && cliente.id === clientId) return cliente.c;
  const c = g.initTokenClient({
    client_id: clientId,
    scope: ESCOPO_DRIVE,
    callback: (r) => {
      if (!r.access_token || r.error) {
        terminarPedido((p) => p.falhou(new Error(r.error === 'access_denied' ? ERRO_CANCELADO : ERRO_RECONECTAR)));
        return;
      }
      // Na tela do Google o jogador pode desmarcar a permissão: sem ela, não dá para salvar.
      const temEscopo = g.hasGrantedAllScopes ? g.hasGrantedAllScopes(r, ESCOPO_DRIVE) : (r.scope ?? ESCOPO_DRIVE).split(' ').includes(ESCOPO_DRIVE);
      if (!temEscopo) {
        terminarPedido((p) => p.falhou(new Error(ERRO_CANCELADO)));
        return;
      }
      const segundos = Number(r.expires_in) > 0 ? Number(r.expires_in) : 3600;
      guardarToken({ valor: r.access_token, ate: Date.now() + segundos * 1000 });
      const valor = r.access_token;
      terminarPedido((p) => p.ok(valor));
    },
    error_callback: (e) => {
      const tipo = e?.type ?? '';
      terminarPedido((p) => p.falhou(new Error(tipo === 'popup_failed_to_open' ? ERRO_JANELA : tipo === 'popup_closed' ? ERRO_CANCELADO : ERRO_RECONECTAR)));
    },
  });
  cliente = { id: clientId, c };
  return c;
}

/**
 * Pede um token novo ao Google. Com o script já carregado, a janelinha abre na hora (ainda dentro do toque,
 * para o navegador não bloquear). `prompt`: '' = só pergunta se precisar (o "reconectar em silêncio");
 * 'select_account' = deixa escolher outra conta.
 */
export function pedirAcesso(clientId: string, prompt: '' | 'select_account' | 'consent', dica?: string): Promise<string> {
  const pedir = (g: Oauth2Gis) =>
    new Promise<string>((ok, falhou) => {
      terminarPedido((p) => p.falhou(new Error(ERRO_CANCELADO)));
      pendente = { ok, falhou };
      try {
        clienteDe(clientId, g).requestAccessToken(dica ? { prompt, login_hint: dica } : { prompt });
      } catch {
        terminarPedido((p) => p.falhou(new Error(ERRO_JANELA)));
      }
    });
  const g = oauth2();
  if (g) return pedir(g);
  return carregarGoogle().then(() => pedir(oauth2()!));
}

// ---------------------------------------------------------------------------------------------- o Drive

function lerIds(): Record<string, string> {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_ARQUIVOS) ?? '{}') as unknown;
    return v && typeof v === 'object' ? (v as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function guardarId(nome: string, id: string | null) {
  const ids = lerIds();
  if (id) ids[nome] = id;
  else delete ids[nome];
  try {
    localStorage.setItem(CHAVE_ARQUIVOS, JSON.stringify(ids));
  } catch {
    /* sem armazenamento: procura de novo na próxima */
  }
}

async function chamar(t: string, url: string, init: RequestInit = {}): Promise<Response> {
  const r = await fetch(url, { ...init, headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${t}` } });
  if (r.status === 401) {
    esquecerToken();
    throw new Error(ERRO_RECONECTAR);
  }
  return r;
}

/** Procura o arquivo pelo nome na pasta do app; null se não existe. */
export async function acharArquivo(t: string, nome: string): Promise<string | null> {
  const q = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name = '${nome.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}' and trashed = false`,
    fields: 'files(id,name,modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: '10',
  });
  const r = await chamar(t, `${API}/files?${q}`);
  if (!r.ok) throw new Error(`gd listar ${r.status}`);
  const j = (await r.json()) as { files?: { id?: string }[] };
  const id = j.files?.find((f) => f.id)?.id ?? null;
  guardarId(nome, id);
  return id;
}

/** Lê um arquivo de texto da pasta do app; null se ele ainda não existe. */
export async function lerArquivo(t: string, nome: string): Promise<string | null> {
  for (const usarGuardado of [true, false]) {
    const id = usarGuardado ? (lerIds()[nome] ?? null) : await acharArquivo(t, nome);
    if (!id) {
      if (usarGuardado) continue;
      return null;
    }
    const r = await chamar(t, `${API}/files/${encodeURIComponent(id)}?alt=media`);
    if (r.status === 404) {
      guardarId(nome, null);
      continue;
    }
    if (!r.ok) throw new Error(`gd ler ${r.status}`);
    return r.text();
  }
  return null;
}

async function criarArquivo(t: string, nome: string, texto: string): Promise<string> {
  const fronteira = `coliseu-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  const corpo =
    `--${fronteira}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify({ name: nome, parents: ['appDataFolder'], mimeType: 'application/json' })}\r\n` +
    `--${fronteira}\r\nContent-Type: application/json\r\n\r\n` +
    `${texto}\r\n--${fronteira}--`;
  const r = await chamar(t, `${UPLOAD}/files?uploadType=multipart&fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${fronteira}` },
    body: corpo,
  });
  if (!r.ok) throw new Error(`gd criar ${r.status}`);
  const j = (await r.json()) as { id?: string };
  if (!j.id) throw new Error('gd criar sem id');
  guardarId(nome, j.id);
  return j.id;
}

/** Cria ou substitui um arquivo de texto na pasta do app (substitui só o conteúdo, o ID fica). */
export async function gravarArquivo(t: string, nome: string, texto: string): Promise<void> {
  let id = lerIds()[nome] ?? (await acharArquivo(t, nome));
  for (let tentativa = 0; tentativa < 2 && id; tentativa++) {
    const r = await chamar(t, `${UPLOAD}/files/${encodeURIComponent(id)}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: texto,
    });
    if (r.ok) return;
    if (r.status !== 404) throw new Error(`gd gravar ${r.status}`);
    // O ID guardado não existe mais (apagado no Drive): procura de novo, ou cria.
    guardarId(nome, null);
    id = tentativa === 0 ? await acharArquivo(t, nome) : null;
  }
  await criarArquivo(t, nome, texto);
}

/**
 * Quem está conectado, pelo "about" do Drive (funciona com o escopo drive.appdata, sem pedir e-mail à parte).
 * `id` é o permissionId: identifica a conta sem mostrar nome nem e-mail.
 */
export async function quemSou(t: string): Promise<{ nome: string; email: string; id: string }> {
  const r = await chamar(t, `${API}/about?fields=${encodeURIComponent('user(displayName,emailAddress,permissionId)')}`);
  if (!r.ok) throw new Error(`gd conta ${r.status}`);
  const j = (await r.json()) as { user?: { displayName?: string; emailAddress?: string; permissionId?: string } };
  return { nome: j.user?.displayName ?? '', email: j.user?.emailAddress ?? '', id: j.user?.permissionId ?? '' };
}

/**
 * Sai do Google neste aparelho: devolve a permissão (se der) e esquece o token. Os arquivos ficam no Drive.
 * Com a renovação do robô, devolve ela (isso desliga também o acesso que ela gerou).
 */
export async function sair(renovacao = ''): Promise<void> {
  const t = token?.valor ?? lerTokenGuardado()?.valor ?? null;
  esquecerToken();
  esquecerArquivos();
  if (renovacao) {
    try {
      await fetch(`${REVOGAR}?token=${encodeURIComponent(renovacao)}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    } catch {
      /* sem internet: só esquece neste aparelho */
    }
    return;
  }
  if (!t) return;
  try {
    const g = oauth2();
    if (g?.revoke) {
      await new Promise<void>((ok) => {
        g.revoke!(t, () => ok());
        window.setTimeout(ok, 3000);
      });
    } else {
      await fetch(REVOGAR, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: t }) });
    }
  } catch {
    /* sem internet: só esquece neste aparelho */
  }
}

/** Esquece os IDs de arquivo guardados (outra conta). */
export function esquecerArquivos() {
  try {
    localStorage.removeItem(CHAVE_ARQUIVOS);
  } catch {
    /* nada a fazer */
  }
}

// ------------------------------------------------------------------------- o login que dura (com o robô)

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
/** O login em andamento (a página saiu para o Google). No localStorage: no app instalado do iPhone, a volta
 * do Google pode abrir numa sessão nova do navegador, e o sessionStorage se perderia. */
const CHAVE_PENDENTE = 'coliseu.gd.pendente';
/** O código que voltou do Google, ainda não trocado (lido uma vez, na abertura). */
const CHAVE_VOLTOU = 'coliseu.gd.voltou';
/** Um login esquecido no meio não vale para sempre. */
const PENDENTE_VALE = 30 * 60_000;

interface LoginPendente {
  estado: string;
  prova: string;
  /** A tela em que o jogador estava (o # do endereço), para voltar a ela. */
  tela: string;
  em: number;
}

export interface VoltaDoGoogle {
  codigo?: string;
  prova?: string;
  erro?: string;
}

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/** Endereço de volta do login: o endereço do jogo, exatamente (cadastrado no Google Cloud e no robô). */
export function enderecoDoJogo(): string {
  return `${location.origin}${import.meta.env.BASE_URL}`;
}

/** Endereço da página de login do Google (exportado para os testes). */
export function urlDoLogin(clientId: string, estado: string, desafio: string, opcoes: { trocar?: boolean; dica?: string } = {}): string {
  const q = new URLSearchParams({
    client_id: clientId,
    redirect_uri: enderecoDoJogo(),
    response_type: 'code',
    scope: ESCOPO_DRIVE,
    state: estado,
    // "offline" + "consent": só assim o Google entrega a renovação (a que faz o login durar).
    access_type: 'offline',
    prompt: opcoes.trocar ? 'select_account consent' : 'consent',
    code_challenge: desafio,
    code_challenge_method: 'S256',
  });
  if (opcoes.dica && !opcoes.trocar) q.set('login_hint', opcoes.dica);
  return `${AUTH_URL}?${q}`;
}

/** Sai do jogo para a página de login do Google (a volta é lida por capturarVoltaDoGoogle). */
export async function abrirLoginComRobo(
  clientId: string,
  opcoes: { trocar?: boolean; dica?: string } = {},
  ir: (url: string) => void = (u) => location.assign(u),
): Promise<void> {
  const estado = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const prova = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const desafio = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(prova))));
  localStorage.setItem(CHAVE_PENDENTE, JSON.stringify({ estado, prova, tela: location.hash, em: Date.now() } satisfies LoginPendente));
  ir(urlDoLogin(clientId, estado, desafio, opcoes));
}

/**
 * Chamado ao abrir o jogo, antes do roteador: se a página voltou do Google (?code=…&state=… com o estado do
 * login pendente), guarda o código para trocar, limpa o endereço e volta para a tela em que o jogador estava.
 * Devolve true se havia uma volta do Google.
 */
export function capturarVoltaDoGoogle(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    const estado = q.get('state');
    if (!estado || (!q.get('code') && !q.get('error'))) return false;
    const p = JSON.parse(localStorage.getItem(CHAVE_PENDENTE) ?? 'null') as LoginPendente | null;
    if (!p || p.estado !== estado) return false;
    localStorage.removeItem(CHAVE_PENDENTE);
    const tela = typeof p.tela === 'string' && p.tela.startsWith('#') ? p.tela : '';
    history.replaceState(null, '', `${location.pathname}${tela}`);
    const codigo = q.get('code');
    const valeAinda = Date.now() - p.em < PENDENTE_VALE;
    const volta: VoltaDoGoogle = codigo && valeAinda ? { codigo, prova: p.prova } : { erro: q.get('error') ?? 'vencido' };
    sessionStorage.setItem(CHAVE_VOLTOU, JSON.stringify(volta));
    return true;
  } catch {
    return false;
  }
}

/** A volta do Google guardada por capturarVoltaDoGoogle (lida uma vez). */
export function pegarVoltaDoGoogle(): VoltaDoGoogle | null {
  try {
    const v = sessionStorage.getItem(CHAVE_VOLTOU);
    if (!v) return null;
    sessionStorage.removeItem(CHAVE_VOLTOU);
    return JSON.parse(v) as VoltaDoGoogle;
  } catch {
    return null;
  }
}

interface RespostaRobo {
  access?: string;
  dura?: number;
  renovar?: string;
  escopo?: string;
  erro?: string;
}

async function pedirAoRobo(robo: string, caminho: string, corpo: Record<string, string>): Promise<RespostaRobo> {
  let r: Response;
  try {
    r = await fetch(`${robo}${caminho}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  } catch {
    throw new Error(ERRO_ROBO);
  }
  const j = (await r.json().catch(() => ({}))) as RespostaRobo;
  // O Google disse que a renovação (ou o código) não vale mais: precisa entrar de novo.
  if (r.status === 401 && j.erro === 'entrar-de-novo') throw new Error(ERRO_RECONECTAR);
  if (!r.ok || typeof j.access !== 'string' || !j.access) throw new Error(ERRO_ROBO);
  const segundos = Number(j.dura) > 0 ? Number(j.dura) : 3600;
  guardarToken({ valor: j.access, ate: Date.now() + segundos * 1000 });
  return j;
}

/** Troca o código da volta do login por um acesso e a renovação (que fica neste aparelho). */
export async function trocarCodigo(robo: string, volta: { codigo: string; prova: string }): Promise<{ token: string; renovacao: string }> {
  const j = await pedirAoRobo(robo, '/google/entrar', { codigo: volta.codigo, prova: volta.prova, volta: enderecoDoJogo() });
  // Na tela do Google o jogador pode desmarcar a permissão: sem ela, não dá para salvar.
  if (j.escopo !== undefined && j.escopo !== '' && !j.escopo.split(' ').includes(ESCOPO_DRIVE)) {
    esquecerToken();
    throw new Error(ERRO_CANCELADO);
  }
  return { token: j.access!, renovacao: j.renovar ?? '' };
}

let renovando: Promise<{ token: string; renovacao: string }> | null = null;

/**
 * Acesso novo pelo robô, sem janela e sem toque. Pedidos ao mesmo tempo usam a mesma ida. `renovacao` volta
 * diferente só se o Google mandar uma nova (quase nunca).
 */
export function renovarAcesso(robo: string, renovacao: string): Promise<{ token: string; renovacao: string }> {
  renovando ??= pedirAoRobo(robo, '/google/renovar', { renovar: renovacao })
    .then((j) => ({ token: j.access!, renovacao: j.renovar || renovacao }))
    .finally(() => (renovando = null));
  return renovando;
}

/** Só para os testes: volta ao começo (sem token, sem cliente, sem pedido pendente). */
export function _zerarGoogleParaTestes() {
  token = null;
  cliente = null;
  pendente = null;
  carregando = null;
  renovando = null;
}
