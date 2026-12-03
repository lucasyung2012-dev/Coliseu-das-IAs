import { it } from 'vitest';
import { ESTACOES, novoJogo, ondaAvisando, passo, PERTO, vidaDoNo, desfiando, type Entrada, type Jogo } from '@/game/historia/minigames/tempestade';
const DT = 1 / 30;
const D = { dano: 0, barril: 0, danoCaido: 0, porOnda: [] as number[] };
function humano(s: number) {
  let r = s * 13 + 5; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  let j = novoJogo(s); const hist: Jogo[] = [];
  let pulouAte = -1;
  for (let k = 0; k < 30 * 150 && !j.fim; k++) {
    hist.push(j);
    const v = hist[Math.max(0, hist.length - 16)]!;
    const av = ondaAvisando(v);
    // leva ~0,5 s a mais para ler quais cordas piscam
    const lido = av && av.onda.aviso - av.falta > 0.5 ? av : null;
    const faltam = lido ? lido.onda.alvos.filter((i) => { const vv = vidaDoNo(j, i); return vv === null || vv < lido.falta - 0.5 + 0.2; }) : [];
    const alvo = [...faltam].sort((a, b) => Math.abs(ESTACOES[a]!.x - j.x) - Math.abs(ESTACOES[b]!.x - j.x))[0];
    // barril: vê atrasado, pula se vem na direção (erra 10%)
    // barril: vê 0,5 s atrasado mas prevê o movimento; pula quando ele está quase chegando (com erro)
    let pular = false;
    for (const b of v.barris) {
      const bx = b.x + b.v * 0.5;
      const rel = b.v * Math.sign(j.x - bx);
      if (Math.abs(b.v) < 4 || rel <= 0) continue;
      const tti = (Math.abs(bx - j.x) - 3.2) / Math.abs(b.v);
      if (tti < 0.3 + (rnd() - 0.5) * 0.25 && j.t > pulouAte) { pular = true; pulouAte = j.t + 0.7; }
    }
    let e: Entrada;
    if (alvo === undefined) e = { andar: Math.sign(50 - j.x) * (Math.abs(50 - j.x) > 8 ? 1 : 0), amarrar: false, pular };
    else { const dx = ESTACOES[alvo]!.x - j.x; const p = Math.abs(dx) < PERTO - 1.5; e = { andar: p ? 0 : Math.sign(dx), amarrar: p, pular: pular && !p }; }
    const ja = j;
    j = passo(j, e, DT);
    for (const a of j.avisos) if (!ja.avisos.includes(a)) { if (a.tipo === 'dano') D.dano++; if (a.tipo === 'barril') D.barril++; if (a.tipo === 'dano' && j.t < j.caidoAte) D.danoCaido++; if (a.tipo==='dano') D.porOnda[j.proxOnda-1]=(D.porOnda[j.proxOnda-1]??0)+1; }
  }
  return j;
}
const guloso = (pula: boolean) => (j: Jogo): Entrada => {
  const soltas = [0, 1, 2, 3].filter((i) => vidaDoNo(j, i) === null || desfiando(j, i));
  const alvo = [...soltas].sort((a, b) => Math.abs(ESTACOES[a]!.x - j.x) - Math.abs(ESTACOES[b]!.x - j.x))[0];
  const vindo = j.barris.some((b) => { const d = Math.abs(b.x - j.x); return Math.sign(j.x - b.x) === Math.sign(b.v) && Math.abs(b.v) > 4 && d < 3.4 + Math.abs(b.v) * 0.22; });
  if (alvo === undefined) return { andar: 0, amarrar: false, pular: pula && vindo };
  const dx = ESTACOES[alvo]!.x - j.x; const p = Math.abs(dx) < PERTO - 1.5;
  return { andar: p ? 0 : Math.sign(dx), amarrar: p, pular: pula && vindo };
};
it('sim', () => {
  let w = 0; let cas = 0; const fins: string[] = [];
  for (let s = 1; s <= 100; s++) { const j = humano(s); if (j.fim === 'aguentou') { w++; cas += j.casco; } else fins.push(String(s)); }
  let g1 = 0, g2 = 0;
  for (let s = 1; s <= 100; s++) { let j = novoJogo(s); for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, guloso(false)(j), DT); if (j.fim === 'aguentou') g1++; j = novoJogo(s); for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, guloso(true)(j), DT); if (j.fim === 'aguentou') g2++; }
  console.log(JSON.stringify(D)); console.log('human', w, 'casco medio', (cas / Math.max(1, w)).toFixed(1), 'guloso', g1, 'guloso+pulo', g2);
});
