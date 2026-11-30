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

export default defineConfig({
  base,
  // jsxImportSource: o JSX do projeto troca todo emoji por ícone de pixel (src/pixeljsx; regra do Lucas: nunca emoji).
  plugins: [react({ jsxImportSource: '@/pixeljsx' }), listaOffline()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});
