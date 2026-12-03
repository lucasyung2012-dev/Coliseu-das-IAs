import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Fala, Falante, Lugar } from "@/game/historia/roteiro";
import {
  AVISO,
  FORTE,
  PAUSA_TELHADO,
  QUEDA,
  VIDAS,
  ZONA_GATO,
  bandeira,
  cordaAtual,
  gato,
  novoJogo,
  panoEm,
  passo,
  ventoEm,
  type Corda,
  type Jogo,
  type Pano,
} from "@/game/historia/minigames/varal";
import Icone from "@/ui/pixel/Icones";
import { desbloquear } from "@/ui/som";
import { tocar } from "@/ui/somHistoria";
import { GATO_FERRO, PALETA_GATO_FERRO } from "@/ui/pixel/historia4";
import { LUMEN, PALETA_LUMEN } from "@/ui/pixel/historia5";
import { gradeGladiador } from "@/ui/pixel/sprites";
import { Falas, Palco } from "../Cenas";
import { usePausado } from "../Pausa";
import { BotaoSegurar, JoystickLado } from "./Controles";
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from "./PixelTreino";

/**
 * O VARAL DO VENTO (novo em 03/12/2026). O Helios atravessa os telhados andando nos varais, de lado:
 * a bandeira do próximo telhado avisa a rajada, o lençol vira vela e o gato de ferro espera no fim.
 * Lógica em game/historia/minigames/varal.ts.
 *
 * Tudo num <svg> só, em pixels de arte: a altura é sempre 180 e a largura acompanha a tela (no
 * iPad o varal inteiro cabe; no celular deitado aparece até o seguinte). O varal fica acima da
 * faixa dos botões de toque, e o Helios fica à direita do joystick.
 */
const VH = 180;
const U = 22; // pixels por unidade do varal
const TELHADO = 50; // largura do telhado entre dois varais
const CORDA_Y = 104; // onde o varal é amarrado
const TETO_Y = 114; // o chão do telhado
const CIMA_Y = 50; // o varal de roupa de cima
const PALETA_HELIOS = paletaDe("gemini");
const HELIOS = gradeGladiador("gemini");

/** Onde começa cada varal (em pixels do mundo). */
function inicios(cordas: Corda[]) {
  const out: number[] = [];
  let x = 0;
  for (const c of cordas) {
    out.push(x);
    x += c.L * U + TELHADO;
  }
  return out;
}

/** A altura do varal em x (com a barriga no meio e o peso do Helios afundando). */
function alturaCorda(a: number, b: number, x: number, hx: number | null) {
  const s = Math.max(0, Math.min(1, (x - a) / (b - a)));
  let y = CORDA_Y + 5 * Math.sin(Math.PI * s);
  if (hx !== null)
    y += 4 * Math.exp(-(((x - hx) / 16) ** 2)) * Math.sin(Math.PI * s) ** 0.3;
  return y;
}

