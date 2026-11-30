import type { CSSProperties } from 'react';
import type { Mundo } from '@/game/historia/mundo';
import type { Falante } from '@/game/historia/roteiro';
import { escalaDe, Retrato } from './Cenarios';

/**
 * A VIDA NO MAPA (29/11/2026, o Lucas: "melhorar animações, Roma livre, Ludus, tudo"). Uma camada só de enfeite,
 * por cima do mapa e sem atrapalhar (ninguém aqui conversa nem bloqueia o caminho), feita com animações de CSS
 * (leve no iPad: não redesenha a tela a cada quadro).
 * - No LUDUS: faíscas saindo da forja, aprendizes batendo nos bonecos (com a poeira do golpe) e uma dupla treinando
 *   na areia.
 * - Em ROMA DE DIA: gente passando pelas ruas, carroças, bandos de pássaros, a sombra das nuvens e a luz que muda
 *   devagar (de manhã para a tarde).
 */
export function VidaNoMapa({ mundo }: { mundo: Mundo }) {
  const W = mundo.mapa[0]!.length;
  const H = mundo.mapa.length;
  const em = (x: number, y: number): CSSProperties => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });
  const larg = (u: number) => `${(u / W) * 100}%`;
  const ladrilhos = (c: string) => mundo.mapa.flatMap((linha, y) => [...linha].map((ch, x) => (ch === c ? [x, y] : null)).filter((p): p is [number, number] => !!p));

  if (mundo.id === 'ludus' || mundo.id === 'ludus-casa') {
    const forja = ladrilhos('F')[0];
    const bonecos = ladrilhos('D');
    // o meio da areia (onde a dupla treina)
    const areia = ladrilhos('a');
    const meio: [number, number] = areia.length ? [areia.reduce((n, [x]) => n + x, 0) / areia.length + 0.5, areia.reduce((n, [, y]) => n + y, 0) / areia.length + 1] : [11, 6.6];
    const APRENDIZES: Falante[] = ['rufus', 'caio', 'marco'];
    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {/* as faíscas da forja */}
        {forja &&
          Array.from({ length: 8 }, (_, n) => (
            <span key={`fa-${n}`} className="faisca-forja absolute block aspect-square rounded-full bg-[#ffd04a]" style={{ ...em(forja[0] + 0.7 + (n % 4) * 0.12, forja[1] + 1.2), width: larg(0.09), animationDelay: `${(n * 0.37) % 2.4}s`, zIndex: 400 }} />
          ))}
        {/* os aprendizes batendo nos bonecos */}
        {bonecos.map(([x, y], k) => {
          const quem = APRENDIZES[k % APRENDIZES.length]!;
          return (
            <span key={`ap-${k}`}>
              <span className="treino-boneco absolute block" style={{ ...em(x - 0.35, y + 0.95), width: larg(1.05 * escalaDe(quem)), transform: 'translate(-50%, -100%)', zIndex: 5 + Math.floor((y + 0.95) * 10), animationDelay: `${k * 0.45}s` }}>
                <Retrato quem={quem} />
              </span>
              <span className="poeira-boneco absolute block aspect-square rounded-full bg-[#f4e2b4]" style={{ ...em(x + 0.45, y + 0.3), width: larg(0.5), animationDelay: `${k * 0.45}s`, zIndex: 400 }} />
            </span>
          );
        })}
        {/* a dupla treinando no meio da areia */}
        {(['caio', 'rufus'] as Falante[]).map((quem, k) => (
          <span key={`du-${k}`} className={`absolute block ${k ? 'duelo-treino-b' : 'duelo-treino-a'}`} style={{ ...em(meio[0] - 0.65 + k * 1.3, meio[1]), width: larg(1.05 * escalaDe(quem)), translate: '-50% -100%', zIndex: 5 + Math.floor(meio[1] * 10) }}>
            <Retrato quem={quem} espelhar={k === 1} />
          </span>
        ))}
      </div>
    );
  }

  if (mundo.id === 'ruas-de-roma' && !mundo.noite) {
    // trechos de rua reta (de pedra) para a gente e as carroças irem e voltarem
    const pedra = (x: number, y: number) => mundo.mapa[y]?.[x] === '.';
    const trechos: [number, number, number][] = [];
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 8; x++) {
        let n = 0;
        while (pedra(x + n, y)) n++;
        if (n >= 8 && trechos.every(([tx, ty]) => Math.hypot(tx - x, ty - y) > 9)) trechos.push([x, y, x + n - 1]);
        x += Math.max(0, n - 1);
      }
    const POVO: Falante[] = ['povo', 'feirante', 'copista', 'crianca', 'marinheiro', 'zelador', 'cozinheiro', 'povo'];
    const andantes = trechos.slice(0, 10);
    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {andantes.map(([x0, y, x1], k) => {
          const carroca = k % 4 === 3;
          const dur = (x1 - x0) * (carroca ? 1.6 : 2.4);
          const quem = POVO[k % POVO.length]!;
          const estilo = { top: `${((y + 0.85) / H) * 100}%`, '--de': `${((x0 + 0.5) / W) * 100}%`, '--ate': `${((x1 + 0.5) / W) * 100}%`, animationDuration: `${dur}s`, animationDelay: `${-(k * 3.7) % dur}s`, zIndex: 5 + Math.floor((y + 0.85) * 10) } as CSSProperties;
          return (
            <span key={`an-${k}`} className="passeio-mapa absolute block" style={{ ...estilo, width: larg(carroca ? 1.6 : 1.05 * escalaDe(quem)), transform: 'translate(-50%, -100%)' }}>
              <span className="virar-mapa block" style={{ animationDuration: `${dur * 2}s`, animationDelay: `${-(k * 3.7) % dur}s` }}>
                {carroca ? (
                  <svg viewBox="0 0 32 20" className="andar block w-full" shapeRendering="crispEdges">
                    <rect x="2" y="5" width="20" height="8" fill="#8a5a2a" stroke="#140c22" strokeWidth="1" />
                    <rect x="3" y="2" width="6" height="4" fill="#c8962a" />
                    <rect x="10" y="1" width="7" height="5" fill="#3a8a4a" />
                    <rect x="22" y="9" width="8" height="2" fill="#6a4220" />
                    <circle cx="7" cy="15" r="3.5" fill="#3a2410" stroke="#140c22" strokeWidth="1" />
                    <circle cx="17" cy="15" r="3.5" fill="#3a2410" stroke="#140c22" strokeWidth="1" />
                  </svg>
                ) : (
                  <span className="andar block">
                    <Retrato quem={quem} />
                  </span>
                )}
              </span>
            </span>
          );
        })}
        {/* os pássaros (dois bandos atravessando a cidade) */}
        {[0, 1].map((b) => (
          <span key={`pa-${b}`} className="passaros-mapa absolute block" style={{ top: `${18 + b * 38}%`, width: larg(3), animationDelay: `${b * -11}s`, zIndex: 900 }}>
            {[0, 1, 2, 3].map((n) => (
              <svg key={n} viewBox="0 0 10 4" className="asa-mapa absolute block w-[22%]" style={{ left: `${n * 22}%`, top: `${(n % 2) * 30}%`, animationDelay: `${n * 0.12}s` }}>
                <path d="M0 3 L5 0.5 L10 3" fill="none" stroke="#2a2420" strokeWidth="1" />
              </svg>
            ))}
          </span>
        ))}
        {/* a sombra das nuvens, andando devagar */}
        {[0, 1, 2].map((n) => (
          <span key={`nu-${n}`} className="nuvem-mapa absolute block rounded-[50%] bg-black/15" style={{ top: `${12 + n * 30}%`, width: larg(10 + n * 3), height: `${8 + n * 2}%`, animationDelay: `${n * -23}s`, filter: 'blur(6px)', zIndex: 950 }} />
        ))}
        {/* a luz do dia mudando: manhã clara, tarde dourada */}
        <span className="luz-do-dia absolute inset-0 block" style={{ zIndex: 960 }} />
      </div>
    );
  }
  return null;
}
