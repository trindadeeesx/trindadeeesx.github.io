# trindadeeesx.github.io

Portfólio do Trindade e sites demonstrativos, num monorepo só (Astro + TypeScript, pnpm workspaces).
Tudo é publicado no GitHub Pages por uma única Action.

| Pasta                   | O que é                                    | Endereço                         |
| ----------------------- | ------------------------------------------ | -------------------------------- |
| `apps/portfolio`        | Portfólio                                  | `trindadeeesx.github.io/`        |
| `apps/<nome>`           | Cada site demonstrativo                    | `trindadeeesx.github.io/<nome>/` |
| `packages/ui`           | Componentes Astro base, sem estilo         |                                  |
| `packages/astro-config` | `defineSite({ slug })`: `site`, `base` etc |                                  |
| `packages/tsconfig`     | TypeScript strict                          |                                  |
| `packages/*-config`     | ESLint, Prettier e Stylelint               |                                  |

## Comandos

```sh
pnpm install                         # uma vez
pnpm --filter cantina-mare-alta dev  # um site em modo dev
pnpm build                           # builda tudo e junta em _site/
pnpm serve                           # serve _site/ em http://localhost:4400
pnpm lint                            # ESLint + Stylelint + Prettier
pnpm format                          # corrige formatação
pnpm check                           # typecheck (astro check / tsc)
pnpm sync-vendor ../ph-barbearia     # copia packages/ pro vendor/ de um repo de cliente
```

Os sites de clientes reais (`ph-barbearia`, `gui-fotografia`) ficam em repositórios próprios, com
uma cópia de `packages/` em `vendor/`. Depois de mudar uma config aqui, rode `pnpm sync-vendor`
para cada um.

## Pendências antes de ir pro ar

- [ ] Ligar o GitHub Pages: Settings → Pages → Source: **GitHub Actions** (e rodar de novo o workflow, se falhou).
- [ ] Conferir cada endereço no PC e no celular depois da primeira publicação.
- [ ] O card da PH Barbearia aponta pra `/ph-barbearia/`, que só existe depois de publicar o repositório dela.
- [ ] Seção de back-end no portfólio com os projetos Java.

Commits seguem Conventional Commits (`feat:`, `fix:`, `docs:`...); o hook do commitlint recusa mensagens fora do padrão.

Fotos de bancos de imagem: Unsplash (licença de uso livre), quando indicado no rodapé.
