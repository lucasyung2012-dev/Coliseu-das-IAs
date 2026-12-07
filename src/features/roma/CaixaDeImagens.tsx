import { useEffect, useRef, useState } from 'react';
import type { EstadoLuta } from '@/game/historia/luta';
import { INIMIGOS } from '@/game/historia/inimigos';
import type { Heroi } from '@/game/roma/romaNova';
import type { VitoriasLudus } from '@/game/roma/vitoriasLudus';
import { tocar } from '@/ui/somHistoria';
import { SpriteInimigo } from '../coliseu/Luta';
import { GladiadorVestido } from '../coliseu/PecaVestida';

/**
 * A CAIXA DE IMAGENS (07/12/2026, ideia aprovada pelo Lucas: "estranho, misterioso"). Uma caixa de
 * madeira com vidro verde na Casa dos Bonecos de Corda. Ninguém sabe quem fez. Ligada, ela chia e mostra,
 * canal por canal, as lutas que o gladiador já venceu (como se alguém estivesse olhando). O último canal
 * mostra um dia que ainda não aconteceu. As legendas são RASCUNHO para o Lucas reescrever.
 */

const NOME_HEROI: Record<Heroi, string> = { cassius: 'CASSIUS', octavius: 'OCTAVIUS', helios: 'HELIOS' };

/** O chiado: pontinhos cinza sorteados em toda tela (desenhado num canvas pequeno, esticado). */
function Chiado({ forte }: { forte: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    let vivo = true;
    const img = g.createImageData(c.width, c.height);
    const passo = () => {
      if (!vivo) return;
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v * 0.7;
        img.data[i + 1] = v;
        img.data[i + 2] = v * 0.8;
        img.data[i + 3] = 255 * forte;
      }
      g.putImageData(img, 0, 0);
      requestAnimationFrame(passo);
    };
    passo();
    return () => {
      vivo = false;
    };
  }, [forte]);
  return <canvas ref={ref} width={96} height={64} className="pointer-events-none absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} aria-hidden />;
}

interface Canal {
  legenda: string;
  chefe?: string;
  estranho?: boolean;
}

