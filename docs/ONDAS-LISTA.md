# A lista das Ondas do Coliseu

Todos os inimigos da história, do mais fraco ao mais forte (sem os bonecos de treino).
Primeiro os 80 comuns, depois os 16 chefões. A ordem está em `src/game/historia/ondasColiseu.ts` (`LISTA_DAS_ONDAS`): para mudar alguém de lugar, é só trocar a posição lá.

## A ordem das ondas

1. **Onda de treino**: os 4 primeiros, bem fracos, com dicas na tela.
2. **Comuns de 4 em 4**, na ordem da lista: 1 a 4, 5 a 8... até o 80 (20 ondas).
3. **Os chefões**: 1 a 4 + o chefão mais fraco, 5 a 8 + o segundo... até o Núcleo (16 ondas).
4. **Depois, para sempre**: 5 comuns + cada chefão, depois 6 + cada chefão, depois 7...
5. A cada onda tudo fica um pouquinho mais forte (pouco, porque já vêm mais bichos). Desde 20/12/2026 isso segue A CURVA (o item 12).
6. **Arena na diagonal** (só nas Ondas, como Minecraft Dungeons): um chão de blocos em losango, 24 de comprimento e 10 de fundo, com a câmera seguindo o gladiador. WASD, as setas ou o direcional andam na direção da tela (para cima = para o fundo); o espaço pula. Golpe de perto só pega quem está na mesma linha; tiro sai na linha de quem atirou.
7. **Só dois atacam de cada vez** (com chefão na arena, só um comum; depois da onda 20, três). A vez passa de um para o outro: quem atacou descansa e outro vem. Os outros esperam rondando em roda, longe (uns 5 passos), cercando o gladiador; ninguém fica em cima de ninguém, e o golpe de um inimigo nunca machuca outro.
8. **O INTERVALO** (11/12/2026): depois da onda 5, 10, 15... (o treino é a 1), a arena para. O Albino anuncia, a plateia aplaude, a vida volta metade (nas outras ondas, 20%) e o jogador escolhe 1 de 3 vantagens que valem até o fim da ida: Braço Forte (+25% de dano), Pele de Bronze (-20% do dano que entra, até 3 cartas), Coração Grande (+25% de vida máxima), Plateia do Seu Lado (o especial enche 50% mais rápido), Pulmão de Ferro (+35% de fôlego, e ele volta mais rápido), Ânimo da Vitória (cada inimigo que cai devolve 6% da vida). Cada carta igual soma com as outras (duas = o dobro). Toca na carta e em VAMOS (ou setas e Enter/J).
9. **A queda do pulo** (o golpe no ar) pega em roda no chão, só dois em cheio (o resto da pilha leva metade e não fica tonto) e demora 1,6 s para voltar.
10. **O Leão só na onda dele** (a 14ª dos chefões). Antes, o leão que atravessa o fundo da arena do Coliseu (o evento do cenário) aparecia em toda onda; nas Ondas ele não aparece mais.
11. **As engrenagens** (11/12/2026): nas Ondas ninguém solta peça no chão. A arena paga 1 por onda vencida e +2 por chefão vencido, só na primeira ida do dia de verdade (até 30); recorde novo paga sempre +1 por onda acima do recorde antigo (até 15 numa ida). A forja inteira custa 1440, então as Ondas são um extra, não o principal.
12. **A curva** (20/12/2026): robôs de teste jogaram todas as ondas com o motor de verdade (tests/botsOndas.ts: um fraco que só bate, um médio que defende os avisos e um bom que sai do desenho no chão, defende na hora e usa o especial). A conta antiga dava pulos (a onda 21 tinha mais de 2000 de vida para tirar e nem o robô bom terminava em 2 minutos; nos chefões ninguém passava). Agora cada onda tem um tamanho certo (`CURVA` em ondasColiseu.ts: a vida de um comum começa em 70 e sobe 4,5 por onda; nos chefões, o chefão vai de 280 a 520), e dentro da onda quem é mais forte na lista continua mais forte. Uns poucos que saíam da linha têm um acerto só nas Ondas (`ACERTO_NAS_ONDAS`). Nas Ondas os morcegos voam mais baixo (o golpe alcança) e a batida (o tempo quase parado no acerto) é mais curta. A ordem, a quantidade de ondas, os intervalos e os chefões não mudaram. O relatório completo: `tests/ondasEquilibrioRelatorio.test.ts`.
