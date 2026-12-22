/**
 * The résumé as it goes out in the PDF: one column, standard section names, action verbs and the
 * technologies spelled out, so applicant tracking systems and the AI screeners on top of them can
 * read it. Every technology here is in the projects' code (pom.xml, Dockerfile, CI workflow).
 */
import type { Lang } from './ui';

interface Entry {
	title: string;
	/** Second line: stack, company or school. */
	meta?: string;
	when?: string;
	link?: string;
	bullets: string[];
}

interface CvDocument {
	headline: string;
	summaryTitle: string;
	summary: string;
	skillsTitle: string;
	skills: { group: string; items: string }[];
	projectsTitle: string;
	projects: Entry[];
	workTitle: string;
	work: Entry[];
	educationTitle: string;
	education: Entry[];
	languagesTitle: string;
	languages: string[];
}

export const cvDocument: Record<Lang, CvDocument> = {
	pt: {
		headline: 'Desenvolvedor Back-end Java | Spring Boot | APIs REST',
		summaryTitle: 'Resumo',
		summary:
			'Desenvolvedor back-end Java com Spring Boot, focado em APIs REST, mensageria com RabbitMQ e PostgreSQL. Quatro projetos com código aberto, testes de integração com JUnit 5 e Testcontainers, Docker e CI no GitHub Actions.',
		skillsTitle: 'Competências técnicas',
		skills: [
			{ group: 'Linguagens', items: 'Java 21, SQL, TypeScript' },
			{
				group: 'Back-end',
				items:
					'Spring Boot, Spring Security, Spring Data JPA, Hibernate, Bean Validation, APIs REST, OpenAPI (Swagger), JWT, OAuth2',
			},
			{ group: 'Dados e mensageria', items: 'PostgreSQL, Flyway, Redis, RabbitMQ' },
			{ group: 'Testes', items: 'JUnit 5, Testcontainers, testes de integração e de concorrência' },
			{
				group: 'DevOps',
				items:
					'Docker, Docker Compose, GitHub Actions (CI), Maven, Git, OpenTelemetry, Jaeger, Prometheus',
			},
			{ group: 'Front-end', items: 'TypeScript, Astro, HTML, CSS' },
		],
		projectsTitle: 'Projetos',
		projects: [
			{
				title: 'Order Pipeline',
				meta: 'Java 21, Spring Boot, RabbitMQ, PostgreSQL, Docker, OpenTelemetry',
				link: 'github.com/trindadeeesx/order-pipeline',
				bullets: [
					'Construí dois microsserviços, de pedidos e de pagamentos, que se comunicam por RabbitMQ, com padrão outbox e consumidores idempotentes.',
					'Implementei retentativas com espera de 1, 5 e 25 segundos, dead-letter queue e reprocessamento pela API.',
					'Testes de integração com RabbitMQ e PostgreSQL reais no CI; rastreamento com OpenTelemetry e Jaeger.',
				],
			},
			{
				title: 'Booking API',
				meta: 'Java 21, Spring Boot, Spring Security, PostgreSQL, Flyway',
				link: 'github.com/trindadeeesx/booking-api',
				bullets: [
					'API REST de agendamento com autenticação JWT e permissões diferentes para cliente e funcionário.',
					'Impedi reservas sobrepostas com uma restrição no PostgreSQL: num teste com 20 requisições simultâneas, sai uma única reserva.',
				],
			},
			{
				title: 'Digital Wallet',
				meta: 'Java 21, Spring Boot, PostgreSQL, Testcontainers',
				link: 'github.com/trindadeeesx/digital-wallet-api',
				bullets: [
					'Carteira digital com razão de partidas dobradas e transferências idempotentes por chave de idempotência.',
					'Testes de concorrência contra PostgreSQL real garantem que o razão sempre fecha em zero.',
				],
			},
			{
				title: 'StockSentry',
				meta: 'Java 21, Spring Boot, PostgreSQL, Redis, SSE',
				link: 'github.com/trindadeeesx/stocksentry',
				bullets: [
					'Controle de estoque multiempresa com bloqueio de linha na baixa, para não vender além do estoque.',
					'Alertas de estoque baixo em tempo real por e-mail, Web Push e Server-Sent Events.',
				],
			},
		],
		workTitle: 'Experiência',
		work: [
			{
				title: 'Auxiliar de Comércio',
				meta: 'Meiliy Cosméticos, Peruíbe, SP',
				when: 'mar. 2026 – dez. 2026',
				bullets: [
					'Suporte de TI e e-commerce da loja. O controle de estoque de lá deu origem ao StockSentry.',
				],
			},
			{
				title: 'Desenvolvedor de sites, autônomo',
				meta: 'trindadeeesx.github.io/frontend',
				bullets: [
					'Sites em Astro e TypeScript para pequenos negócios do litoral de SP, com clientes reais, todos acima de 90 em desempenho e acessibilidade no Lighthouse.',
				],
			},
			{
				title: 'Sistemas para a empresa da família',
				bullets: ['Emissão de nota fiscal e automação de tarefas do dia a dia.'],
			},
		],
		educationTitle: 'Formação',
		education: [
			{
				title: 'Ensino Médio completo',
				meta: 'Escola Técnica de Dimensão',
				when: '2024',
				bullets: [],
			},
		],
		languagesTitle: 'Idiomas',
		languages: [
			'Português: nativo',
			'Inglês: leitura avançada (C1), escrita e compreensão oral intermediárias (B2), conversação básica (A2)',
		],
	},
	en: {
		headline: 'Java Backend Developer | Spring Boot | REST APIs',
		summaryTitle: 'Summary',
		summary:
			'Java backend developer with Spring Boot, focused on REST APIs, messaging with RabbitMQ, and PostgreSQL. Four open-source projects with integration tests in JUnit 5 and Testcontainers, Docker, and CI on GitHub Actions.',
		skillsTitle: 'Technical skills',
		skills: [
			{ group: 'Languages', items: 'Java 21, SQL, TypeScript' },
			{
				group: 'Backend',
				items:
					'Spring Boot, Spring Security, Spring Data JPA, Hibernate, Bean Validation, REST APIs, OpenAPI (Swagger), JWT, OAuth2',
			},
			{ group: 'Data and messaging', items: 'PostgreSQL, Flyway, Redis, RabbitMQ' },
			{ group: 'Testing', items: 'JUnit 5, Testcontainers, integration and concurrency tests' },
			{
				group: 'DevOps',
				items:
					'Docker, Docker Compose, GitHub Actions (CI), Maven, Git, OpenTelemetry, Jaeger, Prometheus',
			},
			{ group: 'Frontend', items: 'TypeScript, Astro, HTML, CSS' },
		],
		projectsTitle: 'Projects',
		projects: [
			{
				title: 'Order Pipeline',
				meta: 'Java 21, Spring Boot, RabbitMQ, PostgreSQL, Docker, OpenTelemetry',
				link: 'github.com/trindadeeesx/order-pipeline',
				bullets: [
					'Built two microservices, orders and payments, that talk through RabbitMQ, with the outbox pattern and idempotent consumers.',
					'Implemented retries after 1, 5 and 25 seconds, a dead-letter queue, and replay through the API.',
					'Integration tests against a real RabbitMQ and PostgreSQL in CI; tracing with OpenTelemetry and Jaeger.',
				],
			},
			{
				title: 'Booking API',
				meta: 'Java 21, Spring Boot, Spring Security, PostgreSQL, Flyway',
				link: 'github.com/trindadeeesx/booking-api',
				bullets: [
					'Booking REST API with JWT authentication and separate permissions for customers and staff.',
					'Prevented overlapping bookings with a PostgreSQL constraint: in a test with 20 simultaneous requests, exactly one booking is made.',
				],
			},
			{
				title: 'Digital Wallet',
				meta: 'Java 21, Spring Boot, PostgreSQL, Testcontainers',
				link: 'github.com/trindadeeesx/digital-wallet-api',
				bullets: [
					'Digital wallet with a double-entry ledger and idempotent transfers keyed by an idempotency key.',
					'Concurrency tests against a real PostgreSQL show the ledger always sums to zero.',
				],
			},
			{
				title: 'StockSentry',
				meta: 'Java 21, Spring Boot, PostgreSQL, Redis, SSE',
				link: 'github.com/trindadeeesx/stocksentry',
				bullets: [
					'Multi-tenant inventory control with row locking on each sale, so stock is never oversold.',
					'Real-time low-stock alerts by e-mail, Web Push and Server-Sent Events.',
				],
			},
		],
		workTitle: 'Experience',
		work: [
			{
				title: 'Retail Assistant',
				meta: 'Meiliy Cosméticos, Peruíbe, Brazil',
				when: 'Mar 2026 – Dec 2026',
				bullets: [
					'IT support and e-commerce for the store. Its inventory control is where StockSentry came from.',
				],
			},
			{
				title: 'Freelance web developer',
				meta: 'trindadeeesx.github.io/en/frontend',
				bullets: [
					'Astro and TypeScript websites for small businesses on the São Paulo coast, with real clients, all scoring above 90 for performance and accessibility in Lighthouse.',
				],
			},
			{
				title: "Software for the family's company",
				bullets: ['Invoice issuing and automation of daily tasks.'],
			},
		],
		educationTitle: 'Education',
		education: [
			{
				title: 'High school diploma',
				meta: 'Escola Técnica de Dimensão',
				when: '2024',
				bullets: [],
			},
		],
		languagesTitle: 'Languages',
		languages: [
			'Portuguese: native',
			'English: advanced reading (C1), intermediate writing and listening (B2), basic speaking (A2)',
		],
	},
};
