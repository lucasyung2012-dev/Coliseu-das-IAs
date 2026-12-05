import { criarRomaAntiga } from '@/game/roma/criarRoma';
import { it } from 'vitest';
import { writeFileSync } from 'fs';
it('a', () => {
  const ro = criarRomaAntiga() as any;
  writeFileSync('/tmp/claude-0/-home-user-Coliseu-das-IAs/e058cbdd-5922-5624-982c-1c6fe3eb7f7a/scratchpad/antiga.json', JSON.stringify({ rua: Array.from(ro.grades.rua), predios: ro.predios.map((p: any) => [p.x, p.y, p.w, p.h, p.tipo ?? '', p.id]), obst: ro.obstaculos.map((o: any) => [o.x, o.y, o.tipo, o.id]) }));
});
