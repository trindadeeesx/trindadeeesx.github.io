# Restinga

Loja de roupas de linho, com categorias, página de cada peça e sacola. A marca é fictícia: é um site
demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/restinga/>

![Página inicial da Restinga no computador: foto de um vestido de linho na praia ao lado da frase "Roupa pra quem mora no verão."](docs/home.jpg)

## A ideia

Restinga é a vegetação que segura a areia entre o mato e a praia. A marca parte daí: roupa simples,
de tecido natural, pra quem mora no calor do litoral.

O visual tem poucas peças, pra foto fazer o resto:

- **Lilás e linho cru.** O lilás era só a faixa de avisos de um site antigo e virou a cor da marca.
- **O nome bem largo.** A fonte Archivo tem um eixo de largura, e aqui ela vai até 125%.

## As páginas

| Categoria                                                                      | Peça                                                                   | Sacola                                                      |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ----------------------------------------------------------- |
| ![Página Masculino, com filtro por tipo e a grade de peças](docs/category.jpg) | ![Página do Vestido Midi Maré, com preço e tamanhos](docs/product.jpg) | ![Sacola com duas peças e o resumo da compra](docs/bag.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/bag-mobile.jpg" alt="Sacola no celular" width="260" />
</p>

## Como funciona

- **Um catálogo só.** As 16 peças ficam em `src/content/products.json`, e dele saem a home, as
  categorias e uma página estática por peça. Peça nova é uma entrada a mais no JSON.
- **Filtro por tipo** (`src/scripts/category-filter.ts`). O tipo escolhido vai pro endereço, então dá
  pra mandar o link já filtrado. Sem JavaScript, todas as peças aparecem.
- **Sacola** (`src/scripts/bag.ts` e `bag-page.ts`). Guarda peça, tamanho e quantidade no
  `localStorage`, ou só na memória da página se o navegador bloquear. Mostra o total no Pix e em 6x.
  Nada é cobrado nem enviado.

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
`apps/restinga`. O repositório `restinga` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
