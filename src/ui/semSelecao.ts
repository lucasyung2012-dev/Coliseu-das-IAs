/**
 * SEGURAR O BOTÃO NÃO SELECIONA NEM DÁ ZOOM (28/11/2026, o Lucas no iPad e no celular: "segurando o botão,
 * ele seleciona o texto e dá zoom"). Vale para o jogo inteiro (Modo História, protótipo e Arcade):
 * - segurar o dedo não seleciona texto nem abre o menu do sistema (só nos campos de digitar);
 * - tocar duas vezes rápido e fazer pinça não dão zoom na página;
 * - nos controles de jogo (botões de luta, direcional), o toque é só do jogo: o navegador não faz nada.
 */
const ehCampo = (alvo: EventTarget | null) => alvo instanceof Element && !!alvo.closest('input, textarea, [contenteditable="true"]');
const CONTROLES = '.botoes-luta, .controles-jogo, .controle-toque';

export function semSelecaoNemZoom() {
  if (typeof document === 'undefined') return;
  document.addEventListener('selectstart', (ev) => {
    if (!ehCampo(ev.target)) ev.preventDefault();
  });
  document.addEventListener('contextmenu', (ev) => {
    if (!ehCampo(ev.target)) ev.preventDefault();
  });
  // iOS: a pinça (gesture) e o toque duplo não dão zoom. (20/12/2026) Todas as fases do gesto do Safari, e também
  // o touchmove de dois dedos que tenta ampliar (o Safari ignora o user-scalable=no fora do app instalado).
  for (const tipo of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(tipo, (ev) => ev.preventDefault(), { passive: false });
  }
  document.addEventListener(
    'touchmove',
    (ev) => {
      const escala = (ev as TouchEvent & { scale?: number }).scale;
      if (escala !== undefined && escala !== 1) ev.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener('dblclick', (ev) => {
    if (!ehCampo(ev.target)) ev.preventDefault();
  });
  // Nos controles de jogo, o toque é todo do jogo (os botões usam pointerdown/pointerup).
  document.addEventListener(
    'touchstart',
    (ev) => {
      if (ev.target instanceof Element && ev.target.closest(CONTROLES)) ev.preventDefault();
    },
    { passive: false },
  );
}
