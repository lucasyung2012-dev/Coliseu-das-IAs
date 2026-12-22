import { _recarregarContaParaTestes, desconectar, entrarNoGoogle, estadoDaConta, impressaoDaConta, modoRanqueado, provedorDa, roboLigado, sincronizar } from '@/game/conta';
import { obterProgresso, progressoInicial, substituirProgresso, type Progresso } from '@/game/progresso';
import * as gd from '@/services/googleDrive';
import { GOOGLE_CLIENT_ID } from '@/config';
vi.mock('@/config', async (original) => ({ ...(await original<typeof import('@/config')>()), ROBO_URL: '' }));

/**
 * A nuvem do Google Drive (22/12/2026) sem internet: o google.accounts.oauth2 e o fetch são de mentira.
 * Confere o login, criar x atualizar o arquivo, ler, o token vencido (pede "reconectar", nunca perde nada),
 * a junção na primeira vez (nada some) e o desconectar.
 */

interface Resp {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
}
const resp = (status: number, corpo: unknown = {}): Resp => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => corpo,
  text: async () => (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)),
});

/** Um Drive de mentira: guarda os arquivos da pasta do app e anota cada chamada. */
function driveFalso() {
  const arquivos = new Map<string, { nome: string; texto: string }>();
  let proximo = 1;
  let tokenAceito = 'tok-1';
  const chamadas: { metodo: string; url: string; corpo?: string; auth?: string }[] = [];
  const fetchFalso = vi.fn(async (entrada: string, init: RequestInit = {}) => {
    const url = String(entrada);
    const metodo = init.method ?? 'GET';
    const auth = (init.headers as Record<string, string> | undefined)?.Authorization;
    chamadas.push({ metodo, url, corpo: typeof init.body === 'string' ? init.body : undefined, auth });
    if (url.startsWith('https://oauth2.googleapis.com/revoke')) return resp(200);
    if (auth !== `Bearer ${tokenAceito}`) return resp(401, { error: { code: 401 } });
    const u = new URL(url);
    if (u.pathname === '/drive/v3/about') return resp(200, { user: { displayName: 'Lia', emailAddress: 'lia@exemplo.com', permissionId: 'perm-42' } });
    if (u.pathname === '/drive/v3/files' && metodo === 'GET') {
      expect(u.searchParams.get('spaces')).toBe('appDataFolder');
      const nome = /name = '([^']+)'/.exec(u.searchParams.get('q') ?? '')?.[1];
      return resp(200, { files: [...arquivos].filter(([, a]) => a.nome === nome).map(([id, a]) => ({ id, name: a.nome })) });
    }
    const ler = /^\/drive\/v3\/files\/([^/]+)$/.exec(u.pathname);
    if (ler && u.searchParams.get('alt') === 'media') {
      const a = arquivos.get(decodeURIComponent(ler[1]!));
      return a ? resp(200, a.texto) : resp(404);
    }
    if (u.pathname === '/upload/drive/v3/files' && metodo === 'POST') {
      expect(u.searchParams.get('uploadType')).toBe('multipart');
      const corpo = String(init.body);
      const fronteira = /boundary=(.+)$/.exec((init.headers as Record<string, string>)['Content-Type']!)![1]!;
      const partes = corpo.split(`--${fronteira}`).slice(1, 3).map((p) => p.split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, ''));
      const meta = JSON.parse(partes[0]!) as { name: string; parents: string[] };
      expect(meta.parents).toEqual(['appDataFolder']);
      const id = `arq-${proximo++}`;
      arquivos.set(id, { nome: meta.name, texto: partes[1]! });
      return resp(200, { id });
    }
    const gravar = /^\/upload\/drive\/v3\/files\/([^/]+)$/.exec(u.pathname);
    if (gravar && metodo === 'PATCH') {
      expect(u.searchParams.get('uploadType')).toBe('media');
      const a = arquivos.get(decodeURIComponent(gravar[1]!));
      if (!a) return resp(404);
      a.texto = String(init.body);
      return resp(200, { id: gravar[1] });
    }
    return resp(500);
  });
  return {
    arquivos,
    chamadas,
    fetchFalso,
    aceitar: (t: string) => (tokenAceito = t),
  };
}

