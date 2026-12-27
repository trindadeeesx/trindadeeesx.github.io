# trindadeeesx.github.io

Portfólio e sites demonstrativos de Trindade, desenvolvedor web em Peruíbe (SP).

**No ar:** [trindadeeesx.github.io](https://trindadeeesx.github.io/)

Monorepo com um portfólio e quinze sites de negócios fictícios: onze demonstrativos e quatro
front-ends dos projetos em Java. Cada site tem identidade visual
própria e todos usam a mesma base de configuração e componentes. Um único pipeline valida,
builda e publica tudo no GitHub Pages.

## Stack

- [Astro](https://astro.build/) com TypeScript strict, build 100% estático e o mínimo de JavaScript no navegador
- pnpm workspaces, com versões centralizadas no catálogo do `pnpm-workspace.yaml`
- Content collections em JSON com schema Zod para todo conteúdo em lista
- Imagens otimizadas pelo `astro:assets` e fontes do Google servidas pelo próprio site
- ESLint, Stylelint, Prettier, EditorConfig, commitlint e Husky
- GitHub Actions + GitHub Pages

## Sites

| Site                                                                             | Nicho                   | Repositório                                                                                  |
| -------------------------------------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| [Âncora Seguros](https://trindadeeesx.github.io/ancora-seguros/)                 | Corretora de seguros    | [`ancora-seguros`](https://github.com/trindadeeesx/ancora-seguros)                           |
| [Atalaia Software](https://trindadeeesx.github.io/atalaia-software/)             | Software sob medida     | [`atalaia-software`](https://github.com/trindadeeesx/atalaia-software)                       |
| [Cantina Maré Alta](https://trindadeeesx.github.io/cantina-mare-alta/)           | Restaurante italiano    | [`cantina-mare-alta`](https://github.com/trindadeeesx/cantina-mare-alta)                     |
| [Código Caiçara](https://trindadeeesx.github.io/codigo-caicara/)                 | Escola de programação   | [`codigo-caicara`](https://github.com/trindadeeesx/codigo-caicara)                           |
| [Derrete](https://trindadeeesx.github.io/derrete/)                               | Marca de picolé         | [`derrete`](https://github.com/trindadeeesx/derrete)                                         |
| [Gávea Monitoramento](https://trindadeeesx.github.io/gavea-monitoramento/)       | Segurança eletrônica    | [`gavea-monitoramento`](https://github.com/trindadeeesx/gavea-monitoramento)                 |
| [Grão de Areia](https://trindadeeesx.github.io/grao-de-areia/)                   | Café e cowork           | [`grao-de-areia`](https://github.com/trindadeeesx/grao-de-areia)                             |
| [Lume Odontologia](https://trindadeeesx.github.io/lume-odontologia/)             | Clínica odontológica    | [`lume-odontologia`](https://github.com/trindadeeesx/lume-odontologia)                       |
| [Quiosque Maresia](https://trindadeeesx.github.io/quiosque-maresia/)             | Quiosque de praia       | [`quiosque-maresia`](https://github.com/trindadeeesx/quiosque-maresia)                       |
| [Restinga](https://trindadeeesx.github.io/restinga/)                             | Loja de roupas de linho | [`restinga`](https://github.com/trindadeeesx/restinga)                                       |
| [Varandas do Atlântico](https://trindadeeesx.github.io/varandas-do-atlantico/)   | Lançamento imobiliário  | [`varandas-do-atlantico`](https://github.com/trindadeeesx/varandas-do-atlantico)             |
| [Departamento de Discos](https://trindadeeesx.github.io/departamento-de-discos/) | Loja de discos          | [`departamento-de-discos`](https://github.com/trindadeeesx/departamento-de-discos)           |
| [Querubim](https://trindadeeesx.github.io/querubim/)                             | Loja de skate           | [`querubim`](https://github.com/trindadeeesx/trindadeeesx.github.io/tree/main/apps/querubim) |

Front-ends dos projetos em Java:

| Site                                                      | API                                                                        | Repositório                                                                |
| --------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [Estúdio Jundu](https://trindadeeesx.github.io/agenda/)   | [`booking-api`](https://github.com/trindadeeesx/booking-api)               | [`booking-web`](https://github.com/trindadeeesx/booking-web)               |
| [Tarrafa](https://trindadeeesx.github.io/carteira/)       | [`digital-wallet-api`](https://github.com/trindadeeesx/digital-wallet-api) | [`digital-wallet-web`](https://github.com/trindadeeesx/digital-wallet-web) |
| [Una](https://trindadeeesx.github.io/pedidos/)            | [`order-pipeline`](https://github.com/trindadeeesx/order-pipeline)         | [`order-pipeline-web`](https://github.com/trindadeeesx/order-pipeline-web) |
| [Armazém Itinga](https://trindadeeesx.github.io/estoque/) | [`stocksentry`](https://github.com/trindadeeesx/stocksentry)               | [`stocksentry-web`](https://github.com/trindadeeesx/stocksentry-web)       |

O código é editado aqui. O repositório de cada site é uma cópia que instala e builda sozinha,
gerada pelo `scripts/export-site.mjs` e atualizada pela Action depois de cada publicação.

## Estrutura

| Pasta                   | Conteúdo                                                     |
| ----------------------- | ------------------------------------------------------------ |
| `apps/portfolio`        | Portfólio, publicado na raiz                                 |
| `apps/<site>`           | Cada site demonstrativo, publicado em `/<site>/`             |
| `packages/ui`           | Layout base, metadados, Open Graph e scripts sem estilo      |
| `packages/astro-config` | `defineSite()`: URL, caminho base e fontes de cada site      |
| `packages/tsconfig`     | Configuração TypeScript strict                               |
| `packages/*-config`     | Configurações compartilhadas de ESLint, Prettier e Stylelint |
| `scripts/`              | Montagem do build final, servidor local e sincronização      |

Projetos fora do monorepo que usam a mesma base recebem uma cópia de `packages/` em `vendor/`,
gerada pelo `pnpm sync-vendor <caminho>`.

## Comandos

```sh
pnpm install                         # instala as dependências
pnpm --filter cantina-mare-alta dev  # um site em modo de desenvolvimento
pnpm build                           # builda todos os sites e monta _site/
pnpm serve                           # serve _site/ em http://localhost:4400
pnpm lint                            # ESLint + Stylelint + Prettier
pnpm format                          # corrige a formatação
pnpm check                           # typecheck (astro check)
pnpm sync-vendor <caminho>           # copia packages/ para o vendor/ de outro repositório
pnpm sync-mirrors                    # atualiza o repositório de cada site
```

## Qualidade

- Layout responsivo a partir de 390 px, sem rolagem lateral
- Foco visível no teclado e respeito a `prefers-reduced-motion`
- Lighthouse com 90 ou mais em desempenho e acessibilidade, no celular e no desktop
- Lint, typecheck e build obrigatórios no CI antes de cada publicação
- Commits no padrão [Conventional Commits](https://www.conventionalcommits.org/)

## Créditos

Os negócios dos sites demonstrativos são fictícios. Fotos do [Unsplash](https://unsplash.com/).
