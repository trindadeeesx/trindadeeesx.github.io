# trindadeeesx.github.io

Portfólio e sites demonstrativos de Trindade, desenvolvedor web em Peruíbe (SP).

**No ar:** [trindadeeesx.github.io](https://trindadeeesx.github.io/)

Monorepo com um portfólio e dez sites de negócios fictícios. Cada site tem identidade visual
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

| Site                                                                           | Nicho                   |
| ------------------------------------------------------------------------------ | ----------------------- |
| [Âncora Seguros](https://trindadeeesx.github.io/ancora-seguros/)               | Corretora de seguros    |
| [Atalaia Software](https://trindadeeesx.github.io/atalaia-software/)           | Software sob medida     |
| [Cantina Maré Alta](https://trindadeeesx.github.io/cantina-mare-alta/)         | Restaurante italiano    |
| [Código Caiçara](https://trindadeeesx.github.io/codigo-caicara/)               | Escola de programação   |
| [Derrete](https://trindadeeesx.github.io/derrete/)                             | Marca de picolé         |
| [Gávea Monitoramento](https://trindadeeesx.github.io/gavea-monitoramento/)     | Segurança eletrônica    |
| [Grão de Areia](https://trindadeeesx.github.io/grao-de-areia/)                 | Café e cowork           |
| [Lume Odontologia](https://trindadeeesx.github.io/lume-odontologia/)           | Clínica odontológica    |
| [Quiosque Maresia](https://trindadeeesx.github.io/quiosque-maresia/)           | Quiosque de praia       |
| [Restinga](https://trindadeeesx.github.io/restinga/)                           | Loja de roupas de linho |
| [Varandas do Atlântico](https://trindadeeesx.github.io/varandas-do-atlantico/) | Lançamento imobiliário  |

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
```

## Qualidade

- Layout responsivo a partir de 390 px, sem rolagem lateral
- Foco visível no teclado e respeito a `prefers-reduced-motion`
- Lighthouse com 90 ou mais em desempenho e acessibilidade, no celular e no desktop
- Lint, typecheck e build obrigatórios no CI antes de cada publicação
- Commits no padrão [Conventional Commits](https://www.conventionalcommits.org/)

## Créditos

Os negócios dos sites demonstrativos são fictícios. Fotos do [Unsplash](https://unsplash.com/).
