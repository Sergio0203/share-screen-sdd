# Data Model: T12 · Recado sobre a tela de quem transmite

Nada é guardado, exceto a preferência. No servidor, o recado não muda (T07, T08).

## Recado repassado (site → app)

| Campo | Tipo | Validação no app |
|---|---|---|
| `id` | string | 1 a 64 caracteres, sem repetir na lista |
| `nome` | string | 1 a 200 unidades de texto |
| `texto` | string | 1 a 2000 unidades, não só espaços |
| `x`, `y` | number | finitos, de 0 a 1 |
| `apagando` | boolean | exatamente boolean |

- A lista tem no máximo 6 itens (a sala tem 6 pessoas) e vem na ordem de desenho: o último fica por cima.
- `validarRecados(entrada)`: `null` → `null` (não está transmitindo); lista → só os itens válidos, com só
  esses campos; outro tipo ou mais de 6 itens → `undefined` (mensagem ignorada).
- O limite de 100 caracteres é regra do servidor (T07 FR-005). O de 2000 unidades é só uma defesa do app:
  um emoji composto conta 1 caractere e ocupa várias unidades.

## Fonte transmitida

| Campo | Tipo | Regras |
|---|---|---|
| `id` | string | `screen:…` ou `window:…`, do seletor |
| `displayId` | string | `display_id` da fonte; pode vir vazio |

Nasce quando o app responde ao pedido de captura e só é esquecida em `limpar()`. `informarRecados(null)`
**não** a esquece: a página ainda não se considera transmitindo por um instante depois de a fonte ser
escolhida, e manda `null` se chegar um recado sobre a tela de outra pessoa nesse intervalo.

## Área (DIP)

`{ x, y, width, height }` ou `null` (nada a mostrar).

- `monitorDaTela({ displayId, monitores })`: o monitor de mesmo id; sem correspondência, o único monitor;
  senão `null`. A área é o `bounds` dele.
- `areaDaJanela({ existe, minimizada, emUso, limites })`: `limites` só se existe, não está minimizada,
  está em uso e tem largura e altura maiores que zero; senão `null`.
- No Linux, fonte `window:…` → `null` (research §4).

## Teste da janela

Duas janelas pequenas, criadas pela mesma função da janela dos recados (research §2):

| Janela | Tamanho | Conteúdo | Proteção |
|---|---|---|---|
| controle | 96×48 | toda na cor A `rgb(0, 160, 80)` | **não** |
| protegida, por cima, a 16×8 do canto | 64×32 | metade esquerda na cor B `rgb(220, 0, 120)`; direita transparente | como a dos recados |

`avaliarTeste({ controle, marca, vazio, exigeExclusao })` → `{ passou, motivo }`, em que
`motivo` é a parte que reprovou (`controle`, `marca` ou `vazio`). Recebe as cores médias `{ r, g, b }` da
margem do controle e das duas metades da protegida, ou `null` se não deu para ler. "≈" é até 60 de diferença
por canal.

| Condição | Windows (`exigeExclusao`) | X11 |
|---|---|---|
| `controle` ≈ A (a captura mostra janelas como estas) | exigido | exigido |
| `marca` | ≈ A (a protegida sumiu) | ≈ B (a janela foi desenhada) |
| `vazio` ≈ A (a parte transparente deixa ver o fundo) | exigido | exigido |

Qualquer outra cor, inclusive preto, ou leitura ausente → **reprovado**. O resultado vale só para aquela
transmissão; nada é guardado.

`precisaDeTeste({ suporta, plataforma, fonteId })` → boolean: com suporte e fonte que pode ter área, isto é,
`screen:…` ou, só no Windows, `window:…`. Não depende da opção estar ligada.

## Controle dos recados

`criarControleDosRecados({ criarJanela, areaAtual, ligado, agendar, cancelar })`:

| Entrada | Efeito |
|---|---|
| `definirFonte(fonte, aprovada)` | guarda a fonte; `aprovada` é o resultado do teste |
| `receber(entrada)` | valida, guarda a lista, reinicia o prazo de silêncio e chama `revisar()` |
| `revisar()` | compara o que deveria estar na tela com o que está |
| `receber(null)` | destrói a janela e esquece a lista; **a fonte continua** |
| `reprovar()` | sem recados até a próxima escolha: proteção não confirmada, ou a janela dos recados caiu |
| `limpar()` | destrói a janela, esquece fonte e lista, cancela timers |

```text
sem janela ──há recados + fonte aprovada + ligado + área──▶ abrindo (vazia)
abrindo ──página pronta e proteção confirmada──▶ mostrando
abrindo ──proteção não confirmada──▶ sem janela (e fonte reprovada até a próxima escolha)
mostrando ──novos recados ou nova área──▶ mostrando
abrindo | mostrando ──faltou uma condição, `null`, ou 2,5 s sem mensagem──▶ sem janela (lembra a fonte)
qualquer ──limpar()──▶ sem janela, sem fonte
```

Uma janela que termina de abrir depois de `limpar()` é destruída sem mostrar nada.

Constantes: `SILENCIO_MAXIMO_MS = 2500`; `INTERVALO_JANELA_MS = 100` (US3).

## Preferência

Em `preferencias.json`: `recadosSobreATela`, boolean, padrão `true`. Só `false` desliga; ausente ou de
outro tipo = `true`. Os três avisos da T11 não mudam.
