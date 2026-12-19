# portfolio

Portfólio do Trindade, publicado na raiz de `trindadeeesx.github.io`. Parte do monorepo dos sites.

- Lista de trabalhos em `src/content/projects.json`, na ordem do campo `order`.
- Projeto com `"published": false` fica fora da página.
- Para incluir um site novo: foto de 960×600 em `src/assets/images/` e uma entrada no JSON.

Comandos (na raiz do repositório): `pnpm --filter portfolio dev`, `pnpm --filter portfolio build`.
