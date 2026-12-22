# Feature Specification: T15 · Correções da auditoria

**Feature Branch**: `015-correcoes-da-auditoria` | **Created**: 2026-12-21 | **Status**: Implementada, com testes
manuais pendentes

**Input**: cinco defeitos confirmados numa auditoria externa (issue 6 do repositório), escolhidos como prioridade antes
de lançar o app 1.3.0.

## Como é hoje

1. Uma falha ao receber a mídia de alguém marca a pessoa inteira e nunca é desmarcada: uma falha só na tela mostra
   "Não foi possível ouvir…", esconde a câmera e fica assim até sair da sala.
2. No app do Windows, se o som do computador cair no meio (ex.: fone desconectado), ninguém é avisado. Parar enquanto o
   som ainda está começando pode deixar a captura ligada ou mostrar um aviso de falha que não aconteceu.
3. No Linux com Wayland, o app pede ao sistema só telas, nunca janelas. Sem o seletor do sistema e com um monitor só,
   a tela é compartilhada sem a pessoa ter escolhido.
4. Com o recado em 100 caracteres, continuar digitando não renova os 8 segundos, ao contrário do que a T08 promete.
5. O site e o app são gerados para publicação sem que os testes rodem antes.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - O aviso de mídia é justo e passa (Priority: P1)

Quem está na sala vê um aviso só sobre a mídia que falhou, e ele some quando ela volta.

**Independent Test**: simular a falha de uma mídia de uma pessoa e conferir o que aparece; depois resolver de cada forma.

**Acceptance Scenarios**:

1. **Given** alguém com microfone, câmera e tela ligados, **When** só a tela dele falha para mim, **Then** a tela mostra
   o aviso, a câmera e a voz continuam e não aparece "Não foi possível ouvir".
2. **Given** um aviso de falha, **When** aquela mídia chega, deixa de ser transmitida, a pessoa sai ou a conexão de mídia
   volta, **Then** o aviso some sem eu fazer nada.
3. **Given** a transmissão que estou assistindo, **When** só o som dela falha, **Then** a imagem continua e um aviso fala
   do som da transmissão, não da voz da pessoa.

### User Story 2 - O som do Windows não falha calado nem fica ligado (Priority: P1)

**Independent Test**: simular queda, parada no meio do início e reinício imediato, com captura e áudio falsos.

**Acceptance Scenarios**:

1. **Given** o som do computador indo junto, **When** a captura cai, **Then** em poucos segundos ela é encerrada e a
   pessoa é avisada uma vez de que só a imagem está indo (T11 FR-007a).
2. **Given** o som ainda começando, **When** a pessoa para, **Then** nenhuma captura fica ligada e não há aviso de falha.
3. **Given** um início cancelado, **When** a pessoa inicia de novo em seguida, **Then** o som novo funciona e o início
   antigo não o para nem o altera.

### User Story 3 - No Linux, a pessoa sempre escolhe (Priority: P2)

**Independent Test**: conferir a decisão para cada combinação de ambiente e de resposta do sistema.

**Acceptance Scenarios**:

1. **Given** Wayland com o seletor do sistema, **When** a pessoa compartilha, **Then** o seletor pede telas e janelas, e
   a escolha dela é usada.
2. **Given** uma sessão sem o seletor do sistema, mesmo com um monitor só, **When** a pessoa compartilha, **Then** abre o
   seletor do Telão.

### User Story 4 - Digitar no limite mantém o recado (Priority: P2)

**Independent Test**: com 100 caracteres no campo, apertar uma letra e conferir que o prazo recomeça.

**Acceptance Scenarios**:

1. **Given** um recado com 100 caracteres, **When** a pessoa digita ou cola algo que não cabe, **Then** o texto não muda
   e os 8 s recomeçam.
2. **Given** um recado cheio que já está sumindo, **When** a pessoa digita, **Then** ele volta a ficar visível.

### User Story 5 - Nada é publicado com teste falhando (Priority: P1)

**Independent Test**: ler os fluxos de publicação e conferir a dependência; rodar os mesmos comandos localmente.

**Acceptance Scenarios**:

1. **Given** um teste ou a formatação falhando, **When** o GitHub vai gerar a imagem do site ou os instaladores,
   **Then** nada é gerado.
2. **Given** a máquina de testes sobrecarregada, **When** os testes rodam, **Then** o primeiro teste da sala não falha
   por lentidão.

### Edge Cases

- **Falha de uma mídia que já não existe**: não há o que mostrar; nada é marcado.
- **Fechar a transmissão que falhou e abrir de novo**: é uma tentativa nova; o aviso antigo não volta sozinho.
- **Encerrar a captura de som também dá erro**: ela é dada como encerrada do mesmo jeito, com um aviso só.
- **Som cai e a página também falha**: um aviso só por transmissão.
- **Cancelar o seletor do sistema**: nada é compartilhado e não há mensagem (como na T11).
- **Colar com a área de transferência vazia**: não conta como escrever.

## Requirements *(mandatory)*

- **FR-001**: Cada falha de recepção MUST ser registrada por pessoa e por mídia: microfone, câmera, tela e som da tela.
- **FR-002**: A falha MUST sumir quando a mídia chega, deixa de ser transmitida, é pedida de novo ou dispensada, quando a
  pessoa sai e quando a conexão de mídia volta.
- **FR-003**: Cada aviso MUST depender só da mídia de que fala.
- **FR-004**: A queda do som do computador MUST ser percebida em até 3 s, encerrar a captura e avisar uma única vez.
- **FR-005**: Parar durante o início MUST deixar tudo desligado, sem aviso de falha, e um início antigo MUST NOT alterar
  o seguinte.
- **FR-006**: No Wayland, o app MUST oferecer telas e janelas pelo seletor do sistema.
- **FR-007**: O app MUST NOT compartilhar uma fonte que a pessoa não escolheu; sem prova da escolha, abre o seletor do
  Telão.
- **FR-008**: Digitar ou colar no limite de 100 caracteres MUST recomeçar os 8 s sem mudar o texto (cumpre a T08).
- **FR-009**: Os testes e a formatação MUST passar antes de gerar a imagem do site e os instaladores.
- **FR-010**: O teste de entrada na sala MUST tolerar uma máquina lenta, sem repetição automática.

## Success Criteria *(mandatory)*

- **SC-001**: Em todas as formas de a causa passar, nenhum aviso de mídia continua na tela.
- **SC-002**: Em 100% das paradas simuladas durante o início, nenhuma captura nem temporizador sobra.
- **SC-003**: Em nenhuma combinação de ambiente uma tela é compartilhada sem escolha.
- **SC-004**: Um recado de 100 caracteres fica visível enquanto a pessoa continua digitando.
- **SC-005**: Sob a carga que antes fazia o teste falhar, ele passa em todas as execuções.

## Assumptions

- Os recados sobre a tela (T12) continuam fora do Wayland, e o som continua só no Windows.
- Depois da queda, o som não volta sozinho: a pessoa compartilha de novo.
- Fora do escopo: os outros pontos da auditoria, reconexão automática da sala, mudança na mensagem `assistindo`,
  `Caddyfile` e a versão do app (segue 1.3.0).
