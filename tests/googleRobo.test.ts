import { _recarregarContaParaTestes, concluirVoltaDoGoogle, desconectar, entrarNoGoogle, estadoDaConta, iniciarConta, reconectar, sincronizar } from '@/game/conta';
import { obterProgresso, progressoInicial, substituirProgresso, type Progresso } from '@/game/progresso';
import * as gd from '@/services/googleDrive';
import { GOOGLE_CLIENT_ID } from '@/config';

vi.mock('@/config', async (original) => ({ ...(await original<typeof import('@/config')>()), ROBO_URL: 'https://robo.exemplo', DROPBOX_APP_KEY: '' }));

/**
 * O login do Google que dura, com o robô (ROBO_URL ligado): a ida para a página do Google (código + PKCE +
 * offline), a volta (confere o estado, guarda a renovação no aparelho, volta para a mesma tela), a renovação em
 * silêncio quando o acesso vence, o "entrar de novo" e o desconectar. Sem internet: robô e Drive de mentira.
 */

const ROBO = 'https://robo.exemplo';
const ESCOPO = 'https://www.googleapis.com/auth/drive.appdata';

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

/** Robô + Drive de mentira. O Drive aceita só o último acesso entregue pelo robô. */
function nuvemFalsa() {
  const arquivos = new Map<string, string>();
  let n = 0;
  let aceito = '';
  const robo: { caminho: string; corpo: Record<string, string> }[] = [];
  const revogados: string[] = [];
  const fila: Resp[] = [];
  let semInternet = false;
  const f = vi.fn(async (entrada: string, init: RequestInit = {}) => {
    const url = String(entrada);
    if (url.startsWith(ROBO)) {
      if (semInternet) throw new TypeError('Failed to fetch');
      robo.push({ caminho: url.slice(ROBO.length), corpo: JSON.parse(String(init.body)) as Record<string, string> });
      const r = fila.shift();
      if (r) return r;
      aceito = `acesso-${++n}`;
      return resp(200, { access: aceito, dura: 3599, renovar: url.endsWith('/entrar') ? '1//renovacao-1' : '', escopo: ESCOPO });
    }
    if (url.startsWith('https://oauth2.googleapis.com/revoke')) {
      revogados.push(new URL(url).searchParams.get('token') ?? '');
      return resp(200);
    }
    const auth = (init.headers as Record<string, string> | undefined)?.Authorization;
    if (!aceito || auth !== `Bearer ${aceito}`) return resp(401);
    const u = new URL(url);
    const metodo = init.method ?? 'GET';
    if (u.pathname === '/drive/v3/about') return resp(200, { user: { displayName: 'Lia', emailAddress: 'lia@exemplo.com', permissionId: 'perm-42' } });
    if (u.pathname === '/drive/v3/files') return resp(200, { files: arquivos.size ? [{ id: 'a1' }] : [] });
    if (u.pathname === '/drive/v3/files/a1') return arquivos.has('a1') ? resp(200, arquivos.get('a1')) : resp(404);
    if (u.pathname === '/upload/drive/v3/files' && metodo === 'POST') {
      const corpo = String(init.body);
      arquivos.set('a1', corpo.split('\r\n\r\n')[2]!.split('\r\n--')[0]!);
      return resp(200, { id: 'a1' });
    }
    if (u.pathname === '/upload/drive/v3/files/a1' && metodo === 'PATCH') {
      arquivos.set('a1', String(init.body));
      return resp(200, { id: 'a1' });
    }
    return resp(500);
  });
  vi.stubGlobal('fetch', f);
  return {
    arquivos,
    robo,
    revogados,
    fila,
    vencer: () => {
      aceito = `outro-${n}`;
    },
    semInternet: (v: boolean) => (semInternet = v),
  };
}

const com = (over: Partial<Progresso>): Progresso => ({ ...progressoInicial(), ...over });
const ler = () => estadoDaConta();
const contaGoogle = (renovacao: string) =>
  localStorage.setItem('coliseu.conta', JSON.stringify({ provedor: 'google', renovacao, nome: 'Lia', email: 'lia@exemplo.com', id: 'perm-42', jaSincronizou: true }));

/** Faz a ida ao Google sem sair da página e devolve o endereço que seria aberto. */
async function irAoGoogle(opcoes: { trocar?: boolean; dica?: string } = {}): Promise<URL> {
  let destino = '';
  await gd.abrirLoginComRobo(GOOGLE_CLIENT_ID, opcoes, (u) => (destino = u));
  return new URL(destino);
}

