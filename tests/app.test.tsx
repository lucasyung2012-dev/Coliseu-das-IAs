import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';

/** Abre o app numa rota e espera as telas que baixam separado (o site carrega cada parte quando precisa). */
async function abrir(rota: string) {
  const r = render(
    <MemoryRouter initialEntries={[rota]}>
      <App />
    </MemoryRouter>,
  );
  for (let i = 0; i < 20 && document.querySelector('[aria-busy="true"]'); i++)
    await act(async () => {
      await vi.dynamicImportSettled();
    });
  return r;
}

/** Marca os tutoriais como vistos, para os testes irem direto ao jogo. */
function tutoriaisVistos() {
  localStorage.setItem('coliseu.tutorial.tribunal', '1');
  localStorage.setItem('coliseu.tutorial.duelo', '1');
}

// as telas que baixam separado: carrega todas antes (a primeira vez demora para compilar)
beforeAll(async () => {
  await Promise.all([
    import('@/features/arcade/ArcadeHub'),
    import('@/features/arcade/EntradaCombate'),
    import('@/features/config/Configuracoes'),
    import('@/features/arcade/PerfilCombatente'),
    import('@/features/arcade/MapaTrofeus'),
    import('@/features/arcade/duelo/MeuBaralho'),
    import('@/features/arcade/duelo/DoisJogadores'),
    import('@/features/arcade/duelo/DueloOnline'),
    import('@/features/coliseu/ColiseuHistoria'),
    // o minimapa e a cidade da História também baixam separado (MiniRomaLeve.tsx)
    import('@/features/roma/MapaRoma'),
    import('@/game/roma/criarRoma'),
    import('@/features/roma/RomaNova'),
  ]);
}, 120_000);

