import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Home from './features/home/Home';
import ArcadeHub from './features/arcade/ArcadeHub';
import EntradaCombate from './features/arcade/EntradaCombate';
import BotaoSom from './ui/BotaoSom';
import AvisoSemInternet from './ui/AvisoSemInternet';
import Configuracoes from './features/config/Configuracoes';
import PerfilCombatente from './features/arcade/PerfilCombatente';
import MapaTrofeus from './features/arcade/MapaTrofeus';
import SalaDoDuelo from './features/arcade/duelo/MeuBaralho';
import DoisJogadores from './features/arcade/duelo/DoisJogadores';
import DueloOnline from './features/arcade/duelo/DueloOnline';
import ColiseuHistoria from './features/coliseu/ColiseuHistoria';
import LutaAcao from './features/acao/LutaAcao';
import RomaNova from './features/roma/RomaNova';
import { ForjaDeTeste } from './features/coliseu/ArvoreForja';
import { TelaOndasDoPrototipo } from './features/coliseu/OndasColiseu';
import { registrarAbandono } from './game/progresso';
import AberturaApp, { precisaAbertura } from './features/abertura/AberturaApp';

export default function App() {
  const [abertura, setAbertura] = useState(precisaAbertura);
  // Fechou o app ou recarregou no meio de uma partida? Ela vale como derrota.
  useEffect(() => {
    registrarAbandono();
  }, []);

  return (
    <>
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
      <BotaoSom />
      <AvisoSemInternet />
      {abertura && <AberturaApp onFim={() => setAbertura(false)} />}
    </>
  );
}
