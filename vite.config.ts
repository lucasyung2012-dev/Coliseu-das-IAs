/// <reference types="vitest" />
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serve o site em /Coliseu-das-IAs/. Em outro host, defina COLISEU_BASE.
const base = process.env.COLISEU_BASE ?? '/Coliseu-das-IAs/';

/**
 * A LISTA PARA JOGAR SEM INTERNET (29/11/2026): todo arquivo do jogo (inclusive os que só carregam depois, como os
 * cenários da História e o jogo online) vai para lista-offline.json; o public/sw.js guarda todos na instalação.
 */
function listaOffline(): Plugin {
  return {
    name: 'lista-offline',
    apply: 'build',
    generateBundle(_opcoes, pacote) {
      const arquivos = Object.keys(pacote).filter((nome) => nome.startsWith('assets/'));
      this.emitFile({ type: 'asset', fileName: 'lista-offline.json', source: JSON.stringify(arquivos) });
    },
    // o carimbo da versão no sw.js (senão o navegador não percebe a versão nova)
    writeBundle(opcoes) {
      const sw = join(opcoes.dir ?? 'dist', 'sw.js');
      try {
        writeFileSync(sw, readFileSync(sw, 'utf8').replace('__VERSAO_DO_BUILD__', String(Date.now())));
      } catch {
        /* sem sw.js: nada a carimbar */
      }
    },
  };
}

export default defineConfig(({ command }) => ({
  base,
  // jsxImportSource: o JSX do projeto troca todo emoji por ícone de pixel (src/pixeljsx; regra do Lucas: nunca emoji).
  plugins: [react({ jsxImportSource: '@/pixeljsx' }), listaOffline()],
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      // O SITE MAIS LEVE (20/12/2026): a cidade 3D só usa o renderToStaticMarkup (o retrato vira desenho num canvas).
      // O 'react-dom/server' do navegador traz duas cópias do servidor do React (a antiga e a de streaming); no site
      // publicado vem só a antiga, que tem o renderToStaticMarkup. No desenvolvimento e nos testes, nada muda.
      ...(command === 'build'
        ? [{ find: /^react-dom\/server$/, replacement: fileURLToPath(new URL('./node_modules/react-dom/cjs/react-dom-server-legacy.browser.production.min.js', import.meta.url)) }]
        : []),
    ],
  },
  /**
   * O TREINO QUE VOLTAVA PARA "CARREGANDO" (20/12/2026, o Caio, nas Ondas): as cópias de trabalho em .claude/worktrees
   * ficam dentro da pasta do jogo. Cada cópia nova (um index.html e um tsconfig.json a mais) fazia o servidor de
   * desenvolvimento recarregar a página de TODO mundo no meio da luta ("changed tsconfig file detected... full-reload"),
   * e com o servidor cheio a página ficava presa no CARREGANDO. O servidor não olha mais essas pastas, e procura as
   * bibliotecas só a partir do index.html do jogo (não dos index.html das cópias).
   */
  server: {
    watch: { ignored: ['**/.claude/**', '**/dist/**', '**/coverage/**'] },
  },
  optimizeDeps: {
    entries: ['index.html'],
  },
  build: {
    rollupOptions: {
      output: {
        // O SITE MAIS LEVE (20/12/2026): o React e o three.js em pedaços próprios. Eles quase nunca mudam, então o
        // navegador reaproveita o que já baixou quando sai uma versão nova do jogo.
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three';
          // o servidor do React (só a cidade 3D usa) fica com a cidade, não com a tela inicial
          if (id.includes('react-dom-server')) return undefined;
          if (/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run)\//.test(id)) return 'react';
          return undefined;
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
}));
