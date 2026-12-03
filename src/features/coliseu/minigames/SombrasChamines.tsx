import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { Fala, Falante, Lugar } from "@/game/historia/roteiro";
import {
  AMANHECE,
  CHEGADA_NUVEM,
  DUR_LUA,
  DUR_NOITE,
  EXPOSTO_MAX,
  LARG_FEIXE,
  VIDAS,
  elevacao,
  escondido,
  invulneravel,
  luaCoberta,
  novoJogo,
  passo,
  sombra,
  type Jogo,
} from "@/game/historia/minigames/chamines";
import Icone from "@/ui/pixel/Icones";
import type { Paleta } from "@/ui/pixel/Sprite";
import { LUMEN, PALETA_LUMEN } from "@/ui/pixel/historia5";
import { gradeGladiador } from "@/ui/pixel/sprites";
import { desbloquear } from "@/ui/som";
import { tocar } from "@/ui/somHistoria";
import { Falas, Palco } from "../Cenas";
import { usePausado } from "../Pausa";
import { JoystickLado } from "./Controles";
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from "./PixelTreino";

/**
 * AS SOMBRAS DAS CHAMINÉS (novo em 03/12/2026). De lado, nos telhados de noite: a lua cruza o céu e as
 * sombras das chaminés andam com ela (compridas para a frente, curtas no alto, compridas para trás). A
 * lanterna vermelha do Caçador varre os telhados lá da torre: quando ela vem, o Helios precisa estar
 * dentro de uma sombra. Nuvem na frente da lua: tudo escuro, dá para correr. Lógica em
 * game/historia/minigames/chamines.ts.
 *
 * Tudo num <svg> só, em pixel (crispEdges), com 180 de altura e a largura do palco (nada é cortado).
 */
const H = 180;
const U = 22; // unidades do svg por unidade do jogo
const TELHADO = 102; // onde começa o tampo do telhado (o fundo dele)
const PE = 113; // onde ficam os pés do Helios
const FRENTE = 121; // onde começa a parede da frente
const X_HELIOS = 0.42; // o Helios fica nesta fração da largura (à direita do joystick)
const HELIOS_ESC = 0.7;

