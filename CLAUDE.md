# Coliseu das IAs

Jogo em pixel art criado pelo Lucas (criança; falar com ele em português simples, conclusão primeiro, curto).
PWA no GitHub Pages: https://lucasyung2012-dev.github.io/Coliseu-das-IAs/ — joga no iPhone, em pé e deitado.
Modos: História (atos com Cassius, Octavius e Helios, cenas na Roma 3D e mapas 2D antigos), Ondas (arena),
Arcade, Duelo online (PeerJS), Roma 3D (three.js) para passear. Nuvem: Google Drive (pasta do app) + robô na Cloudflare.

## Comandos (testados)
- `npm run dev` (Vite, base `/Coliseu-das-IAs/`)
- `timeout 600 npx tsc -b --pretty false` — tipos
- `timeout 1500 npx vitest run tests > /tmp/vt.txt 2>&1; grep -E "Test Files|Tests |FAIL" /tmp/vt.txt` — ~4200 testes
- `timeout 600 npx vite build`
- Prints: Playwright já instalado (`require('playwright')`, não instalar navegador). Telas: 932x430, 430x932, 1180x820.
- CI (.github/workflows/ci.yml) roda tsc + vitest + build e publica no Pages a cada push na `main`.

## Estrutura
- `src/features/` telas (home, coliseu = História, acao = lutas/Ondas, roma = Roma 3D, arcade, config, abertura)
- `src/game/` regras e dados (historia/, roma/, acao/, duelo/, progresso.ts, conta.ts)
- `src/ui/pixel/Icones.tsx` ícones em pixel; `src/services/` Google Drive; `worker/robo.js` robô da Cloudflare
- `tests/` Vitest; `docs/` planos e estado (ESTADO.md); `public/privacidade.html`
- Cenas da História na Roma 3D: tabela `src/game/historia/cenasNaRoma.ts` (cena nova = linha de dados);
  versões de prédio por fase em `src/game/roma/versoes*.ts`; rondas em `src/game/roma/rondas.ts`.

## O que não pode quebrar
- Saves de ninguém: nunca mexer, apagar ou mudar o formato. Ids e ordem das cenas da História ficam iguais.
- Senha do modo teste: só o hash em `ModoTeste.tsx`. Nunca escrever, pedir, mostrar ou usar.
- Login do Google (`ROBO_URL` em `src/config.ts`) e o arquivo `progresso.json` na nuvem.

## Convenções
- Nunca emoji no jogo: tudo desenhado em pixel (ícones em `src/ui/pixel/Icones.tsx`).
- Texto para o jogador: nunca "Subura" (usar "Baixada"); nenhum nome de marca de IA.
- Falas novas são rascunho (comentário `// RASCUNHO`): o Lucas reescreve. Nunca cortar texto dele.
- Nunca rodar prettier. Sem bibliotecas novas sem necessidade clara.

## Git e publicação
- Trabalhar e dar push na branch do chat (`claude/roma-nova-planning-6xu6et`).
- Publicar = push na `main`. Só com ok explícito do Lucas, a cada vez.
- Fim de commit: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + linha `Claude-Session`.
- Nunca pedir que ele cole chaves secretas no chat.

## Regras de trabalho
- Priorizar o que quem joga percebe. Não refatorar nem criar documentos sem necessidade clara.
- Se o pedido agrega pouco ou há caminho mais simples, dizer em uma frase antes de começar.
- Decidir sozinho detalhes técnicos; perguntar só quando muda o resultado, custa dinheiro ou é difícil desfazer.
- Tarefa grande: plano curto antes. Pequena: fazer direto.
- Só dizer "pronto" depois de testar; se tem tela, abrir no tamanho de celular e mandar print.
- Mesma correção falhou duas vezes: parar, achar a causa, mudar de abordagem.
- Subagentes só para partes independentes que ganham com isso.
- Não apagar dados, não publicar e não usar e-mail, Drive ou conectores sem ele pedir.
- Correção do Lucas que vale para o futuro: acrescentar aqui.
- Terminar com: o que mudou, como testou, próximo passo. Breve, português simples.
- Ele cuida do limite de uso: não gastar com prints ou agentes sem motivo.
