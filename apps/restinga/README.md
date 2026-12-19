# restinga

Loja demonstrativa de roupas de linho. Parte do monorepo dos sites do Trindade.

- Páginas: início, `/feminino/`, `/masculino/` e uma página estática por produto em `/produtos/<id>/`.
- Catálogo em `src/content/products.json` (uma lista alimenta tudo); categorias em `src/content/categories.json`.
- Sacola demonstrativa em `src/scripts/bag.ts`: só conta peças, guardando no `localStorage` quando o navegador deixa.
- Filtro por tipo em `src/scripts/category-filter.ts`; sem JS, todas as peças aparecem.

Comandos (na raiz do repositório): `pnpm --filter restinga dev`, `pnpm --filter restinga build`.
