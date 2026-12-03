import { it } from 'vitest';
import { sortearFases } from '@/game/historia/minigames/tunel';
it('p', () => { for (const s of [1, 2]) sortearFases(s).forEach((f) => { let p = 0; console.log(f.coisas.map((c) => { const g = (c.t - p).toFixed(2); p = c.t; return c.tipo + ':' + g; }).join(' ')); }); });
