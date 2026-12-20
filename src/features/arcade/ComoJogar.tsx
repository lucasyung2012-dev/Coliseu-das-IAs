import { useState } from 'react';
import { desbloquear, tocar } from '@/ui/som';
import Icone from '@/ui/pixel/Icones';
import { avisarMudancaRoma } from '@/game/dadosRoma';

/**
 * Tutorial em slides ("Como jogar"), pedido pelo Lucas para o Duelo e o Tribunal.
 * Abre sozinho na primeira vez de cada modo e depois pelo botão COMO JOGAR.
 * 20/12/2026 (árvore: "Texto demais"): cada passo mostra um desenho em pixel e uma frase curta; o texto
 * completo de antes fica no VER MAIS.
 */
export interface Slide {
  /** O nome do desenho em pixel (src/ui/pixel/Icones.tsx). */
  icone: string;
  titulo: string;
  /** A frase curta, que aparece sempre. */
  curto: string;
  /** O texto completo (atrás do VER MAIS). */
  texto: string;
}

const chave = (modo: string) => `coliseu.tutorial.${modo}`;

function jaViu(modo: string): boolean {
  try {
    return localStorage.getItem(chave(modo)) === '1';
  } catch {
    return false;
  }
}

function marcarVisto(modo: string) {
  try {
    localStorage.setItem(chave(modo), '1');
    avisarMudancaRoma();
  } catch {
    /* sem armazenamento: o tutorial só volta a abrir sozinho na próxima vez */
  }
}

/** Estado do tutorial: aberto na primeira vez do modo. */
export function useTutorial(modo: string) {
  const [aberto, setAberto] = useState(() => !jaViu(modo));
  return {
    aberto,
    abrir: () => {
      desbloquear();
      tocar('clique');
      setAberto(true);
    },
    fechar: () => {
      marcarVisto(modo);
      setAberto(false);
    },
  };
}

export function BotaoComoJogar({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="pixel-box pixel-hover px-2 py-1 font-pixel text-[8px] text-accent sm:text-[9px]">
      <span className="inline-flex items-center gap-1">
        <span className="block w-3" aria-hidden>
          <Icone nome="interrogacao" className="w-full" />
        </span>
        COMO JOGAR
      </span>
    </button>
  );
}

