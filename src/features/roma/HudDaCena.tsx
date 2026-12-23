import type { MutableRefObject } from 'react';
import Icone from '@/ui/pixel/Icones';
import Emote from '@/ui/pixel/Emotes';
import type { EstadoRonda } from '@/game/roma/rondas';
import { desbloquear } from '@/ui/som';
import { ehSala, type EstadoRoma, type Roma } from '@/game/roma/romaNova';
import { idNaCidade, objetivoDaCena, obrigatoriosDa, saidaAberta, type EstadoCena } from '@/game/roma/cenaNaRoma';
import type { CenaHistoria } from './RomaNova';
import type { Projetor } from './Mundo3D';

/**
 * O QUE A TELA MOSTRA NUMA CENA DA HISTÓRIA DENTRO DA ROMA (23/12/2026; cenaNaRoma.ts): o objetivo em cima, a
 * estrelinha dourada em cima de quem (ou do que) ainda precisa ser visto (igual ao mapa 2D), e, com tudo visto, a
 * bandeira na saída (ou o botão de seguir, quando a cena sai por botão). De noite, o escuro azul em volta.
 */
export default function HudDaCena({ ch, e, ro, s, conversando, projetorRef, onSeguir, rondas = {}, pegou = null, escondido = false }: { ch: CenaHistoria; e: EstadoCena; ro: Roma; s: EstadoRoma; conversando: boolean; projetorRef: MutableRefObject<Projetor | null>; onSeguir: () => void; rondas?: Record<string, EstadoRonda>; pegou?: string | null; escondido?: boolean }) {
  const { mundo, lugar } = ch;
  const aberta = saidaAberta(mundo, e);
  const p = projetorRef.current;
  // quem (ou o que) ainda precisa ser visto: a estrela em cima
  const estrelas = obrigatoriosDa(mundo)
    .filter((id) => !e.vistos.includes(id))
    .map((id) => {
      const at = s.pessoas[idNaCidade(id)];
      if (at) return { id, ponto: p?.(at.x, at.y, 2.55) ?? null };
      const c = ro.coisas.find((q) => q.id === idNaCidade(id));
      return { id, ponto: c && c.andar === s.andar ? p?.(c.x + 0.5, c.y + 0.5, 1.6) ?? null : null };
    });
  // a saída de andar (a escada das catacumbas): a bandeira em cima dela; fora da tela, a seta na borda
  const g = aberta && !e.fim && lugar.saida ? ro.passagens.find((q) => q.id === lugar.saida!.passagem) : undefined;
  const pe = g ? (g.a.andar === s.andar ? g.a : g.b.andar === s.andar ? g.b : null) : null;
  const naSaida = pe ? p?.(pe.x + 0.5, pe.y + 0.6, 1.9) ?? null : null;
  const dentroDaTela = naSaida && naSaida.x > 4 && naSaida.x < 96 && naSaida.y > 8 && naSaida.y < 92;
  const seta = naSaida && !dentroDaTela ? (() => {
    const dx = naSaida.x - 50;
    const dy = naSaida.y - 50;
    const k = Math.min(44 / Math.max(0.001, Math.abs(dx)), 40 / Math.max(0.001, Math.abs(dy)));
    return { x: 50 + dx * k, y: 50 + dy * k, angulo: (Math.atan2(dy, dx) * 180) / Math.PI };
  })() : null;
  const heroi = p?.(s.x, s.y - 0.6, 1) ?? { x: 50, y: 55 };
  // AS RONDAS (rondas.ts): o leque vermelho do olhar no chão (fora dele, dá para passar) e o "!" ou o "?" em cima
  const FRENTE = { cima: [0, -1], baixo: [0, 1], esq: [-1, 0], dir: [1, 0] } as const;
  const vivas = ro.pessoas
    .filter((q) => q.inimigo && q.andar === s.andar && rondas[q.id] && !rondas[q.id]!.vencida)
    .map((q) => {
      const r = rondas[q.id]!;
      const [fx, fy] = FRENTE[r.dir];
      const ponto = (dx: number, dy: number) => p?.(r.x + dx, r.y - 0.3 + dy, 0.04) ?? null;
      const leque = [ponto(0, 0), ponto(fx * 3 - fy * 1.3, fy * 3 + fx * 1.3), ponto(fx * 3 + fy * 1.3, fy * 3 - fx * 1.3)];
      // (perto demais da câmera, a conta do desenho estica: aí não desenha o leque)
      const naTela = leque.every((q) => q && q.x > -30 && q.x < 130 && q.y > -30 && q.y < 130);
      return { id: q.id, r, leque: naTela ? (leque as { x: number; y: number }[]) : null, cabeca: p?.(r.x, r.y, 2.2) ?? null };
    });
  return (
    <>
      {/* a noite dentro do prédio: só a luz em volta dele e das velas (o resto, azul-escuro) */}
      {lugar.noite && ehSala(s.andar) && (
        <div
          className="pointer-events-none absolute inset-0 z-[15]"
          style={{ background: `radial-gradient(circle at ${heroi.x}% ${heroi.y}%, transparent 0, transparent 14%, rgba(10,14,40,0.46) 32%, rgba(6,8,26,0.72) 60%)` }}
          aria-hidden
        />
      )}
      {/* o olhar das rondas: um leque vermelho no chão, na frente de cada uma */}
      {!conversando && vivas.some((v) => v.leque) && (
        <svg className="pointer-events-none absolute inset-0 z-[16] h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {vivas.map((v) =>
            v.leque ? <polygon key={`leque-${v.id}`} points={v.leque.map((q) => `${q.x},${q.y}`).join(' ')} fill={v.r.persegue !== undefined ? '#ff3a2a' : '#ff6a3a'} fillOpacity={v.r.persegue !== undefined ? 0.34 : 0.22} stroke="#ff8a5a" strokeOpacity={0.5} strokeWidth={0.25} /> : null,
          )}
        </svg>
      )}
      {!conversando && vivas.map((v) => {
        const emocao = pegou === v.id || v.r.persegue !== undefined ? 'bravo' : v.r.perdeu !== undefined && !v.r.andando ? 'pensando' : null;
        return emocao && v.cabeca ? (
          <span key={`emote-${v.id}`} className="emote-pula pointer-events-none absolute z-[22] block w-[3%] min-w-[16px] max-w-[30px]" style={{ left: `${v.cabeca.x}%`, top: `${v.cabeca.y}%`, translate: '-50% -100%' }} aria-hidden>
            <Emote emocao={emocao} />
          </span>
        ) : null;
      })}
      {/* escondido (parado, colado num móvel): a ronda não vê */}
      {escondido && vivas.length > 0 && !conversando && (
        <span className="pointer-events-none absolute z-[22] whitespace-nowrap rounded bg-black/70 px-1 font-pixel text-[6px] text-[#a8f0d8] sm:text-[8px]" style={{ left: `${heroi.x}%`, top: `${heroi.y - 9}%`, translate: '-50% -100%' }}>
          ESCONDIDO
        </span>
      )}
      {!conversando &&
        estrelas.map(({ id, ponto }) =>
          ponto && ponto.x > -5 && ponto.x < 105 && ponto.y > -5 && ponto.y < 105 ? (
            <span key={`estrela-${id}`} className="estrela-objetivo pointer-events-none absolute z-[21] block w-[2.2%] min-w-[12px] max-w-[22px]" style={{ left: `${ponto.x}%`, top: `${ponto.y}%`, translate: '-50% -100%' }} aria-hidden>
              <Icone nome="estrela" className="block w-full" />
            </span>
          ) : null,
        )}
      {!conversando && dentroDaTela && naSaida && (
        <span className="seta-pula pointer-events-none absolute z-[21] block w-[3%] min-w-[14px] max-w-[26px]" style={{ left: `${naSaida.x}%`, top: `${naSaida.y}%`, translate: '-50% -100%' }} aria-hidden>
          <Icone nome="bandeira" className="block w-full" />
        </span>
      )}
      {!conversando && seta && (
        <span className="seta-borda pointer-events-none absolute z-[450] block w-[5%] max-w-[2.2rem]" style={{ left: `${seta.x}%`, top: `${seta.y}%`, transform: `translate(-50%, -50%) rotate(${seta.angulo}deg)` }} aria-hidden>
          <Icone nome="dir" className="w-full" />
        </span>
      )}
      {/* O OBJETIVO, no meio de cima */}
      {!conversando && (
        <p className="objetivo-cidade objetivo-cena pointer-events-none absolute left-1/2 top-[2.5%] z-[480] flex max-w-[48%] -translate-x-1/2 items-center gap-1 rounded border-2 border-[#c8962a] bg-black/75 px-1.5 py-1 font-pixel text-[7px] leading-snug text-[#f4e2b4] sm:text-[9px]" aria-live="polite">
          <span className="block w-2.5 shrink-0 sm:w-3">
            <Icone nome={aberta ? 'bandeira' : 'estrela'} className="w-full" />
          </span>
          <span>{objetivoDaCena(mundo, lugar, e)}</span>
        </p>
      )}
      {/* a cena que sai por botão (FECHAR O LIVRO): com tudo visto, o botão de seguir (dá para continuar andando) */}
      {aberta && !lugar.saida && mundo.saida && !e.fim && !conversando && (
        <button
          type="button"
          onPointerDown={(ev) => ev.stopPropagation()}
          onClick={() => {
            desbloquear();
            onSeguir();
          }}
          className="botao-seguir pixel-box absolute left-1/2 top-[15%] z-[480] -translate-x-1/2 px-3 py-2 font-pixel text-[9px] text-[#f2c14e] sm:text-xs"
        >
          <span className="inline-flex items-center gap-1">
            {mundo.saida.rotulo} <Icone nome="dir" className="w-3 sm:w-4" />
          </span>
        </button>
      )}
    </>
  );
}
