// @vitest-environment node
import robo from '../worker/robo.js';

/**
 * O robô da Cloudflare (worker/robo.js) sem internet: o fetch do Google é de mentira. Confere quem pode chamar
 * (origem e CORS), o endereço de volta exato, a troca do código, a renovação, o "entrar de novo", a falta das
 * chaves e que nenhum segredo aparece.
 */

const SITE = 'https://lucasyung2012-dev.github.io';
const VOLTA = 'https://lucasyung2012-dev.github.io/Coliseu-das-IAs/';
const ENV = { GOOGLE_CLIENT_ID: 'id-do-cliente.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'segredo-super-secreto' };
const PROVA = 'p'.repeat(64);

const pedido = (caminho: string, corpo?: unknown, origem: string | null = SITE, metodo = corpo === undefined ? 'GET' : 'POST') =>
  new Request(`https://coliseu-robo.exemplo.workers.dev${caminho}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(origem ? { Origin: origem } : {}) },
    body: corpo === undefined ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });

function googleFalso(resposta: { status: number; corpo: unknown }) {
  const chamadas: { url: string; corpo: URLSearchParams }[] = [];
  const f = vi.fn(async (url: string, init: RequestInit) => {
    chamadas.push({ url: String(url), corpo: new URLSearchParams(String(init.body)) });
    return new Response(JSON.stringify(resposta.corpo), { status: resposta.status, headers: { 'Content-Type': 'application/json' } });
  });
  vi.stubGlobal('fetch', f);
  return chamadas;
}

afterEach(() => vi.unstubAllGlobals());

describe('Robô do Coliseu (Cloudflare Worker)', () => {
  it('GET / mostra se está ligado, sem mostrar nenhum segredo', async () => {
    const r = await robo.fetch(pedido('/'), ENV);
    expect(r.status).toBe(200);
    const texto = await r.text();
    expect(JSON.parse(texto)).toEqual({ robo: 'coliseu', google: true });
    expect(texto).not.toContain('segredo');
    expect(texto).not.toContain('id-do-cliente');
    expect(JSON.parse(await (await robo.fetch(pedido('/'), {})).text())).toEqual({ robo: 'coliseu', google: false });
  });

  it('CORS: só o site do jogo (e o localhost:5173) recebem a permissão', async () => {
    const ok = await robo.fetch(pedido('/google/renovar', undefined, SITE, 'OPTIONS'), ENV);
    expect(ok.status).toBe(204);
    expect(ok.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    const local = await robo.fetch(pedido('/google/renovar', undefined, 'http://localhost:5173', 'OPTIONS'), ENV);
    expect(local.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:5173');
    const outro = await robo.fetch(pedido('/google/renovar', undefined, 'https://malvado.exemplo', 'OPTIONS'), ENV);
    expect(outro.status).toBe(403);
    expect(outro.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  it('POST de outra origem (ou sem origem) é recusado sem chamar o Google', async () => {
    const chamadas = googleFalso({ status: 200, corpo: { access_token: 'a' } });
    for (const origem of ['https://malvado.exemplo', null]) {
      const r = await robo.fetch(pedido('/google/renovar', { renovar: '1//renovacao-boa' }, origem), ENV);
      expect(r.status).toBe(403);
      expect(await r.json()).toEqual({ erro: 'origem' });
    }
    expect(chamadas).toHaveLength(0);
  });

  it('entrar: troca o código com a chave secreta e devolve só acesso, duração, renovação e escopo', async () => {
    const chamadas = googleFalso({
      status: 200,
      corpo: { access_token: 'acesso-1', expires_in: 3599, refresh_token: '1//renovacao-1', scope: 'https://www.googleapis.com/auth/drive.appdata', id_token: 'nao-mandar', token_type: 'Bearer' },
    });
    const r = await robo.fetch(pedido('/google/entrar', { codigo: '4/0Ab-codigo_bom', prova: PROVA, volta: VOLTA }), ENV);
    expect(r.status).toBe(200);
    expect(r.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect(await r.json()).toEqual({ access: 'acesso-1', dura: 3599, renovar: '1//renovacao-1', escopo: 'https://www.googleapis.com/auth/drive.appdata' });
    expect(chamadas[0]!.url).toBe('https://oauth2.googleapis.com/token');
    expect(Object.fromEntries(chamadas[0]!.corpo)).toEqual({
      client_id: ENV.GOOGLE_CLIENT_ID,
      client_secret: ENV.GOOGLE_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code: '4/0Ab-codigo_bom',
      code_verifier: PROVA,
      redirect_uri: VOLTA,
    });
  });

  it('entrar: o endereço de volta tem que ser EXATAMENTE o do jogo (outro app do github.io não serve)', async () => {
    const chamadas = googleFalso({ status: 200, corpo: { access_token: 'a' } });
    for (const volta of [
      'https://lucasyung2012-dev.github.io/ROUTIG/',
      'https://lucasyung2012-dev.github.io/Coliseu-das-IAs',
      'https://lucasyung2012-dev.github.io/Coliseu-das-IAs/?x=1',
      'https://lucasyung2012-dev.github.io/',
      'https://malvado.exemplo/Coliseu-das-IAs/',
      42,
    ]) {
      const r = await robo.fetch(pedido('/google/entrar', { codigo: '4/0Ab-codigo_bom', prova: PROVA, volta }), ENV);
      expect(r.status).toBe(400);
    }
    const local = await robo.fetch(pedido('/google/entrar', { codigo: '4/0Ab-codigo_bom', prova: PROVA, volta: 'http://localhost:5173/Coliseu-das-IAs/' }, 'http://localhost:5173'), ENV);
    expect(local.status).toBe(200);
    expect(chamadas).toHaveLength(1);
  });

  it('pedidos estranhos: campos errados, JSON quebrado, grande demais, rota ou método que não existe', async () => {
    const chamadas = googleFalso({ status: 200, corpo: { access_token: 'a' } });
    const casos: [Request, number][] = [
      [pedido('/google/entrar', { codigo: '4/0Ab-codigo_bom', prova: 'curta', volta: VOLTA }), 400],
      [pedido('/google/entrar', { codigo: 'tem espaço e <script>', prova: PROVA, volta: VOLTA }), 400],
      [pedido('/google/renovar', { renovar: '' }), 400],
      [pedido('/google/renovar', { renovar: ['1//x'] }), 400],
      [pedido('/google/renovar', '{quebrado'), 400],
      [pedido('/google/renovar', '[1,2]'), 400],
      [pedido('/google/renovar', { renovar: 'x'.repeat(9000) }), 413],
      [pedido('/avisos', { a: 1 }), 404],
      [pedido('/google/renovar'), 404],
    ];
    for (const [p, status] of casos) expect((await robo.fetch(p, ENV)).status).toBe(status);
    expect(chamadas).toHaveLength(0);
  });

  it('renovar: pede um acesso novo com a renovação que veio do aparelho', async () => {
    const chamadas = googleFalso({ status: 200, corpo: { access_token: 'acesso-2', expires_in: 3599, scope: 'https://www.googleapis.com/auth/drive.appdata' } });
    const r = await robo.fetch(pedido('/google/renovar', { renovar: '1//renovacao-1' }), ENV);
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ access: 'acesso-2', dura: 3599, renovar: '' });
    expect(chamadas[0]!.corpo.get('grant_type')).toBe('refresh_token');
    expect(chamadas[0]!.corpo.get('refresh_token')).toBe('1//renovacao-1');
    expect(chamadas[0]!.corpo.get('client_secret')).toBe(ENV.GOOGLE_CLIENT_SECRET);
  });

  it('invalid_grant (acesso tirado ou vencido) vira 401 "entrar-de-novo"; outro erro do Google vira 502', async () => {
    googleFalso({ status: 400, corpo: { error: 'invalid_grant' } });
    const r = await robo.fetch(pedido('/google/renovar', { renovar: '1//renovacao-velha' }), ENV);
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({ erro: 'entrar-de-novo' });
    googleFalso({ status: 500, corpo: { error: 'backend_error' } });
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const r2 = await robo.fetch(pedido('/google/renovar', { renovar: '1//renovacao-boa' }), ENV);
    expect(r2.status).toBe(502);
    expect(await r2.json()).toEqual({ erro: 'google' });
    log.mockRestore();
  });

  it('sem as chaves do Google na Cloudflare: 503, sem chamar o Google', async () => {
    const chamadas = googleFalso({ status: 200, corpo: { access_token: 'a' } });
    const r = await robo.fetch(pedido('/google/renovar', { renovar: '1//renovacao-boa' }), { GOOGLE_CLIENT_ID: ENV.GOOGLE_CLIENT_ID });
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ erro: 'sem-google' });
    expect(chamadas).toHaveLength(0);
  });
});
