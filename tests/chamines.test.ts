import { describe, expect, it } from 'vitest';
import { DUR_LUA, DUR_NOITE, LARG_FEIXE, SOMBRA_MAX, SOMBRA_MAX_FIM, VEL, VIDAS, elevacao, escondido, naSombra, novoJogo, noFeixe, passo, sombra, sombrasNuvem, telhadoSemChamine, type Jogo } from '@/game/historia/minigames/chamines';

const DT = 1 / 30;
type Lado = -1 | 0 | 1;

/** Olha o futuro: tenta sequências curtas (direita, parado, esquerda) e fica com a que anda mais sem ser visto. */
function esperto(j: Jogo): Lado {
  const SEG = 9; // passos por pedaço (0.3 s)
  let melhor = -Infinity;
  let escolha: Lado = 0;
  const opcoes: Lado[] = [1, 0, -1];
  for (const a of opcoes)
    for (const b of opcoes)
      for (const c of opcoes)
        for (const d of opcoes) {
          let s = j;
          let ruim = 0;
          for (const l of [a, b, c, d]) {
            for (let k = 0; k < SEG && !s.fim; k++) {
              s = passo(s, l, DT);
              if (s.exposto > 0) ruim += 1;
            }
          }
          const nota = s.x * 3 - (VIDAS - s.vidas) * 1000 - ruim * 5 + (s.fim === 'ganhou' ? 1e4 : 0) + (escondido(s) ? 2 : 0);
          if (nota > melhor) {
            melhor = nota;
            escolha = a;
          }
        }
  return escolha;
}

/**
 * No telhado sem chaminé, gente vê a sombra da nuvem e anda junto com ela (no meio dela); sem nuvem,
 * espera na sombra da chaminé do começo. Fora desses telhados: null (cada bot decide do seu jeito).
 */
function comNuvem(j: Jogo): Lado | null {
  if (!telhadoSemChamine(j, j.x + 2)) return null;
  const b = sombrasNuvem(j, j.t).find((n) => n.k >= 1 && j.x >= n.a - 0.1 && j.x <= n.b + 0.1);
  if (b) return j.x < (b.a + b.b) / 2 + 0.2 ? 1 : 0;
  return naSombra(j, j.x, j.t) ? 0 : null;
}

/** Gente: vê o jogo com meio segundo de atraso; vai de sombra em sombra e só sai quando dá tempo antes da luz voltar. */
function rand(s:number){ let x=s; return ()=>{ x=(x*16807)%2147483647; return x/2147483647; }; }
// gente: vê o jogo de 0,5 s atrás; anda de sombra em sombra; só sai da sombra quando a luz já passou/está longe
function humano(seed:number){
  const r=rand(seed*7+3); const hist:Jogo[]=[]; let modo:'espera'|'vai'='espera'; let alvo=0;
  return (jAgora:Jogo):Lado=>{
    hist.push(jAgora); const j=hist.length>15?hist[hist.length-16]!:hist[0]!; // 0.5 s atrás
    const x=jAgora.x; // a própria posição ele sabe
    const nv=comNuvem(jAgora); if(nv!==null){ modo='espera'; return r()<0.03?(r()<0.5?0:1):nv; }
    const f=j.feixe; const dist=f.x-x; const vindo=(f.alvo-f.x)*Math.sign(-dist)>0 && f.pausa<=0;
    const somb=(xx:number)=>naSombra(jAgora,xx,jAgora.t);
    // próxima sombra à frente (centro do trecho)
    const proxima=()=>{ let best=Infinity; for(const c of jAgora.chamines){ const [a,b]=sombra(c,jAgora.t+1); const m=Math.max(a+0.4,Math.min(b-0.4,(a+b)/2)); if(m>x+0.6&&m<best) best=m;} return Math.min(best, jAgora.fimX+0.5); };
    if(modo==='espera'){
      if(!somb(x)){ // fora da sombra parado: procura a mais perto
        let best=x+99; for(const c of jAgora.chamines){ const [a,b]=sombra(c,jAgora.t); const m=(a+b)/2; if(Math.abs(m-x)<Math.abs(best-x)) best=m; }
        return best>x?1:-1;
      }
      // dentro da sombra: anda junto com ela se ela escapar
      const [a,b]=(()=>{ for(const c of jAgora.chamines){ const s=sombra(c,jAgora.t); if(x>=s[0]&&x<=s[1]) return s;} return [x,x]; })();
      const p0=proxima(); const tChega=(p0-x)/VEL+0.3; const meia=1.3; const caminhoLivre=!(f.x+meia>x && f.x-meia<p0-0.4 && !(f.x-meia>p0-1.2)); const tLuz=f.pausa>0? f.pausa/3+Math.max(0,Math.abs(dist)-meia)/5 : (vindo? Math.max(0,Math.abs(dist)-meia)/Math.max(1,f.vel) : 9); const longe=caminhoLivre && tChega<tLuz;
      const p=proxima();
      if(longe && r()>0.05){ modo='vai'; alvo=p; return 1; }
      if(x-a<0.45) return 1; if(b-x<0.45) return -1;
      return 0;
    }
    // indo para a próxima sombra
    if(somb(x) && x>=alvo-0.3){ modo='espera'; return 0; }
    if(Math.abs(dist)<3 && vindo){ // luz chegando: corre para a sombra mais perto
      let best=x+99; for(const c of jAgora.chamines){ const [a,b]=sombra(c,jAgora.t); const m=Math.max(a+0.4,Math.min(b-0.4,x)); if(Math.abs(m-x)<Math.abs(best-x)) best=m; }
      if(Math.abs(best-x)<0.1){ modo='espera'; return 0;} return best>x?1:-1;
    }
    return 1;
  };
}
/** Gente: vê a tela de `reacao` s atrás. Na sombra, espera a lanterna passar e ir embora; aí corre até a próxima sombra
 *  (se dá tempo). Fora da sombra com a luz vindo, volta para a sombra mais perto. Nuvem na lua: corre. */
