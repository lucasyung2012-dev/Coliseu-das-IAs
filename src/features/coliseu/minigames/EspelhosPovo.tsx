import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import type { Fala, Falante, Lugar } from "@/game/historia/roteiro";
import {
  ABERTURA,
  ACHATA,
  ALCANCE,
  CENTRO,
  PALICADA,
  cansado,
  caminho,
  causa,
  novoJogo,
  podeMandar,
  passo,
  retomar,
  tempoDeBaixar,
  ultimo,
  type Coisa,
  type Jogo,
  type Pessoa,
  type Toque,
} from "@/game/historia/minigames/espelhospovo";
import Icone from "@/ui/pixel/Icones";
import { gradeGladiador } from "@/ui/pixel/sprites";
import { desbloquear } from "@/ui/som";
import { tocar } from "@/ui/somHistoria";
import { Falas, Palco } from "../Cenas";
import { usePausado } from "../Pausa";
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from "./PixelTreino";

/**
 * OS ESPELHOS DO POVO (novo em 03/12/2026). O Coliseu no eclipse, visto do alto: a arquibancada cheia de
 * gente com escudos, bandejas e panelas. A última luz do sol entra pela esquerda; toque nas pessoas,
 * uma depois da outra, para a luz dar a volta na arena até o grande espelho do meio (três voltas: a
 * paliçada gira duas vezes). Lógica em game/historia/minigames/espelhospovo.ts.
 *
 * Um <svg> só, em pixel, com o mundo de 320 x 180 inteiro à vista.
 */
const GRADE_HELIOS = gradeGladiador("gemini");
const PAL_HELIOS = paletaDe("gemini");
const ROUPAS = [
  "#c84a3a",
  "#3a7ac8",
  "#e8b84a",
  "#4a9a5a",
  "#9a5ac8",
  "#e87a3a",
];
const PELES = ["#f0c8a0", "#d8a070", "#a87048", "#7a4a2a"];
const CABELOS = ["#2a1a10", "#5a3a1a", "#8a5a2a", "#1a1a1a", "#c8a050"];

/** Um quadradinho do desenho de uma pessoa (x, y em pixels da pessoa, 1 px = 1.4 do mundo). */
const PX = 1.4;
/** A mãozinha apontando para cima (ensina o primeiro toque). */
const MAO = [
  "...KK....",
  "..KWWK...",
  "..KWWK...",
  "..KWWKKK.",
  "KKKWWWWWK",
  "KWKWWWWWK",
  "KWWWWWWWK",
  ".KWWWWWWK",
  "..KWWWWK.",
  "...KKKK..",
];

/** A coisa que a pessoa segura, em pixel, com o canto de cima à esquerda em (x, y). */
function CoisaPx({
  coisa,
  x,
  y,
  brilha,
}: {
  coisa: Coisa;
  x: number;
  y: number;
  brilha: boolean;
}) {
  const r = (
    dx: number,
    dy: number,
    w: number,
    h: number,
    cor: string,
    k: string,
  ) => (
    <rect
      key={k}
      x={x + dx * PX}
      y={y + dy * PX}
      width={w * PX}
      height={h * PX}
      fill={cor}
    />
  );
  const luz = brilha ? "#fffbe0" : null;
  switch (coisa) {
    case "escudo":
      return (
        <g>
          {r(1, 0, 4, 6, "#8a5a1a", "a")}
          {r(0, 1, 6, 4, "#8a5a1a", "b")}
          {r(1, 1, 4, 4, luz ?? "#e8b84a", "c")}
          {r(2, 2, 2, 2, luz ? "#ffffff" : "#c8902a", "d")}
        </g>
      );
    case "bandeja":
      return (
        <g>
          {r(0, 1, 7, 2, "#6a6a78", "a")}
          {r(1, 1, 5, 1, luz ?? "#d8d8e8", "b")}
        </g>
      );
    case "panela":
      return (
        <g>
          {r(0, 0, 4, 4, "#2a2a30", "a")}
          {r(1, 1, 2, 2, luz ?? "#8a8a98", "b")}
          {r(4, 1, 3, 1, "#5a3a1a", "c")}
        </g>
      );
    case "pao":
      return (
        <g>
          {r(0, 1, 5, 2, "#a8682a", "a")}
          {r(1, 1, 3, 1, "#d8a050", "b")}
        </g>
      );
    case "galinha":
      return (
        <g>
          {r(0, 1, 4, 3, "#f0f0f0", "a")}
          {r(3, 0, 2, 2, "#f0f0f0", "b")}
          {r(4, 0, 1, 1, "#d83a2a", "c")}
          {r(5, 1, 1, 1, "#f0a020", "d")}
        </g>
      );
    case "jarra":
      return (
        <g>
          {r(1, 0, 2, 1, "#8a3a1a", "a")}
          {r(0, 1, 4, 4, "#c8603a", "b")}
          {r(1, 2, 1, 2, "#e88a5a", "c")}
        </g>
      );
    case "crianca":
      return (
        <g>
          {r(1, 0, 3, 3, "#f0c8a0", "a")}
          {r(1, 0, 3, 1, "#5a3a1a", "b")}
          {r(0, 3, 5, 3, "#e8d84a", "c")}
        </g>
      );
    default:
      return null;
  }
}

