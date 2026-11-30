import { useEffect, useState } from 'react';

/**
 * INSTALAR COMO APLICATIVO (29/11/2026, pedido do Lucas: "instalar como aplicativo e jogar sem internet no iPad").
 * - No Chrome e no Android, o navegador avisa que dá para instalar (evento beforeinstallprompt): guardamos o aviso
 *   e o botão INSTALAR das Configurações abre a janela de instalação do próprio navegador.
 * - No iPad e no iPhone (Safari) não existe esse aviso: as Configurações mostram o passo a passo
 *   (Compartilhar, Adicionar à Tela de Início).
 * - "Pronto para jogar sem internet": o service worker (public/sw.js) já guardou o jogo no aparelho.
 */
interface AvisoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let aviso: AvisoInstalar | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

/** Começa a ouvir o aviso de instalação (chamado uma vez, no começo do app). */
export function ouvirInstalacao() {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    aviso = ev as AvisoInstalar;
    avisar();
  });
  window.addEventListener('appinstalled', () => {
    aviso = null;
    avisar();
  });
}

/** Já está aberto como aplicativo (da tela de início)? */
export function abertoComoApp(): boolean {
  if (typeof window === 'undefined') return false;
  return !!window.matchMedia?.('(display-mode: standalone)').matches || !!(navigator as Navigator & { standalone?: boolean }).standalone;
}

/** iPad, iPhone (o iPad novo se apresenta como Mac, mas tem toque). */
export function ehAparelhoApple(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

/** O estado da instalação, para a tela: dá para instalar pelo botão? já está guardado para jogar sem internet? */
export function useInstalar() {
  const [, setN] = useState(0);
  const [guardado, setGuardado] = useState(false);
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const f = () => setN((n) => n + 1);
    ouvintes.add(f);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    // o jogo já está guardado no aparelho? (a página principal está no cache do service worker)
    if ('caches' in window)
      caches
        .keys()
        .then(async (nomes) => {
          for (const n of nomes.filter((x) => x.startsWith('coliseu-'))) {
            const c = await caches.open(n);
            if ((await c.keys()).length > 3) return setGuardado(true);
          }
        })
        .catch(() => undefined);
    return () => {
      ouvintes.delete(f);
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return {
    podeInstalar: !!aviso,
    instalado: abertoComoApp(),
    apple: ehAparelhoApple(),
    guardado,
    online,
    instalar: async () => {
      if (!aviso) return;
      await aviso.prompt();
      await aviso.userChoice.catch(() => undefined);
      aviso = null;
      avisar();
    },
  };
}
