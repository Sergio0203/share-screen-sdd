# Data Model: T11 · App desktop para Windows e Linux

O app não guarda nada das salas (spec, Assumptions). Os dados abaixo vivem em memória no processo
principal, exceto as **Preferências**, num arquivo JSON pequeno. Funções citadas: research §10.

## Estado na sala

Espelho do que o site informa pela ponte ([contracts/ponte-desktop.md](contracts/ponte-desktop.md)).

| Campo | Tipo | Regras |
|---|---|---|
| `naSala` | boolean | `true` após `informarSala(true)`; volta a `false` com `informarSala(false)` ou quando a janela carrega outra página |
| `microfone` | boolean | último valor de `informarMicrofone`; ao entrar numa sala começa `false` (o microfone começa desligado, T03) |

Transições:

```text
fora de sala ──informarSala(true)──▶ numa sala (microfone desligado)
numa sala ──informarMicrofone(x)──▶ numa sala (microfone = x)
numa sala ──informarSala(false) | nova página──▶ fora de sala
```

Derivados (funções puras): ícone, dica e menu da bandeja (`estadoDaBandeja`); se o atalho age
(`acaoDoAtalho`); o que fechar a janela faz (`acaoAoFecharJanela`).

## Fonte de compartilhamento

Vem de `desktopCapturer.getSources`; `agruparFontes(fontes, idPropria)` devolve
`{ telas: Item[], janelas: Item[] }`.

| Campo | Tipo | Regras |
|---|---|---|
| `id` | string | `screen:…` → grupo Telas; `window:…` → grupo Janelas |
| `nome` | string | telas: `Tela inteira` (uma só) ou `Tela N` (várias, na ordem recebida); janelas: o nome dado pelo sistema |
| `miniatura` | data URL \| null | `null` quando a miniatura veio vazia (janela minimizada) |
| `icone` | data URL \| null | ícone da janela, usado quando não há miniatura |

- A janela do próprio Telão (`idPropria`) é removida.
- Janelas sem nome são removidas (são janelas internas do sistema).

## Escolha no seletor

`{ id: string, comSom: boolean } | null` (`null` = cancelou). `somPermitido` vem de
`podeCompartilharSom({ plataforma, versaoSistema })`, regra fixada pela verificação do eco
(research §4; decisão D1). `respostaDaCaptura({ plataforma, somPermitido, escolha })` decide o que
o app responde ao pedido de captura:

| Situação | Resposta |
|---|---|
| `escolha = null` | nada (cancelamento) |
| Windows, `somPermitido` e `comSom` | vídeo da fonte + som do computador |
| Windows sem `somPermitido` ou sem `comSom`, ou Linux | só vídeo da fonte |

No seletor, a caixa "Compartilhar o som do computador" só aparece com `somPermitido`; no Windows
sem `somPermitido`, aparece o aviso `avisoWindowsSemSom`.

## Preferências (arquivo)

`<pasta de dados do app>/preferencias.json` (`app.getPath("userData")`). Arquivo ausente ou
inválido = valores padrão; nada sensível.

| Campo | Tipo | Padrão | Uso |
|---|---|---|---|
| `avisoBandejaMostrado` | boolean | `false` | aviso de primeira vez do FR-014 |
| `avisoWaylandMostrado` | boolean | `false` | aviso de primeira vez do FR-009 |
| `avisoAtalhoWaylandMostrado` | boolean | `false` | aviso de primeira vez do FR-011a |

O aviso de atalho indisponível (FR-011) é uma vez a cada abertura e não fica no arquivo.

## Versão

| Campo | Origem | Regras |
|---|---|---|
| versão instalada | `desktop/package.json` → `app.getVersion()` | `X.Y.Z` |
| última versão publicada | `tag_name` da release mais recente | `desktop-vX.Y.Z`; outro formato é ignorado |

`versaoMaisNova(instalada, tag)` compara número a número (maior, menor, correção).

## Link de sala

`caminhoDaSala(texto, enderecoSite)`: aceita o texto colado (com espaços nas pontas removidos) só
se for uma URL com a mesma origem de `enderecoSite` e caminho `/sala/<id>` (com ou sem `/` no fim),
onde `<id>` tem 22 caracteres `[A-Za-z0-9_-]` (formato de `src/ids.js`). Devolve `/sala/<id>` ou
`null`. Parâmetros e `#` são descartados.