/** Uma pessoa da arquibancada (7 x 10 px). Na corrente: o espelho erguido brilhando. */
const PessoaPx = memo(function PessoaPx({
  p,
  naCorrente,
  distraida,
  baixada,
  festa,
  aceso,
}: {
  p: Pessoa;
  naCorrente: boolean;
  distraida: boolean;
  baixada: boolean;
  festa: boolean;
  aceso: boolean;
}) {
  const x = p.x - 3.5 * PX;
  const y = p.y - 10 * PX;
  const r = (
    dx: number,
    dy: number,
    w: number,
    h: number,
    cor: string,
    k: string,
  ) => (
    <rect
      key={k}
      x={x + dx * PX}
      y={y + dy * PX}
      width={w * PX}
      height={h * PX}
      fill={cor}
    />
  );
  if (p.coisa === "guarda")
    return (
      <g>
        {r(2, 0, 3, 1, "#c83a2a", "pl")}
        {r(1, 1, 5, 3, "#8a8a98", "h")}
        {r(2, 3, 3, 1, "#f0c8a0", "f")}
        {r(1, 4, 5, 5, "#7a1a1a", "c")}
        {r(1, 4, 5, 1, "#c8a050", "b")}
        {r(6, 0, 1, 10, "#6a4a2a", "l")}
        {r(6, 0, 1, 1, "#c8c8d8", "lp")}
      </g>
    );
  const pele = PELES[(p.id * 7) % 4]!;
  const cabelo = CABELOS[(p.id * 3) % 5]!;
  const roupa = ROUPAS[p.cor]!;
  const ergue = (naCorrente && !baixada) || festa;
  const vira = distraida ? 1 : 0;
  return (
    <g opacity={baixada ? 0.55 : 1}>
      {/* cabeça (virada para o céu quando distraída) */}
      {r(2 + vira, 1, 3, 3, pele, "ca")}
      {r(2 + vira, 1, 3, 1, cabelo, "cb")}
      {/* corpo */}
      {r(1, 4, 5, 6, roupa, "co")}
      {r(1, 7, 5, 1, "#00000040", "ci")}
      {/* braços: erguidos segurando o espelho, ou na frente do peito */}
      {ergue ? (
        <>
          {r(0, 0, 1, 5, pele, "be")}
          {r(6, 0, 1, 5, pele, "bd")}
        </>
      ) : (
        <>
          {r(0, 5, 1, 3, pele, "be")}
          {r(6, 5, 1, 3, pele, "bd")}
        </>
      )}
      <CoisaPx
        coisa={p.coisa}
        x={ergue ? x - 0.5 * PX : x + 1 * PX}
        y={
          ergue
            ? y - (distraida ? 2 : 4) * PX + (distraida ? 2 * PX : 0)
            : y + 5 * PX
        }
        brilha={aceso}
      />
    </g>
  );
});

/** Uma linha de luz em pixel (quadradinhos em degrau). */
function LinhaLuz({
  de,
  ate,
  forte = 1,
  cor = "#fff2a0",
}: {
  de: { x: number; y: number };
  ate: { x: number; y: number };
  forte?: number;
  cor?: string;
}) {
  const dx = ate.x - de.x;
  const dy = ate.y - de.y;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
  const pts = Array.from(
    { length: n + 1 },
    (_, k) =>
      [
        Math.round(de.x + (dx * k) / n),
        Math.round(de.y + (dy * k) / n),
      ] as const,
  );
  return (
    <g>
      {pts.map(([x, y], k) => (
        <rect
          key={`b${k}`}
          x={x - 2}
          y={y - 2}
          width={4}
          height={4}
          fill="#ffd04a"
          opacity={0.2 * forte}
        />
      ))}
      {pts.map(([x, y], k) => (
        <rect
          key={k}
          x={x - 1}
          y={y - 1}
          width={2}
          height={2}
          fill={cor}
          opacity={forte}
        />
      ))}
    </g>
  );
}

