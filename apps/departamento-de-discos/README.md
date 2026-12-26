# Departamento Municipal de Discos

Uma repartição fictícia que vende vinil, no jeito da web de 2000. Artistas, selos, discos, datas e preços
são inventados: é um site demonstrativo, feito pro portfólio do [Trindade](https://trindadeeesx.github.io).

**No ar:** <https://trindadeeesx.github.io/departamento-de-discos/>

![Diretório do Departamento Municipal de Discos, com as gavetas do acervo em tabela](docs/home.jpg)

## A ideia

Diretório de links, loja de discos com resenha e papelada de repartição. Times, link azul, tabela e nada
de animação.

- **Diretório por gaveta.** Gênero, subgênero, década e selo, sempre com a quantidade de discos.
- **Boletim com resenhas.** Cada edição lista o que chegou, com o preço no link.

## Como funciona

- **Busca no acervo** (`src/scripts/main.ts`). Procura por disco, artista, faixa ou selo, sem ligar pra
  acento.
- **Carrinho.** Fica guardado no navegador. Nada é enviado nem cobrado.
- **Acervo** em `src/data/records.ts`. A gravura do gramofone foi desenhada por script.

Feito com [Astro](https://astro.build/) e TypeScript strict, em páginas estáticas.

## Rodar

Precisa do Node 26 e do pnpm.

```sh
pnpm install
pnpm dev     # modo de desenvolvimento
pnpm build   # gera o site em dist/
pnpm lint    # ESLint, Stylelint e Prettier
pnpm check   # tipos
```

## De onde vem este código

O site é desenvolvido e publicado no monorepo
[trindadeeesx.github.io](https://github.com/trindadeeesx/trindadeeesx.github.io), na pasta
`apps/departamento-de-discos`. O repositório `departamento-de-discos` é uma cópia que instala e builda
sozinha, com as configurações compartilhadas em `vendor/`.