describe('App', () => {
  beforeEach(() => {
    sessionStorage.clear();
    tutoriaisVistos();
  });

  it('o tutorial do Tribunal abre sozinho na primeira vez e depois pelo botão', async () => {
    localStorage.removeItem('coliseu.tutorial.tribunal');
    await abrir('/arena/tribunal');
    fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
    fireEvent.click(screen.getByRole('button', { name: /ENTRAR NA SESSÃO/ }));
    const dialogo = screen.getByRole('dialog', { name: /Como jogar: TRIBUNAL/ });
    for (let i = 0; i < 4; i++) fireEvent.click(within(dialogo).getByRole('button', { name: /PRÓXIMO/ }));
    fireEvent.click(within(dialogo).getByRole('button', { name: /ENTENDI/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(localStorage.getItem('coliseu.tutorial.tribunal')).toBe('1');
    fireEvent.click(screen.getByRole('button', { name: /COMO JOGAR/ }));
    expect(screen.getByRole('dialog', { name: /Como jogar: TRIBUNAL/ })).toBeInTheDocument();
  });

  it('mostra os portais na tela inicial (o Ludus fica dentro do Coliseu)', async () => {
    await abrir('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Coliseu das IAs' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Imperium Arcade/ })).toHaveAttribute('href', '/arena');
    expect(screen.getByRole('link', { name: /Coliseu/ })).toHaveAttribute('href', '/coliseu');
  });

  it('Coliseu (modo História): saves; toda história nova começa pelo prólogo e segue direto para a Parte 1', async () => {
    await abrir('/coliseu');
    expect(screen.queryByRole('button', { name: /VER O PRÓLOGO/ })).not.toBeInTheDocument();
    // As Partes como cartazes: a Parte 1 aberta, a 2 com cadeado até terminar a 1.
    expect(screen.getByRole('list', { name: 'As partes da história' })).toBeInTheDocument();
    expect(screen.getByText('abre quando terminar a Parte 1')).toBeInTheDocument();
    expect(screen.getByText('jogue já: nova história')).toBeInTheDocument();
    // Os protótipos e o modo teste saíram do menu da História (agora ficam nas Configurações).
    expect(screen.queryByText(/PROTÓTIPO|TODOS OS MINIGAMES/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/senha do modo teste/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /CONFIGURAÇÕES/ })).toHaveAttribute('href', '/configuracoes');
    fireEvent.click(screen.getByRole('button', { name: /NOVA HISTÓRIA/ }));
    // O começo (o filme da Roma Eterna e o treino do Brutus) dá para pular inteiro.
    fireEvent.click(screen.getByRole('button', { name: /PULAR O COMEÇO/ }));
    // O primeiro cartão de tempo (a lua cheia): um toque pula.
    expect(screen.getByText('TRÊS SEMANAS ANTES DOS GRANDES JOGOS')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Três semanas antes dos Grandes Jogos\. lua cheia/ }));
    // A história é uma só (versão 2): sem escolher condenado, abre o primeiro ato.
    expect(screen.getByText('A NOITE DAS TRÊS ESTRELAS')).toBeInTheDocument();
    expect(screen.getByText('A LEI DA RESPOSTA ÚNICA')).toBeInTheDocument();
    // O save foi criado e aparece na lista ao voltar.
    // O menu de pausa (☰ MENU) tem a saída para os saves.
    fireEvent.click(screen.getByRole('button', { name: /Abrir o menu/ }));
    fireEvent.click(screen.getByRole('button', { name: /^SAVES$/ }));
    expect(screen.getByRole('button', { name: /CONTINUAR/ })).toBeInTheDocument();
  });

  it('mostra a entrada do fliperama na primeira visita: a moeda cai e a máquina liga', async () => {
    await abrir('/arena');
    expect(screen.getByRole('dialog', { name: /Entrada do Imperium Arcade/ })).toBeInTheDocument();
  });

  it('o botão de pular sai da sala de fliperama e lembra nesta visita', async () => {
    await abrir('/arena');
    fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
    expect(screen.queryByRole('dialog', { name: /Entrada do Imperium Arcade/ })).not.toBeInTheDocument();
    expect(sessionStorage.getItem('coliseu.boot.vista')).toBe('1');
  });

  it('o botão de som liga e desliga', async () => {
    await abrir('/');
    const botao = screen.getByRole('button', { name: 'Desligar sons' });
    fireEvent.click(botao);
    expect(screen.getByRole('button', { name: 'Ligar sons' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ligar sons' }));
  });

  it('abre o Arcade com o gladiador em destaque, os dois modos e o histórico vazio', async () => {
    sessionStorage.setItem('coliseu.boot.vista', '1');
    await abrir('/arena');
    expect(screen.queryByRole('button', { name: /Fliperama ligando/ })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Imperium Arcade' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'CASSIUS' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Duelo/ })).toHaveAttribute('href', '/arena/duelo');
    expect(screen.getByRole('link', { name: /Tribunal/ })).toHaveAttribute('href', '/arena/tribunal');
    expect(screen.getByText(/primeira glória/)).toBeInTheDocument();
  });

  it('troca o gladiador em destaque ao escolher outra IA', async () => {
    sessionStorage.setItem('coliseu.boot.vista', '1');
    await abrir('/arena');
    fireEvent.click(screen.getByRole('radio', { name: /Helios/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'HELIOS' })).toBeInTheDocument();
  });

  it('roda a entrada do Duelo e, ao pular, mostra o fim com "ver de novo"', async () => {
    await abrir('/arena/duelo/jogar');
    fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
    expect(screen.getByText('VS')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /VER DE NOVO/ })).toBeInTheDocument();
  });

  it('roda a entrada do Tribunal com 5 jurados', async () => {
    await abrir('/arena/tribunal');
    fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
    expect(screen.getByRole('list', { name: 'Jurados desta sessão' }).children).toHaveLength(5);
    expect(screen.getByText('A SESSÃO ESTÁ ABERTA')).toBeInTheDocument();
  });

  it('joga um Tribunal inteiro: briefing, 3 tempos, veredito e histórico', async () => {
    vi.useFakeTimers();
    try {
      await abrir('/arena/tribunal');
      fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
      fireEvent.click(screen.getByRole('button', { name: /ENTRAR NA SESSÃO/ }));
      expect(screen.getByRole('region', { name: 'O que cada jurado gosta' })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /COMEÇAR/ }));

      for (let t = 1; t <= 3; t++) {
        expect(screen.getByText(new RegExp(`TEMPO ${t}/3`))).toBeInTheDocument();
        const mao = within(screen.getByRole('region', { name: 'Sua mão' })).getAllByRole('button');
        expect(mao).toHaveLength(4);
        fireEvent.click(mao[0]!);
        fireEvent.click(screen.getByRole('button', { name: /APRESENTAR CARTA/ }));
        fireEvent.click(screen.getByRole('button', { name: t < 3 ? new RegExp(`TEMPO ${t + 1}`) : /OUVIR O VEREDITO/ }));
      }

      expect(screen.getByRole('list', { name: 'Votos do júri' }).children).toHaveLength(5);
      // Os votos aparecem um a um: cada voto agenda o próximo, então o relógio anda em passos.
      for (let i = 0; i < 8; i++) {
        act(() => {
          vi.advanceTimersByTime(1000);
        });
      }
      expect(screen.getByRole('heading', { name: /VITÓRIA!|DERROTA|EMPATE/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /REVANCHE/ })).toBeInTheDocument();
      const salvo = JSON.parse(localStorage.getItem('coliseu.progresso.v1')!);
      expect(salvo.partidas[0].modo).toBe('tribunal');
    } finally {
      vi.useRealTimers();
    }
  });

  it('sair no meio da partida pede confirmação e conta como derrota', async () => {
    await abrir('/arena/tribunal');
    fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
    fireEvent.click(screen.getByRole('button', { name: /ENTRAR NA SESSÃO/ }));
    fireEvent.click(screen.getByRole('button', { name: /COMEÇAR/ }));
    fireEvent.click(screen.getByRole('link', { name: /ARCADE/ }));
    const aviso = screen.getByRole('dialog', { name: /Sair da partida/ });
    fireEvent.click(within(aviso).getByRole('button', { name: /SAIR/ }));
    const salvo = JSON.parse(localStorage.getItem('coliseu.progresso.v1')!);
    expect(salvo.partidas[0]).toMatchObject({ modo: 'tribunal', venceu: false, abandono: true });
  });

  it('o tempo esgotado joga uma carta pelo jogador', async () => {
    vi.useFakeTimers();
    try {
      await abrir('/arena/tribunal');
      fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
      fireEvent.click(screen.getByRole('button', { name: /ENTRAR NA SESSÃO/ }));
      fireEvent.click(screen.getByRole('button', { name: /COMEÇAR/ }));
      act(() => {
        vi.advanceTimersByTime(151_000);
      });
      expect(screen.getByText(/Silêncio não é argumento/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /TEMPO 2/ })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('apagar progresso', () => {
  it('pede duas confirmações e só apaga depois de digitar APAGAR', async () => {
    sessionStorage.setItem('coliseu.boot.vista', '1');
    localStorage.setItem(
      'coliseu.progresso.v1',
      JSON.stringify({ versao: 1, iaAtual: 'claude', trofeus: { claude: 120, chatgpt: 0, gemini: 0 }, xp: { claude: 0, chatgpt: 0, gemini: 0 }, partidas: [] }),
    );
    await abrir('/configuracoes');
    fireEvent.click(screen.getByRole('tab', { name: /SALVAR E NUVEM/ }));
    fireEvent.click(screen.getByRole('button', { name: /APAGAR PROGRESSO/ }));
    fireEvent.click(screen.getByRole('button', { name: 'CONTINUAR' }));
    const apagar = screen.getByRole('button', { name: 'APAGAR TUDO' });
    expect(apagar).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Para apagar, digite/), { target: { value: 'apagar' } });
    fireEvent.click(apagar);
    expect(screen.getByText(/PROGRESSO APAGADO/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('coliseu.progresso.v1')!).trofeus.claude).toBe(0);
  });
});

describe('configurações', () => {
  it('tem conta, treino, som, animações, progresso e sobre, e os interruptores funcionam', async () => {
    await abrir('/configuracoes');
    // Em abas por assunto: cada seção mora numa aba.
    const abas: [string, string[]][] = [
      ['SOM E TELA', ['SOM', 'ANIMAÇÕES']],
      ['ACESSIBILIDADE', ['ACESSIBILIDADE']],
      ['SALVAR E NUVEM', ['CONTA', 'PROGRESSO']],
      ['ARCADE', ['MODO TREINO']],
      ['ASSISTIR DE NOVO', ['ASSISTIR DE NOVO']],
      ['PROTÓTIPOS E TESTES', ['PROTÓTIPOS', 'MODO TESTE DA HISTÓRIA']],
      ['SOBRE', ['SOBRE']],
    ];
    for (const [aba, secoes] of abas) {
      fireEvent.click(screen.getByRole('tab', { name: aba }));
      for (const nome of secoes) expect(screen.getByRole('region', { name: nome })).toBeInTheDocument();
    }
    // Os protótipos têm atalho, e o modo teste continua com senha.
    fireEvent.click(screen.getByRole('tab', { name: 'PROTÓTIPOS E TESTES' }));
    for (const nome of [/luta de ação/, /Andar pela cidade/, /Ondas do Coliseu/, /Todos os minigames/]) expect(screen.getByRole('button', { name: nome })).toBeInTheDocument();
    expect(screen.getByLabelText(/senha do modo teste/)).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('tab', { name: 'SOM E TELA' }));
    const entrada = screen.getByRole('switch', { name: /Entrada do fliperama/ });
    expect(entrada).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(entrada);
    expect(screen.getByRole('switch', { name: /Entrada do fliperama/ })).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByRole('tab', { name: 'ARCADE' }));
    fireEvent.click(screen.getByRole('radio', { name: 'DIFÍCIL' }));
    expect(screen.getByRole('radio', { name: 'DIFÍCIL' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'SOM E TELA' }));
    // volta ao padrão para não afetar os outros testes
    fireEvent.click(screen.getByRole('switch', { name: /Entrada do fliperama/ }));
  });

  it('tem a seção ACESSIBILIDADE e as escolhas ficam só no aparelho', async () => {
    await abrir('/configuracoes');
    fireEvent.click(screen.getByRole('tab', { name: 'ACESSIBILIDADE' }));
    expect(screen.getByRole('region', { name: 'ACESSIBILIDADE' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'GRANDE' }));
    expect(screen.getByRole('radio', { name: 'GRANDE' })).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.classList.contains('texto-grande')).toBe(true);
    fireEvent.click(screen.getByRole('switch', { name: /daltônicos/ }));
    expect(document.documentElement.classList.contains('daltonico')).toBe(true);
    expect(JSON.parse(localStorage.getItem('coliseu.preferencias')!)).toMatchObject({ tamanhoTexto: 'grande', daltonico: true });
    // volta ao padrão para não afetar os outros testes
    fireEvent.click(screen.getAllByRole('radio', { name: 'NORMAL' })[0]!);
    fireEvent.click(screen.getByRole('switch', { name: /daltônicos/ }));
    expect(document.documentElement.classList.contains('texto-grande')).toBe(false);
  });

  it('o Arcade leva às Configurações e mostra o subtítulo novo', async () => {
    sessionStorage.setItem('coliseu.boot.vista', '1');
    await abrir('/arena');
    expect(screen.getByText('ONDE AS LENDAS DO COLISEU GANHAM VIDA')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Configurações' })).toHaveAttribute('href', '/configuracoes');
  });
});

