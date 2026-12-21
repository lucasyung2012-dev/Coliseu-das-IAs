import { useEffect, useState, type ComponentType } from 'react';
import type { PropsRoma } from './RomaNova';
import { comecarCarga, esperarQuadro, marcarEtapa, useCarga } from './cargaRoma';
import TelaDeCarga from './TelaDeCarga';

/**
 * A CIDADE COM A TELA DE CARREGAMENTO (21/12/2026, a Dani e o Thiago: 22 a 27 segundos sem aviso nenhum). Este
 * arquivo é pequeno de propósito: a barra aparece logo, antes de baixar o código pesado da cidade. Depois, uma
 * etapa de cada vez: o código da cidade (RomaNova e o mapa inteiro), o mapa montado (criarRoma), o código do
 * desenho 3D, e a cidade monta por baixo da barra (as coisas da rua, o chão, os prédios por perto: Mundo3D marca
 * cada uma em cargaRoma.ts). Quando fica pronta, a tela some.
 */
export default function CidadeComCarga(props: PropsRoma) {
  const [Jogo, setJogo] = useState<ComponentType<PropsRoma> | null>(null);
  const { feitas } = useCarga();
  useEffect(() => {
    let vivo = true;
    comecarCarga();
    void (async () => {
      await esperarQuadro();
      // o desenho 3D baixa junto (sem um esperar o outro)
      const tres = import('./Mundo3D').catch(() => null);
      const mod = await import('./RomaNova');
      if (!vivo) return;
      marcarEtapa('codigo');
      await esperarQuadro();
      if (!vivo) return;
      mod.prepararMapa();
      marcarEtapa('mapa');
      await tres;
      if (!vivo) return;
      marcarEtapa('codigo3d');
      setJogo(() => mod.default);
    })();
    return () => {
      vivo = false;
    };
  }, []);
  // (sem desenho 3D no aparelho, a cidade nunca marca "pronto": a tela some sozinha depois de um tempo)
  const [desistiu, setDesistiu] = useState(false);
  useEffect(() => {
    if (!Jogo) return;
    const id = window.setTimeout(() => setDesistiu(true), 30000);
    return () => window.clearTimeout(id);
  }, [Jogo]);
  const carregando = !feitas.includes('pronto') && !desistiu;
  return (
    <>
      {Jogo && <Jogo {...props} />}
      {carregando && <TelaDeCarga feitas={feitas} />}
    </>
  );
}
