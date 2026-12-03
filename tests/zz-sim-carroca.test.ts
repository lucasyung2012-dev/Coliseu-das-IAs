import { it } from 'vitest';
import { faixaDaCarroca, FAIXAS, novoJogo, passo, puxao, todosObstaculos, trancoAvisando, MENINO, type Jogo } from '@/game/historia/minigames/carroca';
const DT = 1 / 30;
function humano(semente: number) {
  let r = semente * 7 + 3; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  let j = novoJogo(semente);
  const hist: Jogo[] = [];
  let ultimaTroca = -1; let segurarLado = 0; let segurarAte = -1; let forca = false; let trAlvo = -1;
  let travou = false; let atrasoExtra = 0;
  for (let k = 0; k < 30 * 150 && !j.fim; k++) {
    hist.push(j);
    const v = hist[Math.max(0, hist.length - 1 - 15)]!; // o que ele vê: 0,5 s atrás
    if (j.parte === 'correr') {
      let d = 0;
      if (j.t - ultimaTroca > 0.35) {
        const obs = todosObstaculos(v);
        const livre = (f: number) => !obs.some((o) => o.faixa === f && o.y > v.y + 4 && o.y < v.y + 10.5);
        const alvo = v.carrocaY - v.y < 10 ? faixaDaCarroca(v, v.t) : j.faixa;
        if (!livre(j.faixa) || alvo !== j.faixa) {
          for (const dd of [Math.sign(alvo - j.faixa) || 1, -(Math.sign(alvo - j.faixa) || 1)]) {
            const f = j.faixa + dd;
            if (f >= 0 && f < FAIXAS && livre(f)) { d = dd; break; }
          }
        }
        if (d && rnd() < 0.08) d = 0; // erra às vezes
      }
      if (d) ultimaTroca = j.t;
      j = passo(j, { lado: 0, trocar: d, forca: false }, DT);
      if (j.parte==='segurar') diag.pegou += j.carrocaY;
      continue;
    }
    // segurar
    const tr = trancoAvisando(v);
    if (tr && trAlvo !== v.proxTranco) {
      trAlvo = v.proxTranco; atrasoExtra = rnd() < 0.15 ? 0.25 : 0;
      segurarLado = -tr.lado; segurarAte = j.t + tr.falta + 0.3 + rnd() * 0.5; // inclina e segura um pouco depois
      travou = false;
    }
    let lado: number;
    const temTranco = j.t < segurarAte;
    if (temTranco) lado = segurarLado;
    else {
      const p = puxao(v, v.t - v.tSegurar);
      const want = -(p * 0.8 + v.equilibrio * 1.6) + (rnd() - 0.5) * 0.4;
      lado = Math.abs(want) < 0.25 ? 0 : Math.sign(want); // teclado: 3 posições
    }
    if (forca && v.folego < 0.12) forca = false;
    else if (!forca && v.folego > 0.45 && Math.abs(v.equilibrio) < 0.4) forca = true;
    const a0 = j.avisos.length; const ja = j;
    j = passo(j, { lado, trocar: 0, forca }, DT);
    for (const a of j.avisos) if (!ja.avisos.includes(a)) { if (a.tipo==='tranco') diag.tr++; if (a.tipo==='aguentou') diag.ag++; if (a.tipo==='arrastado') { diag.arr++; if (semente<4) { const ss=j.t-j.tSegurar; const trs=j.rua.trancos.map(x=>x.t); const near=trs.reduce((m,x)=>Math.abs(x-ss)<Math.abs(m-ss)?x:m, 99); console.log('arr s',ss.toFixed(2),'near tranco',(ss-near).toFixed(2),'lado',lado,'p',puxao(j,ss).toFixed(2)); } } }
  }
  return j;
}
export const diag = { pegou: 0, tr: 0, ag: 0, arr: 0 };
it('sim', () => {
  let w = 0; const outs: string[] = [];
  for (let s = 1; s <= 100; s++) { const j = humano(s); if (j.fim === 'parou') w++; else outs.push(`${s}:${j.parte}:${Math.round(j.carrocaY)}`); }
  console.log(JSON.stringify(diag)); console.log('human wins', w, outs.slice(0, 20).join(' '));
});