/** O google.accounts.oauth2 de mentira: cada pedido responde com o próximo resultado da fila. */
function googleFalso() {
  const fila: ({ token: string } | { erro: string })[] = [];
  const pedidos: { prompt?: string; login_hint?: string }[] = [];
  const revogados: string[] = [];
  const configs: { client_id: string; scope: string }[] = [];
  const oauth2 = {
    initTokenClient: vi.fn((config: { client_id: string; scope: string; callback: (r: object) => void; error_callback?: (e: object) => void }) => {
      configs.push(config);
      return {
        requestAccessToken: (o?: { prompt?: string; login_hint?: string }) => {
          pedidos.push(o ?? {});
          const r = fila.shift() ?? { erro: 'popup_closed' };
          queueMicrotask(() => {
            if ('token' in r) config.callback({ access_token: r.token, expires_in: 3599, scope: gd.ESCOPO_DRIVE });
            else config.error_callback?.({ type: r.erro });
          });
        },
      };
    }),
    hasGrantedAllScopes: (r: { scope?: string }, escopo: string) => (r.scope ?? '').split(' ').includes(escopo),
    revoke: vi.fn((t: string, feito?: () => void) => {
      revogados.push(t);
      feito?.();
    }),
  };
  (window as unknown as { google: unknown }).google = { accounts: { oauth2 } };
  return { fila, pedidos, revogados, configs, oauth2 };
}

const com = (over: Partial<Progresso>): Progresso => ({ ...progressoInicial(), ...over });
const ler = () => estadoDaConta();

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  gd._zerarGoogleParaTestes();
  delete (window as unknown as { google?: unknown }).google;
  vi.unstubAllGlobals();
  _recarregarContaParaTestes();
});

describe('Google Drive: o serviço', () => {
  it('cria o arquivo na pasta escondida (multipart) e depois só atualiza o conteúdo (PATCH media)', async () => {
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    await gd.gravarArquivo('tok-1', 'progresso.json', '{"a":1}');
    expect(d.arquivos.size).toBe(1);
    expect(d.chamadas.filter((c) => c.metodo === 'POST')).toHaveLength(1);
    await gd.gravarArquivo('tok-1', 'progresso.json', '{"a":2}');
    expect(d.arquivos.size).toBe(1);
    expect([...d.arquivos.values()][0]!.texto).toBe('{"a":2}');
    const patch = d.chamadas.filter((c) => c.metodo === 'PATCH');
    expect(patch).toHaveLength(1);
    expect(patch[0]!.url).toContain('uploadType=media');
    expect(d.chamadas.every((c) => c.auth === 'Bearer tok-1')).toBe(true);
  });

  it('acha um arquivo que já existe no Drive (outro aparelho) e atualiza em vez de criar outro', async () => {
    const d = driveFalso();
    d.arquivos.set('velho', { nome: 'progresso.json', texto: 'x' });
    vi.stubGlobal('fetch', d.fetchFalso);
    await gd.gravarArquivo('tok-1', 'progresso.json', 'y');
    expect(d.arquivos.size).toBe(1);
    expect(d.arquivos.get('velho')!.texto).toBe('y');
  });

  it('se o arquivo guardado sumiu do Drive (404), procura de novo e cria', async () => {
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    await gd.gravarArquivo('tok-1', 'progresso.json', '1');
    d.arquivos.clear();
    await gd.gravarArquivo('tok-1', 'progresso.json', '2');
    expect([...d.arquivos.values()].map((a) => a.texto)).toEqual(['2']);
  });

  it('lê o arquivo (null quando ainda não existe)', async () => {
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    expect(await gd.lerArquivo('tok-1', 'progresso.json')).toBeNull();
    d.arquivos.set('a1', { nome: 'progresso.json', texto: '{"ok":true}' });
    expect(await gd.lerArquivo('tok-1', 'progresso.json')).toBe('{"ok":true}');
    // Na segunda vez usa o ID guardado: não precisa listar de novo.
    const antes = d.chamadas.length;
    expect(await gd.lerArquivo('tok-1', 'progresso.json')).toBe('{"ok":true}');
    expect(d.chamadas.slice(antes).map((c) => c.metodo + ' ' + new URL(c.url).pathname)).toEqual(['GET /drive/v3/files/a1']);
  });

  it('401 do Drive esquece o token e pede reconectar', async () => {
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    await expect(gd.lerArquivo('tok-velho', 'progresso.json')).rejects.toThrow(gd.ERRO_RECONECTAR);
  });

  it('o token vale até 1 minuto antes de vencer e fica guardado na sessão', async () => {
    const g = googleFalso();
    g.fila.push({ token: 'tok-1' });
    const t = await gd.pedirAcesso(GOOGLE_CLIENT_ID, '');
    expect(t).toBe('tok-1');
    expect(g.configs[0]).toMatchObject({ client_id: GOOGLE_CLIENT_ID, scope: 'https://www.googleapis.com/auth/drive.appdata' });
    expect(gd.tokenValido()).toBe('tok-1');
    expect(gd.tokenValido(Date.now() + 3599_000 - 30_000)).toBeNull();
    expect(JSON.parse(sessionStorage.getItem('coliseu.gd.token')!).valor).toBe('tok-1');
  });

  it('a janelinha bloqueada vira um erro próprio (para pedir outro toque)', async () => {
    const g = googleFalso();
    g.fila.push({ erro: 'popup_failed_to_open' });
    await expect(gd.pedirAcesso(GOOGLE_CLIENT_ID, '')).rejects.toThrow(gd.ERRO_JANELA);
  });
});

