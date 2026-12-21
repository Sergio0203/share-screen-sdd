# Contrato: versões, instaladores e verificação de versão nova

Research: [§11](../research.md#11-versão-nova-do-app-fr-020) e
[§12](../research.md#12-instaladores-e-releases-fr-018-fr-019).

## Versão do app

- Fonte única: campo `version` de `desktop/package.json` (semver `X.Y.Z`, sem pré-versão). Começa
  em `1.0.0`.
- Tag de release: `desktop-vX.Y.Z`. O workflow falha se a tag não bater com o `package.json`.

## Workflow `.github/workflows/desktop.yml`

- Gatilho: `push` de tag `desktop-v*` (e `workflow_dispatch` para testar a montagem sem publicar).
- Job `construir` (matriz `windows-latest`, `ubuntu-latest`): Node 22, `npm ci` e
  `npx electron-builder --publish never` em `desktop/`; artefatos enviados com
  `actions/upload-artifact`.
- Job `publicar` (só em tag, depois de `construir`): `actions/download-artifact` e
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
(pt-BR, FR-019): qual baixar, aviso "editor desconhecido" e como continuar, Linux sem som do
computador, Wayland com o seletor do sistema, permissão de execução do `.AppImage`.

## Verificação de versão nova (no app)

- `GET https://api.github.com/repos/Sergio0203/share-screen-sdd/releases/latest`, cabeçalho
  `Accept: application/vnd.github+json`, sem token, tempo limite de 5 s, uma vez por abertura.
- Usa `tag_name` e `html_url` da resposta. `versaoMaisNova(app.getVersion(), tag_name)`:
  - `true` só se `tag_name` tem o formato `desktop-vX.Y.Z` e `X.Y.Z` > versão instalada;
  - qualquer outra coisa (formato estranho, igual, menor) → `false`.
- `true` → caixa "Há uma versão nova do Telão." (`Baixar` abre `html_url` no navegador padrão).
- Erro de rede, status ≠ 200, JSON inválido ou tempo esgotado → nada acontece.
