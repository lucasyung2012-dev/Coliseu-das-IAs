/**
 * Chave do app no Dropbox ("App key"). Não é segredo: o login usa PKCE, que não
 * tem chave secreta. Fica vazia até o app ser registrado no Dropbox
 * (passo a passo em docs/DROPBOX.md). Enquanto estiver vazia, não existe conta e
 * o jogo continua valendo troféus neste aparelho, como antes.
 */
export const DROPBOX_APP_KEY = '0vnz534ifxzbv7b';

/**
 * ID do cliente OAuth do Google (22/12/2026), para salvar no Google Drive. Também não é segredo: o login usa o
 * "modelo de token" do Google Identity Services, sem chave secreta (nunca coloque uma aqui). Origens autorizadas no
 * Google Cloud: https://lucasyung2012-dev.github.io e http://localhost:5173. Escopo: só drive.appdata.
 */
export const GOOGLE_CLIENT_ID = '1071738123167-tfbvohut10nlhokqk6ksbqq4acfl98cr.apps.googleusercontent.com';
