# Contrato: versões, instaladores e verificação de versão nova

Research: [§11](../research.md#11-versão-nova-do-app-fr-020) e
[§12](../research.md#12-instaladores-e-releases-fr-018-fr-019).

## Versão do app

- Fonte única: campo `version` de `desktop/package.json` (semver `X.Y.Z`, sem pré-versão). Começou
  em `1.0.0`; `1.1.0` traz a atualização automática (research §16).
- O `desktop/package.json` também tem `description` em pt-BR, `author` (`name`, `email` — sempre o
  e-mail noreply do GitHub, `Sergio0203@users.noreply.github.com`, nunca um e-mail pessoal),
  `homepage` (o repositório) e `build.executableName: "telao"`, exigidos pelo electron-builder para
  o `.deb`.
- Tag de release: `desktop-vX.Y.Z`. O workflow falha se a tag não bater com o `package.json`.

## Workflow `.github/workflows/desktop.yml`

- Gatilho: `push` de tag `desktop-v*` (e `workflow_dispatch` para testar a montagem sem publicar).
- Job `construir` (matriz `windows-latest`, `ubuntu-latest`): Node 22, `npm ci` e
  `npx electron-builder --publish never` em `desktop/`; artefatos enviados com
  `actions/upload-artifact`, com um padrão por linha no `path` (`desktop/dist/Telao-*.exe`,
  `desktop/dist/Telao-*.AppImage`, `desktop/dist/Telao-*.deb`; o upload não expande `{}`) e
  `if-no-files-found: ignore` (cada sistema gera só os seus). No Windows, um passo depois do build
  confere se os binários prontos do `loopback-capture` e do `koffi` estão em
  `win-unpacked/resources/app.asar.unpacked` (research §15); nada é compilado.
- Job `publicar` (só em tag, depois de `construir`): `actions/checkout` (o `gh` e as notas precisam
  do repositório), `actions/download-artifact` e
  `gh release create desktop-vX.Y.Z --title "Telão X.Y.Z" --notes-file desktop/NOTAS-DA-VERSAO.md`
  com os três arquivos. Permissão `contents: write`.
- `build.yml` (imagem Docker) ganha `paths-ignore: ["desktop/**"]`, e `.dockerignore` ganha
  `desktop`.

## Arquivos da release

| Sistema | Arquivo |
|---|---|
| Windows 10/11 64 bits | `Telao-X.Y.Z-Windows-instalador.exe` |
| Linux 64 bits (qualquer) | `Telao-X.Y.Z-Linux.AppImage` |
| Debian, Ubuntu e derivadas | `Telao-X.Y.Z-Linux-Debian-Ubuntu.deb` |

Página de downloads = página da release no GitHub, com o texto de `desktop/NOTAS-DA-VERSAO.md`
(pt-BR, FR-019): qual baixar, aviso "editor desconhecido" e como continuar, som no Windows
"como o Discord" a partir do Windows 10 versão 2004 (antes, só a imagem), Linux sem som do computador, Wayland com o seletor do sistema
e atalho que pode não funcionar em segundo plano, permissão de execução do `.AppImage`.

## Atualização automática (Windows e AppImage, research §16)

- `electron-updater` com `publish: [{ provider: "github", owner: "Sergio0203", repo:
  "share-screen-sdd" }]` em `build` (gera `resources/app-update.yml`); `--publish never` no build.
- Arquivos da release, além dos instaladores: `latest.yml`, `latest-linux.yml` e os `.blockmap`
  gerados. Cada `url`/`path` citado num `.yml` MUST ser o nome exato de um arquivo enviado; o job
  `construir` falha se faltar `.yml`, `.blockmap` citado ou `app-update.yml`.
- Publicação: `gh release create <tag> --draft …` com todos os arquivos, depois
  `gh release edit <tag> --draft=false --latest`. A release só vira "latest" completa.
- Ordem segura: release publicada antes de o site com o botão "Baixar o app" ir ao ar.

## Verificação de versão nova (no app; `.deb` e desenvolvimento)

- `GET https://api.github.com/repos/Sergio0203/share-screen-sdd/releases/latest`, cabeçalho
  `Accept: application/vnd.github+json`, sem token, tempo limite de 5 s, uma vez por abertura.
- Premissa: o repositório só publica releases do app desktop (a imagem Docker vai para o GHCR).
- Usa `tag_name` e `html_url` da resposta. `versaoMaisNova(app.getVersion(), tag_name)`:
  - `true` só se `tag_name` tem o formato `desktop-vX.Y.Z` e `X.Y.Z` > versão instalada;
  - qualquer outra coisa (formato estranho, igual, menor) → `false`.
- `true` → caixa "Há uma versão nova do Telão." (`Baixar` abre `html_url` no navegador padrão).
- Erro de rede, status ≠ 200, JSON inválido ou tempo esgotado → nada acontece.