/** A proporção da caixa do jogo (a largura do <svg> acompanha a tela). Ref de callback: a caixa só aparece no jogo. */
function useTamanho() {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [ar, setAr] = useState(1.8);
  useEffect(() => {
    if (!el) return;
    const medir = () =>
      el.clientHeight > 0 && setAr(el.clientWidth / el.clientHeight);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, ar] as const;
}

/** Um prédio com telhado de telhas, janelas acesas e a chaminé. */
function Predio({
  x,
  w,
  k,
  ultimo,
}: {
  x: number;
  w: number;
  k: number;
  ultimo?: boolean;
}) {
  const janelas: ReactNode[] = [];
  for (let jy = TETO_Y + 16; jy < VH - 4; jy += 16)
    for (let jx = x + 6; jx < x + w - 8; jx += 13) {
      const acesa = (jx * 7 + jy * 3 + k * 11) % 5 < 2;
      janelas.push(
        <rect
          key={`${jx}-${jy}`}
          x={jx}
          y={jy}
          width={5}
          height={7}
          fill={acesa ? "#f2b24a" : "#1a1626"}
        />,
      );
      if (acesa)
        janelas.push(
          <rect
            key={`b${jx}-${jy}`}
            x={jx}
            y={jy + 3}
            width={5}
            height={1}
            fill="#8a5a2a"
          />,
        );
    }
  return (
    <g>
      <rect x={x} y={TETO_Y} width={w} height={VH - TETO_Y} fill="#3a2e3e" />
      <rect x={x} y={TETO_Y} width={2} height={VH - TETO_Y} fill="#4e4054" />
      <rect
        x={x + w - 2}
        y={TETO_Y}
        width={2}
        height={VH - TETO_Y}
        fill="#241c28"
      />
      {janelas}
      {/* o telhado de telhas (fileiras em escada) */}
      <rect x={x - 3} y={TETO_Y} width={w + 6} height={6} fill="#8a3a2a" />
      <rect x={x - 3} y={TETO_Y} width={w + 6} height={1} fill="#c86a4a" />
      {Array.from({ length: Math.ceil((w + 6) / 5) }, (_, i) => (
        <rect
          key={i}
          x={x - 3 + i * 5}
          y={TETO_Y + 2 + (i % 2)}
          width={1}
          height={3}
          fill="#5a2218"
        />
      ))}
      <rect x={x - 3} y={TETO_Y + 6} width={w + 6} height={2} fill="#2a1c22" />
      {/* a chaminé */}
      {!ultimo && (
        <g>
          <rect
            x={x + w * 0.55}
            y={TETO_Y - 14}
            width={8}
            height={14}
            fill="#6a5a5a"
          />
          <rect
            x={x + w * 0.55 - 1}
            y={TETO_Y - 16}
            width={10}
            height={3}
            fill="#4a3a3a"
          />
          <rect
            x={x + w * 0.55 + 1}
            y={TETO_Y - 12}
            width={2}
            height={10}
            fill="#8a7a7a"
          />
        </g>
      )}
    </g>
  );
}

/** O poste do varal (com a travessa do varal de roupa de cima). */
function Poste({ x }: { x: number }) {
  return (
    <g>
      <rect
        x={x - 1}
        y={CIMA_Y - 2}
        width={3}
        height={TETO_Y - CIMA_Y + 2}
        fill="#5a3a22"
      />
      <rect
        x={x - 1}
        y={CIMA_Y - 2}
        width={1}
        height={TETO_Y - CIMA_Y + 2}
        fill="#8a5a32"
      />
      <rect x={x - 4} y={CIMA_Y - 2} width={9} height={2} fill="#5a3a22" />
      <rect x={x - 3} y={CORDA_Y - 1} width={7} height={2} fill="#3a2414" />
    </g>
  );
}

/** Uma corda em pixel: colunas de 2px seguindo a barriga. */
function CordaPx({
  a,
  b,
  y,
  cor = "#e8d4a6",
  sombra = "#5a4a2a",
  grossa = false,
}: {
  a: number;
  b: number;
  y: (x: number) => number;
  cor?: string;
  sombra?: string;
  grossa?: boolean;
}) {
  const out: ReactNode[] = [];
  for (let x = a; x < b; x += 2) {
    const yy = Math.round(y(x));
    out.push(
      <rect
        key={x}
        x={x}
        y={yy}
        width={2}
        height={grossa ? 2 : 1}
        fill={cor}
      />,
    );
    out.push(
      <rect
        key={`s${x}`}
        x={x}
        y={yy + (grossa ? 2 : 1)}
        width={2}
        height={1}
        fill={sombra}
      />,
    );
  }
  return <g>{out}</g>;
}

/** A roupa pendurada no varal de cima: balança com o vento (v com sinal) e tremula no aviso. */
function Roupa({
  p,
  x,
  y,
  v,
  t,
  aviso,
  dentro,
}: {
  p: Pano;
  x: number;
  y: number;
  v: number;
  t: number;
  aviso: number;
  dentro: boolean;
}) {
  const forte = Math.min(1, Math.abs(v) / 3.6);
  const lado = Math.sign(v) || 1;
  const trem = aviso * Math.sin(t * 22 + x) * 1.2;
  if (p.tipo === "lencol") {
    const w = Math.round(p.w * U);
    const h = 40;
    const linhas: ReactNode[] = [];
    for (let r = 0; r < h; r += 2) {
      const f = r / h;
      // em pixel: cada faixa de 2 linhas se desloca com o vento (mais embaixo, mais) e a barriga com o Helios dentro
      const dx = Math.round(
        lado * forte * f * f * 14 +
          trem * f +
          (dentro ? Math.sin(f * Math.PI) * 3 : 0),
      );
      linhas.push(
        <rect
          key={r}
          x={x - w / 2 + dx}
          y={y + r}
          width={w}
          height={2}
          fill={r % 8 < 2 ? "#d8d0c0" : "#ece6d8"}
        />,
      );
      linhas.push(
        <rect
          key={`s${r}`}
          x={x - w / 2 + dx + w - 2}
          y={y + r}
          width={2}
          height={2}
          fill="#b8b0a0"
        />,
      );
    }
    return (
      <g>
        {linhas}
        <rect x={x - w / 2 + 2} y={y - 1} width={2} height={3} fill="#6a4a2a" />
        <rect x={x + w / 2 - 4} y={y - 1} width={2} height={3} fill="#6a4a2a" />
      </g>
    );
  }
  const dx = Math.round(lado * forte * 5 + trem);
  if (p.tipo === "tunica")
    return (
      <g>
        <rect x={x - 4 + dx * 0.4} y={y} width={9} height={4} fill="#4a7ab8" />
        <rect
          x={x - 3 + dx * 0.7}
          y={y + 4}
          width={7}
          height={8}
          fill="#4a7ab8"
        />
        <rect
          x={x - 3 + dx * 0.7}
          y={y + 4}
          width={7}
          height={1}
          fill="#7aa8e0"
        />
        <rect x={x - 3 + dx} y={y + 11} width={7} height={1} fill="#2a4a7a" />
      </g>
    );
  return (
    <g>
      <rect x={x + dx * 0.4} y={y} width={3} height={5} fill="#c84a3a" />
      <rect x={x + dx * 0.8} y={y + 5} width={5} height={2} fill="#c84a3a" />
      <rect x={x} y={y} width={3} height={1} fill="#e8e0d0" />
    </g>
  );
}

/** A bandeira do próximo telhado: caída na calmaria; esticada para o lado do vento, maior quanto mais forte. */
function Bandeira({ x, j }: { x: number; j: Jogo }) {
  const b = j.noTelhado > 0 || j.caindo ? null : bandeira(j);
  const topo = CIMA_Y - 16;
  const out: ReactNode[] = [];
  if (!b) {
    for (let r = 0; r < 14; r++)
      out.push(
        <rect
          key={r}
          x={x + 2 + (r > 9 ? 1 : 0)}
          y={topo + 1 + r}
          width={4 - (r > 11 ? 1 : 0)}
          height={1}
          fill={r % 4 < 2 ? "#c83a3a" : "#a82a2a"}
        />,
      );
  } else {
    // três tamanhos: fraca, forte e muito forte (a de duas pontas)
    const comp = b.forca < 1.0 ? 12 : b.forca < FORTE ? 18 : 26;
    const bate = 14 + b.forca * 4;
    for (let c = 0; c < comp; c++) {
      const onda = Math.round(
        Math.sin(j.t * bate - c * 0.6) * (0.4 + c / comp) * 2,
      );
      const xx = b.lado > 0 ? x + 2 + c : x - 1 - c;
      const cor = c % 6 < 3 ? "#ff5a3a" : "#c82a2a";
      if (b.forca >= FORTE && c > comp - 7) {
        out.push(
          <rect
            key={c}
            x={xx}
            y={topo + 1 + onda}
            width={1}
            height={2}
            fill={cor}
          />,
        );
        out.push(
          <rect
            key={`p${c}`}
            x={xx}
            y={topo + 5 + onda}
            width={1}
            height={2}
            fill={cor}
          />,
        );
      } else
        out.push(
          <rect
            key={c}
            x={xx}
            y={topo + 1 + onda}
            width={1}
            height={6}
            fill={cor}
          />,
        );
    }
  }
  return (
    <g>
      <rect x={x} y={topo} width={2} height={TETO_Y - topo} fill="#8a8a98" />
      <rect x={x} y={topo} width={1} height={TETO_Y - topo} fill="#c8c8d8" />
      <rect x={x - 1} y={topo - 2} width={4} height={2} fill="#f2c14e" />
      {out}
    </g>
  );
}

/** As linhas do vento: na calmaria nada; no aviso, vêm do lado de onde sopra até chegar no Helios. */
function LinhasVento({
  j,
  camX,
  W,
  hx,
}: {
  j: Jogo;
  camX: number;
  W: number;
  hx: number;
}) {
  if (j.noTelhado > 0 || j.caindo) return null;
  const b = bandeira(j);
  const v = ventoEm(j.rajadas, j.tc);
  if (!b && Math.abs(v) < 0.1) return null;
  const lado = b ? b.lado : v > 0 ? 1 : -1;
  const forca = b ? b.forca : Math.abs(v);
  // a frente da rajada: da beira da tela até o Helios
  const frac = b && b.falta > 0 ? 1 - b.falta / AVISO : 1;
  const a = lado > 0 ? camX : hx + (camX + W - hx) * (1 - frac);
  const z =
    lado > 0 ? camX + (hx - camX) * frac + (frac >= 1 ? W : 0) : camX + W;
  const n = Math.round(10 + forca * 5);
  const out: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const y = 18 + ((i * 53) % 118);
    const comp = 6 + forca * 3 + (i % 3) * 3;
    const vel = 160 + forca * 50 + (i % 4) * 20;
    const x =
      camX +
      ((((i * 97 + j.t * vel * lado) % (W + 40)) + (W + 40)) % (W + 40)) -
      20;
    if (x + comp < a || x > z) continue;
    out.push(
      <rect
        key={i}
        x={Math.round(x)}
        y={y}
        width={Math.round(comp)}
        height={1}
        fill="#e4f2ff"
        opacity={0.8}
      />,
    );
  }
  return <g>{out}</g>;
}