/** Um anel em pixel (pontilhado) no chão: raio `r` no chão, achatado na tela. */
function AnelChao({
  x,
  y,
  r,
  cor,
  n = 40,
  tam = 2,
}: {
  x: number;
  y: number;
  r: number;
  cor: string;
  n?: number;
  tam?: number;
}) {
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const t = (k / n) * Math.PI * 2;
        return (
          <rect
            key={k}
            x={Math.round(x + Math.cos(t) * r) - tam / 2}
            y={Math.round(y + (Math.sin(t) * r) / ACHATA) - tam / 2}
            width={tam}
            height={tam}
            fill={cor}
          />
        );
      })}
    </g>
  );
}

/** Uma elipse cheia em pixel (faixas de 2 de altura). */
function ElipsePx({
  rx,
  ry,
  cor,
  cy = CENTRO.y,
  cx = CENTRO.x,
}: {
  rx: number;
  ry: number;
  cor: string;
  cx?: number;
  cy?: number;
}) {
  const out: ReactNode[] = [];
  for (let y = -ry; y < ry; y += 2) {
    const m = (y + 1) / ry;
    const w = rx * Math.sqrt(Math.max(0, 1 - m * m));
    out.push(
      <rect
        key={y}
        x={Math.round(cx - w)}
        y={Math.round(cy + y)}
        width={Math.round(w * 2)}
        height={2}
        fill={cor}
      />,
    );
  }
  return <g>{out}</g>;
}

/** A abertura da paliçada: dois postes com tocha nas pontas e um leque de luz pontilhado no chão, para fora. */
function Abertura({
  ang,
  t,
  forte,
}: {
  ang: number;
  t: number;
  forte: number;
}) {
  const pt = (a: number, r: number) => ({
    x: Math.round(CENTRO.x + Math.cos(a) * r),
    y: Math.round(CENTRO.y + (Math.sin(a) * r) / ACHATA),
  });
  const out: ReactNode[] = [];
  // o leque: fileiras de pontos entre a paliçada e a beira da arena, mais fortes no meio
  for (let r = PALICADA + 6; r < 112; r += 7) {
    const n = Math.max(3, Math.round((r * ABERTURA * 2) / 9));
    for (let k = 0; k <= n; k++) {
      const a = ang - ABERTURA * 0.92 + (ABERTURA * 1.84 * k) / n;
      const p = pt(a, r);
      const borda = k === 0 || k === n;
      const pisca = Math.floor(t * 3 - r / 14) % 3 === 0;
      out.push(
        <rect
          key={`${r}-${k}`}
          x={p.x - 1}
          y={p.y}
          width={2}
          height={borda ? 2 : 1}
          fill={borda ? "#ffe890" : "#ffd04a"}
          opacity={(borda ? 0.9 : pisca ? 0.7 : 0.4) * forte}
        />,
      );
    }
  }
  // os dois postes da porta, com tocha
  for (const lado of [-1, 1]) {
    const p = pt(ang + lado * ABERTURA, PALICADA);
    const chama = Math.floor(t * 8 + lado) % 2;
    out.push(
      <g key={`poste${lado}`}>
        <rect x={p.x - 2} y={p.y - 14} width={4} height={15} fill="#4a2e18" />
        <rect x={p.x - 2} y={p.y - 14} width={4} height={1} fill="#c8902a" />
        <rect x={p.x - 2} y={p.y - 19} width={4} height={4} fill="#ff8a2a" />
        <rect
          x={p.x - 1 + chama}
          y={p.y - 21}
          width={2}
          height={3}
          fill="#ffe080"
        />
      </g>,
    );
  }
  return <g>{out}</g>;
}

/** O Coliseu por fora e as arquibancadas (parado: desenhado uma vez). */
const Coliseu = memo(function Coliseu() {
  return (
    <g>
      <ElipsePx rx={168} ry={80} cor="#3a3038" />
      <ElipsePx rx={162} ry={76} cor="#6a5a50" />
      {/* os degraus da arquibancada */}
      {[154, 142, 130, 118].map((rx, k) => (
        <ElipsePx
          key={rx}
          rx={rx}
          ry={rx * 0.43 + 4}
          cor={k % 2 ? "#7a6a5c" : "#5e5048"}
        />
      ))}
      <ElipsePx rx={110} ry={44} cor="#3a2e28" />
      <ElipsePx rx={106} ry={42} cor="#c8a870" />
      {/* marcas na areia */}
      {Array.from({ length: 24 }, (_, k) => (
        <rect
          key={k}
          x={CENTRO.x - 90 + ((k * 37) % 180)}
          y={CENTRO.y - 30 + ((k * 23) % 60)}
          width={3}
          height={1}
          fill="#a88a58"
        />
      ))}
      {/* os arcos da muralha lá em cima */}
      {Array.from({ length: 15 }, (_, k) => {
        const t = Math.PI + ((k + 0.5) / 15) * Math.PI;
        const x = CENTRO.x + Math.cos(t) * 160;
        const y = CENTRO.y + Math.sin(t) * 74;
        return (
          <rect
            key={k}
            x={Math.round(x) - 3}
            y={Math.round(y) - 1}
            width={6}
            height={4}
            fill="#2a2028"
          />
        );
      })}
    </g>
  );
});

