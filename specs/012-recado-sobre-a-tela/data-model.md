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

Nasce quando o app responde ao pedido de captura e morre em `limpar()`.

## Área (DIP)

`{ x, y, width, height }` ou `null` (nada a mostrar).

- `areaDaTela({ displayId, monitores })`: o monitor de mesmo id; sem correspondência, o único monitor;
  senão `null`.
- `areaDaJanela({ existe, minimizada, emUso, limites })`: `limites` só se existe, não está minimizada,
  está em uso e tem largura e altura maiores que zero; senão `null`.
- No Linux, fonte `window:…` → `null` (research §4).

## Teste da janela

`avaliarTeste({ marca, vazio, exigeExclusao })` → boolean, com as cores médias das duas metades:

| Condição | Resultado |
|---|---|
| `vazio` é preto puro (canais ≤ 2) | falhou (sem transparência, ou captura preta) |
| `exigeExclusao` e `marca` é preto puro ou a cor da marca (±40 por canal) | falhou (vazou) |
| demais | passou |

O fundo do Telão é `#0a0a0a`, por isso não se confunde com preto puro. Estado por abertura do app:
`não testado → passou` (vale até fechar) ou `falhou` (repete no próximo compartilhamento).

## Controle dos recados

`criarControleDosRecados({ criarJanela, areaAtual, ligado, agendar, cancelar })`:

| Entrada | Efeito |
|---|---|
| `definirFonte(fonte, aprovada)` | guarda a fonte; `aprovada` é o resultado do teste |
| `receber(entrada)` | valida, guarda a lista, reinicia o prazo de silêncio e chama `revisar()` |
| `revisar()` | compara o que deveria estar na tela com o que está |
| `limpar()` | destrói a janela, esquece fonte e lista, cancela timers |

```text
sem janela ──há recados + fonte aprovada + ligado + área──▶ abrindo (vazia)
abrindo ──página pronta e proteção confirmada──▶ mostrando
abrindo ──proteção não confirmada──▶ sem janela (e fonte reprovada)
mostrando ──novos recados ou nova área──▶ mostrando
abrindo | mostrando ──faltou uma condição, ou 2,5 s sem mensagem──▶ sem janela
qualquer ──limpar()──▶ sem janela, sem fonte
```

Uma janela que termina de abrir depois de `limpar()` é destruída sem mostrar nada.

Constantes: `SILENCIO_MAXIMO_MS = 2500`; `INTERVALO_JANELA_MS = 100` (US3).

## Preferência

Em `preferencias.json`: `recadosSobreATela`, boolean, padrão `true`. Só `false` desliga; ausente ou de
outro tipo = `true`. Os três avisos da T11 não mudam.