function gente(reacao: number, seed: number) {
  let s = seed * 9301 + 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const hist: Jogo[] = []; let d: Lado = 0; let prox = 0;
  return (j: Jogo): Lado => {
    hist.push(j); if (hist.length > 90) hist.shift();
    if (j.t < prox) return d;
    prox = j.t + 0.1 + r() * 0.1;
    const n = Math.round(reacao * 30);
    const o = hist[Math.max(0, hist.length - 1 - n)]!;
    const o2 = hist[Math.max(0, hist.length - 1 - n - 6)]!;
    const fv = (o.feixe.x - o2.feixe.x) / 0.2;
    const fx = o.feixe.x + fv * reacao;
    const x = j.x; const t = j.t;
    const meia = LARG_FEIXE / 2;
    const somb = (xx: number, tt = t) => naSombra(j, xx, tt);
    const nv = comNuvem(j);
    if (nv !== null) return (d = nv);
    // a sombra em que estou (e a próxima, à frente)
    const proxima = () => { let best = Infinity; for (const c of j.chamines) { const [a, b] = sombra(c, t + 1); const m = Math.max(a + 0.45, Math.min(b - 0.45, (a + b) / 2)); if (m > x + 0.5 && m < best) best = m; } return Math.min(best, j.fimX + 0.5); };
    const perto = (alvoT: number) => { let best = x + 99; for (const c of j.chamines) { const [a, b] = sombra(c, alvoT); const m = Math.max(a + 0.45, Math.min(b - 0.45, x)); if (Math.abs(m - x) < Math.abs(best - x)) best = m; } return best; };
    const vindo = Math.abs(fv) > 0.3 && Math.sign(x - fx) === Math.sign(fv);
    const longe = Math.abs(fx - x);
    if (somb(x) && somb(x, t + 0.4)) {
      // dá tempo de chegar na próxima antes da luz? (a luz parada ou indo embora, longe)
      const p = proxima();
      const tChega = (p - x) / VEL + 0.25;
      const tLuz = vindo ? Math.max(0, longe - meia - 0.3) / Math.max(1, Math.abs(fv)) : Math.abs(fv) < 0.3 ? 1.6 + Math.max(0, longe - meia) / 4.5 : 1.8 + Math.max(0, longe - meia) / 4.5;
      const noCaminho = fx + meia > x && fx - meia < p;
      if (!noCaminho && tChega < tLuz && r() > 0.05) return (d = 1);
      // fica na sombra (acompanha se ela anda)
      if (!somb(x - 0.35, t + 0.5)) return (d = 1);
      if (!somb(x + 0.35, t + 0.5)) return (d = -1);
      return (d = 0);
    }
    // fora da sombra (ou ela está indo embora)
    if (longe < meia + 2.2 && vindo || longe < meia + 0.8) { const m = perto(t + 0.3); return (d = Math.abs(m - x) < 0.1 ? 0 : m > x ? 1 : -1); }
    return (d = 1);
  };
}