const GRADE_HELIOS = gradeGladiador("gemini");
const LARG_HELIOS = Math.max(...GRADE_HELIOS.map((l) => l.length));
const PAL_HELIOS = paletaDe("gemini");
/** O Helios dentro da sombra: as mesmas cores, escuras e azuladas. */
function escurecer(p: Paleta, k: number): Paleta {
  const out: Paleta = {};
  for (const [c, cor] of Object.entries(p)) {
    const m = /^#([0-9a-f]{6})$/i.exec(cor);
    if (!m) {
      out[c] = cor;
      continue;
    }
    const n = parseInt(m[1]!, 16);
    const r = Math.round(((n >> 16) & 255) * k);
    const g = Math.round(((n >> 8) & 255) * k);
    const b = Math.min(255, Math.round((n & 255) * k + 26));
    out[c] = `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  }
  return out;
}
const PAL_HELIOS_SOMBRA = escurecer(PAL_HELIOS, 0.38);
const PAL_HELIOS_VISTO: Paleta = Object.fromEntries(
  Object.keys(PAL_HELIOS).map((c) => [c, "#ff5a4a"]),
);

const HeliosPx = memo(function HeliosPx({
  x,
  y,
  espelhar,
  paleta,
  passo: p,
}: {
  x: number;
  y: number;
  espelhar: boolean;
  paleta: Paleta;
  passo: number;
}) {
  const alt = GRADE_HELIOS.length * HELIOS_ESC;
  return (
    <SpriteG
      grade={GRADE_HELIOS}
      paleta={paleta}
      x={x - (LARG_HELIOS * HELIOS_ESC) / 2}
      y={y - alt - p}
      escala={HELIOS_ESC}
      espelhar={espelhar}
    />
  );
});

/** A lua em pixel (raio 8). */
const LUA = [
  ".....WWWWWW.....",
  "...WWWWWWWWWW...",
  "..WWWWWWGGWWWW..",
  ".WWWWWWWGGWWWWW.",
  ".WWGWWWWWWWWWWW.",
  "WWWGGWWWWWWWWWWW",
  "WWWWWWWWWWWGWWWW",
  "WWWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWW",
  "WWWWWGWWWWWWWWWW",
  "WWWWWWWWWWWWWGWW",
  ".WWWWWWWWWWWGGW.",
  ".WWWWWWWWWWWWWW.",
  "..WWWWGWWWWWWW..",
  "...WWWWWWWWWW...",
  ".....WWWWWW.....",
];
const PAL_LUA = { W: "#f4ecd0", G: "#cfc6a8" };
/** Uma nuvem em pixel. */
const NUVEM = [
  "......CCCCC.........",
  "....CCCCCCCCC.CCC...",
  "..CCCCCCCCCCCCCCCCC.",
  ".CCCCCCCCCCCCCCCCCCC",
  "CCCCCCCCCCCCCCCCCCCC",
  "DDDDDDDDDDDDDDDDDDDD",
  ".DDDDDDDDDDDDDDDDDD.",
];
const PAL_NUVEM = { C: "#3a4466", D: "#262c48" };
/** O olho do Caçador (quando ele está quase te vendo). */
const OLHO = [
  "..RRRRR..",
  ".RWWWWWR.",
  "RWWKKWWWR",
  "RWWKKWWWR",
  ".RWWWWWR.",
  "..RRRRR..",
];

/** Casas sorteadas a partir das chaminés: de onde a onde, a cor do telhado. */
function casasDe(j: Jogo) {
  const casas: { a: number; b: number; cor: number }[] = [];
  let a = -12;
  let k = 0;
  for (let i = 1; i < j.chamines.length; i += 2) {
    const b = (j.chamines[i - 1]!.x + j.chamines[i]!.x) / 2 + 1.5;
    casas.push({ a, b, cor: k++ % 3 });
    a = b + 0.35;
  }
  casas.push({ a, b: j.fimX + 14, cor: k % 3 });
  return casas;
}
const TELHA = [
  ["#6a7aa8", "#4a5888", "#2a3460"],
  ["#8a7aa0", "#6a5a80", "#3a3058"],
  ["#7a8aa0", "#5a6a80", "#30384e"],
];
const PAREDE = ["#3a3450", "#30304a", "#3a3a4e"];

export function SombrasChamines({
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
  const lado = useRef<-1 | 0 | 1>(0);
  const teclas = useRef({ e: false, d: false });
  const pausado = usePausado();
  const toque =
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)").matches;
  const caixa = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });

  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const medir = () =>
      el.clientWidth > 0 && setTela({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);

  useEffect(() => {
    const atualizar = () =>
      (lado.current =
        teclas.current.d === teclas.current.e ? 0 : teclas.current.d ? 1 : -1);
    const baixo = (ev: KeyboardEvent) => {
      if (
        (ev.target as HTMLElement | null)?.closest?.("button, input, textarea")
      )
        return;
      const k = ev.key.toLowerCase();
      if (k === "arrowleft" || k === "a") teclas.current.e = true;
      else if (k === "arrowright" || k === "d") teclas.current.d = true;
      else return;
      ev.preventDefault();
      if (!ev.repeat) desbloquear();
      atualizar();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (k === "arrowleft" || k === "a") teclas.current.e = false;
      else if (k === "arrowright" || k === "d") teclas.current.d = false;
      else return;
      atualizar();
    };
    const soltar = () => {
      teclas.current = { e: false, d: false };
      atualizar();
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
      const novo = passo(velho, lado.current, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === "visto") tocar("dano");
        if (av.tipo === "nuvem") tocar("esquiva");
        if (av.tipo === "amanhecendo") tocar("trombeta");
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === "ganhou") {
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

  const j = jogo;
  const W = Math.max(200, Math.round((H * tela.w) / Math.max(1, tela.h)));
  const cam = j.x - (W * X_HELIOS) / U; // unidade do jogo na borda esquerda
  const sx = (x: number) => (x - cam) * U;
  const visivel = (a: number, b: number) => sx(b) > -40 && sx(a) < W + 40;
  const casas = useMemo(() => casasDe(j), [j.chamines]);
  const coberta = luaCoberta(j, j.t);
  const e = elevacao(j.t);
  const k = Math.max(0, Math.min(1, j.t / DUR_LUA));
  const luaX = W * (0.08 + 0.84 * k);
  const luaY = 68 - 44 * Math.sin(e);
  const amanhecer = Math.max(
    0,
    Math.min(1, (j.t - AMANHECE) / (DUR_NOITE - AMANHECE)),
  );
  const escondidoAgora = escondido(j);
  const recente = (tipo: string, s: number) =>
    j.avisos.some((a) => a.tipo === tipo && j.t - a.t < s);
  const visto = etapa === "jogo" && recente("visto", 1.1);
  const piscando = invulneravel(j) && Math.floor(j.t * 10) % 2 === 0;
  const jogando = etapa === "jogo";
  const venceu = etapa === "venceu";
  // a torre do Caçador, ao longe (fica parada na tela)
  const torreX = Math.round(W * 0.74);
  const lanterna = { x: torreX + 4, y: 46 };
  const fx = sx(j.feixe.x);
  const meia = (LARG_FEIXE / 2) * U;
  // as nuvens: chegam da direita, cobrem a lua e vão embora para a esquerda
  const nuvens = j.nuvens
    .map((n) => {
      const dt = j.t - n.t0;
      if (dt < -CHEGADA_NUVEM || dt > n.dur + 4) return null;
      const x =
        dt < 0
          ? luaX - dt * (W * 0.09)
          : dt < n.dur
            ? luaX - dt * 2
            : luaX - n.dur * 2 - (dt - n.dur) * (W * 0.09);
      return { x, y: luaY - 2, n };
    })
    .filter(Boolean) as { x: number; y: number }[];
  const passoAnda =
    j.andando && !escondidoAgora
      ? Math.floor(j.t * 8) % 2
      : j.andando
        ? Math.floor(j.t * 6) % 2
        : 0;
  const progresso = Math.min(1, j.x / j.fimX);
  const pert = Math.min(1, j.exposto / EXPOSTO_MAX);

  return (
    <div className="flex flex-col gap-2">
      {(jogando || venceu || etapa === "perdeu") && (
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            ATÉ A LUMEN
            <span
              className="relative inline-block h-2 w-16 bg-black/60 sm:w-24"
              aria-hidden
            >
              <span
                className="absolute inset-y-0 left-0 bg-[#f2c14e]"
                style={{ width: `${progresso * 100}%` }}
              />
            </span>
          </p>
          <span
            className="inline-flex items-center gap-0.5"
            aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}
          >
            {Array.from({ length: VIDAS }, (_, n) => (
              <span
                key={n}
                className={n < j.vidas ? "" : "opacity-25 grayscale"}
              >
                <Icone
                  nome="coracao"
                  className="inline-block w-3.5 align-middle"
                />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={visto ? "tremer" : ""}>
        {etapa === "antes" && antes && (
          <Falas falas={antes} onFim={() => setEtapa("jogo")} />
        )}
        {(jogando || venceu || etapa === "perdeu") && (
          <div
            ref={caixa}
            className="absolute inset-0 z-[5] overflow-hidden bg-[#0a0c1e]"
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="absolute inset-0 h-full w-full"
              shapeRendering="crispEdges"
              aria-hidden
            >
              {/* o céu em faixas; perto do fim, o amanhecer sobe do horizonte */}
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <rect
                  key={n}
                  x={0}
                  y={n * 20}
                  width={W}
                  height={20}
                  fill={
                    [
                      "#070918",
                      "#0a0d22",
                      "#0e122c",
                      "#121836",
                      "#161e40",
                      "#1a2448",
                    ][n]
                  }
                />
              ))}
              {amanhecer > 0 &&
                [0, 1, 2, 3].map((n) => (
                  <rect
                    key={n}
                    x={0}
                    y={120 - (n + 1) * 14 * amanhecer}
                    width={W}
                    height={14 * amanhecer + 1}
                    fill={["#c86a3a", "#a8584a", "#7a4a5a", "#4a3a5a"][n]}
                    opacity={0.35 + 0.5 * amanhecer}
                  />
                ))}
              <Estrelas W={W} />
              {/* a lua (atrás das nuvens) */}
              <SpriteG
                grade={LUA}
                paleta={PAL_LUA}
                x={Math.round(luaX - 8)}
                y={Math.round(luaY - 8)}
              />
              {nuvens.map((n, i) => (
                <SpriteG
                  key={i}
                  grade={NUVEM}
                  paleta={PAL_NUVEM}
                  x={Math.round(n.x - 20)}
                  y={Math.round(n.y - 6)}
                  escala={1.4}
                />
              ))}
              {/* os telhados lá longe (andam devagar) */}
              <Longe W={W} cam={cam} />
              {/* a torre do Caçador, com a lanterna vermelha */}
              <g>
                <rect
                  x={torreX - 6}
                  y={50}
                  width={20}
                  height={70}
                  fill="#141428"
                />
                <rect
                  x={torreX - 8}
                  y={46}
                  width={24}
                  height={5}
                  fill="#1c1c34"
                />
                <rect
                  x={torreX - 4}
                  y={30}
                  width={16}
                  height={16}
                  fill="#141428"
                />
                <rect
                  x={torreX - 6}
                  y={26}
                  width={20}
                  height={4}
                  fill="#1c1c34"
                />
                <rect
                  x={torreX}
                  y={40}
                  width={8}
                  height={6}
                  fill={coberta ? "#5a1a14" : "#ff3a2a"}
                />
                <rect
                  x={torreX + 2}
                  y={41}
                  width={3}
                  height={2}
                  fill={coberta ? "#7a2a1a" : "#ffd0a0"}
                />
                {[60, 76, 92].map((y) => (
                  <rect
                    key={y}
                    x={torreX + 2}
                    y={y}
                    width={4}
                    height={6}
                    fill="#2a2a48"
                  />
                ))}
              </g>
              {/* a parede da frente das casas, com janelas */}
              {casas.map((c, i) =>
                visivel(c.a, c.b) ? (
                  <g key={i}>
                    <rect
                      x={sx(c.a)}
                      y={FRENTE}
                      width={(c.b - c.a) * U}
                      height={H - FRENTE}
                      fill={PAREDE[c.cor]}
                    />
                    <rect
                      x={sx(c.a)}
                      y={FRENTE}
                      width={(c.b - c.a) * U}
                      height={3}
                      fill="#1a1830"
                    />
                    {Array.from(
                      { length: Math.max(0, Math.floor((c.b - c.a) / 2.2)) },
                      (_, n) => {
                        const wx = sx(c.a + 0.8 + n * 2.2);
                        const acesa = (i * 7 + n * 3) % 5 === 0;
                        return (
                          <g key={n}>
                            <rect
                              x={wx}
                              y={131}
                              width={12}
                              height={15}
                              fill={acesa ? "#e8a84a" : "#14122a"}
                            />
                            <rect
                              x={wx + 5}
                              y={131}
                              width={2}
                              height={15}
                              fill="#2a2440"
                            />
                            {acesa && (
                              <rect
                                x={wx + 1}
                                y={132}
                                width={4}
                                height={6}
                                fill="#ffd890"
                              />
                            )}
                            <rect
                              x={wx - 2}
                              y={146}
                              width={16}
                              height={2}
                              fill="#5a5070"
                            />
                            <rect
                              x={wx + 1}
                              y={154}
                              width={10}
                              height={14}
                              fill={(i + n) % 4 === 1 ? "#c8883a" : "#14122a"}
                            />
                            <rect
                              x={wx + 1}
                              y={154}
                              width={10}
                              height={2}
                              fill="#4a4060"
                            />
                          </g>
                        );
                      },
                    )}
                    {/* o vão entre uma casa e outra, com a tábua por cima */}
                    <rect
                      x={sx(c.b)}
                      y={TELHADO}
                      width={0.35 * U + 1}
                      height={H - TELHADO}
                      fill="#05060e"
                    />
                    <rect
                      x={sx(c.b) - 3}
                      y={PE + 1}
                      width={0.35 * U + 7}
                      height={3}
                      fill="#6a4a2a"
                    />
                  </g>
                ) : null,
              )}
              {/* o tampo dos telhados (telhas), onde o Helios anda */}
              {casas.map((c, i) =>
                visivel(c.a, c.b) ? (
                  <g key={i}>
                    <rect
                      x={sx(c.a)}
                      y={TELHADO}
                      width={(c.b - c.a) * U}
                      height={FRENTE - TELHADO}
                      fill={TELHA[c.cor]![0]}
                    />
                    <rect
                      x={sx(c.a)}
                      y={TELHADO}
                      width={(c.b - c.a) * U}
                      height={2}
                      fill={TELHA[c.cor]![2]}
                    />
                    <rect
                      x={sx(c.a)}
                      y={TELHADO + 6}
                      width={(c.b - c.a) * U}
                      height={1}
                      fill={TELHA[c.cor]![1]}
                    />
                    <rect
                      x={sx(c.a)}
                      y={FRENTE - 2}
                      width={(c.b - c.a) * U}
                      height={2}
                      fill={TELHA[c.cor]![1]}
                    />
                  </g>
                ) : null,
              )}
              {/* as sombras das chaminés no telhado (somem com a nuvem) */}
              {!coberta &&
                j.chamines.map((c, i) => {
                  const [a, b] = sombra(c, j.t);
                  if (!visivel(a, b)) return null;
                  return (
                    <g key={i}>
                      <rect
                        x={sx(a)}
                        y={TELHADO}
                        width={(b - a) * U}
                        height={FRENTE - TELHADO}
                        fill="#070a1a"
                        opacity={0.78}
                      />
                      <rect
                        x={sx(a)}
                        y={FRENTE - 1}
                        width={(b - a) * U}
                        height={1}
                        fill="#000"
                      />
                    </g>
                  );
                })}
              {/* a Lumen esperando no último telhado */}
              {visivel(j.fimX - 2, j.fimX + 2) && (
                <g>
                  <rect
                    x={sx(j.fimX) - 2}
                    y={TELHADO - 14}
                    width={4}
                    height={14}
                    fill="#4a3a2a"
                  />
                  <rect
                    x={sx(j.fimX) - 10}
                    y={TELHADO - 16}
                    width={20}
                    height={3}
                    fill="#6a5a3a"
                  />
                  <SpriteG
                    grade={LUMEN}
                    paleta={PALETA_LUMEN}
                    x={sx(j.fimX) - 9}
                    y={TELHADO - 33 - (Math.floor(j.t * 2) % 2)}
                    escala={1.1}
                  />
                </g>
              )}
              {/* as chaminés (o lado de onde vem a lua fica claro) */}
              {j.chamines.map((c, i) => {
                if (!visivel(c.x - 1, c.x + 1)) return null;
                const x = sx(c.x - c.w / 2);
                const w = c.w * U;
                const h = c.h * U;
                const luaEsq = e < Math.PI / 2;
                return (
                  <g key={i}>
                    <rect
                      x={x}
                      y={TELHADO + 4 - h}
                      width={w}
                      height={h}
                      fill="#4a3a3e"
                    />
                    <rect
                      x={luaEsq ? x : x + w / 2}
                      y={TELHADO + 4 - h}
                      width={w / 2}
                      height={h}
                      fill={coberta ? "#4a3a3e" : "#7a6a68"}
                    />
                    {Array.from({ length: Math.floor(h / 6) }, (_, n) => (
                      <rect
                        key={n}
                        x={x}
                        y={TELHADO + 4 - h + n * 6 + 5}
                        width={w}
                        height={1}
                        fill="#2a2226"
                      />
                    ))}
                    <rect
                      x={x - 2}
                      y={TELHADO + 4 - h - 4}
                      width={w + 4}
                      height={5}
                      fill="#5a4a4e"
                    />
                    <rect
                      x={x - 2}
                      y={TELHADO + 4 - h - 4}
                      width={w + 4}
                      height={1}
                      fill="#8a7a78"
                    />
                  </g>
                );
              })}
              {/* a luz da lanterna: um leque em degraus da torre até o telhado */}
              {!coberta && (
                <g opacity={venceu ? 0.4 : 1}>
                  {Array.from({ length: 20 }, (_, n) => {
                    const y = lanterna.y + n * ((FRENTE - lanterna.y) / 20);
                    const f = (y - lanterna.y) / (FRENTE - lanterna.y);
                    const a = lanterna.x + (fx - meia - lanterna.x) * f;
                    const b = lanterna.x + (fx + meia - lanterna.x) * f;
                    return (
                      <rect
                        key={n}
                        x={Math.round(a)}
                        y={Math.round(y)}
                        width={Math.max(2, Math.round(b - a))}
                        height={Math.ceil((FRENTE - lanterna.y) / 20) + 1}
                        fill="#ff3a2a"
                        opacity={0.1 + f * 0.1}
                      />
                    );
                  })}
                  <rect
                    x={fx - meia}
                    y={TELHADO}
                    width={meia * 2}
                    height={FRENTE - TELHADO}
                    fill="#ff4a3a"
                    opacity={0.38}
                  />
                  <rect
                    x={fx - meia}
                    y={TELHADO}
                    width={2}
                    height={FRENTE - TELHADO}
                    fill="#ff8a6a"
                  />
                  <rect
                    x={fx + meia - 2}
                    y={TELHADO}
                    width={2}
                    height={FRENTE - TELHADO}
                    fill="#ff8a6a"
                  />
                </g>
              )}
              {/* o Helios (escuro dentro da sombra; vermelho quando é visto) */}
              {!(piscando && !visto) && (
                <HeliosPx
                  x={Math.round(sx(j.x))}
                  y={PE}
                  espelhar={j.virado < 0}
                  paleta={
                    visto
                      ? PAL_HELIOS_VISTO
                      : escondidoAgora
                        ? PAL_HELIOS_SOMBRA
                        : PAL_HELIOS
                  }
                  passo={passoAnda}
                />
              )}
              {/* o olho: ele está quase te vendo */}
              {jogando && pert > 0.05 && !visto && (
                <g opacity={0.5 + pert * 0.5}>
                  <SpriteG
                    grade={OLHO}
                    paleta={{ R: "#ff3a2a", W: "#ffe8d0", K: "#140c22" }}
                    x={Math.round(sx(j.x) - 9)}
                    y={PE - 56}
                    escala={2}
                  />
                </g>
              )}
              {/* tudo escuro com a nuvem */}
              {coberta && (
                <rect
                  x={0}
                  y={0}
                  width={W}
                  height={H}
                  fill="#03040c"
                  opacity={0.45}
                />
              )}
              {/* no começo: a mãozinha mostra para onde ir */}
              {jogando && j.t < 3 && j.x < j.chamines[0]!.x + 3 && (
                <g className="piscar">
                  <rect
                    x={sx(j.x) + 22}
                    y={PE - 26}
                    width={10}
                    height={4}
                    fill="#f2c14e"
                  />
                  {[0, 1, 2].map((n) => (
                    <rect
                      key={n}
                      x={sx(j.x) + 32 + n * 2}
                      y={PE - 30 + n * 2}
                      width={2}
                      height={12 - n * 4}
                      fill="#f2c14e"
                    />
                  ))}
                </g>
              )}
            </svg>
            {visto && (
              <p
                className="pointer-events-none absolute left-1/2 top-[30%] -translate-x-1/2 bg-black/70 px-2 py-1 font-pixel text-xs text-[#ff6a5a] sm:text-base"
                style={{ textShadow: "2px 2px 0 #000" }}
              >
                VISTO!
              </p>
            )}
            {venceu && (
              <VitoriaTreino titulo="PASSOU!" onFim={() => setEtapa("fim")} />
            )}
            {etapa === "perdeu" && (
              <DerrotaTreino
                titulo={
                  j.motivo === "amanheceu" ? "AMANHECEU" : "O CAÇADOR TE VIU!"
                }
                linha={
                  j.motivo === "amanheceu"
                    ? "ANDE QUANDO A LUZ FOR EMBORA."
                    : "QUANDO A LUZ VIER, FIQUE NA SOMBRA."
                }
                desenho={<DicaSombra />}
                onDeNovo={() => {
                  const nj = novoJogo();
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
      {toque && jogando && (
        <div className="flex items-end justify-start gap-3">
          <JoystickLado onLado={(l) => (lado.current = l)} />
        </div>
      )}
      {!toque && jogando && (
        <p className="text-center text-[10px] text-muted">
          Setas (ou A e D): andar
        </p>
      )}
    </div>
  );
}

/** As estrelas (paradas). */
const Estrelas = memo(function Estrelas({ W }: { W: number }) {
  const pts = Array.from({ length: Math.round(W / 8) }, (_, n) => {
    const h = Math.imul(n + 1, 2654435761) >>> 0;
    return [h % W, 6 + ((h >>> 12) % 86), n % 5 === 0 ? 2 : 1];
  });
  return (
    <g>
      {pts.map(([x, y, s], n) => (
        <rect
          key={n}
          x={x}
          y={y}
          width={s}
          height={s}
          fill={n % 5 === 0 ? "#ffe8b0" : "#c8d0ff"}
          opacity={0.75}
        />
      ))}
    </g>
  );
});

/** Telhados e torres lá longe, recortados contra o céu (andam devagar). */
function Longe({ W, cam }: { W: number; cam: number }) {
  const off = (((cam * U * 0.25) % 64) + 64) % 64;
  const n = Math.ceil(W / 64) + 2;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = i * 64 - off;
        return (
          <g key={i}>
            <rect x={x} y={88} width={30} height={30} fill="#10142c" />
            <rect x={x + 4} y={82} width={22} height={6} fill="#10142c" />
            <rect x={x + 30} y={94} width={34} height={24} fill="#0c1026" />
            <rect x={x + 40} y={86} width={5} height={8} fill="#0c1026" />
            <rect
              x={x + 10}
              y={94}
              width={3}
              height={4}
              fill={i % 3 === 0 ? "#c8a050" : "#1a2040"}
            />
          </g>
        );
      })}
    </g>
  );
}

/** A dica da derrota: a lua, a chaminé, a sombra e o Helios escondido dentro dela; a luz vermelha passando. */
function DicaSombra() {
  return (
    <svg
      viewBox="0 0 120 60"
      className="block h-[34cqh] w-auto"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={120} height={60} fill="#0a0c1e" />
      <SpriteG grade={LUA} paleta={PAL_LUA} x={6} y={6} escala={0.9} />
      <rect x={0} y={44} width={120} height={8} fill="#6a7aa8" />
      <rect x={0} y={52} width={120} height={8} fill="#3a3450" />
      <rect x={34} y={22} width={12} height={24} fill="#7a6a68" />
      <rect x={40} y={22} width={6} height={24} fill="#4a3a3e" />
      <rect x={32} y={19} width={16} height={4} fill="#5a4a4e" />
      <rect x={34} y={44} width={52} height={8} fill="#070a1a" opacity={0.85} />
      <SpriteG
        grade={GRADE_HELIOS}
        paleta={PAL_HELIOS_SOMBRA}
        x={52}
        y={22}
        escala={0.46}
      />
      {Array.from({ length: 8 }, (_, n) => (
        <rect
          key={n}
          x={100 - n * 2 - 6 * (n / 8)}
          y={4 + n * 5}
          width={4 + n * 1.6}
          height={5}
          fill="#ff3a2a"
          opacity={0.25}
        />
      ))}
      <rect x={104} y={2} width={6} height={4} fill="#ff3a2a" />
      <rect x={82} y={44} width={22} height={8} fill="#ff4a3a" opacity={0.45} />
    </svg>
  );
}
