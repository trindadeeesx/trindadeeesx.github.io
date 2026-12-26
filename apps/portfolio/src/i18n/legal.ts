/**
 * Privacy policy and terms of use of the portfolio, in both languages. Each section is a title
 * and paragraphs; a paragraph is plain text and links. The only personal data that
 * reaches Trindade is what someone sends by e-mail or WhatsApp.
 */
import type { Lang } from './ui';

export type LegalDoc = 'privacy' | 'terms';

type Piece = string | { text: string; href: string };

interface LegalSection {
	title: string;
	paragraphs: Piece[][];
}

interface LegalPage {
	title: string;
	metaTitle: string;
	description: string;
	updated: string;
	sections: LegalSection[];
}

const email = 'trindadesx@proton.me';
const mailto = { text: email, href: `mailto:${email}` };
const anpd = { text: 'ANPD', href: 'https://www.gov.br/anpd/' };

export const legal: Record<Lang, Record<LegalDoc, LegalPage>> = {
	pt: {
		privacy: {
			title: 'Política de privacidade',
			metaTitle: 'Política de privacidade · Trindade',
			description: 'Como o portfólio do Trindade trata dados pessoais e cookies.',
			updated: 'Última atualização: 26 de dezembro de 2026',
			sections: [
				{
					title: 'Que dados chegam até mim',
					paragraphs: [
						[
							'Este é o portfólio pessoal de Vinícius Trindade, responsável pelos dados conforme a LGPD (Lei 13.709/2018). Só recebo dados quando você me chama por e-mail ou WhatsApp, e uso apenas para responder. Não vendo nem uso para propaganda.',
						],
					],
				},
				{
					title: 'Cookies',
					paragraphs: [
						[
							'O site guarda no seu navegador só o que precisa para funcionar, como a sua escolha no aviso de cookies. Cookies não essenciais só funcionam se você clicar em Aceitar. Para mudar a escolha, use "Preferências de cookies" no rodapé.',
						],
						[
							'O site fica no GitHub Pages, que pode registrar o endereço IP por segurança (',
							{
								text: 'privacidade do GitHub',
								href: 'https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement',
							},
							').',
						],
					],
				},
				{
					title: 'Seus direitos',
					paragraphs: [
						[
							'Você pode pedir para ver, corrigir ou apagar seus dados: ',
							mailto,
							'. Se o pedido não for atendido, procure a ',
							anpd,
							'.',
						],
					],
				},
			],
		},
		terms: {
			title: 'Termos de uso',
			metaTitle: 'Termos de uso · Trindade',
			description: 'Termos de uso do portfólio do Trindade.',
			updated: 'Última atualização: 26 de dezembro de 2026',
			sections: [
				{
					title: 'Sites de demonstração',
					paragraphs: [
						[
							'Os sites marcados como demonstração são de negócios fictícios. Preços, cardápios, planos e imóveis são exemplos, não ofertas, e os formulários não enviam nada. As fotos vêm do ',
							{ text: 'Unsplash', href: 'https://unsplash.com/license' },
							' e seguem a licença de lá.',
						],
					],
				},
				{
					title: 'O que pode ser usado',
					paragraphs: [
						[
							'O texto, o design e o código deste site são meus. Você pode ver, compartilhar e se inspirar, mas não copiar e apresentar como seu. O código no GitHub segue a licença de cada repositório.',
						],
					],
				},
				{
					title: 'Contato e lei',
					paragraphs: [['Dúvidas: ', mailto, '. Valem as leis do Brasil.']],
				},
			],
		},
	},
	en: {
		privacy: {
			title: 'Privacy policy',
			metaTitle: 'Privacy policy · Trindade',
			description: "How Trindade's portfolio handles personal data and cookies.",
			updated: 'Last updated: December 26, 2026',
			sections: [
				{
					title: 'What data reaches me',
					paragraphs: [
						[
							"This is the personal portfolio of Vinícius Trindade, who is responsible for the data under Brazil's LGPD (Law 13.709/2018). Data only reaches me when you contact me by e-mail or WhatsApp, and I use it only to answer you. I don't sell it or use it for advertising.",
						],
					],
				},
				{
					title: 'Cookies',
					paragraphs: [
						[
							'The site keeps in your browser only what it needs to work, such as your choice in the cookie notice. Non-essential cookies only run if you click Accept. To change your choice, use "Cookie preferences" in the footer.',
						],
						[
							'The site is hosted on GitHub Pages, which may log your IP address for security (',
							{
								text: 'GitHub Privacy Statement',
								href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
							},
							').',
						],
					],
				},
				{
					title: 'Your rights',
					paragraphs: [
						[
							'You can ask to see, correct or delete your data: ',
							mailto,
							". If your request isn't met, you can contact Brazil's data protection authority, ",
							anpd,
							'.',
						],
					],
				},
			],
		},
		terms: {
			title: 'Terms of use',
			metaTitle: 'Terms of use · Trindade',
			description: "Terms of use of Trindade's portfolio.",
			updated: 'Last updated: December 26, 2026',
			sections: [
				{
					title: 'Demo websites',
					paragraphs: [
						[
							'Websites marked as demos are for fictional businesses. Prices, menus, plans and properties are examples, not offers, and their forms send nothing. Photos come from ',
							{ text: 'Unsplash', href: 'https://unsplash.com/license' },
							' and follow its license.',
						],
					],
				},
				{
					title: 'What you may use',
					paragraphs: [
						[
							'The text, design and code of this site are mine. You may look, share and take inspiration, but not copy it and present it as yours. Code on GitHub follows each repository’s license.',
						],
					],
				},
				{
					title: 'Contact and law',
					paragraphs: [['Questions: ', mailto, '. The laws of Brazil apply.']],
				},
			],
		},
	},
};
