// @vitest-environment node
import { describe, expect, it } from 'vitest';
import configDoVite from '../vite.config';

describe('6. o treino não volta para o CARREGANDO (o Caio, nas Ondas)', () => {
  it('o servidor de desenvolvimento não recarrega a página por causa das cópias em .claude/worktrees', () => {
    const cfg = typeof configDoVite === 'function' ? configDoVite({ command: 'serve', mode: 'development' }) : configDoVite;
    const ignorados = (cfg as { server?: { watch?: { ignored?: unknown } } }).server?.watch?.ignored;
    expect(ignorados).toEqual(expect.arrayContaining(['**/.claude/**']));
    // as bibliotecas são procuradas só no index.html do jogo (não nos index.html das cópias)
    expect((cfg as { optimizeDeps?: { entries?: string[] } }).optimizeDeps?.entries).toEqual(['index.html']);
  });
});
