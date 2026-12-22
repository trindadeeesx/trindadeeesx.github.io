/**
 * The résumé, in both languages, built only from what Trindade has told about himself. The PDFs in
 * public/ are printed from the two /cv/ pages: print them again after changing anything here.
 */
import type { Lang } from './ui';

interface Item {
	title: string;
	/** How long, shown beside the title. */
	when?: string;
	detail: string;
	stack?: string;
	href?: string;
}

interface Cv {
	metaTitle: string;
	description: string;
	role: string;
	place: string;
	phone: string;
	download: string;
	file: string;
	note: string;
	summaryTitle: string;
	summary: string;
	projectsTitle: string;
	projects: Item[];
	workTitle: string;
	work: Item[];
	skillsTitle: string;
	skills: { group: string; items: string }[];
	educationTitle: string;
	education: Item[];
	languagesTitle: string;
	languages: { name: string; level: string }[];
}

export const cvName = 'Vinícius Trindade';
export const cvEmail = 'trindadesx@proton.me';
export const cvGithub = 'github.com/trindadeeesx';
export const cvSite = 'trindadeeesx.github.io';

const repo = (name: string): string => `https://github.com/trindadeeesx/${name}`;

export const cv: Record<Lang, Cv> = {
	pt: {
		metaTitle: 'Currículo · Vinícius Trindade',
		description:
			'Currículo do Vinícius Trindade, desenvolvedor back-end em Java e Spring Boot, de Peruíbe (SP): projetos, experiência e tecnologias.',
		role: 'Desenvolvedor back-end Java',
		place: 'Peruíbe, SP',
		phone: '(13) 99718-0003',
		download: 'Baixar em PDF',
		file: 'vinicius-trindade-curriculo.pdf',
		note: 'Uma página A4.',
		summaryTitle: 'Resumo',
		summary:
			'Desenvolvedor back-end em Java e Spring Boot. Faço APIs com PostgreSQL e RabbitMQ, testadas contra banco e mensageria de verdade.',
		projectsTitle: 'Projetos',
		projects: [
			{
				title: 'Order Pipeline',
				detail:
					'Pedido e pagamento em dois serviços ligados pelo RabbitMQ, com outbox, retentativas de 1, 5 e 25 segundos, fila de mensagens com erro e idempotência. Testes com RabbitMQ e PostgreSQL de verdade no CI e rastreamento no Jaeger.',
				stack: 'Java 21, Spring Boot 4, RabbitMQ, PostgreSQL, OpenTelemetry',
				href: repo('order-pipeline'),
			},
			{
				title: 'Booking API',
				detail:
					'Agendamento com perfis de cliente e funcionário. Uma regra no PostgreSQL impede dois horários sobrepostos: num teste com 20 clientes ao mesmo tempo, sai uma reserva só.',
				stack: 'Java 21, Spring Boot 4, Spring Security, PostgreSQL',
				href: repo('booking-api'),
			},
			{
				title: 'Digital Wallet',
				detail:
					'Carteira digital com razão de partidas dobradas e chave de idempotência: uma transferência repetida não sai duas vezes. Testes de concorrência contra PostgreSQL de verdade.',
				stack: 'Java 21, Spring Boot 4, PostgreSQL, Testcontainers',
				href: repo('digital-wallet-api'),
			},
			{
				title: 'StockSentry',
				detail:
					'Controle de estoque para várias empresas no mesmo sistema, com trava na venda da última unidade e alerta de estoque baixo por e-mail, Web Push e na tela, em tempo real.',
				stack: 'Java 21, Spring Boot 4, PostgreSQL, Redis, SSE',
				href: repo('stocksentry'),
			},
		],
		workTitle: 'Experiência',
		work: [
			{
				title: 'Auxiliar de comércio',
				when: '9 meses',
				detail:
					'Conferência de mercadoria, estoque, suporte de TI e e-commerce numa loja com galpão e outras unidades. O estoque de lá deu origem ao StockSentry.',
			},
			{
				title: 'Sites para pequenos negócios, por conta própria',
				detail:
					'Sites em Astro e TypeScript para negócios do litoral de São Paulo, com clientes reais e demonstrações no ar, todos acima de 90 em desempenho e acessibilidade no Lighthouse.',
				href: 'https://trindadeeesx.github.io/frontend/',
			},
			{
				title: 'Sistemas para a empresa da família',
				detail:
					'Emissão de nota fiscal e automações no computador para facilitar o trabalho do dia a dia.',
			},
		],
		skillsTitle: 'Tecnologias',
		skills: [
			{ group: 'Back-end', items: 'Java 21, Spring Boot, Spring Security' },
			{ group: 'Dados e mensageria', items: 'PostgreSQL, Redis, RabbitMQ' },
			{
				group: 'Testes e operação',
				items: 'Testcontainers, Docker Compose, GitHub Actions, OpenTelemetry',
			},
			{ group: 'Front-end', items: 'TypeScript, Astro, HTML e CSS' },
			{ group: 'Já usei', items: 'C++, PHP, Node.js' },
		],
		educationTitle: 'Formação',
		education: [{ title: 'Ensino médio completo', detail: 'Escola Técnica de Dimensão, 2024' }],
		languagesTitle: 'Idiomas',
		languages: [
			{ name: 'Português', level: 'Nativo' },
			{ name: 'Inglês', level: 'Leitura C1, escrita e escuta B2, conversação A2' },
		],
	},
	en: {
		metaTitle: 'Résumé · Vinícius Trindade',
		description:
			'Résumé of Vinícius Trindade, a Java and Spring Boot backend developer from Peruíbe, Brazil: projects, experience and technologies.',
		role: 'Java backend developer',
		place: 'Peruíbe, Brazil',
		phone: '+55 13 99718-0003',
		download: 'Download PDF',
		file: 'vinicius-trindade-resume.pdf',
		note: 'One A4 page.',
		summaryTitle: 'Summary',
		summary:
			'Backend developer in Java and Spring Boot. I build APIs with PostgreSQL and RabbitMQ, tested against a real database and message broker.',
		projectsTitle: 'Projects',
		projects: [
			{
				title: 'Order Pipeline',
				detail:
					'Orders and payments in two services linked by RabbitMQ, with an outbox, retries after 1, 5 and 25 seconds, a dead-letter queue and idempotency. Tests against a real RabbitMQ and PostgreSQL in CI, and tracing in Jaeger.',
				stack: 'Java 21, Spring Boot 4, RabbitMQ, PostgreSQL, OpenTelemetry',
				href: repo('order-pipeline'),
			},
			{
				title: 'Booking API',
				detail:
					'Appointment booking with customer and staff roles. A PostgreSQL rule keeps two bookings from overlapping: in a test with 20 customers at once, exactly one booking comes out.',
				stack: 'Java 21, Spring Boot 4, Spring Security, PostgreSQL',
				href: repo('booking-api'),
			},
			{
				title: 'Digital Wallet',
				detail:
					'A digital wallet with a double-entry ledger and idempotency keys: a repeated transfer never leaves twice. Concurrency tests against a real PostgreSQL.',
				stack: 'Java 21, Spring Boot 4, PostgreSQL, Testcontainers',
				href: repo('digital-wallet-api'),
			},
			{
				title: 'StockSentry',
				detail:
					'Inventory control for many companies in one system, with a lock on the sale of the last unit and real-time low-stock alerts by e-mail, Web Push and on screen.',
				stack: 'Java 21, Spring Boot 4, PostgreSQL, Redis, SSE',
				href: repo('stocksentry'),
			},
		],
		workTitle: 'Experience',
		work: [
			{
				title: 'Retail assistant',
				when: '9 months',
				detail:
					'Receiving and checking goods, stock control, IT support and e-commerce at a store with a warehouse and other branches. Its inventory is where StockSentry came from.',
			},
			{
				title: 'Websites for small businesses, freelance',
				detail:
					'Sites in Astro and TypeScript for businesses on the São Paulo coast, with real clients and live demos, all scoring above 90 for performance and accessibility in Lighthouse.',
				href: 'https://trindadeeesx.github.io/en/frontend/',
			},
			{
				title: "Software for the family's company",
				detail: 'Invoice issuing and desktop automations to make the daily work easier.',
			},
		],
		skillsTitle: 'Technologies',
		skills: [
			{ group: 'Backend', items: 'Java 21, Spring Boot, Spring Security' },
			{ group: 'Data and messaging', items: 'PostgreSQL, Redis, RabbitMQ' },
			{
				group: 'Testing and operations',
				items: 'Testcontainers, Docker Compose, GitHub Actions, OpenTelemetry',
			},
			{ group: 'Frontend', items: 'TypeScript, Astro, HTML and CSS' },
			{ group: 'Also used', items: 'C++, PHP, Node.js' },
		],
		educationTitle: 'Education',
		education: [{ title: 'High school diploma', detail: 'Escola Técnica de Dimensão, 2024' }],
		languagesTitle: 'Languages',
		languages: [
			{ name: 'Portuguese', level: 'Native' },
			{ name: 'English', level: 'Reading C1, writing and listening B2, speaking A2' },
		],
	},
};
