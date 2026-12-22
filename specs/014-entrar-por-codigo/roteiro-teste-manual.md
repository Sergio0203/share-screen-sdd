# Roteiro de teste manual: entrar por código (014)

O que os testes automáticos não alcançam. Uns 15 minutos. Anote ✅, ❌ ou observação. Os itens **[decide]** vêm antes de
publicar.

## 1. Computador

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| **[decide]** Abrir a tela inicial. | Dá para entender, sem explicação, como criar e como entrar. Tudo sem rolar. | `estilos.css`, contracts/ui.md |
| **[decide]** Criar uma sala e colar num bate-papo. | Cola `K7M-4PQ`; na sala o código chama mais atenção que o link. | `criarSala` em `app.js` |
| Entrar com o código, com minúsculas, com espaço e com o link. | Entra direto, com o nome digitado. | `codigo-sala.js` |
| Enter no nome, com o código vazio e depois preenchido. | Cria; entra. | `mostrarTelaInicio` |
| Cada erro da US3; para "sem internet", desligar a rede. | Texto certo junto do campo, campos intactos, foco no campo; some ao digitar. | contracts/ui.md |
| Abrir um link antigo de 22 caracteres. | "Esta sala não existe ou já foi encerrada." | `abrirSala` |
| Bloquear a área de transferência e criar uma sala. | "Copiar código" em destaque; dá para selecionar o código. | `copiar.js` |
| Só com o teclado; depois com NVDA ou VoiceOver. | Ordem certa; erros anunciados uma vez; código lido letra por letra. | contracts/ui.md |
| Janela de 320 px: tela inicial com erro e sala. | Sem rolagem lateral. | `estilos.css` |

## 2. Celular

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| **[decide]** iPhone: digitar o código, colar o código e colar o link. | Teclado em maiúsculas, sem corretor; a página não aumenta; a tecla de confirmar entra. | atributos do campo |
| Android: o mesmo. | Igual. | idem |

## 3. Produção, logo depois de publicar

Os comandos gastam o limite da **sua** rede por 10 minutos. Não rodar com amigos entrando pela mesma rede.

| Passo | Resultado esperado | Se falhar |
|---|---|---|
| Rodar o comando abaixo, que forja um endereço diferente a cada vez. | Vinte `404`, depois `429`: o cabeçalho forjado não engana. | Reverter o site; research §4 |
| Em seguida, entrar numa sala pelo celular, **fora do wi-fi**. | Entra: o limite é por endereço, e não de todos. | idem |

```bash
for i in $(seq 22); do curl -s -o /dev/null -w '%{http_code}\n' -H "X-Forwarded-For: 203.0.113.$i" https://share.sergiocesarjr.com.br/api/salas/BBBBBB; done
```

## 4. App desktop

| Passo | Resultado esperado | Se falhar, ajustar em |
|---|---|---|
| App 1.2.0: entrar pela tela inicial, com código e com link. | Entra, sem instalar nada. | — |
| App 1.2.0: menu "Entrar pelo link…" com um link novo. | Recusa: limitação conhecida. | — |
| App 1.3.0: menu "Entrar numa sala…" com código, link e texto qualquer. | Entra; entra; avisa e mantém o texto. | `desktop/src/logica/link-sala.js` |

## 5. O que já foi visto no navegador (2026-12-21)

Feito com o LiveKit local (`v1.13.11`, `--dev`) e o Chromium sem janela, com um script que clicava, digitava e lia o
estado da página. Cada pessoa era um perfil separado.

| Situação | Visto |
|---|---|
| Criar com clique duplo | ✅ Uma sala, uma conexão; `XXX-XXX` na área de transferência e "Código copiado!" |
| "Copiar código" e "Copiar link" | ✅ |
| Cópia bloqueada (forçada pelo script) | ✅ "Copiar código" em destaque; ao clicar, aviso e código selecionado |
| Entrar com minúsculas, espaço, traço, espaços nas pontas e link | ✅ Direto na sala, sem ser anfitrião |
| Enter no nome: código vazio e preenchido | ✅ Cria; entra |
| Rede lenta: Enter repetido, Enter segurado e clique duplo | ✅ Uma consulta e uma conexão |
| "Voltar", e "voltar" e "avançar", antes da resposta, ao entrar e ao criar | ✅ Depois de corrigir: antes, a pessoa era levada para a sala que tinha abandonado |
| Todos os erros da US3, mais nome vazio | ✅ Texto junto do campo, nome e código intactos, foco no campo, botões liberados |
| Limite: 22 consultas erradas e depois o código certo | ✅ Recusa na tela inicial e no link; quem estava na sala seguiu nela |
| `/sala/k7m-4pq`; link de 22 caracteres; sala que acabou | ✅ Abre a sala; avisa; avisa e esquece a chave velha |
| 320 px: início, erro e sala | ✅ Sem rolagem lateral |
| Tela inicial com "Baixar o app" (Windows simulado), 1280×720 e 320×640 | ✅ Tudo sem rolar |
| Só com o teclado | ✅ Nome, "Criar sala", código, "Entrar"; criar e entrar funcionam |
| Árvore de acessibilidade | ✅ Rótulo, erro ligado ao campo e código soletrado, uma vez só |
| Janela "Entrar numa sala…" do app, só a página dela no Chromium, com respostas simuladas | ✅ Textos cabem, depois de aumentar a altura para 250; o texto digitado continua após o erro |

**Falta** (T030 e T031): os itens **[decide]** com o Sergio; iPhone e Android reais (teclado, colar); Firefox, Safari e
Edge; ouvir com um leitor de tela; o limite na produção; e o app desktop de verdade (1.2.0 e
1.3.0): o Electron não estava instalado neste computador.
