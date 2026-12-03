import type { CSSProperties, ReactNode } from 'react';
import { livre, type Mundo } from '@/game/historia/mundo';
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
 * - (02/12/2026) Em ROMA À NOITE: janelas que acendem e apagam, gatos andando nos telhados e fumaça das chaminés.
 * - Nos OUTROS MAPAS, cada lugar do seu jeito: gaivotas e marinheiros no porto; ratos correndo, goteiras e poeira
 *   nas catacumbas; névoa e goteiras no aqueduto; incenso subindo e brilho dourado no templo; gente passando no
 *   mercado, no Fórum e na Biblioteca; morcegos nos telhados.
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
  // ---------- ROMA À NOITE ----------
  if (mundo.noite) {
    const casas = ladrilhos('%');
    const janelas = casas.filter((_, k) => k % 7 === 0).slice(0, 26);
    const chamines = casas.filter((_, k) => k % 23 === 5).slice(0, 8);
    // trechos de telhado (casas em fila) para os gatos andarem
    const telhados: [number, number, number][] = [];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W - 4; x++) {
        let n = 0;
        while (mundo.mapa[y]?.[x + n] === '%') n++;
        if (n >= 4 && telhados.length < 5 && telhados.every(([tx, ty]) => Math.hypot(tx - x, ty - y) > 10)) telhados.push([x, y, x + n - 1]);
        x += Math.max(0, n - 1);
      }
    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {janelas.map(([x, y], k) => (
          <span key={`ja-${k}`} className="janela-noite absolute block bg-[#ffd86a]" style={{ ...em(x + 0.35, y + 0.35), width: larg(0.28), height: `${(0.3 / H) * 100}%`, animationDelay: `${(k * 2.3) % 17}s`, animationDuration: `${14 + (k % 5) * 3}s`, boxShadow: '0 0 6px #ffb04a', zIndex: 3 }} />
        ))}
        {chamines.map(([x, y], k) =>
          [0, 1, 2].map((n) => (
            <span key={`ch-${k}-${n}`} className="fumaca-chamine absolute block aspect-square rounded-full bg-[#8a8a98]" style={{ ...em(x + 0.7, y + 0.1), width: larg(0.35), animationDelay: `${n * 1.3 + k * 0.7}s`, zIndex: 900 }} />
          )),
        )}
        {telhados.map(([x0, y, x1], k) => {
          const dur = (x1 - x0) * 1.8 + 4;
          return (
            <span key={`ga-${k}`} className="passeio-mapa absolute block" style={{ top: `${((y + 0.35) / H) * 100}%`, '--de': `${((x0 + 0.5) / W) * 100}%`, '--ate': `${((x1 + 0.5) / W) * 100}%`, animationDuration: `${dur}s`, animationDelay: `${-k * 3}s`, width: larg(0.55), transform: 'translate(-50%, -100%)', zIndex: 900 } as CSSProperties}>
              <span className="virar-mapa block" style={{ animationDuration: `${dur * 2}s`, animationDelay: `${-k * 3}s` }}>
                <svg viewBox="0 0 12 8" className="andar block w-full" shapeRendering="crispEdges">
                  <rect x="2" y="3" width="7" height="3" fill="#0a0810" />
                  <rect x="8" y="1" width="3" height="3" fill="#0a0810" />
                  <rect x="8" y="0" width="1" height="1" fill="#0a0810" />
                  <rect x="10" y="0" width="1" height="1" fill="#0a0810" />
                  <rect x="9" y="2" width="1" height="1" fill="#e8ff8a" />
                  <rect x="0" y="1" width="2" height="1" fill="#0a0810" />
                  <rect x="1" y="2" width="1" height="2" fill="#0a0810" />
                  <rect x="3" y="6" width="1" height="2" fill="#0a0810" />
                  <rect x="7" y="6" width="1" height="2" fill="#0a0810" />
                </svg>
              </span>
            </span>
          );
        })}
      </div>
    );
  }

  // ---------- OS OUTROS MAPAS: cada lugar do seu jeito ----------
  // chão livre, escolhido sempre igual (o mesmo mapa tem a mesma vida)
  const chao: [number, number][] = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (livre(mundo, x + 0.5, y + 0.6)) chao.push([x, y]);
  const pega = (n: number, passo: number) => chao.filter((_, k) => (k * 7919) % passo === 0).slice(0, n);
  // trechos retos de chão (para quem anda)
  const trechos: [number, number, number][] = [];
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 6; x++) {
      let n = 0;
      while (x + n < W - 1 && livre(mundo, x + n + 0.5, y + 0.6)) n++;
      if (n >= 6 && trechos.length < 6 && trechos.every(([tx, ty]) => Math.hypot(tx - x, ty - y) > 7)) trechos.push([x, y, x + n - 1]);
      x += Math.max(0, n - 1);
    }
  const andantes = (quem: Falante[], quantos: number) =>
    trechos.slice(0, quantos).map(([x0, y, x1], k) => {
      const q = quem[k % quem.length]!;
      const dur = (x1 - x0) * 2.4;
      return (
        <span key={`an-${k}`} className="passeio-mapa absolute block" style={{ top: `${((y + 0.85) / H) * 100}%`, '--de': `${((x0 + 0.5) / W) * 100}%`, '--ate': `${((x1 + 0.5) / W) * 100}%`, animationDuration: `${dur}s`, animationDelay: `${-(k * 4.1) % dur}s`, zIndex: 5 + Math.floor((y + 0.85) * 10), width: larg(1.05 * escalaDe(q)), transform: 'translate(-50%, -100%)' } as CSSProperties}>
          <span className="virar-mapa block" style={{ animationDuration: `${dur * 2}s`, animationDelay: `${-(k * 4.1) % dur}s` }}>
            <span className="andar block">
              <Retrato quem={q} />
            </span>
          </span>
        </span>
      );
    });
  const ratos = (quantos: number) =>
    trechos.slice(-quantos).map(([x0, y, x1], k) => {
      const dur = (x1 - x0) * 0.5 + 1;
      return (
        <span key={`ra-${k}`} className="passeio-mapa absolute block" style={{ top: `${((y + 0.95) / H) * 100}%`, '--de': `${((x0 + 0.5) / W) * 100}%`, '--ate': `${((x1 + 0.5) / W) * 100}%`, animationDuration: `${dur}s`, animationDelay: `${-k * 1.7}s`, zIndex: 4, width: larg(0.4), transform: 'translate(-50%, -100%)' } as CSSProperties}>
          <span className="virar-mapa block" style={{ animationDuration: `${dur * 2}s`, animationDelay: `${-k * 1.7}s` }}>
            <svg viewBox="0 0 10 5" className="block w-full" shapeRendering="crispEdges">
              <rect x="3" y="1" width="5" height="3" fill="#6a6a74" />
              <rect x="7" y="2" width="2" height="2" fill="#6a6a74" />
              <rect x="8" y="2" width="1" height="1" fill="#ff3a3a" />
              <rect x="0" y="2" width="3" height="1" fill="#8a8a98" />
              <rect x="4" y="4" width="1" height="1" fill="#3a3a44" />
              <rect x="6" y="4" width="1" height="1" fill="#3a3a44" />
            </svg>
          </span>
        </span>
      );
    });
  const gotas = (quantos: number, cor: string) =>
    pega(quantos, 13).map(([x, y], k) => (
      <span key={`go-${k}`} className="gota-cai absolute block rounded-full" style={{ ...em(x + 0.5, y - 0.4), width: larg(0.07), height: `${(0.16 / H) * 100}%`, background: cor, animationDelay: `${(k * 0.83) % 3.2}s`, zIndex: 900 }} />
    ));
  const flutuam = (quantos: number, cor: string, classe = 'poeira-flutua') =>
    pega(quantos, 11).map(([x, y], k) => (
      <span key={`fl-${k}`} className={`${classe} absolute block aspect-square rounded-full`} style={{ ...em(x + 0.5, y), width: larg(0.08), background: cor, boxShadow: `0 0 4px ${cor}`, animationDelay: `${(k * 1.1) % 6}s`, animationDuration: `${5 + (k % 4)}s`, zIndex: 900 }} />
    ));
  const sobem = (quantos: number, cor: string) =>
    pega(quantos, 17).flatMap(([x, y], k) =>
      [0, 1, 2].map((n) => <span key={`so-${k}-${n}`} className="fumaca-chamine absolute block aspect-square rounded-full" style={{ ...em(x + 0.5, y + 0.2), width: larg(0.3), background: cor, animationDelay: `${n * 1.3 + k * 0.5}s`, zIndex: 900 }} />),
    );
  const bando = (cor: string, quantos = 2) =>
    Array.from({ length: quantos }, (_, b) => (
      <span key={`pa-${b}`} className="passaros-mapa absolute block" style={{ top: `${15 + b * 40}%`, width: larg(3), animationDelay: `${b * -13}s`, zIndex: 950 }}>
        {[0, 1, 2].map((n) => (
          <svg key={n} viewBox="0 0 10 4" className="asa-mapa absolute block w-[26%]" style={{ left: `${n * 26}%`, top: `${(n % 2) * 30}%`, animationDelay: `${n * 0.12}s` }}>
            <path d="M0 3 L5 0.5 L10 3" fill="none" stroke={cor} strokeWidth="1" />
          </svg>
        ))}
      </span>
    ));

  const camada = (filhos: ReactNode) => (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {filhos}
    </div>
  );
  switch (mundo.tema) {
    case 'porto':
    case 'navio':
      return camada(<>{bando('#f4f0e8', 3)}{andantes(['marinheiro', 'feirante', 'marinheiro'], mundo.tema === 'porto' ? 3 : 1)}{gotas(6, '#9fd8ff')}</>);
    case 'catacumbas':
    case 'tunel':
      return camada(<>{ratos(3)}{gotas(10, '#9fd8ff')}{flutuam(10, '#c8b8a0')}</>);
    case 'aqueduto':
      return camada(<>{gotas(12, '#bfe8ff')}{flutuam(8, '#e8f8ff', 'nevoa-flutua')}{bando('#2a2420')}</>);
    case 'templo':
      return camada(<>{sobem(5, '#d8d0c8')}{flutuam(14, '#ffe08a')}{andantes(['sacerdote'], 1)}</>);
    case 'mercado':
    case 'forum':
      return camada(<>{andantes(['povo', 'feirante', 'copista', 'crianca', 'zelador'], 5)}{bando('#2a2420')}</>);
    case 'biblioteca':
      return camada(<>{flutuam(14, '#ffe8b0')}{andantes(['copista'], 2)}</>);
    case 'telhados':
    case 'observatorio':
      return camada(<>{bando('#0a0810', 2)}{flutuam(8, '#fff8d0')}</>);
    default:
      return null;
  }
}
