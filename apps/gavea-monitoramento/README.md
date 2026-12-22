# gavea-monitoramento

Projeto demonstrativo de um negócio fictício, feito por Trindade.
Publicado em `trindadeeesx.github.io/gavea-monitoramento/`.

Gávea é o posto de vigia no alto do mastro de um navio. A empresa vigia casas, condomínios e
comércios, e a home é uma noite de vigia: as luzes da cidade, vistas do mastro, viram casa, câmera,
cerca e ruas conforme a página rola, das 18h30 às 6h30.

- Componentes em `src/components/`, um por seção.
- A noite em `src/scripts/night/`: `shapes.ts` (as formas), `lights.ts` (o desenho no canvas) e
  `scroll.ts` (GSAP ScrollTrigger, carregado só na primeira rolagem).
- Serviços, o que acontece às 2h47, etapas e dúvidas em `src/content/*.json`.
- Uma página por serviço em `src/pages/servicos/[slug].astro`.
- Tokens de cor, fonte e espaçamento em `src/styles/tokens.css`.

Fotos do Unsplash (licença de uso livre).
