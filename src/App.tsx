import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { carregarCidade, carregarHistoria, preCarregarQuandoOcioso } from './ui/preCarregar';
import Home from './features/home/Home';
const ArcadeHub = lazy(() => import('./features/arcade/ArcadeHub'));
const EntradaCombate = lazy(() => import('./features/arcade/EntradaCombate'));
import BotaoSom from './ui/BotaoSom';
import AvisoSemInternet from './ui/AvisoSemInternet';
const Configuracoes = lazy(() => import('./features/config/Configuracoes'));
const PerfilCombatente = lazy(() => import('./features/arcade/PerfilCombatente'));
const MapaTrofeus = lazy(() => import('./features/arcade/MapaTrofeus'));
const SalaDoDuelo = lazy(() => import('./features/arcade/duelo/MeuBaralho'));
const DoisJogadores = lazy(() => import('./features/arcade/duelo/DoisJogadores'));
const DueloOnline = lazy(() => import('./features/arcade/duelo/DueloOnline'));
const ColiseuHistoria = lazy(carregarHistoria);
const LutaAcao = lazy(() => import('./features/acao/LutaAcao'));
const RomaNova = lazy(carregarCidade);
const ForjaDeTeste = lazy(() => import('./features/coliseu/ArvoreForja').then((m) => ({ default: m.ForjaDeTeste })));
const TelaOndasDoPrototipo = lazy(() => import('./features/coliseu/OndasColiseu').then((m) => ({ default: m.TelaOndasDoPrototipo })));
import { registrarAbandono } from './game/progresso';
import AberturaApp, { precisaAbertura } from './features/abertura/AberturaApp';
import VinhetaLudios, { precisaVinheta } from './features/abertura/VinhetaLudios';

// O SITE MAIS LEVE (18/12/2026): só a tela inicial e a abertura vêm junto; o resto baixa quando você entra

/**
 * CARREGANDO (20/12/2026, o Carlos: "uma tela preta de uns 5 segundos ao entrar na História, achei que tinha
 * travado"): enquanto a tela baixa, um aviso em pixel com três quadradinhos acendendo.
 */
function Carregando() {
  return (
    <div className="carregando fixed inset-0 flex flex-col items-center justify-center gap-3 bg-[#0a0604]" aria-busy="true" role="status" aria-label="Carregando">
      <p className="font-pixel text-[11px] text-[#f2c14e] [text-shadow:2px_2px_0_#5a2a12] sm:text-sm">CARREGANDO</p>
      <div className="flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="carregando-ponto block h-2.5 w-2.5 bg-[#f2c14e]" style={{ animationDelay: `${i * 220}ms` }} />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [abertura, setAbertura] = useState(precisaAbertura);
  // o logo LYUDIOS vem antes da abertura (19/12/2026)
  const [vinheta, setVinheta] = useState(() => precisaAbertura() && precisaVinheta());
  const fimVinheta = useCallback(() => setVinheta(false), []);
  // Fechou o app ou recarregou no meio de uma partida? Ela vale como derrota.
  useEffect(() => {
    registrarAbandono();
  }, []);
  // na tela inicial, parado: a História (o botão mais usado) já vai baixando
  const { pathname } = useLocation();
  const telaInicial = pathname === '/' && !abertura && !vinheta;
  useEffect(() => (telaInicial ? preCarregarQuandoOcioso(carregarHistoria) : undefined), [telaInicial]);

  return (
    <>
      <Suspense fallback={<Carregando />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/arena" element={<ArcadeHub />} />
          {/* Duelo: primeiro a sala (baralho, Jogar, 2 jogadores); depois a partida. */}
          <Route path="/arena/duelo" element={<SalaDoDuelo />} />
          <Route path="/arena/duelo/jogar" element={<EntradaCombate modo="duelo" />} />
          <Route path="/arena/duelo/2j" element={<DoisJogadores />} />
          <Route path="/arena/duelo/online" element={<DueloOnline modo="duelo" />} />
          <Route path="/arena/tribunal/online" element={<DueloOnline modo="tribunal" />} />
          <Route path="/arena/tribunal" element={<EntradaCombate modo="tribunal" />} />
          <Route path="/arena/baralho" element={<Navigate to="/arena/duelo" replace />} />
          <Route path="/arena/mapa/:ia" element={<MapaTrofeus />} />
          <Route path="/arena/perfil/:ia" element={<PerfilCombatente />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
          {/* O Ludus fica dentro do Coliseu (a base do modo História). */}
          <Route path="/ludus" element={<Navigate to="/coliseu" replace />} />
          <Route path="/coliseu" element={<ColiseuHistoria />} />
          <Route path="/luta-acao" element={<LutaAcao />} />
          {/* A Roma nova (03/12/2026): o mapa aberto em construção, aberto para todo mundo testar. */}
          <Route path="/roma-nova" element={<RomaNova />} />
          {/* só no dev: a forja com um save de teste na memória (para ver o equipamento) */}
          {import.meta.env.DEV && <Route path="/forja-teste" element={<ForjaDeTeste />} />}
          {/* As Ondas do Coliseu sem save (11/12/2026, o Lucas: "bota também de protótipo a onda"). */}
          <Route path="/ondas" element={<TelaOndasDoPrototipo />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
      <BotaoSom />
      <AvisoSemInternet />
      {abertura && !vinheta && <AberturaApp onFim={() => setAbertura(false)} />}
      {vinheta && <VinhetaLudios onFim={fimVinheta} />}
    </>
  );
}
