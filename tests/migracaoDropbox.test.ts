import { _recarregarContaParaTestes, avisoDropboxVisto, estadoDaConta, fecharAvisoDropbox, impressaoDaConta, modoRanqueado, sincronizar } from '@/game/conta';
import { obterProgresso, progressoInicial, registrarPartida, substituirProgresso, type Progresso } from '@/game/progresso';
import * as gd from '@/services/googleDrive';

/**
 * O Dropbox saiu do jogo (22/12/2026). Quem tinha uma conta do Dropbox guardada: a conta é esquecida ao abrir
 * (sem chamar o Dropbox), o progresso fica todo aqui, o aviso aparece uma vez e as partidas viram treino até
 * ele entrar com o Google (sem perder nenhum troféu que já tinha).
 */

const CHAVE_PROGRESSO = 'coliseu.progresso.v1';
const com = (over: Partial<Progresso>): Progresso => ({ ...progressoInicial(), ...over });
const contaDropboxAntiga = { renovacao: 'dbx-renovacao', nome: 'Lia', email: 'lia@exemplo.com', jaSincronizou: true };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  gd._zerarGoogleParaTestes();
  vi.unstubAllGlobals();
  substituirProgresso(com({ trofeus: { claude: 171, chatgpt: 40, gemini: 7 }, xp: { claude: 300, chatgpt: 0, gemini: 0 } }));
  localStorage.setItem('coliseu.historia.save', 'save-da-historia');
});

describe('migração de quem usava o Dropbox', () => {
  it('conta antiga sem "provedor" (com renovação do Dropbox): esquece só a conta, o progresso fica', () => {
    localStorage.setItem('coliseu.conta', JSON.stringify(contaDropboxAntiga));
    localStorage.setItem('coliseu.dbx.pendente', '{"verificador":"x"}');
    const antes = localStorage.getItem(CHAVE_PROGRESSO);
    _recarregarContaParaTestes();
    const e = estadoDaConta();
    expect(e.conta).toBeNull();
    expect(e.avisoDropbox).toBe(true);
    expect(localStorage.getItem('coliseu.conta')).toBeNull();
    expect(localStorage.getItem('coliseu.dbx.pendente')).toBeNull();
    expect(localStorage.getItem(CHAVE_PROGRESSO)).toBe(antes);
    expect(localStorage.getItem('coliseu.historia.save')).toBe('save-da-historia');
    expect(obterProgresso().trofeus).toEqual({ claude: 171, chatgpt: 40, gemini: 7 });
  });

  it('conta com provedor "dropbox" também é esquecida', () => {
    localStorage.setItem('coliseu.conta', JSON.stringify({ ...contaDropboxAntiga, provedor: 'dropbox' }));
    _recarregarContaParaTestes();
    expect(estadoDaConta().conta).toBeNull();
    expect(estadoDaConta().avisoDropbox).toBe(true);
  });

  it('não chama a internet para esquecer a conta', () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    localStorage.setItem('coliseu.conta', JSON.stringify(contaDropboxAntiga));
    _recarregarContaParaTestes();
    expect(f).not.toHaveBeenCalled();
  });

  it('o aviso aparece uma vez: depois de visto, não volta na próxima visita', () => {
    localStorage.setItem('coliseu.conta', JSON.stringify(contaDropboxAntiga));
    _recarregarContaParaTestes();
    expect(estadoDaConta().avisoDropbox).toBe(true);
    avisoDropboxVisto();
    // Nesta visita continua na tela.
    expect(estadoDaConta().avisoDropbox).toBe(true);
    _recarregarContaParaTestes();
    expect(estadoDaConta().avisoDropbox).toBe(false);
  });

  it('ENTENDI fecha o aviso na hora', () => {
    localStorage.setItem('coliseu.conta', JSON.stringify(contaDropboxAntiga));
    _recarregarContaParaTestes();
    fecharAvisoDropbox();
    expect(estadoDaConta().avisoDropbox).toBe(false);
    _recarregarContaParaTestes();
    expect(estadoDaConta().avisoDropbox).toBe(false);
  });

  it('vira "sem conta": partidas de treino, sem impressão digital, sem sincronizar, e os troféus de antes ficam', async () => {
    localStorage.setItem('coliseu.conta', JSON.stringify(contaDropboxAntiga));
    _recarregarContaParaTestes();
    expect(modoRanqueado()).toBe(false);
    expect(await impressaoDaConta()).toBeNull();
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    await sincronizar();
    expect(f).not.toHaveBeenCalled();
    const pt = registrarPartida({ modo: 'tribunal', ia: 'claude', rival: 'gemini', venceu: false, treino: !modoRanqueado(), dilema: 'x' });
    expect(pt.trofeus).toBe(0);
    expect(obterProgresso().trofeus).toEqual({ claude: 171, chatgpt: 40, gemini: 7 });
    expect(obterProgresso().xp.claude).toBe(300);
  });

  it('conta do Google não é mexida e não mostra aviso', () => {
    const google = { provedor: 'google', renovacao: '', nome: 'Lia', email: 'lia@exemplo.com', id: 'perm-42', jaSincronizou: true };
    localStorage.setItem('coliseu.conta', JSON.stringify(google));
    _recarregarContaParaTestes();
    expect(estadoDaConta().conta).toEqual(google);
    expect(estadoDaConta().avisoDropbox).toBe(false);
    expect(modoRanqueado()).toBe(true);
  });

  it('sem conta nenhuma: nada muda e não há aviso', () => {
    _recarregarContaParaTestes();
    expect(estadoDaConta().conta).toBeNull();
    expect(estadoDaConta().avisoDropbox).toBe(false);
  });
});