describe('Google Drive: a conta no jogo', () => {
  it('entrar: pede só o escopo do app, salva o progresso no Drive e passa a valer troféus', async () => {
    // Sem o robô (ROBO_URL vazio), o login é o de antes: a janelinha do Google.
    expect(roboLigado()).toBe(false);
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    const g = googleFalso();
    g.fila.push({ token: 'tok-1' });
    expect(modoRanqueado(ler())).toBe(false);
    await entrarNoGoogle();
    const e = ler();
    expect(e.conta).toMatchObject({ provedor: 'google', nome: 'Lia', id: 'perm-42', jaSincronizou: true });
    expect(e.situacao).toBe('ok');
    expect(modoRanqueado(e)).toBe(true);
    expect(g.pedidos[0]).toEqual({ prompt: '' });
    const arq = [...d.arquivos.values()];
    expect(arq.map((a) => a.nome)).toEqual(['progresso.json']);
    expect(JSON.parse(arq[0]!.texto).roma).toBeTruthy();
    // A escolha do Google fica lembrada no aparelho; o token não vai para o localStorage.
    expect(JSON.parse(localStorage.getItem('coliseu.conta')!).provedor).toBe('google');
    expect(localStorage.getItem('coliseu.conta')).not.toContain('tok-1');
    expect(await impressaoDaConta()).toMatch(/^[0-9a-f]{16}$/);
  });

  it('primeira vez com progresso aqui E no Drive: junta os dois, nada some (nem do aparelho, nem da nuvem)', async () => {
    const d = driveFalso();
    const nuvem = com({ trofeus: { claude: 10, chatgpt: 300, gemini: 0 }, atualizadoEm: '2026-12-01T10:00:00Z' });
    d.arquivos.set('a1', { nome: 'progresso.json', texto: JSON.stringify(nuvem) });
    vi.stubGlobal('fetch', d.fetchFalso);
    substituirProgresso(com({ trofeus: { claude: 200, chatgpt: 5, gemini: 7 }, atualizadoEm: '2026-12-20T10:00:00Z' }));
    const g = googleFalso();
    g.fila.push({ token: 'tok-1' });
    await entrarNoGoogle();
    expect(obterProgresso().trofeus).toEqual({ claude: 200, chatgpt: 300, gemini: 7 });
    expect(JSON.parse(d.arquivos.get('a1')!.texto).trofeus).toEqual({ claude: 200, chatgpt: 300, gemini: 7 });
    expect(d.arquivos.size).toBe(1);
  });

  it('token vencido: sem toque não abre janela, só avisa "reconectar"; o progresso fica aqui', async () => {
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    const g = googleFalso();
    localStorage.setItem('coliseu.conta', JSON.stringify({ provedor: 'google', renovacao: '', nome: 'Lia', email: 'lia@exemplo.com', id: 'perm-42', jaSincronizou: true }));
    substituirProgresso(com({ trofeus: { claude: 77, chatgpt: 0, gemini: 0 } }));
    _recarregarContaParaTestes();
    await sincronizar();
    expect(ler().situacao).toBe('reconectar');
    expect(ler().conta).not.toBeNull();
    expect(modoRanqueado(ler())).toBe(true);
    expect(g.pedidos).toHaveLength(0);
    expect(d.chamadas).toHaveLength(0);
    expect(obterProgresso().trofeus.claude).toBe(77);

    // O jogador toca em RECONECTAR: tenta em silêncio (prompt ''), com a conta de antes como dica.
    g.fila.push({ token: 'tok-1' });
    await sincronizar(true);
    expect(g.pedidos[0]).toEqual({ prompt: '', login_hint: 'lia@exemplo.com' });
    expect(ler().situacao).toBe('ok');
    expect(JSON.parse([...d.arquivos.values()][0]!.texto).trofeus.claude).toBe(77);
  });

  it('reconectar em silêncio que falha continua em "reconectar" (sem erro vermelho, sem perder nada)', async () => {
    googleFalso().fila.push({ erro: 'popup_closed' });
    vi.stubGlobal('fetch', driveFalso().fetchFalso);
    localStorage.setItem('coliseu.conta', JSON.stringify({ provedor: 'google', renovacao: '', nome: '', email: '', jaSincronizou: true }));
    _recarregarContaParaTestes();
    await sincronizar(true);
    expect(ler().situacao).toBe('reconectar');
    expect(ler().erro).toBeNull();
    expect(ler().conta).not.toBeNull();
  });

  it('o Drive recusa o token no meio (401): vira "reconectar"', async () => {
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    googleFalso().fila.push({ token: 'tok-1' });
    await entrarNoGoogle();
    d.aceitar('tok-2');
    await sincronizar();
    expect(ler().situacao).toBe('reconectar');
    expect(gd.tokenValido()).toBeNull();
  });

  it('janela do Google bloqueada ao entrar: avisa para tocar de novo e continua sem conta', async () => {
    vi.stubGlobal('fetch', driveFalso().fetchFalso);
    googleFalso().fila.push({ erro: 'popup_failed_to_open' });
    await entrarNoGoogle();
    expect(ler().conta).toBeNull();
    expect(ler().erro).toContain('Toque de novo');
  });

  it('desconectar: devolve a permissão, esquece o token e não apaga nada do aparelho nem do Drive', async () => {
    const d = driveFalso();
    vi.stubGlobal('fetch', d.fetchFalso);
    const g = googleFalso();
    g.fila.push({ token: 'tok-1' });
    substituirProgresso(com({ trofeus: { claude: 12, chatgpt: 0, gemini: 0 } }));
    await entrarNoGoogle();
    await desconectar();
    expect(g.revogados).toEqual(['tok-1']);
    expect(ler().conta).toBeNull();
    expect(gd.tokenValido()).toBeNull();
    expect(localStorage.getItem('coliseu.conta')).toBeNull();
    expect(obterProgresso().trofeus.claude).toBe(12);
    expect(d.arquivos.size).toBe(1);
  });

  it('conta antiga do Dropbox (sem "provedor") continua sendo do Dropbox', async () => {
    expect(provedorDa({})).toBe('dropbox');
    expect(provedorDa({ provedor: 'google' })).toBe('google');
  });
});