export function EspelhosPovo({
  lugar,
  antes,
  depois,
  onFim,
}: {
  lugar: Lugar;
  heroi?: Falante;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}) {
  const [etapa, setEtapa] = useState<
    "antes" | "jogo" | "venceu" | "perdeu" | "fim"
  >(antes?.length ? "antes" : "jogo");
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const ponto = useRef<Jogo | null>(null); // o ponto de controle (começo da volta)
  const toqueRef = useRef<Toque>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pausado = usePausado();

  useEffect(() => {
    if (etapa !== "jogo" || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, toqueRef.current, dt);
      toqueRef.current = null;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === "luz" || av.tipo === "voltou") tocar("reflexo");
        if (av.tipo === "errou") tocar("falha");
        if (av.tipo === "caiu") tocar("quebra");
        if (av.tipo === "meio") tocar("especial");
        if (av.tipo === "virou") {
          tocar("plateia");
          ponto.current = novo;
        }
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === "ganhou") {
        tocar("plateia");
        tocar("fanfarra");
        setEtapa("venceu");
        return;
      }
      if (novo.fim === "perdeu") {
        tocar("derrota");
        setEtapa("perdeu");
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const tocarEm = (ev: { clientX: number; clientY: number }) => {
    const el = svg.current;
    const m = el?.getScreenCTM?.();
    if (!el || !m) return;
    const pt = el.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const q = pt.matrixTransform(m.inverse());
    const py = q.y + 5; // o meio do corpo fica um pouco acima dos pés
    const j = jogoRef.current;
    // no celular o dedo cobre duas ou três pessoas: entre as que estão perto do dedo, vale primeiro quem
    // está baixando o espelho, depois quem pode receber a luz agora, e só então a mais perto
    let melhor: Toque = null;
    let dm = Infinity;
    for (const p of j.pessoas) {
      const d = Math.hypot(p.x - q.x, p.y - py);
      if (d > 16) continue;
      const bonus =
        j.distraidos[p.id] !== undefined
          ? 12
          : !j.noMeio &&
              !j.corrente.includes(p.id) &&
              podeMandar(j, ultimo(j), p.id) === "ok"
            ? 6
            : 0;
      if (d - bonus < dm) {
        dm = d - bonus;
        melhor = p.id;
      }
    }
    const dMeio = Math.hypot(CENTRO.x - q.x, CENTRO.y - 6 - q.y);
    const distraidoPerto =
      typeof melhor === "number" && j.distraidos[melhor] !== undefined;
    if (dMeio < 16 && !distraidoPerto && dMeio < dm + 4) melhor = "meio";
    if (melhor !== null) {
      desbloquear();
      toqueRef.current = melhor;
    }
  };

  const j = jogo;
  const jogando = etapa === "jogo";
  const venceu = etapa === "venceu";
  const u = j.pessoas[ultimo(j)]!;
  const sol = { x: 18, y: 34 };
  const corrente = new Set(j.corrente);
  const recente = (tipo: string, s: number) =>
    j.avisos.some((a) => a.tipo === tipo && j.t - a.t < s);
  // a mãozinha só ensina o primeiro toque
  const dica =
    jogando && j.etapa === 0 && j.corrente.length === 1 && j.t > 1.2
      ? caminho(j, ultimo(j))?.[0]
      : undefined;
  const escuro = 0.15 + j.eclipse * 0.45;
  const brilhoMeio = j.carga;
  // as estacas da paliçada (com a abertura)
  const estacas = Array.from(
    { length: 40 },
    (_, k) => (k / 40) * Math.PI * 2,
  ).filter(
    (t) =>
      Math.abs(Math.atan2(Math.sin(t - j.abertura), Math.cos(t - j.abertura))) >
      ABERTURA,
  );
  const virou = recente("virou", 1.2);

  return (
    <div className="flex flex-col gap-2">
      {etapa !== "antes" && etapa !== "fim" && (
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            A LUZ ATÉ O MEIO
            <span
              className="inline-flex gap-1"
              aria-label={`Volta ${j.etapa + 1} de 3`}
            >
              {[0, 1, 2].map((k) => (
                <span
                  key={k}
                  className="inline-block h-2 w-3"
                  style={{
                    background:
                      k < j.etapa || venceu
                        ? "#ffe080"
                        : k === j.etapa
                          ? "#c8902a"
                          : "#3a3030",
                  }}
                />
              ))}
            </span>
          </p>
          <span className="flex items-center gap-1" aria-hidden>
            <Icone nome="eclipse" className="w-3.5" />
            <span className="relative inline-block h-2 w-12 bg-black/60 sm:w-16">
              <span
                className="absolute inset-y-0 right-0 bg-[#ffd04a]"
                style={{ width: `${(1 - j.eclipse) * 100}%` }}
              />
            </span>
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={recente("caiu", 0.5) ? "tremer" : ""}>
        {etapa === "antes" && antes && (
          <Falas falas={antes} onFim={() => setEtapa("jogo")} />
        )}
        {(jogando || venceu || etapa === "perdeu") && (
          <div
            className="absolute inset-0 z-[5] overflow-hidden bg-[#0a0814]"
            style={{ touchAction: "none", containerType: "size" }}
            onPointerDown={(ev) => {
              if (!jogando) return;
              ev.preventDefault();
              tocarEm(ev);
            }}
          >
            <svg
              ref={svg}
              viewBox="0 0 320 180"
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 h-full w-full"
              shapeRendering="crispEdges"
              aria-hidden
            >
              {/* o céu do eclipse */}
              <rect
                x={-400}
                y={-200}
                width={1120}
                height={600}
                fill="#0c0a1c"
              />
              {Array.from({ length: 50 }, (_, k) => {
                const h = Math.imul(k + 7, 2654435761) >>> 0;
                return (
                  <rect
                    key={k}
                    x={-60 + (h % 440)}
                    y={(h >>> 10) % 60}
                    width={1}
                    height={1}
                    fill="#c8c8ff"
                    opacity={0.3 + j.eclipse * 0.6}
                  />
                );
              })}
              {/* o sol e a lua chegando por cima dele (o tempo) */}
              <g>
                <ElipsePx cx={sol.x} cy={sol.y} rx={12} ry={12} cor="#ffd04a" />
                <ElipsePx cx={sol.x} cy={sol.y} rx={9} ry={9} cor="#fff6c0" />
                <ElipsePx
                  cx={sol.x + 24 * (1 - j.eclipse)}
                  cy={sol.y}
                  rx={11}
                  ry={11}
                  cor="#14101e"
                />
              </g>
              <Coliseu />
              {/* a tribuna do Censor: o toldo vermelho em cima dos guardas (desenhado antes das pessoas) */}
              {(() => {
                const gs = j.pessoas.filter(
                  (p) => p.coisa === "guarda" && p.fila === 0,
                );
                if (!gs.length) return null;
                const x0 = Math.min(...gs.map((p) => p.x)) - 8;
                const x1 = Math.max(...gs.map((p) => p.x)) + 8;
                const emCima = gs[0]!.y < CENTRO.y;
                // em cima: o toldo por cima dos guardas; embaixo: a faixa vermelha na mureta, na frente deles
                const y = emCima
                  ? Math.min(...gs.map((p) => p.y)) - 24
                  : Math.max(...gs.map((p) => p.y)) + 4;
                return (
                  <g>
                    <rect
                      x={x0}
                      y={y}
                      width={x1 - x0}
                      height={5}
                      fill="#a82a2a"
                    />
                    {Array.from(
                      { length: Math.floor((x1 - x0) / 6) },
                      (_, k) => (
                        <rect
                          key={k}
                          x={x0 + k * 6}
                          y={y + 5}
                          width={3}
                          height={2}
                          fill="#a82a2a"
                        />
                      ),
                    )}
                    <rect
                      x={x0}
                      y={y}
                      width={x1 - x0}
                      height={1}
                      fill="#e8b84a"
                    />
                  </g>
                );
              })()}
              {/* a paliçada e o grande espelho do meio */}
              {estacas.map((t, k) => {
                const x = CENTRO.x + Math.cos(t) * PALICADA;
                const y = CENTRO.y + (Math.sin(t) * PALICADA) / ACHATA;
                return (
                  <g key={k}>
                    <rect
                      x={Math.round(x) - 1.5}
                      y={Math.round(y) - 7}
                      width={3}
                      height={8}
                      fill={virou ? "#e8a84a" : "#6a4426"}
                    />
                    <rect
                      x={Math.round(x) - 1.5}
                      y={Math.round(y) - 8}
                      width={3}
                      height={1}
                      fill="#a87040"
                    />
                  </g>
                );
              })}
              <rect
                x={CENTRO.x - 1}
                y={CENTRO.y - 4}
                width={3}
                height={8}
                fill="#4a3a2a"
              />
              <ElipsePx
                cx={CENTRO.x}
                cy={CENTRO.y - 8}
                rx={9}
                ry={8}
                cor="#6a4a1a"
              />
              <ElipsePx
                cx={CENTRO.x}
                cy={CENTRO.y - 8}
                rx={7}
                ry={6}
                cor={brilhoMeio > 0 || j.noMeio ? "#ffe890" : "#c8902a"}
              />
              {/* o quanto o grande espelho já encheu (de baixo para cima) */}
              <rect
                x={CENTRO.x - 7}
                y={CENTRO.y - 2 - 12 * brilhoMeio}
                width={14}
                height={12 * brilhoMeio}
                fill="#fffbe0"
                opacity={0.85}
              />
              {/* o Helios na arena, olhando */}
              <SpriteG
                grade={GRADE_HELIOS}
                paleta={PAL_HELIOS}
                x={CENTRO.x - 72}
                y={CENTRO.y - 20}
                escala={0.42}
              />
              {/* o alcance de quem está com a luz */}
              {jogando && !j.noMeio && (
                <AnelChao
                  x={u.x}
                  y={u.y - 6}
                  r={ALCANCE[u.coisa]}
                  cor="#ffe08a"
                  n={56}
                />
              )}
              {/* as pessoas: a fila de trás primeiro */}
              {j.pessoas.map((p) => (
                <PessoaPx
                  key={p.id}
                  p={p}
                  naCorrente={corrente.has(p.id)}
                  distraida={j.distraidos[p.id] !== undefined}
                  baixada={cansado(j, p.id)}
                  festa={venceu}
                  aceso={corrente.has(p.id) || venceu}
                />
              ))}
              {/* quem está baixando o espelho: um quadrado vermelho piscando em volta, que fecha com o tempo */}
              {Object.entries(j.distraidos).map(([id, t]) => {
                const p = j.pessoas[+id]!;
                const f = 1 - t / tempoDeBaixar(j);
                const w = 10 + f * 8;
                const on = Math.floor(j.t * 8) % 2 === 0;
                return (
                  <g key={id} opacity={on ? 1 : 0.5}>
                    <rect
                      x={p.x - w / 2}
                      y={p.y - 18 - f * 3}
                      width={w}
                      height={2}
                      fill="#ff4a3a"
                    />
                    <rect
                      x={p.x - w / 2}
                      y={p.y + 1}
                      width={w}
                      height={2}
                      fill="#ff4a3a"
                    />
                    <rect
                      x={p.x - w / 2}
                      y={p.y - 18 - f * 3}
                      width={2}
                      height={19 + f * 3}
                      fill="#ff4a3a"
                    />
                    <rect
                      x={p.x + w / 2 - 2}
                      y={p.y - 18 - f * 3}
                      width={2}
                      height={19 + f * 3}
                      fill="#ff4a3a"
                    />
                  </g>
                );
              })}
              {/* a luz: do sol para o primeiro, de um para o outro, e para o meio */}
              <LinhaLuz
                de={sol}
                ate={{
                  x: j.pessoas[j.corrente[0]!]!.x,
                  y: j.pessoas[j.corrente[0]!]!.y - 16,
                }}
                forte={1 - j.eclipse * 0.6}
              />
              {j.corrente.slice(1).map((id, k) => {
                const a = j.pessoas[j.corrente[k]!]!;
                const b = j.pessoas[id]!;
                return (
                  <LinhaLuz
                    key={id}
                    de={{ x: a.x, y: a.y - 16 }}
                    ate={{ x: b.x, y: b.y - 16 }}
                    forte={j.distraidos[id] !== undefined ? 0.5 : 1}
                  />
                );
              })}
              {j.noMeio && (
                <LinhaLuz
                  de={{ x: u.x, y: u.y - 16 }}
                  ate={{ x: CENTRO.x, y: CENTRO.y - 8 }}
                />
              )}
              {/* toque errado: a luz se perde (vai e some) */}
              {j.erro && jogando && (
                <g opacity={1 - (j.t - j.erro.t) / 0.7}>
                  <LinhaLuz
                    de={{
                      x: j.pessoas[j.erro.de]!.x,
                      y: j.pessoas[j.erro.de]!.y - 16,
                    }}
                    ate={{ x: j.erro.para.x, y: j.erro.para.y - 12 }}
                    cor="#ff8a5a"
                  />
                  {[0, 1, 2, 3].map((q) => (
                    <rect
                      key={q}
                      x={j.erro!.para.x + [-7, 5, -1, -1][q]!}
                      y={j.erro!.para.y - 12 + [-1, -1, -7, 5][q]!}
                      width={3}
                      height={3}
                      fill="#ff8a5a"
                    />
                  ))}
                </g>
              )}
              {/* a mãozinha ensina o primeiro toque */}
              {dica !== undefined && (
                <g className="piscar">
                  <SpriteG
                    grade={MAO}
                    paleta={{ K: "#140c22", W: "#ffffff", P: "#f0c8a0" }}
                    x={j.pessoas[dica]!.x - 2}
                    y={j.pessoas[dica]!.y - 2}
                    escala={1.3}
                  />
                </g>
              )}
              {/* a escuridão do eclipse (menos onde está a luz) */}
              <rect
                x={-400}
                y={-200}
                width={1120}
                height={600}
                fill="#06040e"
                opacity={venceu ? 0 : escuro}
              />
              {venceu && (
                <rect
                  x={-400}
                  y={-200}
                  width={1120}
                  height={600}
                  fill="#ffe890"
                  opacity={0.25}
                />
              )}
              {/* a abertura da paliçada (por cima do escuro): um leque de luz no chão até a arquibancada; quem
                  está nele, com escudo, acerta o meio */}
              {!venceu && (
                <Abertura ang={j.abertura} t={j.t} forte={virou ? 1 : 0.8} />
              )}
              {/* a luz brilha por cima da escuridão */}
              {!venceu &&
                j.corrente.map((id) => {
                  const p = j.pessoas[id]!;
                  return (
                    <rect
                      key={id}
                      x={p.x - 5}
                      y={p.y - 20}
                      width={10}
                      height={6}
                      fill="#fffbe0"
                      opacity={0.35}
                    />
                  );
                })}
            </svg>
            {virou && jogando && (
              <p className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 bg-black/70 px-2 py-1 font-pixel text-[10px] text-[#ffe080] sm:text-sm">
                A PALIÇADA GIROU!
              </p>
            )}
            {venceu && (
              <VitoriaTreino
                titulo="LUZ NA ARENA!"
                ms={1700}
                onFim={() => setEtapa("fim")}
              />
            )}
            {etapa === "perdeu" && (
              <DerrotaTreino
                titulo={
                  {
                    erro: "A LUZ SE PERDEU",
                    caiu: "A CORRENTE QUEBROU",
                    lento: "O ECLIPSE FECHOU",
                  }[causa(j)]
                }
                linha={
                  {
                    erro: "SÓ QUEM TEM ESPELHO, DENTRO DO ANEL DE LUZ.",
                    caiu: "QUEM PISCA EM VERMELHO: TOQUE NELE.",
                    lento: "UM ESCUDO NA ABERTURA ACERTA O MEIO.",
                  }[causa(j)]
                }
                desenho={
                  {
                    erro: <DicaAlcance />,
                    caiu: <DicaCorrente />,
                    lento: <DicaAbertura />,
                  }[causa(j)]
                }
                onDeNovo={() => {
                  const nj = ponto.current
                    ? retomar(ponto.current)
                    : novoJogo();
                  jogoRef.current = nj;
                  setJogo(nj);
                  setEtapa("jogo");
                }}
              />
            )}
          </div>
        )}
        {etapa === "fim" && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}

/** A dica do toque errado: o anel de luz de quem está com ela; dentro dele, um espelho (sim); fora, ou sem espelho (não). */
function DicaAlcance() {
  const de: Pessoa = {
    id: 1,
    fila: 0,
    ang: 0,
    x: 58,
    y: 38,
    coisa: "bandeja",
    cor: 1,
  };
  const sim: Pessoa = {
    id: 2,
    fila: 0,
    ang: 0,
    x: 84,
    y: 38,
    coisa: "panela",
    cor: 3,
  };
  const pao: Pessoa = {
    id: 3,
    fila: 0,
    ang: 0,
    x: 32,
    y: 38,
    coisa: "galinha",
    cor: 4,
  };
  const longe: Pessoa = {
    id: 4,
    fila: 0,
    ang: 0,
    x: 118,
    y: 38,
    coisa: "escudo",
    cor: 2,
  };
  const nao = (x: number, y: number) => (
    <g>
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
        <g key={k}>
          <rect x={x + k} y={y + k} width={2} height={2} fill="#ff4a3a" />
          <rect x={x + k} y={y - k} width={2} height={2} fill="#ff4a3a" />
        </g>
      ))}
    </g>
  );
  return (
    <svg
      viewBox="0 0 128 52"
      className="block h-[30cqh] w-auto"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={128} height={52} fill="#1a1424" />
      <rect y={40} width={128} height={12} fill="#c8a870" />
      <AnelChao x={58} y={34} r={44} cor="#ffe08a" n={44} />
      <LinhaLuz de={{ x: 58, y: 22 }} ate={{ x: 84, y: 22 }} />
      {[de, sim, pao, longe].map((p) => (
        <PessoaPx
          key={p.id}
          p={p}
          naCorrente={p.id <= 2}
          distraida={false}
          baixada={false}
          festa={false}
          aceso={p.id <= 2}
        />
      ))}
      {nao(32, 12)}
      {nao(118, 12)}
    </svg>
  );
}

/** A dica da demora: a paliçada com a abertura, um escudo de frente para ela, a luz passando até o meio. */
function DicaAbertura() {
  const esc: Pessoa = {
    id: 1,
    fila: 1,
    ang: 0,
    x: 16,
    y: 40,
    coisa: "escudo",
    cor: 3,
  };
  return (
    <svg
      viewBox="0 0 112 52"
      className="block h-[30cqh] w-auto"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={112} height={52} fill="#1a1424" />
      <rect y={34} width={112} height={18} fill="#c8a870" />
      {[46, 52, 58, 82, 88, 94, 100].map((x) => (
        <rect
          key={x}
          x={x}
          y={26 + (x > 70 ? 0 : 2)}
          width={3}
          height={12}
          fill="#6a4426"
        />
      ))}
      {[62, 76].map((x) => (
        <g key={x}>
          <rect x={x} y={22} width={4} height={16} fill="#4a2e18" />
          <rect x={x} y={18} width={4} height={4} fill="#ff8a2a" />
          <rect x={x + 1} y={16} width={2} height={2} fill="#ffe080" />
        </g>
      ))}
      <rect x={68} y={16} width={2} height={20} fill="#4a3a2a" />
      <ElipsePx cx={69} cy={12} rx={7} ry={6} cor="#6a4a1a" />
      <ElipsePx cx={69} cy={12} rx={5} ry={4} cor="#ffe890" />
      <LinhaLuz de={{ x: 16, y: 24 }} ate={{ x: 66, y: 13 }} />
      <PessoaPx
        p={esc}
        naCorrente
        distraida={false}
        baixada={false}
        festa={false}
        aceso
      />
    </svg>
  );
}

/** A dica da derrota: três pessoas com espelhos erguidos, a luz passando entre elas até o espelho do meio. */
function DicaCorrente() {
  const gente: Pessoa[] = [
    { id: 1, fila: 0, ang: 0, x: 14, y: 30, coisa: "bandeja", cor: 1 },
    { id: 2, fila: 0, ang: 0, x: 40, y: 22, coisa: "panela", cor: 2 },
    { id: 3, fila: 1, ang: 0, x: 66, y: 30, coisa: "escudo", cor: 3 },
  ];
  return (
    <svg
      viewBox="0 0 110 50"
      className="block h-[30cqh] w-auto"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={110} height={50} fill="#1a1424" />
      <rect y={36} width={110} height={14} fill="#c8a870" />
      <LinhaLuz de={{ x: 14, y: 14 }} ate={{ x: 40, y: 6 }} />
      <LinhaLuz de={{ x: 40, y: 6 }} ate={{ x: 66, y: 14 }} />
      <LinhaLuz de={{ x: 66, y: 14 }} ate={{ x: 94, y: 30 }} />
      {gente.map((p) => (
        <PessoaPx
          key={p.id}
          p={p}
          naCorrente
          distraida={p.id === 2}
          baixada={false}
          festa={false}
          aceso
        />
      ))}
      <rect x={33} y={4} width={14} height={2} fill="#ff4a3a" />
      <rect x={33} y={24} width={14} height={2} fill="#ff4a3a" />
      <rect x={33} y={4} width={2} height={22} fill="#ff4a3a" />
      <rect x={45} y={4} width={2} height={22} fill="#ff4a3a" />
      <rect x={93} y={30} width={2} height={10} fill="#4a3a2a" />
      <ElipsePx cx={94} cy={30} rx={7} ry={6} cor="#6a4a1a" />
      <ElipsePx cx={94} cy={30} rx={5} ry={4} cor="#ffe890" />
    </svg>
  );
}
