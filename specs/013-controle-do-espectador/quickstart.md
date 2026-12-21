# Quickstart: validar a T13

## 1. Automático

```bash
npm test
```

```bash
npm run format:check
```

Cobre destaque, volumes, som aplicado, assinaturas, textos e ícones.

## 2. Local

Subir o LiveKit e o site como em [T10](../010-midia-por-servidor/quickstart.md#desenvolvimento-local). Usar três
perfis de navegador: Ana (transmite uma **aba com som**, no Chrome), Bruno e Carla.

1. Ana transmite. **Esperado**: Bruno e Carla veem "Ana está transmitindo a tela." e o botão; nenhuma imagem.
2. Os dois abrem. **Esperado**: imagem e som em até 2 s.
3. Bruno baixa o volume e depois silencia. **Esperado**: só o som da aba muda, só para ele.
4. Bruno fecha. **Esperado**: imagem e som param na hora; Carla continua. Em `chrome://webrtc-internals` de Bruno,
   os `inbound-rtp` da tela e do som dela param de crescer em até 3 s; o da voz continua.
5. Ana para e transmite de novo. **Esperado**: nada abre sozinho para ninguém.
6. Na lista, Bruno baixa a voz de Ana e recarrega a página. **Esperado**: a voz volta no volume deixado; ao abrir a
   transmissão, o volume dela também.
7. Em tela cheia: mexer o mouse, baixar o volume, esperar 3 s, mexer de novo e fechar.
8. Com a transmissão aberta, `/` sobre a imagem, escrever, arrastar o volume e continuar escrevendo.

## 3. Em aparelhos reais

[roteiro-teste-manual.md](roteiro-teste-manual.md), criado nas tasks.
