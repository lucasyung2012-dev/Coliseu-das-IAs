# Aula 13: Testes (o robô que protege o jogo)

## A ideia: um robô que joga o jogo inteiro em segundos

Imagine que você muda o dano do CORTE. Será que isso quebrou alguma outra coisa? A investida? As Ondas? O save?
Para ter certeza, você teria que jogar **tudo** de novo, toda vez. Impossível!

Então a gente constrói um **robô** que faz isso. Cada **teste** é uma pequena "prova" com uma pergunta e a
resposta certa: "se o Cassius segurar o golpe e soltar, sai o golpe forte? **Tem que** sair". O robô
(chamado **Vitest**) roda todas as provas e diz quais passaram e quais falharam.

O Coliseu tem **154 arquivos de teste** com mais de **3700 testes**. O robô roda todos em poucos minutos. Um
humano levaria dias.

## Por que testes salvam o jogo

- **Pegam bugs antes de você**: se uma mudança quebrar a luta, o teste avisa **antes** de publicar.
- **Lembram das regras**: o teste "os saves antigos continuam abrindo" garante que ninguém esqueça a regra de
  nunca quebrar save, nem daqui a um ano.
- **Deixam mudar sem medo**: com os testes passando, você pode mexer à vontade.

E lembra da ideia da Aula 0, de separar **regras** (`game/`) do **desenho** (`features/`)? É por isso que dá
para testar: as regras rodam sem tela nenhuma, o robô só chama as funções e confere os números.

## Um teste de verdade, linha por linha

Abra `tests/acao.test.ts`:

```ts
 5 /** A luta de ação, protótipo 2 (28/11/2026): os três gladiadores e os golpes por combinação. */
 6 const DT = 1 / 60;
 7 function rodar(s0: EstadoAcao, e: Partial<Entrada>, segundos: number): EstadoAcao {
 8   let s = s0;
 9   for (let k = 0; k < Math.round(segundos / DT); k++) s = passoAcao(s, { ...SEM_ENTRADA, ...e }, DT);
10   return s;
11 }
```

(arquivo `tests/acao.test.ts`, linhas 5 a 11)

- **Linha 6**: `DT` = 1/60 de segundo: um quadro (Aula 3).
- **Linha 7**: uma função ajudante, `rodar`: "rode a luta por tantos segundos, apertando estes botões".
- **Linha 9**: o laço chama o `passoAcao` (o mesmo cérebro da luta de verdade!) quadro por quadro. Para meio
  segundo, 30 vezes. Sem tela, sem esperar: 30 quadros levam um piscar de olhos.

Agora um teste:

```ts
45   it('segurar e soltar faz o golpe forte', () => {
46     let s = sozinho();
47     s = rodar(s, { golpe: true }, SEGURAR_FORTE + 0.05);
48     s = rodar(s, {}, 0.02);
49     expect(s.heroi.golpe?.momento).toBe('forte');
50   });
```

(arquivo `tests/acao.test.ts`, linhas 45 a 50)

- **Linha 45**: `it('...')` cria um teste com um nome que explica o que ele confere. Leia: "**isto**: segurar e
  soltar faz o golpe forte".
- **Linha 46**: começa uma luta com o gladiador sozinho (sem inimigos atrapalhando).
- **Linha 47**: segura o botão de golpe (`golpe: true`) por um pouquinho mais do que o tempo do golpe forte
  (`SEGURAR_FORTE` é 0,35 segundo).
- **Linha 48**: solta (nenhum botão) por 0,02 segundo.
- **Linha 49**: a **prova**: `expect(...).toBe('forte')` = "eu **espero** que o golpe do herói **seja**
  `'forte'`". Se for outra coisa, o teste **falha** e o robô mostra em vermelho.

## Um teste das Ondas

```ts
 94   it('engrenagens sem farm: as das ondas só na primeira ida do dia; o recorde paga sempre', () => {
 95     const hoje = '2026-12-06';
 96     const p1 = premioDasOndas(save(), 4, hoje);
 97     // 4 ondas (sem chefão) + 4 de recorde novo
 98     expect(p1).toMatchObject({ pecas: 8, doDia: 4, doRecorde: 4, pegasValeram: true, recordeNovo: true });
```

(arquivo `tests/ondasColiseu.test.ts`, linhas 94 a 98)

Lembra da função `premioDasOndas` da Aula 6? Aqui o robô confere: num save novo, vencer 4 ondas dá **8
engrenagens** (4 do dia + 4 de recorde). Repare na linha 95: o teste usa uma **data fixa**
(`'2026-12-06'`). Se usasse a data de hoje, o teste daria um resultado diferente a cada dia! Testes bons
sempre dão o mesmo resultado.