describe('perfil do combatente', () => {
  it('abre pelo Arcade e mostra troféus, Maestria com títulos e estatísticas', async () => {
    sessionStorage.setItem('coliseu.boot.vista', '1');
    await abrir('/arena');
    const link = screen.getByRole('link', { name: /VER PERFIL DE CASSIUS/ });
    expect(link).toHaveAttribute('href', '/arena/perfil/claude');
    await abrir('/arena/perfil/gemini');
    expect(screen.getByRole('heading', { level: 1, name: 'HELIOS' })).toBeInTheDocument();
    // Perfil em abas: GERAL abre primeiro; cada aba mostra o seu assunto.
    expect(screen.getByRole('region', { name: 'ESTATÍSTICAS' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /TROFÉUS/ }));
    expect(screen.getByRole('list', { name: 'Ligas' }).children).toHaveLength(5);
    expect(screen.getByRole('list', { name: 'Evolução por liga' }).children).toHaveLength(5);
    expect(screen.getByRole('region', { name: 'MEU COLISEU' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /MAESTRIA/ }));
    expect(screen.getByRole('list', { name: 'Títulos de Maestria' }).children).toHaveLength(8);
    expect(screen.getByRole('list', { name: 'Recompensas de Maestria' }).children).toHaveLength(12);
    fireEvent.click(screen.getByRole('tab', { name: /HISTÓRIA/ }));
    expect(screen.getByRole('region', { name: /QUEM É HELIOS/ })).toBeInTheDocument();
  });

  it('um endereço de perfil inválido volta para o Arcade', async () => {
    sessionStorage.setItem('coliseu.boot.vista', '1');
    await abrir('/arena/perfil/xyz');
    expect(screen.getByRole('heading', { level: 1, name: 'Imperium Arcade' })).toBeInTheDocument();
  });
});

