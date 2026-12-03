import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Fala, Falante, Lugar } from "@/game/historia/roteiro";
import {
  CHAO,
  MARCAS,
  PAREDES,
  RODA,
  luaCoberta,
  luz,
  novoJogo,
  passo,
  pontas,
  posLua,
  type Caixa,
  type Entrada,
  type Jogo,
  type Parte,
  type Ponto,
} from "@/game/historia/minigames/rodasol";
import Icone from "@/ui/pixel/Icones";
import { LUMEN, PALETA_LUMEN } from "@/ui/pixel/historia5";
import { gradeGladiador } from "@/ui/pixel/sprites";
import { desbloquear } from "@/ui/som";
import { tocar } from "@/ui/somHistoria";
import { Falas, Palco } from "../Cenas";
import { usePausado } from "../Pausa";
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from "./PixelTreino";

/**
 * A RODA DE SOL (novo em 03/12/2026; de noite, com o luar, desde a rodada 4). A lua anda pelo céu e o
 * Helios mira dois espelhos ao vivo (o grande do chão e o do alto do pilar) para manter a luz nos baldes
 * da roda; a roda gira e a comporta sobe, marca por marca (uma por parte da noite, com ponto de volta).
 * Arraste para girar o espelho (o mais perto de onde o dedo encostou). Lógica em
 * game/historia/minigames/rodasol.ts.
 *
 * Um <svg> só, em pixel, com o mundo de 320 x 180 inteiro à vista (o que sobra nas bordas é mais céu e
 * mais chão).
 */
const GRADE_HELIOS = gradeGladiador("gemini");
const PAL_HELIOS = paletaDe("gemini");
/** A lua cheia em pixel (com as manchas). */
const LUA = [
  "...WWWW...",
  "..WWWWWW..",
  ".WWWMWWWW.",
  "WWWMMWWWWW",
  "WWWWWWWMWW",
  "WMWWWWWMMW",
  "WMMWWWWWWW",
  ".WWWWMWWW.",
  "..WWWWWW..",
  "...WWWW...",
];
const NUVEM = [
  ".....CCCC.......",
  "...CCCCCCCC.CC..",
  ".CCCCCCCCCCCCCC.",
  "CCCCCCCCCCCCCCCC",
  "DDDDDDDDDDDDDDDD",
  ".DDDDDDDDDDDDDD.",
];
const GRAU = Math.PI / 180;
const [ARCO, COLUNA, PILAR, PEDRAS, LAJE] = PAREDES as [
  Caixa,
  Caixa,
  Caixa,
  Caixa,
  Caixa,
];
void PEDRAS;
/** As estrelas (fixas no céu da noite). */
const ESTRELAS = Array.from({ length: 46 }, (_, k) => ({
  x: ((k * 97) % 520) - 100,
  y: ((k * 53) % 120) - 30 + (k % 3),
  g: k % 5 === 0,
}));
/** O céu da noite em faixas (de cima para baixo). */
const CEU = ["#070a1e", "#0b1030", "#111a40", "#18234e", "#20305c", "#2a3a66"];
/** Arrastar devagar gira fino (0,2 grau por px); arrastar rápido gira mais (até 4 vezes). */
const POR_PX = 0.2 * GRAU;

