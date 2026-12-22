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

/** Sai do Google neste aparelho: devolve a permissão (se der) e esquece o token. Os arquivos ficam no Drive. */
export async function sair(): Promise<void> {
  const t = token?.valor ?? lerTokenGuardado()?.valor ?? null;
  esquecerToken();
  esquecerArquivos();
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

/** Só para os testes: volta ao começo (sem token, sem cliente, sem pedido pendente). */
export function _zerarGoogleParaTestes() {
  token = null;
  cliente = null;
  pendente = null;
  carregando = null;
}
