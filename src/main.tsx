import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { iniciarConta } from './game/conta';
import { semSelecaoNemZoom } from './ui/semSelecao';
import { ouvirInstalacao } from './ui/instalar';
import './styles/index.css';
import './styles/arcade.css';

// Antes do roteador: a volta do login do Google (com o robô) e a do Dropbox chegam no endereço (?code=…) e precisam
// ser lidas primeiro. A do Google limpa o endereço e volta para a tela em que o jogador estava. Sem o robô, o
// Google não volta pelo endereço: entra numa janelinha.
iniciarConta();

// Segurar o dedo num botÃ£o nÃ£o seleciona texto nem dÃ¡ zoom (iPad e celular).
semSelecaoNemZoom();

// O aviso de "instalar como aplicativo" (Chrome/Android) chega cedo: guardamos para o botão das Configurações.
ouvirInstalacao();

// Funcionar sem internet: depois da primeira visita, o jogo fica guardado no aparelho (public/sw.js).
// Só no site publicado: no desenvolvimento e nos testes, o service worker atrapalharia.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // (20/12/2026) só depois que a página abriu e o navegador ficou ocioso: guardar o jogo inteiro na primeira
  // visita não disputa a internet com a tela que o jogador está abrindo
  window.addEventListener('load', () => {
    const registrar = () =>
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
        /* sem service worker: o jogo funciona, só não fica guardado */
      });
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(registrar, { timeout: 5000 }) : registrar()), 3000);
  });
}

// HashRouter: o GitHub Pages não sabe responder a /arena, então as rotas ficam depois do #.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
