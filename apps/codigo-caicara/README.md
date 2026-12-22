# Código Caiçara

Página de captação de alunos de uma escola de programação. A escola é fictícia: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/codigo-caicara/>

![Página inicial da Código Caiçara: a frase "Aprenda a programar sem sair de Peruíbe" ao lado do formulário de inscrição](docs/home.jpg)

## A ideia

É uma página com um trabalho só: a pessoa entender o curso e deixar o contato.

- **Formulário no topo.** Quem já decidiu não precisa rolar a página.
- **A trilha dos módulos.** É o que marca o site: mostra mês a mês o que a pessoa vai saber fazer.
- **Índigo com verde de terminal.** O índigo vem de um site antigo; o verde é o destaque.

## As páginas

| Trilha do curso                                            | Matrícula                               |
| ---------------------------------------------------------- | --------------------------------------- |
| ![A trilha com os quatro módulos do curso](docs/track.jpg) | ![Página de matrícula](docs/enroll.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/track-mobile.jpg" alt="Trilha do curso no celular" width="260" />
</p>

## Como funciona

- **Módulos e turma em JSON.** A trilha e os dados da próxima turma ficam em `src/content/`, então abrir turma nova é trocar o arquivo.
- **Quase sem JavaScript.** A página é HTML e CSS; o script só cuida do aviso do formulário.
- **Inscrição.** O formulário é demonstrativo: nada é enviado nem guardado.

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
`apps/codigo-caicara`. O repositório `codigo-caicara` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