/** Uma linha de luz em pixel: quadradinhos em degrau ao longo do caminho (com um brilho largo por trás). `tracejada`: o raio que a nuvem esconde. */
function LinhaLuz({
  de,
  ate,
  cor = "#eef8ff",
  brilho = "#9ac8ff",
  forte = 1,
  tracejada = false,
}: {
  de: Ponto;
  ate: Ponto;
  cor?: string;
  brilho?: string;
  forte?: number;
  tracejada?: boolean;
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
  ).filter((_, k) => !tracejada || k % 3 === 0);
  if (tracejada)
    return (
      <g>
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
  return (
    <g>
      {pts.map(([x, y], k) => (
        <rect
          key={`b${k}`}
          x={x - 2}
          y={y - 2}
          width={4}
          height={4}
          fill={brilho}
          opacity={0.22 * forte}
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

/** Um espelho em pixel: a moldura de bronze, a face clara (do lado da normal) e o suporte. */
function EspelhoPx({
  e,
  ativo,
  aceso,
  base,
}: {
  e: Jogo["espelhos"][number];
  ativo: boolean;
  aceso: boolean;
  base: "chao" | "pilar";
}) {
  const [a, b] = pontas(e);
  const n = { x: Math.cos(e.ang), y: Math.sin(e.ang) };
  const k = Math.ceil(e.L / 1.5);
  return (
    <g>
      {base === "chao" ? (
        <>
          <rect
            x={e.x - 2}
            y={e.y}
            width={4}
            height={CHAO - e.y}
            fill="#5a3a20"
          />
          <rect x={e.x - 7} y={CHAO - 3} width={14} height={3} fill="#3a2a18" />
        </>
      ) : (
        <rect
          x={e.x - 2}
          y={e.y}
          width={4}
          height={PAREDES[2]!.y0 - e.y}
          fill="#5a4a3a"
        />
      )}
      {ativo && (
        <g opacity={0.9}>
          {Array.from({ length: 16 }, (_, q) => {
            const t = (q / 16) * Math.PI * 2;
            return (
              <rect
                key={q}
                x={Math.round(e.x + Math.cos(t) * (e.L / 2 + 6)) - 1}
                y={Math.round(e.y + Math.sin(t) * (e.L / 2 + 6)) - 1}
                width={2}
                height={2}
                fill="#f2c14e"
              />
            );
          })}
        </g>
      )}
      {/* as costas (escuras) e a face espelhada (clara), em degraus */}
      {Array.from({ length: k + 1 }, (_, q) => {
        const x = a.x + ((b.x - a.x) * q) / k;
        const y = a.y + ((b.y - a.y) * q) / k;
        return (
          <g key={q}>
            <rect
              x={Math.round(x - n.x * 2) - 2}
              y={Math.round(y - n.y * 2) - 2}
              width={4}
              height={4}
              fill="#6a4a1a"
            />
            <rect
              x={Math.round(x + n.x * 0.5) - 2}
              y={Math.round(y + n.y * 0.5) - 2}
              width={4}
              height={4}
              fill={aceso ? "#f4fbff" : "#7a98b8"}
            />
          </g>
        );
      })}
      <rect x={e.x - 2} y={e.y - 2} width={4} height={4} fill="#c8962a" />
    </g>
  );
}

/** A roda de sol: aro, raios girando e os baldes (que brilham com a luz). */
function RodaPx({ ang, acesa }: { ang: number; acesa: boolean }) {
  const { x, y, r } = RODA;
  const aro = 40;
  return (
    <g>
      <rect x={x - 3} y={y} width={6} height={CHAO - y} fill="#4a3a2a" />
      {Array.from({ length: aro }, (_, q) => {
        const t = (q / aro) * Math.PI * 2;
        return (
          <rect
            key={`a${q}`}
            x={Math.round(x + Math.cos(t) * (r - 3)) - 2}
            y={Math.round(y + Math.sin(t) * (r - 3)) - 2}
            width={4}
            height={4}
            fill="#7a5a30"
          />
        );
      })}
      {Array.from({ length: 4 }, (_, q) => {
        const t = ang + (q * Math.PI) / 4;
        return Array.from({ length: 9 }, (_, s) => {
          const d = ((s - 4) / 4) * (r - 4);
          return (
            <rect
              key={`r${q}-${s}`}
              x={Math.round(x + Math.cos(t) * d) - 1}
              y={Math.round(y + Math.sin(t) * d) - 1}
              width={3}
              height={3}
              fill="#5a4024"
            />
          );
        });
      })}
      {Array.from({ length: 8 }, (_, q) => {
        const t = ang + (q * Math.PI) / 4;
        const bx = Math.round(x + Math.cos(t) * r);
        const by = Math.round(y + Math.sin(t) * r);
        return (
          <g key={`b${q}`}>
            <rect x={bx - 4} y={by - 3} width={8} height={6} fill="#3a2a1a" />
            <rect
              x={bx - 3}
              y={by - 2}
              width={6}
              height={4}
              fill={acesa ? "#e8f6ff" : "#c8962a"}
            />
          </g>
        );
      })}
      <rect x={x - 4} y={y - 4} width={8} height={8} fill="#c8962a" />
      <rect
        x={x - 2}
        y={y - 2}
        width={4}
        height={4}
        fill={acesa ? "#ffffff" : "#8a6a2a"}
      />
    </g>
  );
}

/** As paredes do lugar, desenhadas como pedra do aqueduto (de noite: azuladas). */
function Pedra({
  x0,
  y0,
  x1,
  y1,
  cor = "#5a5a6a",
  escura = "#36364a",
}: {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cor?: string;
  escura?: string;
}) {
  const w = x1 - x0;
  const h = y1 - y0;
  const linhas: ReactNode[] = [];
  for (let y = 6; y < h; y += 6)
    linhas.push(
      <rect
        key={`h${y}`}
        x={x0}
        y={y0 + y}
        width={w}
        height={1}
        fill={escura}
      />,
    );
  for (let y = 0; y < h; y += 6)
    for (let x = (y / 6) % 2 ? 4 : 9; x < w; x += 10)
      linhas.push(
        <rect
          key={`v${x}-${y}`}
          x={x0 + x}
          y={y0 + y}
          width={1}
          height={6}
          fill={escura}
        />,
      );
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill={cor} />
      <rect x={x0} y={y0} width={w} height={1} fill="#8a8aa8" />
      {linhas}
    </g>
  );
}

/** Os cantinhos piscando em volta do alvo (pixel), em coordenadas do mundo. */
function Cantos({
  x,
  y,
  r,
  cor = "#f2c14e",
}: {
  x: number;
  y: number;
  r: number;
  cor?: string;
}) {
  return (
    <g className="piscar">
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx = 0, sy = 0], k) => (
        <g key={k}>
          <rect
            x={x + sx * r - (sx > 0 ? 6 : 0)}
            y={y + sy * r - (sy > 0 ? 2 : 0)}
            width={6}
            height={2}
            fill={cor}
          />
          <rect
            x={x + sx * r - (sx > 0 ? 2 : 0)}
            y={y + sy * r - (sy > 0 ? 6 : 0)}
            width={2}
            height={6}
            fill={cor}
          />
        </g>
      ))}
    </g>
  );
}

/** De onde a tentativa nova começa, depois de perder na parte `p`: o começo dela, com a comporta na marca de antes. */
const pontoDeVolta = (p: Parte) => ({
  parte: p,
  comporta: p === 2 ? MARCAS[1] : p === 1 ? MARCAS[0] : 0,
});

export function RodaSol({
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
  const ent = useRef<{
    mirar?: { espelho: 0 | 1; ang: number };
    e: boolean;
    d: boolean;
    trocar: boolean;
  }>({ e: false, d: false, trocar: false });
  const arraste = useRef<{
    id: number;
    espelho: 0 | 1;
    x: number;
    ang: number;
  } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [mexeu, setMexeu] = useState(false);
  const pausado = usePausado();
  const toque =
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)").matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if (
        (ev.target as HTMLElement | null)?.closest?.("button, input, textarea")
      )
        return;
      const k = ev.key.toLowerCase();
      if (k === "arrowleft" || k === "a") ent.current.e = true;
      else if (k === "arrowright" || k === "d") ent.current.d = true;
      else if (
        k === "arrowup" ||
        k === "w" ||
        k === "arrowdown" ||
        k === "s" ||
        k === " "
      ) {
        if (ev.repeat) {
          ev.preventDefault();
          return;
        }
        const quer: 0 | 1 | null =
          k === "arrowup" || k === "w"
            ? 1
            : k === "arrowdown" || k === "s"
              ? 0
              : null;
        if (quer === null || quer !== jogoRef.current.ativo)
          ent.current.trocar = true;
      } else return;
      ev.preventDefault();
      desbloquear();
      setMexeu(true);
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (k === "arrowleft" || k === "a") ent.current.e = false;
      if (k === "arrowright" || k === "d") ent.current.d = false;
    };
    const soltar = () => {
      ent.current.e = false;
      ent.current.d = false;
    };
    window.addEventListener("keydown", baixo);
    window.addEventListener("keyup", cima);
    window.addEventListener("blur", soltar);
    return () => {
      window.removeEventListener("keydown", baixo);
      window.removeEventListener("keyup", cima);
      window.removeEventListener("blur", soltar);
    };
  }, []);

  useEffect(() => {
    if (etapa !== "jogo" || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const e: Entrada = {
        girar: ent.current.d === ent.current.e ? 0 : ent.current.d ? 1 : -1,
        trocar: ent.current.trocar,
        mirar: ent.current.mirar,
      };
      ent.current.trocar = false;
      ent.current.mirar = undefined;
      const novo = passo(velho, e, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === "acendeu") tocar("reflexo");
        if (av.tipo === "apagou") tocar("falha");
        if (av.tipo === "nuvem") tocar("esquiva");
        if (av.tipo === "marca") tocar("selecionar");
        if (av.tipo === "parte") tocar("fase");
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === "ganhou") {
        tocar("portao");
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

  const mundo = (ev: { clientX: number; clientY: number }): Ponto | null => {
    const el = svg.current;
    const m = el?.getScreenCTM?.();
    if (!el || !m) return null;
    const p = el.createSVGPoint();
    p.x = ev.clientX;
    p.y = ev.clientY;
    const q = p.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  };

  const j = jogo;
  const l = luz(j);
  const S = posLua(j.lua);
  const coberta = luaCoberta(j, j.t);
  // na nuvem: o caminho que a luz faria (apagadinho), para continuar mirando
  const previsto = coberta ? luz(j, true) : null;
  const jogando = etapa === "jogo";
  const venceu = etapa === "venceu";
  const naMarca = j.parte < 2 && j.comporta >= MARCAS[j.parte] - 1e-9;
  const acesoEsp = (i: number) =>
    l.trechos.some(
      (t) =>
        Math.abs(t.ate.x - j.espelhos[i]!.x) < 0.5 &&
        Math.abs(t.ate.y - j.espelhos[i]!.y) < 0.5,
    ) ||
    l.trechos.some(
      (t, k) =>
        k > 0 &&
        Math.abs(t.de.x - j.espelhos[i]!.x) < 26 &&
        Math.abs(t.de.y - j.espelhos[i]!.y) < 12,
    );
  const solBloq = j.espelhos.map((e, i) =>
    l.luar.find((s) => s.espelho === i)?.ok ? null : e,
  );
  // a luz do chão chega no espelho do pilar? (na parte do meio, o alvo é ele primeiro)
  const chaoNoPilar = (previsto ?? l).trechos.some(
    (t, k) =>
      k > 0 &&
      Math.abs(t.de.y - j.espelhos[1].y) < 12 &&
      Math.abs(t.de.x - j.espelhos[1].x) < 26,
  );
  const rodaOk = l.roda || !!previsto?.roda;
  // o caminho que a lua ainda vai fazer (pontilhado)
  const caminho = Array.from({ length: 24 }, (_, k) =>
    posLua(Math.min(1, j.lua + (k + 1) * 0.04)),
  ).filter((_, k) => j.lua + (k + 1) * 0.04 <= 1);
  const nuvens = j.nuvens
    .map((n) => {
      const d = j.t - n.t0;
      if (d < -4 || d > n.dur + 3) return null;
      const x =
        d < 0
          ? S.x - d * 22
          : d < n.dur
            ? S.x - d * 2
            : S.x - n.dur * 2 - (d - n.dur) * 22;
      return { x, y: S.y };
    })
    .filter(Boolean) as Ponto[];
  // a mãozinha da dica fica perto do espelho que se mexe primeiro (em coordenadas do mundo -> da tela)
  const espDica = j.espelhos[j.ativo];
  const naTela = (x: number, y: number) => ({
    left: `calc(50cqw + ${x - 160} * min(${100 / 320}cqw, ${100 / 180}cqh))`,
    top: `calc(50cqh + ${y - 90} * min(${100 / 320}cqw, ${100 / 180}cqh))`,
  });

  return (
    <div className="flex flex-col gap-2">
      {etapa !== "antes" && etapa !== "fim" && (
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            A COMPORTA
            <span
              className="relative inline-block h-2 w-20 bg-black/60 sm:w-28"
              aria-label={`Comporta: ${Math.round(j.comporta * 100)}%`}
            >
              <span
                className="absolute inset-y-0 left-0 bg-[#7ac8ff]"
                style={{ width: `${j.comporta * 100}%` }}
              />
              {[MARCAS[0], MARCAS[1]].map((m) => (
                <span
                  key={m}
                  className="absolute -inset-y-0.5 w-0.5 bg-[#f2c14e]"
                  style={{ left: `${m * 100}%` }}
                />
              ))}
            </span>
          </p>
          <span className="flex items-center gap-1" aria-hidden>
            <Icone nome="lua" className="w-3.5" />
            <span className="relative inline-block h-2 w-12 bg-black/60 sm:w-16">
              <span
                className="absolute inset-y-0 right-0 bg-[#9ab8e8]"
                style={{ width: `${(1 - j.lua) * 100}%` }}
              />
            </span>
          </span>
        </div>
      )}
      <Palco lugar={lugar}>
        {etapa === "antes" && antes && (
          <Falas falas={antes} onFim={() => setEtapa("jogo")} />
        )}
        {(jogando || venceu || etapa === "perdeu") && (
          <div
            className="absolute inset-0 z-[5] overflow-hidden"
            style={{
              background: CEU[3],
              touchAction: "none",
              containerType: "size",
            }}
            onPointerDown={(ev) => {
              if (!jogando) return;
              const p = mundo(ev);
              if (!p) return;
              ev.preventDefault();
              desbloquear();
              setMexeu(true);
              ev.currentTarget.setPointerCapture?.(ev.pointerId);
              // o espelho mais perto de onde encostou (longe dos dois: o que já estava escolhido)
              const d = j.espelhos.map((e) => Math.hypot(e.x - p.x, e.y - p.y));
              const qual: 0 | 1 =
                Math.min(d[0]!, d[1]!) > 70 ? j.ativo : d[0]! < d[1]! ? 0 : 1;
              arraste.current = {
                id: ev.pointerId,
                espelho: qual,
                x: ev.clientX,
                ang: jogoRef.current.espelhos[qual].ang,
              };
              ent.current.mirar = {
                espelho: qual,
                ang: jogoRef.current.espelhos[qual].ang,
              };
            }}
            onPointerMove={(ev) => {
              const a = arraste.current;
              if (!a || a.id !== ev.pointerId || !jogando) return;
              const d = ev.clientX - a.x;
              a.x = ev.clientX;
              a.ang += d * POR_PX * (1 + Math.min(3, Math.abs(d) / 10));
              ent.current.mirar = { espelho: a.espelho, ang: a.ang };
            }}
            onPointerUp={() => (arraste.current = null)}
            onPointerCancel={() => (arraste.current = null)}
          >
            <svg
              ref={svg}
              viewBox="0 0 320 180"
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 h-full w-full"
              shapeRendering="crispEdges"
              aria-hidden
            >
              {/* o céu da noite (em faixas, maior que o mundo: enche a tela toda) e as estrelas */}
              <rect x={-400} y={-200} width={1120} height={220} fill={CEU[0]} />
              {CEU.map((cor, k) => (
                <rect
                  key={k}
                  x={-400}
                  y={20 + k * 24}
                  width={1120}
                  height={25}
                  fill={cor}
                />
              ))}
              {ESTRELAS.map((e, k) => (
                <rect
                  key={k}
                  x={e.x}
                  y={e.y}
                  width={e.g ? 2 : 1}
                  height={e.g ? 2 : 1}
                  fill={e.g ? "#fff6d0" : "#c8d8ff"}
                  opacity={e.g ? 0.9 : 0.7}
                />
              ))}
              {/* morros lá longe (Roma dormindo, com uma janela acesa aqui e ali) */}
              {Array.from({ length: 22 }, (_, k) => {
                const h = 14 + ((k * 37) % 11) + (k % 4 === 0 ? 8 : 0);
                return (
                  <g key={k}>
                    <rect
                      x={-120 + k * 26}
                      y={CHAO - h}
                      width={27}
                      height={h}
                      fill="#141a34"
                    />
                    {k % 3 === 1 && (
                      <rect
                        x={-110 + k * 26}
                        y={CHAO - h + 6}
                        width={2}
                        height={2}
                        fill="#e8a040"
                      />
                    )}
                  </g>
                );
              })}
              {/* o caminho da lua, pontilhado */}
              {caminho.map((p, k) => (
                <rect
                  key={k}
                  x={Math.round(p.x) - 1}
                  y={Math.round(p.y) - 1}
                  width={2}
                  height={2}
                  fill="#c8d8ff"
                  opacity={0.45}
                />
              ))}
              {/* o aqueduto lá atrás: arcos de pedra (só enfeite) */}
              <g opacity={0.55}>
                <rect x={60} y={64} width={330} height={10} fill="#3a3a52" />
                <rect x={60} y={64} width={330} height={2} fill="#4a6aa0" />
                {Array.from({ length: 10 }, (_, k) => (
                  <g key={k}>
                    <rect
                      x={64 + k * 32}
                      y={74}
                      width={9}
                      height={86}
                      fill="#3a3a52"
                    />
                    <rect
                      x={73 + k * 32}
                      y={74}
                      width={23}
                      height={4}
                      fill="#3a3a52"
                    />
                    <rect
                      x={73 + k * 32}
                      y={78}
                      width={4}
                      height={3}
                      fill="#3a3a52"
                    />
                    <rect
                      x={92 + k * 32}
                      y={78}
                      width={4}
                      height={3}
                      fill="#3a3a52"
                    />
                  </g>
                ))}
              </g>
              {/* a lua (e as nuvens que passam na frente dela) */}
              <SpriteG
                grade={LUA}
                paleta={{
                  W: coberta ? "#8a96b0" : "#f4f6ff",
                  M: coberta ? "#6a7690" : "#c8d0e8",
                }}
                x={Math.round(S.x) - 10}
                y={Math.round(S.y) - 10}
                escala={2}
              />
              {nuvens.map((n, k) => (
                <SpriteG
                  key={k}
                  grade={NUVEM}
                  paleta={{ C: "#5a6488", D: "#3a4264" }}
                  x={Math.round(n.x) - 24}
                  y={Math.round(n.y) - 8}
                  escala={3}
                />
              ))}
              {/* o chão */}
              <rect
                x={-400}
                y={CHAO}
                width={1120}
                height={240}
                fill="#2e2a3a"
              />
              <rect x={-400} y={CHAO} width={1120} height={3} fill="#4a4458" />
              {Array.from({ length: 30 }, (_, k) => (
                <rect
                  key={k}
                  x={-200 + k * 26}
                  y={CHAO + 8 + (k % 3) * 5}
                  width={6}
                  height={2}
                  fill="#1e1a28"
                />
              ))}
              {/* a comporta: sobe com o giro da roda; atrás dela, a água; as três marcas no batente */}
              <rect x={292} y={60} width={60} height={100} fill="#1a3a6a" />
              <rect x={292} y={60} width={60} height={4} fill="#5a90d0" />
              <rect
                x={296}
                y={64 - j.comporta * 70}
                width={24}
                height={96}
                fill="#4a3424"
              />
              {[0, 1, 2, 3].map((k) => (
                <rect
                  key={k}
                  x={296}
                  y={70 - j.comporta * 70 + k * 22}
                  width={24}
                  height={2}
                  fill="#2a1a10"
                />
              ))}
              <rect x={290} y={60} width={6} height={100} fill="#4a4a5c" />
              {MARCAS.map((m, k) => {
                const feita = j.comporta >= m - 1e-9;
                const agora = k === j.parte && !feita;
                return (
                  <rect
                    key={k}
                    x={287}
                    y={Math.round(CHAO - m * 70) - 1}
                    width={10}
                    height={3}
                    fill={feita ? "#7ac8ff" : agora ? "#f2c14e" : "#6a6a80"}
                    className={agora ? "piscar" : undefined}
                  />
                );
              })}
              <Pedra x0={288} y0={50} x1={360} y1={60} />
              <Pedra x0={320} y0={60} x1={360} y1={CHAO} />
              {j.comporta > 0.05 && (
                <rect
                  x={250}
                  y={CHAO - 5}
                  width={70}
                  height={5}
                  fill="#3a78c8"
                  opacity={Math.min(1, j.comporta * 2)}
                />
              )}
              {/* as paredes que bloqueiam a luz: o arco quebrado, o pilar, a laje e o monte de pedras */}
              <Pedra x0={COLUNA.x0} y0={COLUNA.y0} x1={COLUNA.x1} y1={CHAO} />
              <Pedra x0={ARCO.x0} y0={ARCO.y0} x1={ARCO.x1} y1={ARCO.y1} />
              <rect
                x={ARCO.x1}
                y={ARCO.y0 + 2}
                width={4}
                height={3}
                fill="#46465a"
              />
              <rect
                x={ARCO.x1 - 6}
                y={ARCO.y1}
                width={4}
                height={3}
                fill="#46465a"
              />
              <Pedra x0={PILAR.x0} y0={PILAR.y0} x1={PILAR.x1} y1={CHAO} />
              <Pedra x0={LAJE.x0} y0={LAJE.y0} x1={LAJE.x1} y1={LAJE.y1} />
              <rect
                x={LAJE.x0 + 2}
                y={LAJE.y1}
                width={3}
                height={PILAR.y0 - LAJE.y1 - 16}
                fill="#36364a"
              />
              {/* o monte de pedras (pedras grandes empilhadas) */}
              {[
                [186, 146, 16, 14],
                [202, 144, 15, 16],
                [217, 147, 15, 13],
                [189, 132, 15, 14],
                [204, 128, 16, 16],
                [220, 134, 12, 13],
              ].map(([x = 0, y = 0, w = 0, h = 0], k) => (
                <g key={k}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill={k % 2 ? "#4a4a5c" : "#5a5a6a"}
                  />
                  <rect x={x} y={y} width={w} height={2} fill="#8a8aa8" />
                  <rect
                    x={x + w - 3}
                    y={y + 2}
                    width={3}
                    height={h - 2}
                    fill="#30303e"
                  />
                  <rect
                    x={x}
                    y={y + h - 1}
                    width={w}
                    height={1}
                    fill="#24242e"
                  />
                </g>
              ))}
              <RodaPx ang={j.angRoda} acesa={l.roda} />
              {/* o alvo: cantinhos piscando em volta da roda enquanto a luz não chega nela */}
              {jogando && !rodaOk && (
                <Cantos x={RODA.x} y={RODA.y} r={RODA.r + 6} />
              )}
              {/* na parte do meio, o primeiro alvo é o espelho do pilar (a luz do chão tem que chegar nele) */}
              {jogando && j.parte === 1 && !chaoNoPilar && !naMarca && (
                <Cantos
                  x={j.espelhos[1].x}
                  y={j.espelhos[1].y}
                  r={14}
                  cor="#9ac8ff"
                />
              )}
              {/* o medidor da roda: os quadradinhos acendem com a velocidade */}
              {Array.from({ length: 8 }, (_, k) => (
                <rect
                  key={k}
                  x={250 + k * 6}
                  y={CHAO + 6}
                  width={5}
                  height={6}
                  fill={
                    j.giro * 8 > k ? (k > 5 ? "#e8f6ff" : "#7ab8f0") : "#1a1624"
                  }
                />
              ))}
              {/* a luz */}
              {!coberta &&
                solBloq.map((e, i) => {
                  if (!e) return null;
                  // o raio da lua até onde a pedra corta: só um pedaço apagado
                  const dx = e.x - S.x;
                  const dy = e.y - S.y;
                  return (
                    <LinhaLuz
                      key={`sb${i}`}
                      de={S}
                      ate={{ x: S.x + dx * 0.35, y: S.y + dy * 0.35 }}
                      forte={0.25}
                    />
                  );
                })}
              {l.trechos.map((t, k) => (
                <LinhaLuz
                  key={k}
                  de={t.de}
                  ate={t.ate}
                  forte={k === 0 || l.trechos[k - 1]?.de === S ? 0.75 : 1}
                />
              ))}
              {previsto?.trechos.map((t, k) => (
                <LinhaLuz
                  key={`p${k}`}
                  de={t.de}
                  ate={t.ate}
                  forte={0.55}
                  tracejada
                />
              ))}
              {l.fim.map((f, k) =>
                f.onde === "roda" ? (
                  <g key={k}>
                    {[0, 1, 2, 3].map((q) => (
                      <rect
                        key={q}
                        x={Math.round(f.p.x) + [-6, 4, -1, -1][q]!}
                        y={Math.round(f.p.y) + [-1, -1, -6, 4][q]!}
                        width={q < 2 ? 3 : 2}
                        height={q < 2 ? 2 : 3}
                        fill="#ffffff"
                      />
                    ))}
                  </g>
                ) : f.onde === "parede" ? (
                  <rect
                    key={k}
                    x={Math.round(f.p.x) - 2}
                    y={Math.round(f.p.y) - 2}
                    width={4}
                    height={4}
                    fill="#9ac8ff"
                  />
                ) : null,
              )}
              {/* os espelhos (o escolhido tem o anel dourado) */}
              <EspelhoPx
                e={j.espelhos[1]}
                ativo={jogando && j.ativo === 1}
                aceso={acesoEsp(1)}
                base="pilar"
              />
              <EspelhoPx
                e={j.espelhos[0]}
                ativo={jogando && j.ativo === 0}
                aceso={acesoEsp(0)}
                base="chao"
              />
              {/* o Helios (brilhando de leve no escuro) e a Lumen */}
              <rect
                x={38}
                y={CHAO - 38}
                width={20}
                height={38}
                fill="#f2c14e"
                opacity={0.08}
              />
              <SpriteG
                grade={GRADE_HELIOS}
                paleta={PAL_HELIOS}
                x={36}
                y={CHAO - 39}
                escala={0.75}
              />
              <SpriteG
                grade={LUMEN}
                paleta={PALETA_LUMEN}
                x={40}
                y={ARCO.y0 - 15}
                escala={0.95}
              />
            </svg>
            {jogando && !mexeu && (
              <span
                className="piscar pointer-events-none absolute block w-[7cqh] min-w-6"
                style={naTela(espDica.x + 6, espDica.y + 10)}
                aria-hidden
              >
                <Icone nome="mao" className="w-full" />
              </span>
            )}
            {venceu && (
              <VitoriaTreino
                titulo="A COMPORTA ABRIU!"
                cor="#7ac8ff"
                ms={1800}
                onFim={() => setEtapa("fim")}
              />
            )}
            {etapa === "perdeu" && (
              <DerrotaTreino
                titulo={j.falhou === 2 ? "A LUA SE PÔS" : "A LUA PASSOU"}
                linha={
                  j.falhou === 1
                    ? "LUA ALTA: A LUZ DÁ A VOLTA. CHÃO, PILAR, RODA."
                    : j.falhou === 2
                      ? "A LUA DESCE RÁPIDO: VÁ CORRIGINDO O ESPELHO DE CIMA."
                      : "MIRE O ESPELHO DE CIMA NA RODA."
                }
                desenho={
                  j.falhou === 1 ? (
                    <DicaVolta />
                  ) : (
                    <DicaDireta tarde={j.falhou === 2} />
                  )
                }
                onDeNovo={() => {
                  // volta do começo da parte da noite em que faltou luz (a comporta fica na marca de antes)
                  const nj = novoJogo(undefined, pontoDeVolta(j.falhou ?? 0));
                  jogoRef.current = nj;
                  arraste.current = null;
                  ent.current = { e: false, d: false, trocar: false };
                  setJogo(nj);
                  setMexeu(false);
                  setEtapa("jogo");
                }}
              />
            )}
          </div>
        )}
        {etapa === "fim" && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && jogando && (
        <p className="text-center text-[10px] text-muted">
          Arraste para girar o espelho - setas esquerda/direita giram,
          cima/baixo escolhem o espelho
        </p>
      )}
    </div>
  );
}

/** A lua da dica (pixel). */
function LuaDica({ x, y }: { x: number; y: number }) {
  return (
    <SpriteG grade={LUA} paleta={{ W: "#f4f6ff", M: "#c8d0e8" }} x={x} y={y} />
  );
}
function pontinhos(a: Ponto, b: Ponto) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3);
  return Array.from({ length: n + 1 }, (_, k) => (
    <rect
      key={`${a.x}-${k}`}
      x={Math.round(a.x + ((b.x - a.x) * k) / n) - 1}
      y={Math.round(a.y + ((b.y - a.y) * k) / n) - 1}
      width={2}
      height={2}
      fill="#e8f6ff"
    />
  ));
}
/** O fundo das dicas: céu da noite, o chão, o pilar com a laje, as pedras e a roda. */
function FundoDica({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 120 60"
      className="block h-[34cqh] w-auto"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={120} height={60} fill="#111a40" />
      {[8, 30, 77, 104, 15, 88].map((x, k) => (
        <rect
          key={x}
          x={x}
          y={4 + ((k * 7) % 16)}
          width={1}
          height={1}
          fill="#c8d8ff"
        />
      ))}
      <rect y={52} width={120} height={8} fill="#2e2a3a" />
      <rect x={58} y={24} width={8} height={28} fill="#5a5a6a" />
      <rect x={70} y={40} width={16} height={12} fill="#4a4a5c" />
      <rect x={52} y={16} width={20} height={3} fill="#5a5a6a" />
      <rect x={94} y={28} width={12} height={12} fill="#c8962a" />
      <rect x={97} y={31} width={6} height={6} fill="#e8f6ff" />
      {children}
    </svg>
  );
}
/** A dica da derrota nas pontas da noite: a lua baixa, o espelho de cima e a luz direto na roda. */
function DicaDireta({ tarde }: { tarde: boolean }) {
  const lua = tarde ? { x: 110, y: 10 } : { x: 8, y: 14 };
  return (
    <FundoDica>
      <LuaDica x={lua.x - 5} y={lua.y - 5} />
      {pontinhos(lua, { x: 62, y: 21 })}
      {pontinhos({ x: 62, y: 21 }, { x: 100, y: 34 })}
      <rect x={57} y={20} width={10} height={3} fill="#f4fbff" />
    </FundoDica>
  );
}
/** A dica da derrota no meio da noite: a lua alta, o espelho do chão, o do pilar e a luz dando a volta. */
function DicaVolta() {
  return (
    <FundoDica>
      <LuaDica x={44} y={2} />
      {pontinhos({ x: 49, y: 7 }, { x: 24, y: 46 })}
      {pontinhos({ x: 24, y: 46 }, { x: 62, y: 21 })}
      {pontinhos({ x: 62, y: 21 }, { x: 100, y: 34 })}
      <rect x={20} y={44} width={9} height={3} fill="#f4fbff" />
      <rect x={57} y={20} width={10} height={3} fill="#f4fbff" />
    </FundoDica>
  );
}
