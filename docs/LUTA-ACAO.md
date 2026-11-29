# A luta de ação (proposta de 28/11/2026)

O Lucas achou a luta de hoje chata ("só tem um gládio") e escolheu o caminho B: uma luta de ação, andando pela arena, com a câmera de lado, no estilo Hollow Knight. Este documento detalha a proposta. Nada aqui está pronto ainda.

## 1. Como se joga

- A câmera fica de lado. Dá para andar para a esquerda e para a direita, pular e cair. A arena tem chão e, às vezes, plataformas.
- A distância importa: o gládio do Cassius bate de perto, o tridente do Octavius alcança médio e a lança do Helios alcança longe.
- Os inimigos se mexem, pulam, avançam e atiram. Antes de cada ataque aparece o mesmo aviso de hoje (o brilho amarelo ou vermelho).

### Controles

| Ação | Teclado | Celular |
|---|---|---|
| Andar | A / D (ou setas) | direcional na esquerda da tela |
| Pular | W, espaço ou seta para cima | botão PULAR |
| Golpe (apertar seguido faz a sequência) | J | botão GOLPE |
| Golpe forte (segurar e soltar) | segurar J | segurar GOLPE |
| Defesa do gladiador | K | botão DEFESA |
| Esquiva rápida (fica invencível por um instante) | L | botão ESQUIVA |
| Especial (com o Ânimo cheio) | U | botão ESPECIAL |
| Trocar de gladiador | 1, 2, 3 | retratos em cima |

## 2. Cada gladiador luta de um jeito

**Cassius (Guardião): perto, pesado e firme.**
- O gládio faz uma sequência de 3 golpes: corte, corte e estocada.
- O golpe forte é a pancada de escudo, que empurra o inimigo para longe.
- Defesa: o escudo segura os golpes da frente. Bloqueio na hora exata guarda uma PÁGINA, e com página guardada o próximo golpe vira CITAÇÃO (dano maior).
- Logo depois de bloquear, o golpe vira DEVOLVER.
- Especial: MURALHA DE LIVROS.
- É o mais lento, com o pulo mais baixo e a maior vida.

**Octavius (Estrategista): médio, rápido e cheio de truques.**
- O tridente faz uma sequência de varredura e estocada.
- O golpe forte é o arpão, que puxa o inimigo para perto.
- Defesa: o lançador do pulso atira a REDE de longe, e o inimigo preso fica parado por um tempo.
- Esquiva: rola no chão, a esquiva mais longa dos três.
- Especial: PLANO B. Coisas do cenário caem no inimigo, como barris, a âncora ou o guindaste.
- Tem pulo duplo.

**Helios (Vidente): longe, frágil e esperto.**
- A lança tem o maior alcance dos três.
- O golpe forte é o raio de luz, um tiro que atravessa a arena.
- Defesa: o ESPELHO devolve os tiros e o fogo para quem atirou.
- Esquiva: PASSO DE SOMBRA, um teleporte curto para trás do inimigo.
- Ele vê o PRÓXIMO ataque antes dos outros (o ícone aparece mais cedo).
- Especial: ECLIPSE.
- É o que tem menos vida.

## 3. O time e a Resposta Única

- **A troca de gladiador continua com recarga.** Quem entra chega cansado.
- **Golpe de revezamento:** trocar logo depois de uma boa defesa faz quem entra já chegar batendo.
- **Chamar um amigo, só nas lutas de um gladiador específico:** quando a luta é de um só (o dono do lugar ou uma luta pessoal dele), os outros dois entram por um instante, dão um golpe e saem, com recarga longa. Por exemplo, a rede do Octavius prende e a lança do Helios acerta. Nas lutas que precisam dos três, continua a troca de gladiador, como hoje (decidido com o Lucas em 28/11/2026).
- **Resposta Única:** as máquinas do Censor aprendem o golpe que você repete.
  - Repetiu 3 vezes, aparece "APRENDEU" e aquele golpe tira só um terço do dano.
  - Os chefões também aprendem a sua defesa.
  - Variar 3 coisas seguidas, ou trocar de gladiador, faz ele esquecer.