export function VaralVento({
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
    "antes" | "jogo" | "perdeu" | "venceu" | "fim"
  >(antes?.length ? "antes" : "jogo");
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const teclas = useRef({ esq: false, dir: false, andar: false });
  const toqueEnt = useRef({ lado: 0 as -1 | 0 | 1, andar: false });
  const causa = useRef<"vento" | "forte" | "lencol" | "gato" | "balanco">(
    "vento",
  );
  const camRef = useRef<number | null>(null);
  const pausado = usePausado();
  const [caixa, ar] = useTamanho();
  const toque =
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)").matches;

  useEffect(() => {
    const mudar = (ev: KeyboardEvent, baixo: boolean) => {
      if (
        (ev.target as HTMLElement | null)?.closest?.("button, input, textarea")
      )
        return;
      const k = ev.key.toLowerCase();
      const t = teclas.current;
      if (k === "arrowleft" || k === "a") t.esq = baixo;
      else if (k === "arrowright" || k === "d") t.dir = baixo;
      else if (k === "arrowup" || k === "w" || k === " ") t.andar = baixo;
      else return;
      ev.preventDefault();
      if (baixo) desbloquear();
    };
    const d = (ev: KeyboardEvent) => mudar(ev, true);
    const u = (ev: KeyboardEvent) => mudar(ev, false);
    // trocou de janela ou de aba: o keyup se perde, então solta tudo (senão o Helios anda sozinho)
    const soltar = () => {
      teclas.current = { esq: false, dir: false, andar: false };
      toqueEnt.current = { lado: 0, andar: false };
    };
    const vis = () => document.hidden && soltar();
    window.addEventListener("keydown", d);
    window.addEventListener("keyup", u);
    window.addEventListener("blur", soltar);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("keydown", d);
      window.removeEventListener("keyup", u);
      window.removeEventListener("blur", soltar);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  useEffect(() => {
    if (etapa !== "jogo" || pausado) return;
    let id = 0;
    let t0 = performance.now();
    let perdeuEm = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      if (perdeuEm) {
        // a queda do último coração ainda aparece, e só então a tela de derrota
        const extra = (agora - perdeuEm) / 1000;
        setJogo({ ...jogoRef.current, t: jogoRef.current.t + extra });
        if (extra > 0.9) {
          setEtapa("perdeu");
          return;
        }
        id = requestAnimationFrame(quadro);
        return;
      }
      const velho = jogoRef.current;
      const t = teclas.current;
      const lado = (t.dir ? 1 : 0) - (t.esq ? 1 : 0) || toqueEnt.current.lado;
      const novo = passo(
        velho,
        { lado: lado as -1 | 0 | 1, andar: t.andar || toqueEnt.current.andar },
        dt,
      );
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === "rajada") tocar("esquiva");
        if (av.tipo === "vira") tocar("finta");
        if (av.tipo === "chegou") tocar("selecionar");
        if (av.tipo === "agacha") tocar("guarda");
        if (av.tipo === "bote") tocar("espadas");
        if (av.tipo === "caiu") {
          tocar("dano");
          const v = Math.abs(ventoEm(velho.rajadas, velho.tc));
          causa.current = novo.caindo?.porGato
            ? "gato"
            : panoEm(cordaAtual(velho), velho.x) && velho.andando
              ? "lencol"
              : v >= FORTE * 0.8 && (velho.andando || velho.firme < 0.9)
                ? "forte"
                : v > 0.4
                  ? "vento"
                  : "balanco";
        }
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
        perdeuEm = agora;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const W = Math.round(VH * ar);
  const ini = inicios(j.cordas);
  const c = cordaAtual(j);
  const a = ini[j.corda]!;
  const b = a + c.L * U;
  // onde o Helios está (no varal, ou atravessando o telhado)
  const noTeto = j.noTelhado > 0 || j.fim === "ganhou";
  const hx =
    j.noTelhado > 0
      ? b + (1 - j.noTelhado / PAUSA_TELHADO) * TELHADO
      : j.fim === "ganhou"
        ? b + 8
        : a + j.x * U;
  // a câmera: o Helios à esquerda (longe do joystick) e o telhado do fim à vista quando couber
  const alvo = Math.min(
    hx - W * 0.17,
    Math.max(hx - W * 0.42, b + TELHADO + 20 - W),
  );
  if (camRef.current === null || etapa !== "jogo") camRef.current = alvo;
  camRef.current += (alvo - camRef.current) * 0.12;
  const camX = Math.round(camRef.current);
  const vento = j.noTelhado > 0 || j.caindo ? 0 : ventoEm(j.rajadas, j.tc);
  const band = j.noTelhado > 0 || j.caindo ? null : bandeira(j);
  const aviso = band && band.falta > 0 ? 1 - band.falta / AVISO : 0;
  const g = c.gato ? gato(j) : null;
  // a rajada forte vindo: o botão de andar fica vermelho (pare!)
  const forteVindo = !!band && band.forca >= FORTE;
  const ultimoTeto =
    ini[j.cordas.length - 1]! + j.cordas[j.cordas.length - 1]!.L * U;
  const fimJogo = etapa === "venceu";
  const naCorda = !noTeto && !j.caindo;
  const pano = naCorda ? panoEm(c, j.x) : null;

  // o Helios: pende com o equilíbrio; caindo, gira e despenca no beco
  const quedaT = j.caindo ? Math.min(QUEDA, j.t - j.caindo.t) : 0;
  const hy = j.caindo
    ? alturaCorda(a, b, hx, hx) + 150 * quedaT * quedaT
    : noTeto
      ? TETO_Y
      : alturaCorda(a, b, hx, hx);
  const ang = j.caindo
    ? j.caindo.lado * (50 + quedaT * 260)
    : noTeto
      ? 0
      : j.th * 38;

  const telhados: ReactNode[] = [];
  for (let k = 0; k <= j.cordas.length; k++) {
    const x0 = k === 0 ? -TELHADO - 60 : ini[k - 1]! + j.cordas[k - 1]!.L * U;
    const w = k === 0 ? TELHADO + 60 : k === j.cordas.length ? 120 : TELHADO;
    if (x0 > camX + W + 10 || x0 + w < camX - 10) continue;
    telhados.push(
      <Predio key={k} x={x0} w={w} k={k} ultimo={k === j.cordas.length} />,
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {etapa !== "antes" && etapa !== "fim" && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
            OS VARAIS - {Math.min(j.corda + 1, j.cordas.length)}/
            {j.cordas.length}
          </p>
          <span
            className="inline-flex items-center gap-0.5"
            aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}
          >
            {Array.from({ length: VIDAS }, (_, k) => (
              <span
                key={k}
                className={k < j.vidas ? "" : "opacity-25 grayscale"}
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
      <Palco
        lugar={lugar}
        className={j.caindo && j.t - j.caindo.t < 0.3 ? "tremer" : ""}
      >
        {etapa === "antes" && antes && (
          <Falas falas={antes} onFim={() => setEtapa("jogo")} />
        )}
        {(etapa === "jogo" || etapa === "perdeu" || fimJogo) && (
          <div
            ref={caixa}
            className="absolute inset-0 z-[5] overflow-hidden"
            style={{ containerType: "size" }}
          >
            <svg
              viewBox={`${camX} 0 ${W} ${VH}`}
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              shapeRendering="crispEdges"
              aria-hidden
            >
              {/* a cidade de longe fica mais escura (o perto se destaca); o beco lá embaixo, escuro, com lampiões bem longe */}
              <rect
                x={camX - 10}
                y={0}
                width={W + 20}
                height={VH}
                fill="#06040c"
                opacity={0.38}
              />
              <rect
                x={camX - 10}
                y={TETO_Y + 8}
                width={W + 20}
                height={VH}
                fill="#120e1a"
              />
              <rect
                x={camX - 10}
                y={TETO_Y + 30}
                width={W + 20}
                height={VH}
                fill="#0a0810"
              />
              {Array.from({ length: Math.ceil(W / 90) + 2 }, (_, i) => {
                const lx = Math.floor(camX / 90) * 90 + i * 90 + 40;
                return (
                  <g key={i}>
                    <rect
                      x={lx}
                      y={VH - 14}
                      width={1}
                      height={14}
                      fill="#2a2430"
                    />
                    <rect
                      x={lx - 1}
                      y={VH - 16}
                      width={3}
                      height={2}
                      fill="#ffb84a"
                    />
                  </g>
                );
              })}
              {telhados}
              {/* os postes e as cordas de todos os varais à vista */}
              {j.cordas.map((cc, k) => {
                const ca = ini[k]!;
                const cb = ca + cc.L * U;
                if (ca > camX + W + 20 || cb < camX - 20) return null;
                const comHelios = k === j.corda && naCorda ? hx : null;
                return (
                  <g key={k}>
                    <Poste x={ca} />
                    <Poste x={cb} />
                    {/* o varal de roupa, em cima */}
                    <CordaPx
                      a={ca}
                      b={cb}
                      y={(x) =>
                        CIMA_Y + 4 * Math.sin(Math.PI * ((x - ca) / (cb - ca)))
                      }
                      cor="#a89a7a"
                      sombra="#4a4030"
                    />
                    {cc.panos.map((p, i) => {
                      const px = ca + p.x * U;
                      const py =
                        CIMA_Y + 1 + 4 * Math.sin((Math.PI * p.x) / cc.L);
                      return (
                        <Roupa
                          key={i}
                          p={p}
                          x={px}
                          y={py}
                          v={k === j.corda ? vento : 0}
                          t={j.t}
                          aviso={k === j.corda ? aviso : 0}
                          dentro={k === j.corda && pano === p}
                        />
                      );
                    })}
                    {/* a zona do bote do gato: a ponta do varal fica vermelha quando ele agacha */}
                    {cc.gato && k === j.corda && g && g.fase !== "espera" && (
                      <g
                        opacity={
                          g.fase === "bote"
                            ? 1
                            : 0.35 + 0.55 * (Math.floor(j.t * 8) % 2)
                        }
                      >
                        {Array.from(
                          { length: Math.floor((ZONA_GATO * U) / 4) },
                          (_, i) => (
                            <rect
                              key={i}
                              x={cb - ZONA_GATO * U + i * 4}
                              y={
                                Math.round(
                                  alturaCorda(
                                    ca,
                                    cb,
                                    cb - ZONA_GATO * U + i * 4,
                                    null,
                                  ),
                                ) - 4
                              }
                              width={2}
                              height={2}
                              fill="#ff4a3a"
                            />
                          ),
                        )}
                      </g>
                    )}
                    <CordaPx
                      a={ca}
                      b={cb}
                      y={(x) => alturaCorda(ca, cb, x, comHelios)}
                      grossa
                    />
                  </g>
                );
              })}
              {/* a bandeira no telhado do fim deste varal */}
              <Bandeira x={b + TELHADO - 12} j={j} />
              {/* o gato de ferro no último telhado, de olho na coruja: agacha (mexe o rabo) e dá o bote na ponta do varal */}
              {(() => {
                const gx = ultimoTeto + 16;
                const gg =
                  j.corda === j.cordas.length - 1 && !j.noTelhado ? g : null;
                const fase = gg?.fase ?? "espera";
                const p = gg?.p ?? 0;
                const alcance = ZONA_GATO * U + 6;
                let dx = 0;
                let dy = 0;
                if (fase === "agacha") {
                  dx = Math.floor(j.t * 14) % 2;
                  dy = 3;
                } else if (fase === "bote") {
                  const q = Math.min(1, p * 2.2);
                  dx = -alcance * q;
                  dy = -Math.sin(q * Math.PI) * 18 + (q >= 1 ? 6 : 0);
                } else if (gg) {
                  // voltando para o telhado depois do bote
                  const ult = j.botes.filter((t) => t + 0.35 <= j.tc).pop();
                  const volta =
                    ult === undefined
                      ? 1
                      : Math.min(1, (j.tc - ult - 0.35) / 0.5);
                  dx = -alcance * (1 - volta);
                  dy =
                    volta < 1
                      ? 6 * (1 - volta) - Math.sin(volta * Math.PI) * 8
                      : 0;
                }
                return (
                  <SpriteG
                    grade={GATO_FERRO}
                    paleta={{
                      ...PALETA_GATO_FERRO,
                      E: fase === "espera" ? "#a82a2a" : "#ff4a2a",
                    }}
                    x={gx + dx}
                    y={TETO_Y - 27 + dy}
                    escala={1.25}
                    espelhar
                  />
                );
              })()}
              <LinhasVento j={j} camX={camX} W={W} hx={hx} />
              {/* o Helios (e a Lumen no ombro), pendendo em volta dos pés */}
              {etapa !== "perdeu" && (
                <g transform={`translate(${hx} ${hy}) rotate(${ang})`}>
                  <SpriteG
                    grade={HELIOS}
                    paleta={PALETA_HELIOS}
                    x={-23}
                    y={-50}
                  />
                  {!j.caindo && (
                    <SpriteG
                      grade={LUMEN}
                      paleta={PALETA_LUMEN}
                      x={-20}
                      y={-60}
                      escala={0.7}
                    />
                  )}
                </g>
              )}
              {/* a Lumen voa quando ele cai */}
              {j.caindo && (
                <SpriteG
                  grade={LUMEN}
                  paleta={PALETA_LUMEN}
                  x={hx - 8}
                  y={
                    CORDA_Y - 70 - quedaT * 10 + (Math.floor(j.t * 10) % 2) * 2
                  }
                  escala={0.7}
                />
              )}
              {/* atravessando o lençol: o pano passa por cima dele, arrastando */}
              {pano && etapa === "jogo" && (
                <g opacity={0.6}>
                  <Roupa
                    p={pano}
                    x={a + pano.x * U}
                    y={CIMA_Y + 1 + 4 * Math.sin((Math.PI * pano.x) / c.L)}
                    v={vento}
                    t={j.t}
                    aviso={aviso}
                    dentro
                  />
                </g>
              )}
              {/* o equilíbrio: a barrinha em cima da cabeça (vermelho nas pontas) */}
              {naCorda && etapa === "jogo" && (
                <g>
                  {Array.from({ length: 11 }, (_, k) => (
                    <rect
                      key={k}
                      x={hx - 22 + k * 4}
                      y={hy - 70}
                      width={4}
                      height={3}
                      fill={
                        k === 0 || k === 10
                          ? "#c83a2a"
                          : k === 1 || k === 9
                            ? "#c8883a"
                            : "#3a8a4a"
                      }
                    />
                  ))}
                  <rect
                    x={hx - 23}
                    y={hy - 71}
                    width={46}
                    height={1}
                    fill="#000"
                    opacity={0.6}
                  />
                  {/* para onde o corpo está inclinado (amarelo) e quanto ele pende (branco) */}
                  <rect
                    x={Math.round(hx + j.pose * 21) - 2}
                    y={hy - 66}
                    width={4}
                    height={2}
                    fill="#f2c14e"
                  />
                  <rect
                    x={
                      Math.round(hx + Math.max(-1, Math.min(1, j.th)) * 21) - 1
                    }
                    y={hy - 73}
                    width={2}
                    height={7}
                    fill="#ffffff"
                  />
                </g>
              )}
              {/* no comecinho, a dica de andar: uma setinha de pixel na frente dele */}
              {etapa === "jogo" && j.corda === 0 && j.x < 0.3 && !j.caindo && (
                <g className="piscar">
                  <rect
                    x={hx + 14}
                    y={hy - 30}
                    width={6}
                    height={2}
                    fill="#f2c14e"
                  />
                  <rect
                    x={hx + 20}
                    y={hy - 33}
                    width={2}
                    height={8}
                    fill="#f2c14e"
                  />
                  <rect
                    x={hx + 22}
                    y={hy - 31}
                    width={2}
                    height={4}
                    fill="#f2c14e"
                  />
                </g>
              )}
            </svg>
            {fimJogo && (
              <VitoriaTreino
                titulo="OUTRO LADO!"
                onFim={() => setEtapa("fim")}
              />
            )}
            {etapa === "perdeu" && (
              <DerrotaTreino
                titulo={
                  causa.current === "gato"
                    ? "O BOTE DO GATO"
                    : causa.current === "forte"
                      ? "A RAJADA FORTE"
                      : "CAIU DO VARAL"
                }
                linha={
                  causa.current === "gato"
                    ? "SAIA DA PONTA ANTES DO BOTE."
                    : causa.current === "lencol"
                      ? "ATRAVESSE O LENÇOL ENTRE AS RAJADAS."
                      : causa.current === "balanco"
                        ? "PENDEU? INCLINE PARA O OUTRO LADO."
                        : causa.current === "forte"
                          ? "BANDEIRA COMPRIDA: PARE ANTES E INCLINE."
                          : "INCLINE CONTRA O VENTO ANTES DE ELE CHEGAR."
                }
                desenho={<DicaVaral causa={causa.current} />}
                onDeNovo={() => {
                  const nj = novoJogo();
                  jogoRef.current = nj;
                  camRef.current = null;
                  setJogo(nj);
                  setEtapa("jogo");
                }}
              />
            )}
          </div>
        )}
        {etapa === "fim" && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === "jogo" && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-2">
            <JoystickLado onLado={(l) => (toqueEnt.current.lado = l)} />
          </div>
          <BotaoSegurar
            aria="Andar"
            onDown={() => (toqueEnt.current.andar = true)}
            onUp={() => (toqueEnt.current.andar = false)}
            className={`controle-toque flex select-none items-center justify-center gap-2 rounded-lg border-2 bg-black/55 px-5 font-pixel text-xs ${forteVindo ? "border-[#ff5a4a] text-[#ff5a4a]" : "border-[#f2c14e] text-[#f2c14e]"}`}
            style={{
              touchAction: "none",
              minHeight: "4.5rem",
              minWidth: "8rem",
            }}
          >
            <Icone nome={forteVindo ? "proibido" : "dir"} className="w-5" />{" "}
            ANDAR
          </BotaoSegurar>
        </div>
      )}
      {!toque && etapa === "jogo" && (
        <p className="text-center text-[10px] text-muted">
          Setas de lado: inclinar - seta para cima ou espaço (segure): andar
        </p>
      )}
    </div>
  );
}

/** O desenho da dica na derrota. */
function DicaVaral({
  causa,
}: {
  causa: "vento" | "forte" | "lencol" | "gato" | "balanco";
}) {
  if (causa === "balanco")
    return (
      <svg
        viewBox="0 0 70 44"
        className="h-[30cqh] w-auto"
        shapeRendering="crispEdges"
        aria-hidden
      >
        {Array.from({ length: 11 }, (_, k) => (
          <rect
            key={k}
            x={13 + k * 4}
            y={4}
            width={4}
            height={3}
            fill={
              k === 0 || k === 10
                ? "#c83a2a"
                : k === 1 || k === 9
                  ? "#c8883a"
                  : "#3a8a4a"
            }
          />
        ))}
        <rect x={50} y={2} width={2} height={7} fill="#ffffff" />
        {/* a setinha: inclinar para o outro lado */}
        <rect x={30} y={13} width={10} height={2} fill="#9fe8a0" />
        <rect x={28} y={11} width={2} height={6} fill="#9fe8a0" />
        <rect x={26} y={13} width={2} height={2} fill="#9fe8a0" />
        <rect x={0} y={42} width={70} height={1} fill="#d8c49a" />
        <g transform="translate(35 42) rotate(16)">
          <SpriteG
            grade={HELIOS}
            paleta={PALETA_HELIOS}
            x={-11.5}
            y={-25}
            escala={0.5}
          />
        </g>
      </svg>
    );
  if (causa === "gato")
    return (
      <svg
        viewBox="0 0 90 40"
        className="h-[30cqh] w-auto"
        shapeRendering="crispEdges"
        aria-hidden
      >
        <rect x={0} y={30} width={90} height={1} fill="#d8c49a" />
        <rect x={52} y={31} width={38} height={3} fill="#ff4a3a" />
        <SpriteG
          grade={GATO_FERRO}
          paleta={PALETA_GATO_FERRO}
          x={58}
          y={6}
          espelhar
        />
        <g transform="translate(26 30)">
          <SpriteG
            grade={HELIOS}
            paleta={PALETA_HELIOS}
            x={-11.5}
            y={-25}
            escala={0.5}
          />
        </g>
        <rect x={38} y={14} width={8} height={2} fill="#9fe8a0" />
        <rect x={36} y={12} width={2} height={6} fill="#9fe8a0" />
        <rect x={34} y={14} width={2} height={2} fill="#9fe8a0" />
      </svg>
    );
  return (
    <svg
      viewBox="0 0 90 44"
      className="h-[30cqh] w-auto"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {/* a bandeira para a direita */}
      <rect x={70} y={4} width={2} height={40} fill="#c8c8d8" />
      {Array.from({ length: 14 }, (_, c) => (
        <rect
          key={c}
          x={72 + c}
          y={5 + (c % 3 === 1 ? 1 : 0)}
          width={1}
          height={4}
          fill={c % 4 < 2 ? "#e84a3a" : "#b82a2a"}
        />
      ))}
      {[10, 18, 26].map((y, i) => (
        <rect
          key={y}
          x={6 + i * 4}
          y={y}
          width={14}
          height={1}
          fill="#cfe6ff"
        />
      ))}
      {causa === "lencol" && (
        <rect x={40} y={8} width={16} height={22} fill="#ece6d8" />
      )}
      <rect x={0} y={38} width={66} height={1} fill="#d8c49a" />
      {/* o Helios pendendo CONTRA o vento (para a esquerda) */}
      <g
        transform={`translate(${causa === "lencol" ? 24 : 40} 38) rotate(-14)`}
      >
        <SpriteG
          grade={HELIOS}
          paleta={PALETA_HELIOS}
          x={-11.5}
          y={-25}
          escala={0.5}
        />
      </g>
    </svg>
  );
}
