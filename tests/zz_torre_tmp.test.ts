import { it } from 'vitest';
import { apoio, balanco, novoJogo, passo, ronda, type Jogo } from '@/game/historia/minigames/torre';
const DT = 1 / 60;
function rodar(s: number, bot: (j: Jogo, a: Jogo) => boolean) { let j = novoJogo(s); let a = j; for (let k = 0; k < 60 * 300 && !j.fim; k++) { const n = passo(j, bot(j, a), DT); a = j; j = n; } return j; }
const centro = (j: Jogo, a: Jogo) => { const [p, q] = apoio(j.pilha[j.pilha.length - 1]!); const c = (p + q) / 2; return !j.caindo && ronda(j) !== 'luz' && Math.sign(balanco(j) - c) !== Math.sign(balanco(a) - c); };
const meio = (j: Jogo, a: Jogo) => { const c = j.pilha[j.pilha.length - 1]!.x; return !j.caindo && ronda(j) !== 'luz' && Math.sign(balanco(j) - c) !== Math.sign(balanco(a) - c); };
it('s', () => { for (const [n, b] of [['centro', centro], ['meio', meio]] as const) { let w = 0; for (let s = 1; s <= 100; s++) if (rodar(s, b).fim === 'ganhou') w++; console.log(n, w); } });
