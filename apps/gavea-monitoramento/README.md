# gavea-monitoramento

Projeto demonstrativo de um negócio fictício, feito por Trindade.
Publicado em `trindadeeesx.github.io/gavea-monitoramento/`.

Site institucional de uma empresa de monitoramento. O que marca é o imóvel desenhado em perspectiva,
que mostra onde cada equipamento fica: na home ele troca de serviço, e nas páginas internas ganha
marcas numeradas que combinam com a lista ao lado.

- Uma página por serviço em `src/pages/servicos/[slug].astro` (`src/content/services.json`).
- Uma página por tipo de imóvel em `src/pages/para/[slug].astro` (`src/content/places.json`).
- O desenho é SVG feito no build: medidas em metros em `src/lib/property/scenes.ts`, projeção em
  `iso.ts` e cores em `src/components/Property.astro`. A posição das marcas (`at`) fica no JSON.
- Tokens de cor, fonte e espaçamento em `src/styles/tokens.css`.

Leis citadas no texto: 13.477/2017 (cerca elétrica) e 14.967/2024 (segurança privada). Se alguma
mudar, revise `services.json` e `a-gavea.astro`.

Fotos do Unsplash (licença de uso livre).
