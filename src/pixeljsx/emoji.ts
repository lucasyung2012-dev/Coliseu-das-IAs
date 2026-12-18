import { createElement, type ReactNode } from 'react';
import Icone from '@/ui/pixel/Icones';

/**
 * NUNCA EMOJI NO JOGO (29/11/2026, regra do Lucas: "tudo em pixel"). Todo texto que o jogo mostra passa por
 * aqui (o JSX do projeto usa o jsx-runtime desta pasta): cada emoji conhecido vira o ícone de pixel dele, do
 * tamanho da letra. Emoji novo? Coloque aqui o ícone dele (ou ele vira a estrela).
 */
export const EMOJI_ICONE: Record<string, string> = {
  '🏆': 'trofeu', '✔': 'check', '✓': 'check', '⚔': 'gladio', '🗡': 'gladio', '⚖': 'balanca', '🏟': 'estadio',
  '✦': 'lampejo', '⭐': 'estrela', '★': 'estrela', '🌟': 'estrela', '✨': 'lampejo', '💫': 'lampejo', '✴': 'lampejo', '🌠': 'estrela', '❋': 'lampejo',
  '🏷': 'etiqueta', '🔒': 'cadeado', '🌿': 'folha', '🍃': 'folha', '🎁': 'presente', '⚡': 'raio', '❓': 'interrogacao', '❗': 'aviso',
  '👍': 'polegar', '👎': 'polegarbaixo', '🏛': 'templo', '🎯': 'alvo', '👥': 'pessoas', '🤝': 'pessoas',
  '↻': 'voltar', '↺': 'voltar', '🔄': 'voltar', '⇄': 'voltar', '👑': 'coroa', '📜': 'pagina', '📖': 'livro', '📚': 'muralha', '✏': 'pagina', '✎': 'pagina',
  '🌐': 'globo', '🧥': 'capa', '🛡': 'escudo', '🖼': 'quadro', '🎨': 'quadro', '💬': 'balao', '📣': 'balao',
  '🌑': 'lua', '🌙': 'lua', '🌌': 'lua', '✋': 'mao', '✊': 'mao', '🫡': 'mao', '🙇': 'mao', '🗺': 'mapa',
  '💧': 'gota', '🌊': 'respingo', '📊': 'grafico', '☁': 'nuvem', '💨': 'esquiva', '🌀': 'rolar', '⚠': 'aviso',
  '👁': 'olho', '🔭': 'olho', '🔬': 'lupa', '⏱': 'relogio', '☀': 'sol', '🌞': 'sol', '⏸': 'pausa', '📴': 'mudo', '🔇': 'mudo', '🔊': 'som',
  '🧩': 'peca', '🎉': 'festa', '🚩': 'bandeira', '🥁': 'tambor', '⚓': 'ancora', '🗑': 'lixo', '🦉': 'ave', '🦅': 'ave', '🕊': 'ave',
  '⚙': 'engrenagem', '🛠': 'engrenagem', '🕸': 'teia', '🐎': 'cavalo', '🐘': 'elefante', '🏮': 'lanterna', '🕯': 'vela', '💡': 'lanterna',
  '🔥': 'fogo', '☄': 'fogo', '🚀': 'fogo', '🪵': 'aparar', '🧱': 'muro', '🟫': 'muro', '🪙': 'moeda', '💰': 'saco', '🪢': 'corda',
  '🚫': 'proibido', '✕': 'xis', '✖': 'xis', '✗': 'xis', '🗼': 'torre', '🏰': 'torre', '🔑': 'chave', '🏹': 'flecha', '🔔': 'sino',
  '▶': 'dir', '►': 'dir', '◀': 'esq', '◄': 'esq', '→': 'dir', '←': 'esq', '↓': 'baixo', '↑': 'cima', '⤒': 'pular', '×': 'xis',
  '🪞': 'espelho', '⛵': 'barco', '❤': 'coracao', '➕': 'mais', '🔱': 'tridente', '💪': 'mao', '🌍': 'globo', '🎵': 'som', '♪': 'som',
  '◈': 'eclipse', '📱': 'celular', '●': 'bola', '○': 'anel', '■': 'cheio', '□': 'vazio', '▼': 'baixo', '▾': 'baixo', '▴': 'cima', '▲': 'cima',
};

// Os emojis do mapa (com ou sem o "seletor de emoji" U+FE0F logo depois).
const CHAVES = Object.keys(EMOJI_ICONE).sort((a, b) => b.length - a.length);
const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PADRAO = new RegExp(`(${CHAVES.map(escapar).join('|')})\\uFE0F?`, 'gu');
const TEM = new RegExp(`(?:${CHAVES.map(escapar).join('|')})`, 'u');

/** Troca os emojis de um texto por ícones de pixel (devolve o texto igual se não tiver nenhum). */
export function textoEmPixel(texto: string, chave = 'e'): ReactNode {
  if (!TEM.test(texto)) return texto;
  const partes: ReactNode[] = [];
  let ultimo = 0;
  let k = 0;
  PADRAO.lastIndex = 0;
  for (let m = PADRAO.exec(texto); m; m = PADRAO.exec(texto)) {
    if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index));
    partes.push(createElement('span', { key: `${chave}-${k++}`, className: 'icone-texto', 'aria-hidden': true }, createElement(Icone, { nome: EMOJI_ICONE[m[1]!] ?? 'estrela', className: 'w-full' })));
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

// Onde não dá para pôr um desenho dentro (o texto fica como está).
const SO_TEXTO = new Set(['option', 'title', 'textarea', 'text', 'tspan', 'style', 'script']);

function trocarFilhos(filhos: unknown, chave: string): { mudou: boolean; valor: unknown } {
  if (typeof filhos === 'string') {
    const v = textoEmPixel(filhos, chave);
    return { mudou: v !== filhos, valor: v };
  }
  if (Array.isArray(filhos)) {
    let mudou = false;
    const valor = filhos.map((f, k) => {
      const r = trocarFilhos(f, `${chave}${k}`);
      if (r.mudou) mudou = true;
      return r.valor;
    });
    return { mudou, valor: mudou ? valor : filhos };
  }
  return { mudou: false, valor: filhos };
}

/** Usado pelo jsx-runtime do projeto: os filhos de texto com emoji viram texto com ícones de pixel. */
export function trocarEmoji<P>(tipo: unknown, props: P): P {
  if (!props || typeof tipo === 'string' && SO_TEXTO.has(tipo)) return props;
  const filhos = (props as { children?: unknown }).children;
  if (filhos === undefined || filhos === null || typeof filhos === 'number' || typeof filhos === 'boolean') return props;
  const r = trocarFilhos(filhos, 'e');
  return r.mudou ? { ...props, children: r.valor } : props;
}
