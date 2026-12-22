/**
 * ID do cliente OAuth do Google (22/12/2026), para salvar no Google Drive. Também não é segredo: o login usa o
 * "modelo de token" do Google Identity Services, sem chave secreta (nunca coloque uma aqui). Origens autorizadas no
 * Google Cloud: https://lucasyung2012-dev.github.io e http://localhost:5173. Escopo: só drive.appdata.
 */
export const GOOGLE_CLIENT_ID = '1071738123167-tfbvohut10nlhokqk6ksbqq4acfl98cr.apps.googleusercontent.com';

/**
 * Endereço do robô do Coliseu na Cloudflare (worker/robo.js), sem barra no fim. Também não é segredo: a chave
 * secreta do Google fica só no robô. Com ele, o login do Google dura (o jogo renova o acesso sozinho, sem pedir
 * para reconectar a cada hora). Vazio = o login de antes (janelinha do Google, reconectar a cada hora).
 * Passo a passo: worker/LEIA-ME.md
 */
export const ROBO_URL = 'https://coliseu-robo.lucasyung2012.workers.dev';
