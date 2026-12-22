# Gávea Monitoramento

Site institucional de uma empresa de monitoramento e segurança eletrônica. A empresa é fictícia: é um site demonstrativo, feito pro portfólio do [Trindade](https://github.com/trindadeeesx).

**No ar:** <https://trindadeeesx.github.io/gavea-monitoramento/>

![Página inicial da Gávea Monitoramento](docs/home.jpg)

## A ideia

Gávea é o posto de vigia no alto do mastro do navio. O nome diz o que a empresa faz: alguém olhando de cima enquanto os outros dormem.

- **O imóvel desenhado em perspectiva.** É o que marca o site: mostra onde cada equipamento fica, em vez de só listar os nomes.
- **Verde-garrafa como cor da empresa.** O site é claro e institucional.
- **Laranja só pra sinalizar.** Como em boia e colete, aparece onde há equipamento ou aviso, nunca em botão.

## As páginas

| Desenho do imóvel                                                                | Serviço                                                                                          | Tipo de imóvel                                      |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| ![Casa desenhada em perspectiva com os equipamentos marcados](docs/explorer.jpg) | ![Página da cerca elétrica, com marcas numeradas no desenho e a lista ao lado](docs/service.jpg) | ![Página de segurança pra comércio](docs/place.jpg) |

<p>
  <img src="docs/home-mobile.jpg" alt="Página inicial no celular" width="260" />
  <img src="docs/service-mobile.jpg" alt="Página de serviço no celular" width="260" />
</p>

## Como funciona

- **O desenho é SVG feito no build.** As medidas ficam em metros em `src/lib/property/scenes.ts`, a projeção em `iso.ts` e as cores em `Property.astro`. A posição de cada marca fica no JSON.
- **Uma página por serviço e por tipo de imóvel**, a partir de `services.json` e `places.json`.
- **Leis citadas no texto:** 13.477/2017 (cerca elétrica) e 14.967/2024 (segurança privada). Se alguma mudar, o texto muda junto.
- **Orçamento.** O formulário é demonstrativo: nada é enviado nem guardado.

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
`apps/gavea-monitoramento`. O repositório `gavea-monitoramento` é uma cópia que instala e builda sozinha, com as
configurações compartilhadas em `vendor/`.

Fotos do [Unsplash](https://unsplash.com/).