function rodar(semente: number, bot: (j: Jogo, k: number) => Lado, cada = 1) {
  let j = novoJogo(semente);
  let l: Lado = 0;
  for (let k = 0; k < (DUR_NOITE + 5) / DT && !j.fim; k++) {
    if (k % cada === 0) l = bot(j, k);
    j = passo(j, l, DT);
  }
  return j;
}

describe('As Sombras das Chaminés', () => {
  it('quem lê a lua e a lanterna chega na Lumen (várias noites)', () => {
    let vidasPerdidas = 0;
    for (let s = 1; s <= 6; s++) {
      const j = rodar(s, esperto, 9);
      expect(j.fim).toBe('ganhou');
      vidasPerdidas += VIDAS - j.vidas;
      expect(j.t).toBeGreaterThan(25);
    }
    expect(vidasPerdidas).toBeLessThanOrEqual(2);
  });

  it('andar sempre em frente é ser visto', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (rodar(s * 104729, () => 1).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeLessThanOrEqual(2);
  });

  it('parar quando a lanterna chega perto, sem olhar as sombras, também perde', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) {
      let j = novoJogo(s * 7919);
      const hist: Jogo[] = [];
      for (let k = 0; k < (DUR_NOITE + 5) / DT && !j.fim; k++) {
        hist.push(j);
        const o = hist[Math.max(0, hist.length - 12)]!;
        j = passo(j, Math.abs(o.feixe.x - j.x) < LARG_FEIXE / 2 + 1.2 ? 0 : 1, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeLessThanOrEqual(4);
  });

  it('gente de verdade (0,5 s de reação; espera a lanterna passar e corre) ganha quase sempre, e vê as três luas', () => {
    let ganhou = 0;
    let viuTras = 0;
    const tempos: number[] = [];
    for (let s = 1; s <= 30; s++) {
      let j = novoJogo(s * 104729);
      const b = gente(0.5, s);
      let tras = false;
      while (!j.fim) {
        j = passo(j, b(j), DT);
        if (elevacao(j.t) > Math.PI * 0.6) tras = true;
      }
      if (j.fim === 'ganhou') {
        ganhou++;
        tempos.push(j.t);
        if (tras) viuTras++;
      }
    }
    expect(ganhou).toBeGreaterThanOrEqual(25);
    expect(viuTras).toBe(ganhou);
    tempos.sort((a, b) => a - b);
    expect(tempos[Math.floor(tempos.length / 2)]!).toBeLessThan(95);
  });

  it('ficar parado também não dá (a sombra vai embora e amanhece)', () => {
    for (let s = 1; s <= 4; s++) expect(rodar(s, () => 0).fim).toBe('perdeu');
  });

  it('uma pessoa atenta (reage em meio segundo, erra às vezes) chega na Lumen na maioria das noites', () => {
    let ganhou = 0;
    for (let s = 1; s <= 12; s++) {
      let j = novoJogo(s);
      const b = humano(s);
      for (let k = 0; k < (DUR_NOITE + 5) / DT && !j.fim; k++) j = passo(j, b(j), DT);
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(9);
  });

  it('andar e parar num ritmo fixo é ser visto', () => {
    for (let s = 1; s <= 4; s++) expect(rodar(s, (_, k) => (Math.floor(k / 45) % 2 ? 0 : 1)).fim).toBe('perdeu');
  });

  it('a sombra anda com a lua: para a frente, curta no alto, para trás (e nunca passa do tamanho máximo)', () => {
    const c = { x: 10, w: 1, h: 2 };
    const [a0, b0] = sombra(c, 0);
    const [a1, b1] = sombra(c, DUR_LUA * 0.5);
    const [a2, b2] = sombra(c, DUR_LUA - 1);
    expect(b0 - 10).toBeCloseTo(0.7 + SOMBRA_MAX);
    expect(b1 - a1).toBeLessThan(2);
    expect(10 - a2).toBeCloseTo(0.7 + SOMBRA_MAX_FIM);
    expect(a0).toBeCloseTo(9.3);
    expect(b2).toBeCloseTo(10.7);
  });

  it('o telhado fica mais ou menos metade na sombra a noite toda, e menos no fim', () => {
    for (let s = 1; s <= 10; s++) {
      const j = novoJogo(s);
      const cob = (x0: number, x1: number, t0: number, t1: number) => {
        let n = 0;
        let c = 0;
        for (let t = t0; t < t1; t += 1) for (let x = x0; x < x1; x += 0.1) (n++, naSombra(j, x, t) && c++);
        return c / n;
      };
      for (const t of [0, 15, 30, 45, 60, 75]) {
        const g = cob(0, j.fimX, t, t + 1);
        expect(g).toBeGreaterThan(0.28);
        expect(g).toBeLessThan(0.62);
      }
      // onde o Helios está mais ou menos em cada hora: o fim (lanterna mais rápida) tem menos sombra que o começo
      const comeco = cob(0, j.fimX * 0.25, 0, 18);
      const fim = cob(j.fimX * 0.82, j.fimX, 60, 80);
      expect(fim).toBeLessThan(comeco);
    }
  });

  it('no telhado sem chaminé, a única sombra é a da nuvem, que anda devagar: parado, ela vai embora', () => {
    const j0 = novoJogo(7);
    const n = j0.nuvens[0]!;
    const meio = (n.a + n.b) / 2;
    expect(telhadoSemChamine(j0, meio)).toBe(n);
    expect(n.vel).toBeLessThan(VEL);
    // num instante em que a sombra da nuvem está bem em cima do meio do telhado
    let t = 0;
    while (!sombrasNuvem(j0, t).some((b) => b.k >= 1 && meio > b.a + 0.5 && meio < b.b - 0.5)) t += 0.1;
    expect(naSombra(j0, meio, t)).toBe(true);
    // a lanterna parada em cima: dentro da sombra da nuvem ele não é visto
    let j: Jogo = { ...j0, t, x: meio, feixe: { x: meio, alvo: meio, vel: 0, pausa: 9, olhaEm: null } };
    for (let k = 0; k < 10; k++) j = passo(j, 0, DT);
    expect(j.vidas).toBe(VIDAS);
    // ficou parado: a nuvem passa e ele fica no claro
    for (let k = 0; k < 30 * 4 && j.vidas === VIDAS; k++) j = passo({ ...j, feixe: { ...j.feixe, x: j.x, pausa: 9 } }, 0, DT);
    expect(j.vidas).toBe(VIDAS - 1);
  });

  it('congelar quando a luz chega perto, sem procurar a sombra, perde', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (rodar(s, (j) => (Math.abs(j.feixe.x - j.x) < 3.5 ? 0 : 1)).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeLessThanOrEqual(4);
  });

  it('na luz, fora da sombra, é visto; na sombra ou com a lua coberta, não', () => {
    let j = novoJogo(3);
    const c = j.chamines[2]!;
    // fora de qualquer sombra, com a lanterna parada em cima
    const fora = c.x - c.w / 2 - 0.6;
    j = { ...j, t: 32, x: fora, feixe: { x: fora, alvo: fora, vel: 0, pausa: 9, olhaEm: null } };
    expect(naSombra(j, fora, 32)).toBe(false);
    expect(noFeixe(j)).toBe(true);
    for (let k = 0; k < 20; k++) j = passo(j, 0, DT);
    expect(j.vidas).toBe(VIDAS - 1);
  });

  it('cada noite é diferente', () => {
    const noites = new Set([1, 2, 3, 4, 5].map((s) => novoJogo(s).chamines.map((c) => c.x.toFixed(1)).join()));
    expect(noites.size).toBe(5);
  });
});
