import type { Area } from '@/game/acao/ataquesProprios';
import { fatia } from './EstadioIso';

/**
 * O DESENHO NO CHÃO do ataque próprio (ataquesProprios.ts), dentro do ChaoIso (coordenadas x e fundura z do mundo).
 * Antes da hora: a borda na cor dele e o recheio que vai enchendo (quando encher, cai). O pedaço que ainda vai
 * demorar (o segundo, o terceiro...) fica mais apagado. Na hora: pisca claro e some.
 */
export function AreaNoChao({ a, cor, t }: { a: Area; cor: string; t: number }) {
  const total = Math.max(0.05, a.em - a.desde);
  const k = Math.max(0, Math.min(1, (t - a.desde) / total));
  const caiu = t >= a.em;
  const depois = caiu ? Math.min(1, (t - a.em) / 0.3) : 0;
  const falta = a.em - t;
  // o que cai já já pisca forte; o que ainda demora, fraco
  const forca = caiu ? 1 - depois : falta < 0.45 ? 0.75 + 0.25 * Math.abs(Math.sin(t * 22)) : 0.5 + 0.15 * Math.abs(Math.sin(t * 9));
  const tinta = caiu ? '#fff6d0' : cor;
  const borda = { stroke: tinta, strokeWidth: 2.4, vectorEffect: 'non-scaling-stroke' as const, strokeOpacity: forca };
  // a sombra escura em volta da borda: a cor aparece em cima da areia clara
  const fundo = { fill: '#1a0c04', fillOpacity: caiu ? 0 : 0.16, stroke: '#1a0c04', strokeWidth: 5.5, vectorEffect: 'non-scaling-stroke' as const, strokeOpacity: 0.7 * forca };
  switch (a.forma) {
    case 'circulo': {
      const r = a.r ?? 1;
      return (
        <g data-area={a.forma} opacity={forca}>
          <circle cx={a.x} cy={a.z} r={r} {...fundo} />
          <circle cx={a.x} cy={a.z} r={r} fill={tinta} fillOpacity={caiu ? 0.6 : 0.3} {...borda} />
          {!caiu && <circle cx={a.x} cy={a.z} r={r * k} fill={cor} fillOpacity={0.5} />}
        </g>
      );
    }
    case 'anel': {
      const r0 = a.r0 ?? 0;
      const r = a.r ?? 2;
      const meio = (r0 + r) / 2;
      return (
        <g data-area={a.forma} opacity={forca}>
          <circle cx={a.x} cy={a.z} r={meio} fill="none" stroke={tinta} strokeOpacity={caiu ? 0.55 : 0.18} strokeWidth={r - r0} />
          <circle cx={a.x} cy={a.z} r={r} {...fundo} fill="none" />
          <circle cx={a.x} cy={a.z} r={r} fill="none" {...borda} />
          <circle cx={a.x} cy={a.z} r={Math.max(0.01, r0)} fill="none" {...borda} strokeDasharray={a.pula ? '0.4 0.3' : undefined} />
          {!caiu && <circle cx={a.x} cy={a.z} r={r0 + (r - r0) * k * 0.5 + (r - r0) / 4} fill="none" stroke={cor} strokeOpacity={0.45} strokeWidth={(r - r0) * k * 0.5} />}
        </g>
      );
    }
    case 'faixa': {
      const ux = a.ux ?? 1;
      const uz = a.uz ?? 0;
      const nx = -uz;
      const nz = ux;
      const w = (a.larg ?? 1) / 2;
      const ponta = (c: number) => [
        [a.x + nx * w, a.z + nz * w],
        [a.x + ux * c + nx * w, a.z + uz * c + nz * w],
        [a.x + ux * c - nx * w, a.z + uz * c - nz * w],
        [a.x - nx * w, a.z - nz * w],
      ]
        .map((p) => p.join(','))
        .join(' ');
      const c = a.comp ?? 1;
      return (
        <g data-area={a.forma} opacity={forca}>
          <polygon points={ponta(c)} {...fundo} />
          <polygon points={ponta(c)} fill={tinta} fillOpacity={caiu ? 0.6 : 0.3} {...borda} strokeDasharray={a.pula ? '0.5 0.3' : undefined} />
          {!caiu && <polygon points={ponta(c * k)} fill={cor} fillOpacity={0.5} />}
        </g>
      );
    }
    case 'leque': {
      const r = a.r ?? 2;
      const r0 = a.r0 ?? 0;
      const ang = Math.min(Math.PI * 1.98, a.ang ?? 1);
      const m = Math.atan2(a.uz ?? 0, a.ux ?? 1);
      return (
        <g data-area={a.forma} opacity={forca}>
          <path d={fatia(a.x, a.z, r, m - ang / 2, m + ang / 2, r0)} {...fundo} />
          <path d={fatia(a.x, a.z, r, m - ang / 2, m + ang / 2, r0)} fill={tinta} fillOpacity={caiu ? 0.6 : 0.3} {...borda} />
          {!caiu && k > 0.02 && <path d={fatia(a.x, a.z, r0 + (r - r0) * k, m - ang / 2, m + ang / 2, r0)} fill={cor} fillOpacity={0.5} />}
        </g>
      );
    }
  }
}

/**
 * O GOLPE TERRÍVEL NO CHÃO DA DIAGONAL (22/12/2026, parte 3): o círculo vermelho em volta de quem vai bater, do
 * tamanho que pega (antes era um risco fino na tela: a elipse do boneco achatada). Enche até a hora; na hora, pisca
 * claro. O do chefão é maior e tem o anel de fora tracejado e as marcas em volta (é a hora dele).
 */
export function TerrivelNoChao({ x, z, r, k, bate, cor, t, chefe }: { x: number; z: number; r: number; k: number; bate: boolean; cor: string; t: number; chefe?: boolean }) {
  const pisca = bate ? 1 : 0.7 + 0.3 * Math.abs(Math.sin(t * (k > 0.7 ? 20 : 10)));
  const tinta = bate ? '#fff6d0' : cor;
  const fino = { vectorEffect: 'non-scaling-stroke' as const };
  return (
    <g data-terrivel={chefe ? 'chefe' : 'comum'} opacity={pisca}>
      <circle cx={x} cy={z} r={r} fill="#1a0404" fillOpacity={bate ? 0 : 0.22} stroke="#1a0404" strokeWidth={chefe ? 8 : 6} strokeOpacity={0.75} {...fino} />
      <circle cx={x} cy={z} r={r} fill={tinta} fillOpacity={bate ? 0.6 : 0.2} stroke={tinta} strokeWidth={chefe ? 4 : 3} {...fino} />
      {!bate && <circle cx={x} cy={z} r={Math.max(0.01, r * k)} fill={cor} fillOpacity={0.42} />}
      {chefe && (
        <>
          <circle cx={x} cy={z} r={r + 0.35} fill="none" stroke={tinta} strokeWidth={2} strokeDasharray="0.5 0.35" {...fino} />
          {Array.from({ length: 8 }, (_, n) => {
            const a = (n / 8) * Math.PI * 2 + (bate ? 0 : t * 0.6);
            return <line key={n} x1={x + Math.cos(a) * (r - 0.45)} y1={z + Math.sin(a) * (r - 0.45)} x2={x + Math.cos(a) * (r + 0.1)} y2={z + Math.sin(a) * (r + 0.1)} stroke={tinta} strokeWidth={3} {...fino} />;
          })}
        </>
      )}
    </g>
  );
}