export default function ComoJogar({ titulo, slides, onFechar }: { titulo: string; slides: Slide[]; onFechar: () => void }) {
  const [i, setI] = useState(0);
  const [mais, setMais] = useState(false);
  const slide = slides[i]!;
  const ultimo = i === slides.length - 1;
  const ir = (n: number) => {
    desbloquear();
    tocar('selecionar');
    setI(n);
    setMais(false);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label={`Como jogar: ${titulo}`}>
      <div className="pixel-box flex max-h-full w-full max-w-md flex-col items-center gap-4 overflow-y-auto overscroll-contain bg-[rgb(var(--bg))] p-5 text-center">
        <div className="flex w-full items-center justify-between">
          <p className="font-pixel text-[9px] text-[rgb(242_193_78)]">COMO JOGAR · {titulo}</p>
          <button type="button" onClick={onFechar} className="font-pixel text-[8px] text-muted hover:text-accent">
            PULAR
          </button>
        </div>
        <div key={i} className="surgir flex flex-col items-center gap-3">
          <span className="block w-14 sm:w-16" aria-hidden>
            <Icone nome={slide.icone} className="w-full" />
          </span>
          <h2 className="font-pixel text-xs leading-relaxed text-accent sm:text-sm">{slide.titulo}</h2>
          <p className="text-base leading-snug">{slide.curto}</p>
          {mais ? (
            <p className="surgir text-sm leading-relaxed text-muted">{slide.texto}</p>
          ) : (
            <button type="button" onClick={() => setMais(true)} className="font-pixel text-[9px] text-[rgb(242_193_78)] underline-offset-2 hover:underline">
              VER MAIS
            </button>
          )}
        </div>
        <div className="flex gap-1.5" aria-label={`Passo ${i + 1} de ${slides.length}`}>
          {slides.map((_, n) => (
            <span key={n} className="h-2 w-2" style={{ background: n === i ? 'rgb(var(--accent))' : 'rgb(var(--line))' }} />
          ))}
        </div>
        <div className="flex gap-3">
          <button type="button" disabled={i === 0} onClick={() => ir(i - 1)} aria-label="Voltar" className="pixel-box pixel-hover px-3 py-2 font-pixel text-[10px] disabled:opacity-30">
            <span className="block w-3" aria-hidden>
              <Icone nome="esq" className="w-full" />
            </span>
          </button>
          {ultimo ? (
            <button
              type="button"
              autoFocus
              onClick={() => {
                desbloquear();
                tocar('start');
                onFechar();
              }}
              className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
            >
              ENTENDI!
            </button>
          ) : (
            <button type="button" autoFocus onClick={() => ir(i + 1)} className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent">
              PRÓXIMO
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export const TUTORIAL_DUELO: Slide[] = [
  { icone: 'torre', titulo: 'DERRUBE A TRIBUNA', curto: 'Leve suas tropas até a Tribuna do rival.', texto: 'Cada gladiador fica em cima da sua Tribuna (o palanque dos oradores de Roma). Toda tropa sua que chega na Tribuna do rival tira dela a força que tem. Derrubou: vitória na hora! Se ninguém derrubar, ganha quem tiver mais vida no fim da 2ª rodada (empate: Prorrogação).' },
  { icone: 'carta', titulo: 'SEU BARALHO', curto: '8 cartas. Cada uma custa gotas.', texto: 'São 16 cartas e você leva 8 (monte em SALA DO DUELO). Cada carta custa GOTAS: a ânfora ao lado das cartas enche de água sozinha. A próxima carta fica NA MANGA. Cada uma tem um jeito: a Frase rápida pressiona, a Analogia pula, a Piada faz rir, a Muralha segura… Quando duas tropas se encontram, elas lutam e a que sobrar segue em frente.' },
  { icone: 'mao', titulo: 'SEGURE PARA CARREGAR', curto: 'Segure a carta: tropa mais forte.', texto: 'Tocou rápido: tropa normal. Segure a carta até a barrinha encher: a tropa sai com +1 de força e brilhando, mas custa +1 gota. E o rival não espera!' },
  { icone: 'gladio', titulo: 'SEU GLADIADOR', curto: 'Toque nele para um golpe extra.', texto: 'Lá de cima da Tribuna, ele bate sozinho em toda tropa inimiga que entra no círculo de luz do chão (tira 1 de força). Toque nele para um golpe extra; depois ele precisa de 8 s para recarregar.' },
  { icone: 'relogio', titulo: 'RODADAS E PRORROGAÇÃO', curto: 'Duas rodadas. Mais vida vence.', texto: 'Duas rodadas de 1:30. A vida da Tribuna passa de uma rodada para a outra e, no fim, vence quem tiver mais vida. Se as duas Tribunas empatarem, vem a Prorrogação: 20 s em que as gotas dos dois enchem 25% mais rápido.' },
];

export const TUTORIAL_TRIBUNAL: Slide[] = [
  { icone: 'balanca', titulo: 'CONVENÇA O JÚRI', curto: 'Cinco jurados. Ganhe a maioria.', texto: 'Um dilema, dois lados: você (verde) contra o rival (vermelho). Cinco jurados decidem quem argumentou melhor em 3 tempos.' },
  { icone: 'peca', titulo: 'CADA CARTA TEM 2 TEMAS', curto: 'Cada jurado ama um tema.', texto: 'Lógica, Prova, Pessoas, Tradição, Viabilidade, Custo, Inovação, Imagem. Cada jurado ama um tema, gosta de outro e não gosta de um terceiro.' },
  { icone: 'polegar', titulo: 'LEIA OS JURADOS', curto: 'Escolha a carta que mais jurados aprovam.', texto: 'Na carta aparece o polegar para cima para quem vai gostar e para baixo para quem não vai. Escolha a carta que agrada mais jurados sem irritar os outros.' },
  { icone: 'relogio', titulo: '150 SEGUNDOS POR TEMPO', curto: 'O último tempo vale mais.', texto: 'Se o tempo acabar, o tribunal joga uma carta por você. O último tempo vale 1,5×: guarde uma carta boa para ele!' },
  { icone: 'especial', titulo: 'SUA HABILIDADE', curto: 'Use uma vez por partida.', texto: 'Cada IA tem uma habilidade que pode usar uma vez por partida. Use na hora certa para virar o jogo.' },
];