describe('mapa de troféus na tela', () => {
  it('abre pelo perfil e mostra o gladiador no mapa', async () => {
    await abrir('/arena/mapa/chatgpt');
    expect(screen.getByRole('heading', { name: /MAPA DE TROFÉUS/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Octavius está com \d+ troféus/ })).toBeInTheDocument();
    expect(screen.getByText(/IMPERADORES · 7000/)).toBeInTheDocument();
  });
});

describe('duelo jogável (protótipo)', () => {
  it('2 jogadores: os dois escolhem herói e baralho, e a partida mostra os dois lados e o placar', async () => {
    localStorage.setItem('coliseu.tutorial.duelo', '1');
    sessionStorage.removeItem('coliseu.duelo2j.placar');
    await abrir('/arena/duelo/2j');
    // os dois têm a mesma escolha de heróis e de baralhos
    expect(screen.getAllByRole('radio', { name: /Jogador 1 com/ })).toHaveLength(3);
    expect(screen.getAllByRole('radio', { name: /Jogador 2 com/ })).toHaveLength(3);
    const baralhoJ2 = screen.getByRole('radiogroup', { name: 'Baralho do Jogador 2' });
    fireEvent.click(within(baralhoJ2).getByRole('radio', { name: /MURALHA/ }));
    expect(within(baralhoJ2).getByRole('radio', { name: /MURALHA/ })).toHaveAttribute('aria-checked', 'true');
    // escolher para o Jogador 2 o mesmo herói do Jogador 1 troca o do Jogador 1 (cada um com a sua cor)
    const j1 = screen.getAllByRole('radio', { name: /Jogador 1 com/ }).find((b) => b.getAttribute('aria-checked') === 'true')!;
    const nome = j1.getAttribute('aria-label')!.replace('Jogador 1 com ', '');
    fireEvent.click(screen.getByRole('radio', { name: `Jogador 2 com ${nome}` }));
    expect(screen.getByRole('radio', { name: `Jogador 1 com ${nome}` })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByLabelText(/Placar: Jogador 1 0, Jogador 2 0/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /COMEÇAR/ }));
    expect(screen.getByText(/BARALHO: MURALHA/)).toBeInTheDocument();
    expect(screen.getByText(/JOGADOR 1 ·/)).toBeInTheDocument();
    expect(screen.getByText(/JOGADOR 2 ·/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /ESTOU PRONTO/ }));
    expect(screen.getByRole('region', { name: 'Suas cartas' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Cartas do Jogador 2' })).toBeInTheDocument();
  });

  it('sala do Duelo: baralho à esquerda, organizar por gotas, Jogar e 2 jogadores', async () => {
    await abrir('/arena/duelo');
    expect(screen.getByRole('region', { name: 'Seu baralho' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /POR GOTAS/ }));
    expect(screen.getByRole('region', { name: /Do mais barato ao mais caro/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /JOGAR/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /2 jogadores/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Duelo online/ })).toBeEnabled();
  });

  it('Duelo online: a sala abre com CRIAR SALA e ENTRAR NA SALA, e avisa código errado', async () => {
    await abrir('/arena/duelo/online');
    expect(screen.getByRole('heading', { name: /DUELO ONLINE/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /CRIAR SALA/ })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/ENTRAR NA SALA/), { target: { value: '42' } });
    fireEvent.click(screen.getByRole('button', { name: /^ENTRAR( ▶)?$/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(/LEAO-42/);
  });

  it('Tribunal online fica no Tribunal: botão no Arcade e sala própria', async () => {
    sessionStorage.setItem('coliseu.boot.vista', '1');
    await abrir('/arena');
    expect(screen.getByRole('link', { name: /TRIBUNAL ONLINE/ })).toHaveAttribute('href', '/arena/tribunal/online');
    await abrir('/arena/tribunal/online');
    expect(screen.getByRole('heading', { name: /TRIBUNAL ONLINE/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /CRIAR SALA/ })).toBeInTheDocument();
  });

  it('tutorial na primeira vez, golpes no toque e no teclado, e o polegar do César no fim das rodadas', async () => {
    localStorage.removeItem('coliseu.tutorial.duelo');
    vi.useFakeTimers();
    try {
      await abrir('/arena/duelo/jogar');
      fireEvent.click(screen.getByRole('button', { name: /PULAR/ }));
      fireEvent.click(screen.getByRole('button', { name: /LUTAR/ }));
      const dialogo = screen.getByRole('dialog', { name: /Como jogar: DUELO/ });
      fireEvent.click(within(dialogo).getByRole('button', { name: /PULAR/ }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      // Abertura como no Tribunal: o tema e a sua opinião; começa no ESTOU PRONTO e conta 3, 2, 1.
      expect(screen.getByRole('region', { name: 'Sua opinião' })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /ESTOU PRONTO/ }));
      for (let i = 0; i < 9; i++) {
        act(() => {
          vi.advanceTimersByTime(900);
        });
      }
      expect(screen.getAllByRole('meter', { name: /Tribuna de/ })).toHaveLength(2);
      const botoes = within(screen.getByRole('region', { name: 'Suas cartas' })).getAllByRole('button');
      expect(botoes.length).toBeGreaterThanOrEqual(4);
      fireEvent.click(botoes.find((b) => !(b as HTMLButtonElement).disabled)!);
      // Rodadas de 1:30 e 1:30 e a Prorrogação de 20 s, com intervalos.
      for (let i = 0; i < 260; i++) {
        act(() => {
          vi.advanceTimersByTime(1000);
        });
      }
      expect(screen.getByText('O CÉSAR DECIDIU')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /JOGAR DE NOVO/ })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