/** Simula a página voltando do Google com ?code=&state=. */
function voltarDoGoogle(q: Record<string, string>, tela = '') {
  history.replaceState(null, '', `${import.meta.env.BASE_URL}?${new URLSearchParams(q)}${tela}`);
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  gd._zerarGoogleParaTestes();
  vi.unstubAllGlobals();
  history.replaceState(null, '', `${import.meta.env.BASE_URL}#/configuracoes`);
  _recarregarContaParaTestes();
});

describe('Google com o robô: a ida e a volta', () => {
  it('a página do Google: código, PKCE S256, estado, offline + consent, só o escopo do app, volta exata', async () => {
    const u = await irAoGoogle();
    expect(u.origin + u.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    const q = u.searchParams;
    expect(q.get('client_id')).toBe(GOOGLE_CLIENT_ID);
    expect(q.get('response_type')).toBe('code');
    expect(q.get('access_type')).toBe('offline');
    expect(q.get('prompt')).toBe('consent');
    expect(q.get('scope')).toBe(ESCOPO);
    expect(q.get('code_challenge_method')).toBe('S256');
    expect(q.get('redirect_uri')).toBe(`${location.origin}${import.meta.env.BASE_URL}`);
    const pendente = JSON.parse(localStorage.getItem('coliseu.gd.pendente')!) as { estado: string; prova: string; tela: string };
    expect(q.get('state')).toBe(pendente.estado);
    expect(pendente.estado.length).toBeGreaterThanOrEqual(16);
    expect(pendente.prova).toMatch(/^[\w-]{43,128}$/);
    expect(pendente.tela).toBe('#/configuracoes');
    // O desafio é o SHA-256 da prova (o Google confere na troca).
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pendente.prova)));
    const b64 = btoa(String.fromCharCode(...hash)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(q.get('code_challenge')).toBe(b64);
    // Trocar de conta deixa escolher outra.
    expect((await irAoGoogle({ trocar: true })).searchParams.get('prompt')).toBe('select_account consent');
  });

  it('ENTRAR COM GOOGLE sai para a página do Google (não abre janelinha)', async () => {
    const ir = vi.spyOn(gd, 'abrirLoginComRobo').mockResolvedValue();
    await entrarNoGoogle();
    expect(ir).toHaveBeenCalledWith(GOOGLE_CLIENT_ID, { trocar: false, dica: undefined });
    ir.mockRestore();
  });

  it('a volta: confere o estado, troca o código pelo robô, guarda a renovação e volta para a mesma tela', async () => {
    const d = nuvemFalsa();
    substituirProgresso(com({ trofeus: { claude: 9, chatgpt: 0, gemini: 0 } }));
    const u = await irAoGoogle();
    const prova = (JSON.parse(localStorage.getItem('coliseu.gd.pendente')!) as { prova: string }).prova;
    voltarDoGoogle({ code: '4/0Ab-codigo', state: u.searchParams.get('state')!, scope: ESCOPO });
    iniciarConta();
    // O endereço fica limpo, na tela em que o jogador estava.
    expect(location.search).toBe('');
    expect(location.hash).toBe('#/configuracoes');
    await vi.waitFor(() => expect(ler().situacao).toBe('ok'));
    expect(d.robo[0]).toEqual({ caminho: '/google/entrar', corpo: { codigo: '4/0Ab-codigo', prova, volta: `${location.origin}${import.meta.env.BASE_URL}` } });
    expect(ler().conta).toMatchObject({ provedor: 'google', renovacao: '1//renovacao-1', nome: 'Lia', id: 'perm-42', jaSincronizou: true });
    expect(JSON.parse(localStorage.getItem('coliseu.conta')!).renovacao).toBe('1//renovacao-1');
    expect(localStorage.getItem('coliseu.gd.pendente')).toBeNull();
    expect(JSON.parse(d.arquivos.get('a1')!).trofeus.claude).toBe(9);
  });

  it('a volta com outro estado (ou sem login pendente) é ignorada: nada é trocado', async () => {
    const d = nuvemFalsa();
    await irAoGoogle();
    expect(() => {
      voltarDoGoogle({ code: '4/0Ab-codigo', state: 'estado-falso' });
      expect(gd.capturarVoltaDoGoogle()).toBe(false);
    }).not.toThrow();
    localStorage.clear();
    voltarDoGoogle({ code: '4/0Ab-codigo', state: 'qualquer' });
    expect(gd.capturarVoltaDoGoogle()).toBe(false);
    await concluirVoltaDoGoogle();
    expect(d.robo).toHaveLength(0);
    expect(ler().conta).toBeNull();
  });

  it('o jogador recusou na página do Google: avisa e continua sem conta', async () => {
    const d = nuvemFalsa();
    const u = await irAoGoogle();
    voltarDoGoogle({ error: 'access_denied', state: u.searchParams.get('state')! }, '#/');
    expect(gd.capturarVoltaDoGoogle()).toBe(true);
    expect(location.hash).toBe('#/configuracoes');
    await concluirVoltaDoGoogle();
    expect(d.robo).toHaveLength(0);
    expect(ler().conta).toBeNull();
    expect(ler().erro).toContain('cancelada');
  });
});