## 4. Inimigos e chefões

- Cada inimigo tem um jeito de se mexer:
  - o Incinerador anda devagar e solta fogo;
  - os ratos pulam;
  - o Caçador some no escuro;
  - o Arquivista faz cópias.
- Os chefões têm fases. Na fase nova, a arena muda: o chão racha, a água sobe, as luzes apagam.
- Partes que quebram: acertar o braço do chefão várias vezes quebra o braço e tira um dos ataques dele.

## 5. As arenas (uma por lugar)

- **Biblioteca:** estantes viram plataformas, e o fogo vai subindo.
- **Porto:** o convés do navio balança, e caixotes caem do guindaste.
- **Observatório:** a cúpula gira, e a luz da lua passa pela fenda (o Helios fica mais forte nela).
- **Coliseu:** portões que abrem e soltam os leões, e a plateia joga coisas.

## 6. Em que ordem fazer

1. **Protótipo:** uma arena de treino com o Cassius contra o boneco e um Incinerador. O Lucas testa e diz o que achou.
2. Os três gladiadores e a troca entre eles.
3. Os inimigos comuns no sistema novo.
4. Os chefões.
5. A luta nova entra no lugar da antiga na história. A antiga fica guardada até a nova estar pronta.

## 7. O que muda por dentro

- A luta passa a rodar a 60 quadros por segundo, com física: gravidade, pulo, empurrão e área de acerto de cada golpe.
- O que já existe aproveita: os avisos dos ataques, os números de dano, as expressões, o Ânimo, as notas da plateia e a troca com recarga.

## Noite de 29/11/2026: tudo feito à mão

- **Entrada de cinema** (`src/game/acao/entrada.ts`, `EntradaCinema.tsx`): todo inimigo chega do jeito dele; chefão com cartão (nome, título, cor) e a câmera fechando nele. Toque ou tecla pula. Não repete no "tentar de novo".
- **Chefões feitos à mão** (`src/game/acao/chefesAcao.ts`): a base comum (aviso numa faixa no alto, marcas no chão, pilares, coisas que despencam, raio que varre, cópias sem sombra, coisas paradas no cenário como coluna, mastro, caixote e chaminé) e um truque de cada um:
  - Fornalha (calor e barris de água), Arquivista (cópias, páginas altas e baixas, apagão), Leão (já era);
  - Pretor de Aço (escudo de frente, investida que bate na coluna, testudo);
  - Titã nas três versões (pisões, raio do olho, Resposta Única que revida; correntes do Octavius; cópias no escuro do Helios);
  - Almirante Ferrugem (âncora e corrente que puxa, caixotes seguram a rajada), Feitor do Tambor (ondas no ritmo, o tambor quebra o ritmo), Almirante de Aço (mastros), Leviatã (mergulho com a sombra);
  - Cobrador (rouba o Ânimo, sacos falsos, chuva de moedas), Eclipse (brilho no escuro, a lanterna mostra ele), Caçador de Sombras (bote na chaminé), Guardião do Aqueduto (a comporta devolve o jato);
  - Sibila (profecia numerada, ao contrário na fase 3), Gigante de Sombras (só apanha na luz do espelho), Núcleo (o truque de cada chefão).
- **Famílias de inimigos** (`src/game/acao/familias.ts`): cada inimigo comum ganha o golpe e o jeito da família (cão cerca, gato salta, morcego voa, estátua só anda de costas, sacerdote cura, jacaré mergulha, touro bate na parede, rede deixa lento, armadura, sucata desmonta, apito do líder, apagador some...).
- **Roma à noite** (`src/game/historia/ruas.ts`, `mundoDasRuasNoite`): a cidade escura com lampiões e lua, rondas com facho de lanterna (luta de ação; por trás, ataque surpresa) e 6 foragidos para achar (eles vão morar no Ludus).
- **Joystick** (`src/ui/Joystick.tsx`) no passeio, nos mapas de chefão e nas fases de andar de lado.
- **Nunca emoji** (`src/pixeljsx`): o JSX do projeto troca todo emoji por ícone de pixel.
