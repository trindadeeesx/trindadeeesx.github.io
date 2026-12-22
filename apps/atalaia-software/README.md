# Atalaia Software

Site institucional de uma empresa que faz sistema sob medida. A empresa é fictícia: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/atalaia-software/>

![Página inicial da Atalaia: a frase "Sistema próprio pra empresa que não cabe em planilha" em letra gigante sobre fundo roxo](docs/home.jpg)

## A ideia

A página fala com a empresa que não cabe mais em planilha, sem jargão de tecnologia.

- **Letra gigante sobre o roxo.** A abertura é só a frase, e é ela que marca o site.
- **Roxo e laranja.** São as cores de um site antigo, agora levadas a sério.
- **Uma fonte só.** A Bricolage Grotesque faz tudo, em vários pesos.

## As páginas

| Serviços                                                               | Como trabalhamos                                                          |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Seção com os três serviços e exemplos de cada um](docs/services.jpg) | ![As quatro etapas do trabalho, da conversa ao suporte](docs/process.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/process-mobile.jpg" alt="Etapas do trabalho no celular" width="260" />
</p>

## Como funciona

- **Conteúdo em JSON.** Os três serviços e as quatro etapas ficam em `src/content/`. Mudar o texto não mexe em componente.
- **Quase sem JavaScript.** A página é HTML e CSS; o script só cuida do aviso do formulário.
- **Contato.** O formulário é demonstrativo: nada é enviado nem guardado.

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
`apps/atalaia-software`. O repositório `atalaia-software` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