describe('Google com o robô: o acesso que dura', () => {
  it('acesso vencido: renova em silêncio pelo robô (sem toque, sem janela) e salva', async () => {
    const d = nuvemFalsa();
    contaGoogle('1//renovacao-1');
    substituirProgresso(com({ trofeus: { claude: 5, chatgpt: 0, gemini: 0 } }));
    _recarregarContaParaTestes();
    await sincronizar();
    expect(ler().situacao).toBe('ok');
    expect(d.robo).toEqual([{ caminho: '/google/renovar', corpo: { renovar: '1//renovacao-1' } }]);
    expect(JSON.parse(d.arquivos.get('a1')!).trofeus.claude).toBe(5);
    // Ainda vale: não chama o robô de novo.
    await sincronizar();
    expect(d.robo).toHaveLength(1);
  });

  it('o Drive recusa o acesso no meio (401): renova uma vez e continua', async () => {
    const d = nuvemFalsa();
    contaGoogle('1//renovacao-1');
    _recarregarContaParaTestes();
    await sincronizar();
    d.vencer();
    await sincronizar();
    expect(ler().situacao).toBe('ok');
    expect(d.robo.map((r) => r.caminho)).toEqual(['/google/renovar', '/google/renovar']);
  });

  it('401 "entrar-de-novo": vira "reconectar", esquece a renovação e não perde nada; reconectar volta ao Google', async () => {
    const d = nuvemFalsa();
    d.fila.push(resp(401, { erro: 'entrar-de-novo' }));
    contaGoogle('1//renovacao-velha');
    substituirProgresso(com({ trofeus: { claude: 3, chatgpt: 0, gemini: 0 } }));
    _recarregarContaParaTestes();
    await sincronizar();
    expect(ler().situacao).toBe('reconectar');
    expect(ler().conta).toMatchObject({ provedor: 'google', renovacao: '' });
    expect(obterProgresso().trofeus.claude).toBe(3);
    // Sem renovação, não fica chamando o robô.
    await sincronizar();
    expect(d.robo).toHaveLength(1);
    const ir = vi.spyOn(gd, 'abrirLoginComRobo').mockResolvedValue();
    await reconectar();
    expect(ir).toHaveBeenCalledWith(GOOGLE_CLIENT_ID, { trocar: false, dica: 'lia@exemplo.com' });
    ir.mockRestore();
  });

  it('sem internet (robô fora do alcance): fica salvo aqui, mensagem calma, a renovação continua', async () => {
    const d = nuvemFalsa();
    d.semInternet(true);
    contaGoogle('1//renovacao-1');
    _recarregarContaParaTestes();
    await sincronizar();
    expect(ler().situacao).toBe('erro');
    expect(ler().erro).toContain('sobe depois');
    expect(ler().conta?.renovacao).toBe('1//renovacao-1');
    d.semInternet(false);
    await sincronizar();
    expect(ler().situacao).toBe('ok');
  });

  it('desconectar: devolve a renovação ao Google e esquece; o progresso fica', async () => {
    const d = nuvemFalsa();
    contaGoogle('1//renovacao-1');
    substituirProgresso(com({ trofeus: { claude: 4, chatgpt: 0, gemini: 0 } }));
    _recarregarContaParaTestes();
    await sincronizar();
    await desconectar();
    expect(d.revogados).toEqual(['1//renovacao-1']);
    expect(ler().conta).toBeNull();
    expect(localStorage.getItem('coliseu.conta')).toBeNull();
    expect(gd.tokenValido()).toBeNull();
    expect(obterProgresso().trofeus.claude).toBe(4);
  });
});
