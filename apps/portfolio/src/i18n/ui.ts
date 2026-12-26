/** Interface copy in both languages. Case studies live in src/content/cases.json. */

export type Lang = 'pt' | 'en';

export const htmlLang = { pt: 'pt-BR', en: 'en' } as const;

/** Page paths under the site's base, the same in both languages (English adds /en/). */
export type PagePath =
	'' | 'backend/' | 'frontend/' | 'privacy/' | 'terms/' | 'cv/' | `backend/${string}/`;

export function pageUrl(lang: Lang, path: PagePath = ''): string {
	return `${import.meta.env.BASE_URL}${lang === 'en' ? 'en/' : ''}${path}`;
}

export const ui = {
	pt: {
		meta: {
			title: 'Trindade · Desenvolvedor back-end Java',
			description:
				'Trindade, dev back-end em Java, de Peruíbe (SP). Faço sistemas e sites: APIs com Spring Boot, mensageria e sites pra negócio pequeno.',
			backend: 'Projetos de back-end · Trindade',
			frontend: 'Sites · Trindade',
			// Search results cut descriptions at about 160 characters; the page leads run longer.
			backendDescription:
				'Projetos de back-end do Trindade em Java e Spring Boot: mensageria, agendamento, carteira digital e estoque, com código aberto e testes no CI.',
			frontendDescription:
				'Sites que o Trindade fez pra negócios do litoral de SP: restaurante, quiosque, loja, clínica, imobiliária e outros, todos no ar.',
			notFound: 'Página não encontrada · Trindade',
		},
		skip: 'Pular para o conteúdo',
		nav: { label: 'Páginas', backend: 'Back-end', frontend: 'Front-end', contact: 'Contato' },
		switchLang: { short: 'EN', label: 'EN, English version' },
		hero: {
			title: 'Faço sistemas.',
			titleAfter: 'Sites também.',
			lead: 'Sou o Trindade, dev back-end em Java, de Peruíbe (SP). Tenho 19 anos e programo desde os 12. Autodidata e especialista em tentativas.',
			cv: 'Ver meu currículo',
		},
		about: {
			analogyTitle: 'Pra quem não é da área',
			analogy:
				'Pensa num corpo. Roupa, cabelo, cor do olho: isso é o site, o que você vê. Eu cuido dos órgãos, do que faz tudo funcionar por dentro. Guardar o pedido, cobrar o cartão, não deixar duas pessoas marcarem o mesmo horário.',
			pathTitle: 'Como cheguei aqui',
			path: [
				'Comecei aos 12 fazendo jogo em C++. Com 13 fui pro Java, ainda fazendo jogo pra Windows. Lá pelos 15 conheci o PHP e depois o Node, sempre no back-end. Faz um ano que voltei pro Java, agora na web, com Spring Boot.',
				'Também já fiz sistemas pra empresa da família: emissão de nota fiscal e automações no computador pra facilitar o trabalho lá.',
			],
		},
		backend: {
			title: 'Back-end',
			pageTitle: 'Projetos de back-end',
			lead: 'Cada projeto saiu de uma coisa que eu queria aprender ou de um problema que eu vi. Todos têm código aberto, documentação da API no ar e testes rodando no CI contra banco e mensageria de verdade. Os diagramas dá pra mexer.',
			pageLead:
				'Cada projeto saiu de uma coisa que eu queria aprender ou de um problema que eu vi. Todos têm código aberto, documentação da API no ar e testes rodando no CI contra banco e mensageria de verdade. Em cada página tem um diagrama pra mexer.',
			all: 'Ver os 4 projetos',
			more: 'Ler o projeto',
			back: 'Todos os projetos de back-end',
			next: 'Próximo projeto',
		},
		cases: {
			origin: 'Por que fiz',
			what: 'O que faz',
			hard: 'O que mais pegou',
			proof: 'Como sei que funciona',
			code: 'Código',
			app: 'Testar o front-end',
			appNote: 'Abre na hora, simulado no navegador.',
			docs: 'Documentação da API',
			stack: 'Tecnologias',
		},
		front: {
			title: 'Front-end',
			pageTitle: 'Sites',
			lead: 'Faço site pra negócio pequeno aqui do litoral. Muita empresa daqui ainda não tem, eu gosto de fazer e eles precisam: une o útil ao agradável. Os de demonstração são negócios fictícios, feitos pra mostrar como ficaria.',
			all: 'Ver todos os sites',
			client: 'Cliente',
			demo: 'Demonstração',
		},
		contact: {
			title: 'Bora conversar?',
			lines: [
				'Quer falar de um projeto, de um sistema ou de um site? Me manda um e-mail ou chama no WhatsApp.',
			],
			whatsapp: 'WhatsApp: (13) 99718-0003',
			cv: 'Currículo',
			whatsappMessage: 'Oi, Vinícius! Vi seu portfólio.',
			rights: 'Todos os direitos reservados.',
			privacy: 'Política de privacidade',
			terms: 'Termos de uso',
			cookies: 'Preferências de cookies',
			social: 'Redes',
			whatsappLabel: 'WhatsApp',
			instagramLabel: 'Instagram, @trindadeeesx',
			githubLabel: 'GitHub, trindadeeesx',
		},
		pipeline: {
			group: 'Simular um pedido',
			caption: 'Simulação do fluxo do projeto. Escolha um cenário.',
			waiting: '$ aguardando…',
			nodes: { dlq: 'fila de mortas' },
			buttons: { ok: 'Cartão aprovado', flaky: 'Gateway instável', down: 'Gateway fora do ar' },
			steps: {
				placed: 'POST /orders → 202 Accepted; pedido e evento na mesma transação',
				published: 'order.placed publicado com publisher confirm',
				timeout: 'payment-service: timeout no gateway (tentativa {n}/4)',
				wait: 'espera {d} na fila de atraso e volta pra fila',
				approved: 'payment-service: cobrança aprovada',
				approvedAfter: 'payment-service: cobrança aprovada na tentativa 3',
				completed: 'payment.completed publicado (outbox + confirm)',
				paid: 'order-service: pedido PAID',
				dead: 'mensagem na fila de mortas, com o erro e as 4 tentativas',
				pending: 'pedido segue PENDING_PAYMENT; replay pela API quando o gateway voltar',
			},
		},
		booking: {
			title: 'Corte · 30 min · segunda-feira',
			group: 'Horários de início',
			race: 'Ana e Bruno clicam em 10:00 juntos',
			reset: 'Limpar',
			caption: 'Clique num horário pra reservar. Tente um que se sobrepõe a outro.',
			waiting: '$ aguardando…',
			you: 'você',
			post: '{who} → POST /bookings {t}',
			same: '{who} → POST /bookings {t} (mesmo instante)',
			created: '{who} ← 201 Created {a}–{b}',
			taken: '{who} ← 409 SLOT_TAKEN (sobrepõe {a}–{b})',
		},
		ledger: {
			caption: 'Razão de uma transferência de R$ 50,00',
			account: 'Conta',
			entry: 'Lançamento',
			after: 'Saldo depois',
			sum: 'Soma',
			rows: [
				['Ana', '− 50,00', '150,00'],
				['Bruno', '+ 50,00', '80,00'],
			],
			zero: '0,00',
			replay: 'repetida → mesma transferência, nenhum lançamento novo.',
		},
		stock: {
			lane: 'Caixa',
			final: 'Estoque final:',
			alert: 'Alerta enviado por e-mail, Web Push e SSE.',
		},
	},
	en: {
		meta: {
			title: 'Trindade · Java backend developer',
			description:
				'Trindade, Java backend developer from Peruíbe, Brazil. I build systems and websites: Spring Boot APIs, messaging, and sites for small businesses.',
			backend: 'Backend projects · Trindade',
			frontend: 'Websites · Trindade',
			backendDescription:
				"Trindade's backend projects in Java and Spring Boot: messaging, booking, a digital wallet and stock alerts, with open code and CI tests.",
			frontendDescription:
				'Websites Trindade built for small businesses on the São Paulo coast: a restaurant, a beach kiosk, a shop, a clinic and more, all live.',
			notFound: 'Page not found · Trindade',
		},
		skip: 'Skip to content',
		nav: { label: 'Pages', backend: 'Backend', frontend: 'Front-end', contact: 'Contact' },
		switchLang: { short: 'PT', label: 'PT, versão em português' },
		hero: {
			title: 'I build systems.',
			titleAfter: 'Websites too.',
			lead: 'I’m Trindade, a Java backend developer from Peruíbe, Brazil. I’m 19 and I’ve been coding since I was 12. Self-taught, and an expert in trying again.',
			cv: 'See my résumé',
		},
		about: {
			analogyTitle: 'If you’re not a developer',
			analogy:
				'Think of a body. Clothes, hair, eye colour: that’s the website, the part you see. I take care of the organs, what makes everything work inside. Saving the order, charging the card, not letting two people book the same time.',
			pathTitle: 'How I got here',
			path: [
				'I started at 12 making games in C++. At 13 I moved to Java, still making Windows games. Around 15 I found PHP and then Node, always on the backend. A year ago I came back to Java, this time for the web, with Spring Boot.',
				'I’ve also built systems for my family’s business: issuing invoices and desktop automations to make the work there easier.',
			],
		},
		backend: {
			title: 'Backend',
			pageTitle: 'Backend projects',
			lead: 'Each project came from something I wanted to learn or a problem I saw. All of them have open code, live API docs and tests running in CI against a real database and message broker. You can play with the diagrams.',
			pageLead:
				'Each project came from something I wanted to learn or a problem I saw. All of them have open code, live API docs and tests running in CI against a real database and message broker. Each page has a diagram you can play with.',
			all: 'See all 4 projects',
			more: 'Read the project',
			back: 'All backend projects',
			next: 'Next project',
		},
		cases: {
			origin: 'Why I built it',
			what: 'What it does',
			hard: 'The hard part',
			proof: 'How I know it works',
			code: 'Code',
			app: 'Try the front-end',
			appNote: 'Opens right away, simulated in the browser.',
			docs: 'API docs',
			stack: 'Stack',
		},
		front: {
			title: 'Front-end',
			pageTitle: 'Websites',
			lead: 'I build websites for small businesses here on the coast. Plenty of them still don’t have one; I enjoy making them and they need them. The demos are fictional businesses, made to show what a site could look like.',
			all: 'See all websites',
			client: 'Client',
			demo: 'Demo',
		},
		contact: {
			title: 'Want to talk?',
			lines: [
				'Want to talk about a project, a system or a website? Send me an e-mail or a WhatsApp message.',
			],
			whatsapp: 'WhatsApp: +55 13 99718-0003',
			cv: 'Résumé',
			whatsappMessage: 'Hi Vinícius! I saw your portfolio.',
			rights: 'All rights reserved.',
			privacy: 'Privacy policy',
			terms: 'Terms of use',
			cookies: 'Cookie preferences',
			social: 'Social',
			whatsappLabel: 'WhatsApp',
			instagramLabel: 'Instagram, @trindadeeesx',
			githubLabel: 'GitHub, trindadeeesx',
		},
		pipeline: {
			group: 'Simulate an order',
			caption: 'A simulation of the project’s flow. Pick a scenario.',
			waiting: '$ waiting…',
			nodes: { dlq: 'dead-letter queue' },
			buttons: { ok: 'Card approved', flaky: 'Flaky gateway', down: 'Gateway down' },
			steps: {
				placed: 'POST /orders → 202 Accepted; order and event in one transaction',
				published: 'order.placed published with a publisher confirm',
				timeout: 'payment-service: gateway timeout (attempt {n}/4)',
				wait: 'waits {d} in a delay queue, then goes back to the queue',
				approved: 'payment-service: charge approved',
				approvedAfter: 'payment-service: charge approved on attempt 3',
				completed: 'payment.completed published (outbox + confirm)',
				paid: 'order-service: order PAID',
				dead: 'message in the dead-letter queue, with the error and 4 attempts',
				pending: 'order stays PENDING_PAYMENT; replay through the API once the gateway is back',
			},
		},
		booking: {
			title: 'Haircut · 30 min · Monday',
			group: 'Start times',
			race: 'Ana and Bruno click 10:00 together',
			reset: 'Clear',
			caption: 'Click a time to book it. Try one that overlaps another.',
			waiting: '$ waiting…',
			you: 'you',
			post: '{who} → POST /bookings {t}',
			same: '{who} → POST /bookings {t} (same instant)',
			created: '{who} ← 201 Created {a}–{b}',
			taken: '{who} ← 409 SLOT_TAKEN (overlaps {a}–{b})',
		},
		ledger: {
			caption: 'Ledger of a R$ 50.00 transfer',
			account: 'Account',
			entry: 'Entry',
			after: 'Balance after',
			sum: 'Sum',
			rows: [
				['Ana', '− 50.00', '150.00'],
				['Bruno', '+ 50.00', '80.00'],
			],
			zero: '0.00',
			replay: 'repeated → same transfer, no new entries.',
		},
		stock: {
			lane: 'Till',
			final: 'Final stock:',
			alert: 'Alert sent by e-mail, Web Push and SSE.',
		},
	},
} as const;

export type UiStrings = (typeof ui)[Lang];
