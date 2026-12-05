import { it } from 'vitest';
import { writeFileSync } from 'fs';
import { criarRoma } from '@/game/roma/criarRoma';
it('g', () => {
  const ro = criarRoma() as any;
  writeFileSync('/tmp/claude-0/-home-user-Coliseu-das-IAs/e058cbdd-5922-5624-982c-1c6fe3eb7f7a/scratchpad/grid.json', JSON.stringify({ rua: Array.from(ro.grades.rua), predios: ro.predios.map((p: any) => [p.x, p.y, p.w, p.h, p.tipo ?? '']) }));
});