export default function CaixaDeImagens({ vitorias, heroi, onFechar }: { vitorias: VitoriasLudus | null; heroi: Heroi; onFechar: () => void }) {
  const vencidos = vitorias?.vencidos ?? [];
  const canais: Canal[] = [
    ...vencidos.map((id, k) => ({
      chefe: id,
      legenda: `${NOME_HEROI[heroi]} CONTRA ${(INIMIGOS[id]?.nome ?? id).toUpperCase()}. ${vitorias?.notas[id] ? `A PLATEIA DEU ${vitorias.notas[id]}.` : ''} ${['ALGUÉM ESTAVA OLHANDO.', 'QUEM GUARDOU ISSO?', 'A CAIXA LEMBRA DE TUDO.', 'ELA NÃO DEVIA SABER DISSO.'][k % 4]}`,
    })),
    vencidos.length
      ? { estranho: true, legenda: 'UM DIA QUE AINDA NÃO ACONTECEU. TRÊS ESTRELAS NO CÉU, E ALGUÉM ESPERANDO NA ARENA VAZIA.' }
      : { legenda: 'SÓ CHIADO. A CAIXA ESPERA ALGUMA COISA ACONTECER COM VOCÊ.' },
  ];
  const [canal, setCanal] = useState(0);
  const [chiando, setChiando] = useState(true);
  const [tremida, setTremida] = useState(0);

  // ligar e trocar de canal: chiado por um tempinho antes da imagem aparecer
  useEffect(() => {
    tocar('chiado');
    setChiando(true);
    const t = setTimeout(() => setChiando(false), 700);
    return () => clearTimeout(t);
  }, [canal]);
  // a imagem treme de vez em quando (como se o sinal falhasse)
  useEffect(() => {
    const t = setInterval(() => setTremida(Math.random() < 0.25 ? (Math.random() - 0.5) * 6 : 0), 300);
    return () => clearInterval(t);
  }, []);

  const c = canais[canal % canais.length]!;
  const girar = (d: number) => {
    tocar('clique');
    setCanal((k) => (k + d + canais.length) % canais.length);
  };

  return (
    <div className="fixed inset-0 z-[600] flex flex-col items-center justify-center gap-2 p-2" style={{ background: 'radial-gradient(ellipse at 50% 40%, #1e2a22 0%, #0a0c0a 70%)' }} role="dialog" aria-label="Caixa de imagens">
      <div className="flex w-full max-w-[620px] items-center justify-between">
        <p className="font-pixel text-[10px] text-[#8ad0aa] lg:text-[13px]">A CAIXA DE IMAGENS</p>
        <button type="button" onClick={() => { tocar('clique'); onFechar(); }} className="border-2 border-[#c8962a] bg-black/60 px-3 py-1 font-pixel text-[9px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:text-[11px]">
          DESLIGAR
        </button>
      </div>
      {/* a caixa: madeira, o vidro verde e os dois botões de latão */}
      <div className="flex min-h-0 w-full max-w-[620px] flex-1 items-stretch gap-2 border-4 border-[#2a1a10] bg-[#5a3a24] p-2" style={{ boxShadow: 'inset 0 0 0 3px #7a5434, 6px 6px 0 #000' }}>
        <div className="relative flex-1 overflow-hidden border-4 border-[#1a1008] bg-[#0e1a14]" style={{ borderRadius: '18px / 14px' }}>
          {!chiando && (
            <div className="absolute inset-0 flex items-end justify-center gap-[12%] pb-[14%]" style={{ transform: `translateX(${tremida}px)`, filter: 'sepia(0.6) hue-rotate(70deg) saturate(1.4) brightness(0.9) contrast(1.1)' }}>
              {c.chefe && (
                <>
                  <div className="w-[22%]">
                    <GladiadorVestido quem={heroi} />
                  </div>
                  <div className="w-[30%]">
                    <SpriteInimigo e={{ def: { id: c.chefe }, inimigo: { estado: 'parado', fase: 0 } } as unknown as EstadoLuta} />
                  </div>
                </>
              )}
              {c.estranho && (
                <div className="relative h-full w-full">
                  {[[30, 22], [50, 14], [70, 22]].map(([x, y], k) => (
                    <span key={k} className="brilho-curioso absolute block h-[8px] w-[8px] bg-[#e8fff0]" style={{ left: `${x}%`, top: `${y}%`, transform: 'rotate(45deg)', animationDelay: `${k * 0.3}s` }} />
                  ))}
                  {/* a arena vazia e alguém de costas, pequenininho */}
                  <div className="absolute bottom-[8%] left-[10%] right-[10%] h-[22%] rounded-[50%] border-t-4 border-[#3a5a46] bg-[#1a2a20]" />
                  <div className="absolute bottom-[22%] left-1/2 h-[14%] w-[3%] -translate-x-1/2 bg-[#0a0f0c]" />
                  <div className="absolute bottom-[35%] left-1/2 h-[4%] w-[3%] -translate-x-1/2 rounded-full bg-[#0a0f0c]" />
                </div>
              )}
            </div>
          )}
          {/* as linhas do vidro e o chiado */}
          <Chiado forte={chiando ? 1 : c.chefe || c.estranho ? 0.12 : 0.6} />
          <div className="pointer-events-none absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0 2px, transparent 2px 4px)' }} />
          <div className="pointer-events-none absolute inset-0" style={{ boxShadow: 'inset 0 0 40px 12px rgba(0,0,0,0.75)' }} />
          <p className="absolute left-2 top-1 font-pixel text-[8px] text-[#8ad0aa]/80">CANAL {canal + 1}</p>
        </div>
        <div className="flex w-[60px] flex-col items-center justify-center gap-3 lg:w-[80px]">
          {[[-1, 'VOLTA'], [1, 'GIRA']].map(([d, nome]) => (
            <button key={nome} type="button" onClick={() => girar(d as number)} className="flex flex-col items-center gap-1 font-pixel text-[7px] text-[#f4e2b4] lg:text-[9px]">
              <span className="block h-10 w-10 rounded-full border-4 border-[#7a5418] bg-[#d8a838] lg:h-12 lg:w-12" style={{ boxShadow: 'inset -3px -3px 0 #a87a20, 2px 2px 0 #000', transform: `rotate(${canal * (d as number) * 40}deg)` }}>
                <span className="mx-auto mt-1 block h-3 w-1 bg-[#5a3a10]" />
              </span>
              {nome}
            </button>
          ))}
          <span className="block h-2 w-2 rounded-full bg-[#ff5a3a]" style={{ boxShadow: '0 0 6px #ff5a3a' }} aria-hidden />
        </div>
      </div>
      <div className="flex min-h-[40px] w-full max-w-[620px] shrink-0 items-center border-2 border-[#3a6a4a] bg-black/70 p-2 font-pixel text-[8px] leading-relaxed text-[#cfe8d8] lg:text-[10px]">
        {chiando ? '...' : c.legenda}
      </div>
    </div>
  );
}
