# Varandas do Atlântico

Lançamento imobiliário com o prédio em 3D e seletor de plantas. O empreendimento é fictício: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/varandas-do-atlantico/>

![Página inicial do Varandas do Atlântico: a frase "O mar inteiro na sua varanda" sobre a foto de uma sala com vista pra praia](docs/home.jpg)

## A ideia

As plantas não ficam só numa lista: a página mostra em que parte do prédio cada uma está.

- **O prédio ao lado das plantas.** É o que marca o site: escolher uma planta acende os andares dela.
- **Foto grande e respiro.** O resto da página fica quieto.
- **Areia e mar.** Azul petróleo da água funda e turquesa da rasa.

## As páginas

| Plantas                                                       | Por dentro                                             |
| ------------------------------------------------------------- | ------------------------------------------------------ |
| ![Prédio em 3D ao lado do seletor de plantas](docs/plans.jpg) | ![Fotos dos ambientes do apartamento](docs/inside.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/plans-mobile.jpg" alt="Seletor de plantas no celular" width="260" />
</p>

## Como funciona

- **Prédio em 3D** (`src/scripts/tower-scene/`, com three.js). É montado no código: varandas, vidro, piscina, praia e a cidade em volta. Ele sobe andar por andar na rolagem e dá pra girar arrastando.
- **Só carrega perto da seção.** Sem WebGL, as plantas continuam com as fotos.
- **Animações com GSAP**, carregadas na primeira rolagem. Quem pede movimento reduzido vê a página parada.
- **Conteúdo em JSON.** Plantas, ficha técnica e distâncias ficam em `src/content/`. O formulário é demonstrativo: nada é enviado.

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
`apps/varandas-do-atlantico`. O repositório `varandas-do-atlantico` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
