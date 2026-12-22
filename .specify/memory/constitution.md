# Share Screen Constitution

## Core Principles

### I. Simplicidade Primeiro

Toda funcionalidade MUST ser implementada com a solução mais simples que cumpra seus critérios de
aceite.

- Nenhuma dependência, camada, abstração ou serviço MAY ser adicionado sem que um critério de
  aceite concreto o exija.
- Funcionalidades "para o futuro" (YAGNI) MUST NOT ser implementadas antes de serem especificadas.
- Quando houver duas soluções que atendem aos critérios, a com menos partes móveis MUST ser
  escolhida; qualquer exceção MUST ser justificada na seção de complexidade do plano.

**Racional**: o público é um grupo pequeno de amigos; complexidade extra aumenta o custo de
manutenção sem trazer valor perceptível.

### II. Código Legível

O código MUST ser escrito para ser lido por outra pessoa sem explicação oral.

- Nomes de variáveis, funções e arquivos MUST descrever sua intenção; abreviações obscuras MUST NOT
  ser usadas.
- Funções MUST ter uma responsabilidade clara; lógica aninhada profunda SHOULD ser extraída em
  funções nomeadas.
- Comentários MUST explicar o "porquê" quando não for óbvio, não repetir o "o quê".
- Formatação MUST seguir um formatador/linter automático configurado no projeto.

**Racional**: código legível reduz erros e torna as revisões e evoluções rápidas.

### III. Testes para a Lógica Principal

A lógica principal da aplicação MUST ter testes automatizados.

- Considera-se lógica principal: criação e entrada em sessões de compartilhamento, sinalização e
  gerenciamento de conexões, controle de participantes e tratamento de erros dessas operações.
- Todo critério de aceite ligado à lógica principal MUST ser coberto por ao menos um teste.
- Todos os testes MUST passar antes de uma mudança ser integrada à branch principal.
- Os testes e a verificação de formatação MUST rodar no GitHub Actions antes de gerar a imagem do
  site ou um instalador do app; se algum falhar, nada MAY ser gerado nem publicado.
- Código puramente de apresentação (estilos, layout) MAY dispensar testes automatizados.

**Racional**: concentrar testes onde as falhas mais prejudicam o uso mantém a confiança sem
sacrificar a simplicidade. Uma regra que só depende de alguém lembrar acaba falhando; por isso é o
GitHub que barra a publicação.

### IV. Mensagens de Erro Claras em pt-BR

Toda mensagem de erro exibida ao usuário MUST estar em português do Brasil e ser compreensível por
uma pessoa sem conhecimento técnico.

- A mensagem MUST dizer o que aconteceu e, quando possível, o que o usuário pode fazer a seguir
  (ex.: "Não foi possível acessar sua tela. Verifique a permissão do navegador e tente novamente.").
- Códigos de erro, stack traces e termos técnicos internos MUST NOT ser exibidos ao usuário.
- Falhas MUST NOT ser silenciosas: todo erro que impede uma ação do usuário MUST gerar uma mensagem
  visível.

**Racional**: os usuários são amigos, não técnicos; erros claros evitam frustração e pedidos de
suporte.

### V. Interface em pt-BR

Todo texto visível na interface MUST estar em português do Brasil.

- Rótulos, botões, títulos, dicas, estados vazios e notificações MUST usar pt-BR com linguagem
  simples e consistente.
- Datas, horas e números exibidos MUST seguir as convenções brasileiras.
- Textos em outros idiomas MUST NOT aparecer na interface, exceto nomes próprios e textos gerados
  pelo próprio navegador fora do controle da aplicação.

**Racional**: o público-alvo fala português; uma interface consistente no idioma reduz atrito.

### VI. Suposições Comprovadas

Uma afirmação sobre o comportamento de biblioteca, navegador ou sistema operacional que sustenta uma
decisão MUST ter prova ou ser marcada como "não confirmado".

- A prova MUST ser citada no `research.md`: documentação ou código da versão usada no projeto,
  ou o resultado de um teste feito.
- Para cada afirmação "não confirmado", o `tasks.md` MUST ter uma tarefa para testá-la.
- Comentários no código MUST NOT apresentar como fato algo ainda não confirmado.

**Racional**: uma suposição escrita como fato passa despercebida nas revisões e só aparece como
defeito para quem usa.

### VII. Todo Estado Tem Fim

Tudo o que o aplicativo liga MUST ter um fim definido, e todo aviso de erro MUST sumir quando a causa
passar.

- A especificação ou o plano MUST dizer como termina cada captura, conexão, aviso e temporizador que
  a funcionalidade cria.
- Ao parar, sair da sala ou cancelar, inclusive antes de o início terminar, nenhuma captura MAY
  continuar ligada.
- Quando a funcionalidade depende de conexão ou captura, os testes MUST cobrir a queda, a volta e o
  cancelamento no meio do início.

**Racional**: microfone, tela e som são sensíveis; algo que fica ligado, ou um erro que não some, faz
as pessoas perderem a confiança no aplicativo.

## Restrições do Projeto

- O navegador MUST bastar para criar uma sala, entrar, compartilhar e assistir a uma tela. O app
  desktop é opcional: ele MAY oferecer recursos extras, mas MUST NOT ser exigido para esses usos.
- O escopo é o compartilhamento de tela entre amigos (grupos pequenos); requisitos de escala
  corporativa MUST NOT ser assumidos sem especificação explícita.
- Escolhas de tecnologia MUST ser registradas e justificadas no plano de cada funcionalidade,
  respeitando o Princípio I.

## Fluxo de Desenvolvimento

- Cada funcionalidade MUST seguir o fluxo Spec Kit: especificação → plano → tarefas →
  implementação.
- Toda especificação MUST conter critérios de aceite verificáveis; eles são a referência para o
  Princípio I (simplicidade) e o Princípio III (testes).
- O plano de cada funcionalidade MUST conter uma verificação explícita de conformidade com esta
  constituição antes da implementação.
- Revisões de código MUST verificar: simplicidade, legibilidade, testes da lógica principal,
  textos/mensagens em pt-BR, suposições comprovadas e o fim de cada estado criado.

## Publicação

- O que depende de aparelho, sistema operacional ou servidor real MUST ser testado neles antes do
  lançamento ou aparecer como "não testado" nas notas da versão (na descrição do pull request, quando
  a mudança for só do site).
- Atualizar o site encerra todas as salas abertas. Cada atualização MUST ter o ok do responsável pelo
  projeto, e quem publica MUST conferir antes se há alguém em sala. Se houver, MUST contar isso a ele
  e só continuar se ele confirmar.

**Racional**: os testes automatizados não alcançam aparelhos reais, e uma atualização na hora errada
derruba a conversa de quem está usando.

## Governance

- Esta constituição prevalece sobre quaisquer outras práticas do projeto. Em caso de conflito, ela
  MUST ser seguida ou formalmente emendada.
- Emendas MUST ser feitas via `/speckit-constitution`, documentando a mudança e o motivo.
- Versionamento semântico:
  - MAJOR: remoção ou redefinição incompatível de princípios ou regras de governança.
  - MINOR: novo princípio ou seção, ou ampliação material de orientações.
  - PATCH: esclarecimentos, ajustes de redação e correções sem mudança de significado.
- A conformidade MUST ser verificada no plano de cada funcionalidade e em cada revisão de código;
  qualquer violação MUST ser justificada explicitamente ou corrigida.

**Version**: 1.1.0 | **Ratified**: 2026-11-16 | **Last Amended**: 2026-12-21
