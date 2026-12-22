# Quickstart: validar a T14

## 1. Automático

```bash
npm test
```

```bash
npm run format:check
```

Cobre leitura e sorteio do código, limite, endereço, HTTP, WebSocket, cópia e o link no app desktop.

## 2. Local

Subir o LiveKit e o site como no [README](../../README.md#como-rodar). Dois perfis de navegador: Ana e Bruno.

1. Ana cria uma sala. **Esperado**: "Código copiado!"; colar dá algo como `K7M-4PQ`; o código aparece grande.
2. Bruno, na tela inicial, põe o nome e o código em minúsculas e sem traço, e aperta Enter. **Esperado**: entra direto.
3. Bruno volta e entra de novo colando o link. **Esperado**: entra.
4. Bruno provoca cada erro da tabela da US3. **Esperado**: mensagem junto do campo; nada do que digitou some.
5. Limite, com um código bem escrito que não existe. **Esperado**: vinte `404` e dois `429`.

   ```bash
   for i in $(seq 22); do curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/salas/BBBBBB; done
   ```

6. Logo depois, Bruno tenta entrar com o código certo. **Esperado**: "Muitas tentativas erradas…". Ana continua na sala.
   Reiniciar o servidor zera o limite.

## 3. Celular, leitor de tela, produção e app

[roteiro-teste-manual.md](roteiro-teste-manual.md).