E as linhas seguintes (99 a 110) conferem os casos difíceis: jogar de novo no mesmo dia não dá nada, bater o
recorde no mesmo dia dá só o recorde, no dia seguinte vale de novo...

## Um teste da nuvem

```ts
17   it('depois da primeira vez vale a cópia alterada por último (inclusive um progresso apagado)', () => {
18     const velha = com({ trofeus: { claude: 500, chatgpt: 0, gemini: 0 }, atualizadoEm: '2026-11-17T10:00:00Z' });
19     const apagada = com({ atualizadoEm: '2026-11-18T10:00:00Z' });
20     expect(juntarProgresso(apagada, velha, false)).toBe(apagada);
21     expect(juntarProgresso(velha, apagada, false)).toBe(apagada);
22   });
```

(arquivo `tests/conta.test.ts`, linhas 17 a 22)

Este testa a regra da Aula 11: depois da primeira sincronização, vale a cópia **mais nova**, mesmo que seja
uma cópia "apagada" (com 0 troféus). Se alguém mudasse o `juntarProgresso` para "fica sempre com mais
troféus", este teste falharia. E isso estaria errado: se você apagasse seu progresso de propósito, ele
voltaria do Dropbox como um fantasma!

## Como rodar os testes

```
npx vitest run                          (todos)
npx vitest run tests/acao.test.ts       (só um arquivo)
npx tsc -b                              (o TypeScript confere os tipos de todos os arquivos)
```

O resultado mostra algo como `Tests  3732 passed`. Verde = tudo certo. Vermelho = algo quebrou, e ele mostra
**qual teste**, **qual linha** e o que esperava contra o que veio.

## O robô que roda sozinho no GitHub

Toda vez que alguém manda código para o GitHub, um robô (o **CI**, "integração contínua") roda tudo sozinho:

```yaml
33       - name: Checar tipos (TypeScript)
34         run: npx tsc -b --pretty false
35
36       - name: Testes
37         if: success() || failure()
38         run: npx vitest run --reporter=default --reporter=github-actions
39
40       - name: Build de produção
41         run: npx vite build
```

(arquivo `.github/workflows/ci.yml`, linhas 33 a 41)

Primeiro os tipos, depois os testes, depois o **build** (montar o site final). E só se for o `main` e tudo
passar, ele **publica** o site (o resto do arquivo). Ou seja: **um teste quebrado impede o jogo estragado de
chegar no seu iPad**. É o guarda-costas do Coliseu.

## Quando um teste quebra de propósito

Às vezes você muda uma regra **de propósito** (por exemplo, o CORTE passa a tirar 8 em vez de 7) e um teste
reclama. Isso não é ruim! O robô está perguntando: "tem certeza?". Se a mudança foi de propósito, você
**atualiza o teste** para a regra nova. Se não foi, você achou um bug. Os dois casos são bons.

---

## Experimente você mesmo

Escreva o seu primeiro teste!

1. Crie o arquivo `tests/meu-primeiro.test.ts` com isto:

   ```ts
   import { GLADIADORES_ACAO } from '@/game/acao/golpes';

   describe('os meus testes', () => {
     it('o CORTE do Cassius tira 7', () => {
       expect(GLADIADORES_ACAO.cassius.golpes.seq1.dano).toBe(7);
     });
     it('o Helios é mais frágil que o Cassius', () => {
       expect(GLADIADORES_ACAO.helios.fragil).toBeGreaterThan(GLADIADORES_ACAO.cassius.fragil);
     });
   });
   ```

2. Rode: `npx vitest run tests/meu-primeiro.test.ts`. Os dois devem passar (verde).
3. Agora mude o `7` do teste para `8` e rode de novo. Vermelho! Leia a mensagem: `expected 7 to be 8`.
4. Volte para `7`. Quando terminar, apague o arquivo (ou guarde, se quiser que ele faça parte do jogo).

---

## Perguntas de revisão

1. O que faz o `expect(x).toBe(y)`?
2. Por que o teste das Ondas usa uma data fixa em vez da data de hoje?
3. O que acontece com a publicação do site se um teste falhar?

<details>
<summary>Respostas</summary>

1. Confere se `x` é igual a `y`. Se não for, o teste falha e mostra o que esperava e o que veio.
2. Para o teste dar sempre o mesmo resultado, em qualquer dia em que for rodado.
3. O site **não é publicado**. O CI só publica se os tipos, os testes e o build passarem.

</details>

---

[Aula anterior](12-sons.md) | [Índice](00-COMECE-AQUI.md) | [Próxima: Aula 14](14-git.md)
