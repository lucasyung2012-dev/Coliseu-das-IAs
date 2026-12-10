/**
 * O INVENTÁRIO DOS PRÉDIOS DE ROMA (10/12/2026): lista cada prédio da Roma nova, o bairro, se dá para entrar,
 * e se tem a planta grande (vários cômodos e mais de um andar) ou só o salão pequeno de antes.
 * Rodar: npx vite-node scripts/inventarioPredios.ts
 */
import { criarRoma } from '../src/game/roma/criarRoma';
import { PLANTAS } from '../src/game/roma/plantasDaCidade';
import { BLOCOS } from '../src/game/roma/blocos';

const ro = criarRoma();
function bairro(x: number, y: number) {
  for (const b of BLOCOS) for (const [x0, y0, x1, y1] of b.partes) if (x >= x0 + b.d[0] && x <= x1 + b.d[0] && y >= y0 + b.d[1] && y <= y1 + b.d[1]) return b.id;
  return 'cidade/ludus';
}
const linhas: string[] = [];
const conta: Record<string, number> = {};
for (const p of [...ro.predios].sort((a, b) => bairro(a.x, a.y).localeCompare(bairro(b.x, b.y)) || a.id.localeCompare(b.id))) {
  const pl = PLANTAS[p.id];
  const sala = p.sala ? ro.salas[p.sala] : undefined;
  const entra = p.porta !== undefined && !p.fechada && (p.tipo === 'grande' || p.tipo === 'pequeno');
  let estado: string;
  if (pl) estado = `PLANTA ${pl.andares.length} andar(es), ${pl.andares.reduce((n, a) => n + a.comodos.length, 0)} cômodos, térreo ${pl.andares[0]!.w}x${pl.andares[0]!.h}${pl.alas?.length ? ` + ala ${pl.alas.map((a) => a.sala).join(', ')} (a sala dos atos, igual)` : ''}`;
  else if (sala) estado = `SALA À MÃO ${sala.id} (${sala.estilo} ${sala.w}x${sala.h})`;
  else if (entra) estado = 'SALÃO PEQUENO (telhado some)';
  else estado = p.tipo === 'fundo' ? 'FUNDO (casa de cenário, sem porta)' : p.fechada ? `FECHADA: ${p.fechada.slice(0, 40)}` : 'SEM ENTRADA';
  const k = estado.split(' ')[0]!;
  conta[k] = (conta[k] ?? 0) + 1;
  linhas.push(`${bairro(p.x, p.y).padEnd(13)} ${p.id.padEnd(26)} ${p.tipo.padEnd(8)} ${String(p.jeito).padEnd(22)} ${p.w}x${p.h}  ${estado}  | ${p.nome}`);
}
console.log(linhas.join('\n'));
console.log(conta);
const semPredio = Object.keys(PLANTAS).filter((id) => !ro.predios.some((p) => p.id === id));
if (semPredio.length) console.log('plantas sem prédio:', semPredio);

// O que NÃO é prédio (não se entra, de propósito): as fontes, as bancas, as estátuas, os arcos do aqueduto, os
// muros... são enfeites da rua, contados pelo tipo.
const enfeites: Record<string, number> = {};
for (const e of ro.enfeites) enfeites[e.tipo] = (enfeites[e.tipo] ?? 0) + 1;
console.log('\nnão são prédios (enfeites da rua, pelo tipo):');
console.log(Object.entries(enfeites).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} ${n}`).join(', '));
