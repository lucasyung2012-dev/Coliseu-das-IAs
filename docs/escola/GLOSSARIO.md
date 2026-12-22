# Glossário da Escola do Código

As palavras difíceis, em ordem alfabética, cada uma com a aula onde ela aparece.

| Palavra | O que quer dizer | Aula |
| --- | --- | --- |
| **`&&`** | "E": as duas coisas têm que ser verdade. | 2 |
| **`\|\|`** | "OU": basta uma ser verdade. | 2 |
| **`!`** | "NÃO": inverte (verdade vira mentira). `!item` = "não tem item". | 6 |
| **`?.`** | "se existir": `save.ondas?.recorde` não dá erro se o save não tiver `ondas`. | 6, 10 |
| **`??`** | "se não tiver, use isto": `o.vida ?? 100`. | 4 |
| **`? :`** | pergunta curta: `ligado ? 'SOM' : 'MUDO'` ("se sim, isto; senão, aquilo"). | 1 |
| **`%`** | resto da divisão: `85 % 80 = 5`. Faz listas "darem a volta". | 6 |
| **`...` (espalhar)** | copia tudo de dentro de uma lista ou objeto: `{ ...s, pecas: 3 }`. | 9 |
| **`+=`, `-=`, `*=`** | aumentar, diminuir, multiplicar a própria variável: `vida -= dano`. | 3, 4 |
| **API** | o "cardápio" de comandos que um sistema oferece (a Web Audio API, a API do Google Drive). | 11, 12 |
| **array (lista)** | vários valores em ordem, entre colchetes: `['a', 'b', 'c']`. | 2 |
| **arrow function** | função curta sem nome: `(x) => x * 2`. | 1 |
| **async / await** | esperar uma coisa demorada (a internet) sem travar o jogo. | 11 |
| **balanceamento** | ajustar os números para o jogo ficar justo e divertido. | 4, 6 |
| **billboard** | desenho em pé que sempre vira para a câmera. | 7 |
| **branch** | uma linha do tempo paralela do código (um "galho"). | 14 |
| **build** | montar o site final, pronto para publicar. | 13 |
| **busca binária** | achar um valor dividindo o caminho pela metade várias vezes ("quente ou frio"). | 8 |
| **cache** | guardar uma coisa já pronta para não fazer de novo (os materiais dos móveis). | 7 |
| **câmera** | de onde a cena 3D é vista. | 7, 8 |
| **cena (Scene)** | o "palco" do 3D, onde ficam todas as coisas. | 7 |
| **CI** | o robô do GitHub que testa e publica sozinho. | 13, 14 |
| **colisão** | descobrir se uma coisa bateu em outra (o pé na parede). | 8 |
| **commit** | uma "foto" do código com uma legenda, guardada pelo git. | 14 |
| **componente** | uma peça da tela no React (o botão, a barra). Nome com letra maiúscula. | 1 |
| **const / let** | criar uma variável. `const` não muda; `let` pode mudar. | 1, 4 |
| **CSS** | a língua que diz como as coisas ficam (cor, tamanho). | 0 |
| **debounce** | esperar a pessoa parar de mexer antes de agir (o envio para a nuvem). | 11 |
| **dt** | quanto tempo passou desde o último quadro. Tudo que se mexe é multiplicado por ele. | 3 |
| **envelope** | como o volume de um som começa e termina. | 12 |
| **estado** | a "memória" de uma tela ou da luta, que muda com o tempo. | 1, 4 |
| **evento** | um recado que o motor deixa para a tela ("alguém caiu aqui"). | 4 |
| **export / import** | deixar outro arquivo usar uma coisa / pegar emprestado de outro arquivo. | 1 |
| **fetch** | o comando para conversar com outro site pela internet. | 11 |
| **filter / map / find** | filtrar uma lista / transformar cada item / achar um item. | 2, 6, 9 |
| **for (laço)** | repetir um trabalho várias vezes. | 2 |
| **frequência (Hz)** | quantas vezes um som treme por segundo. Mais = mais agudo. | 12 |
| **função** | uma "receita" com nome, que recebe coisas e devolve um resultado. | 1 |
| **geometria** | a forma de uma coisa 3D (caixa, cilindro). | 7 |
| **git** | a máquina do tempo do código. | 14 |
| **GitHub** | o site que guarda o projeto na internet. | 14 |
| **grade** | um desenho de pixel escrito com letras, uma linha por texto. | 2 |
| **hash** | a "impressão digital" de um texto (SHA-256). Fácil de calcular, impossível de desfazer. | 11, 14 |
| **hit stop** | a pausa de um instante quando o golpe acerta, para dar peso. | 3 |
| **hook** | função do React que começa com `use` (`useState`, `useEffect`). | 1 |
| **HTML** | a língua que diz o que tem na tela. | 0 |
| **if** | "se": só faz uma coisa se a condição for verdade. | 1 |
| **imutabilidade** | criar uma cópia nova com a mudança, em vez de mexer na antiga. | 9 |
| **interface / type** | o "molde" do TypeScript: diz quais campos uma coisa tem que ter. | 4, 9 |
| **JavaScript** | a língua que diz o que acontece no navegador. | 0 |
| **JSON** | um jeito de escrever objetos como texto, para guardar ou enviar. | 10 |
| **JSX** | HTML escrito dentro do JavaScript, nos arquivos `.tsx`. | 1 |
| **laço do jogo** | o ciclo sem fim: ler botões, atualizar regras, desenhar. | 3 |
| **localStorage** | a "gavetinha" do navegador que guarda textos (o save). | 10 |
| **main** | o branch oficial, que vira o site publicado. | 14 |
| **malha (Mesh)** | uma coisa 3D: forma + material. | 7 |
| **material** | a "pele" de uma coisa 3D: cor e textura. | 7 |
| **merge** | juntar um branch em outro. | 14 |
| **migração** | levar um save antigo para o formato novo sem perder nada. | 10 |
| **NearestFilter** | jeito de aumentar textura sem borrar: pixel continua quadradinho. | 7 |
| **null / undefined** | "nada" / "não foi definido". | 1, 10 |
| **OAuth** | o jeito de deixar um app usar sua conta sem dar a senha a ele (a "pulseira"). | 11 |
| **objeto** | um pacote de valores com nome, entre chaves: `{ vida: 100, nome: 'Cassius' }`. | 6 |
| **oscilador** | a peça do som que vibra numa frequência. | 12 |
| **paleta** | a tabela que diz qual cor cada letra da grade é. | 2 |
| **parábola** | a curva que um pulo faz (sobe, para, desce). | 3 |
| **PKCE** | o truque do "segredo e da impressão digital" no login, contra espiões. | 11 |
| **pixel** | cada quadradinho de cor de uma imagem. | 2 |
| **props** | as configurações que se passam para um componente. | 1 |
| **push / pull** | mandar commits para o GitHub / puxar de lá. | 14 |
| **quadro (frame)** | cada "página" do desenho animado. O jogo tenta fazer 60 por segundo. | 3 |
| **React** | a biblioteca que monta a tela em componentes. | 1 |
| **renderizador** | quem "tira a foto" da cena 3D e põe na tela. | 7 |
| **requestAnimationFrame** | pede ao navegador para chamar uma função no próximo desenho. | 3 |
| **return** | "devolva isto e pare a função aqui". | 1 |
| **rota** | qual tela aparece em cada endereço (`/arena`, `/configuracoes`). | 0 |
| **seno (Math.sin)** | função que faz uma onda (sobe e desce). Boa para coisas que repetem. | 3 |
| **sprite** | a figurinha de pixel que aparece na tela. | 2 |
| **string** | um texto, entre aspas: `'CORTE'`. | 1 |
| **SVG** | imagem feita de formas (retângulos), que o navegador desenha. | 2 |
| **Tailwind** | jeito de escrever CSS com nomes curtos (`bg-black`, `px-2`). | 0, 1 |
| **teste** | uma "prova" que o robô confere: "isto tem que dar aquilo". | 13 |
| **textura** | a "estampa" desenhada na pele de uma coisa 3D. | 7 |
| **three.js** | a biblioteca de 3D do jogo. | 7 |
| **token** | um código que prova que você deixou o app entrar (a "pulseira"). | 11 |
| **try / catch** | "tente; se der erro, pegue aqui", para o jogo não quebrar. | 10 |
| **TypeScript** | JavaScript com etiquetas de tipo, que pega erros antes de rodar. | 0 |
| **variável** | uma caixinha com nome que guarda um valor. | 1 |
| **Vite** | a "cozinha" que traduz o código e serve o jogo. | 0 |
| **Vitest** | o robô que roda os testes. | 13 |
| **Web Audio API** | o laboratório de som do navegador. | 12 |
| **WebGL** | o jeito do navegador usar a placa de vídeo para desenhar 3D. | 7 |

Voltar para o [começo da escola](00-COMECE-AQUI.md).
