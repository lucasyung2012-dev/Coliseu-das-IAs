import { Link } from 'react-router-dom';
import { tocar } from '@/ui/som';

/**
 * Os PROTÓTIPOS (20/12/2026, pedido do Lucas: "a gente deixa todos aqueles protótipos, tudo dentro das
 * configurações"). Antes ficavam no menu do modo História, à vista de qualquer amigo. Nada aqui grava no save.
 */
const PROTOTIPOS: { nome: string; para: string; estado?: object; cor: string }[] = [
  { nome: 'A LUTA DE AÇÃO (TREINO COM O CASSIUS)', para: '/luta-acao', cor: 'text-[#9fe8ff]' },
  { nome: 'ROMA: ANDAR PELA CIDADE', para: '/roma-nova', cor: 'text-[#a8f0d8]' },
  { nome: 'AS ONDAS DO COLISEU', para: '/ondas', cor: 'text-[#f2c14e]' },
  { nome: 'TODOS OS MINIGAMES', para: '/coliseu', estado: { minigames: true }, cor: 'text-[#ffb0e0]' },
];

export default function SecaoPrototipos() {
  return (
    <>
      <p className="text-sm text-muted">Partes do jogo ainda em construção. Dá para jogar à vontade: nada daqui vale para o save.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {PROTOTIPOS.map((p) => (
          <Link
            key={p.nome}
            to={p.para}
            state={p.estado}
            onClick={() => tocar('clique')}
            className={`pixel-box pixel-hover px-3 py-2 text-center font-pixel text-[9px] ${p.cor}`}
          >
            {p.nome}
          </Link>
        ))}
      </div>
    </>
  );
}
