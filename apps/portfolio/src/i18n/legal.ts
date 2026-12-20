/**
 * Privacy policy and terms of use of the portfolio, in both languages. Each section is a title
 * and paragraphs; a paragraph is plain text and links. The site sends no data anywhere: the only
 * personal data that reaches Trindade is what someone sends him by e-mail or WhatsApp.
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
const owner = 'Vinícius Trindade';
const mailto = { text: email, href: `mailto:${email}` };
const anpd = { text: 'ANPD', href: 'https://www.gov.br/anpd/' };

export const legal: Record<Lang, Record<LegalDoc, LegalPage>> = {
	pt: {
		privacy: {
			title: 'Política de privacidade',
			metaTitle: 'Política de privacidade · Trindade',
			description:
				'Como o portfólio do Trindade trata dados pessoais: o site não usa cookies nem análise de visitas, e só recebe o que você manda por e-mail ou WhatsApp.',
			updated: 'Última atualização: 20 de dezembro de 2026',
			sections: [
				{
					title: 'Quem cuida dos seus dados',
					paragraphs: [
						[
							`Este é o portfólio pessoal de ${owner}, que é o responsável pelos dados pessoais tratados por meio dele, nos termos da Lei Geral de Proteção de Dados (Lei 13.709/2018).`,
						],
					],
				},
				{
					title: 'Que dados chegam até mim',
					paragraphs: [
						[
							'O site não tem formulário e não pede cadastro. Só recebo dados pessoais quando você mesmo entra em contato: por e-mail, recebo seu endereço e a mensagem; pelo WhatsApp, seu número, seu nome de perfil e a conversa.',
						],
						[
							'Os sites de demonstração listados aqui são de negócios fictícios. Os formulários deles não enviam nem guardam nada.',
						],
					],
				},
				{
					title: 'Para que uso',
					paragraphs: [
						[
							'Só para responder você e conversar sobre o que você pediu. Não vendo, não empresto e não uso seus dados para propaganda. Também não passo para ninguém, a não ser que a lei obrigue.',
						],
					],
				},
				{
					title: 'Cookies e rastreamento',
					paragraphs: [
						[
							'O site não usa cookies, pixels de anúncio nem ferramentas de análise de visitas. As fontes e as imagens são servidas pelo próprio site.',
						],
					],
				},
				{
					title: 'Hospedagem e outros serviços',
					paragraphs: [
						[
							'O site fica no GitHub Pages, que pode registrar dados técnicos de acesso, como o endereço IP, por segurança, conforme a ',
							{
								text: 'declaração de privacidade do GitHub',
								href: 'https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement',
							},
							'. Os links para WhatsApp, Instagram e GitHub levam a serviços com políticas próprias.',
						],
					],
				},
				{
					title: 'Por quanto tempo guardo',
					paragraphs: [
						[
							'As conversas ficam no meu e-mail e no meu WhatsApp enquanto forem úteis para o assunto. Se quiser que eu apague, é só pedir.',
						],
					],
				},
				{
					title: 'Seus direitos',
					paragraphs: [
						[
							'Pela LGPD, você pode pedir a confirmação de que tenho seus dados, o acesso a eles, a correção, a exclusão e a portabilidade, além de revogar um consentimento. Para isso, escreva para ',
							mailto,
							'. Se achar que o pedido não foi atendido, você pode procurar a Autoridade Nacional de Proteção de Dados (',
							anpd,
							').',
						],
					],
				},
				{
					title: 'Mudanças nesta política',
					paragraphs: [
						[
							'Esta política pode mudar quando o site mudar. A data no topo mostra a versão mais recente.',
						],
					],
				},
			],
		},
		terms: {
			title: 'Termos de uso',
			metaTitle: 'Termos de uso · Trindade',
			description:
				'Termos de uso do portfólio do Trindade: o que é o site, o que são os sites de demonstração e o que pode ou não ser copiado.',
			updated: 'Última atualização: 20 de dezembro de 2026',
			sections: [
				{
					title: 'O que é este site',
					paragraphs: [
						[
							`É o portfólio pessoal de ${owner}. Ele mostra projetos de back-end e sites que eu fiz. Ao usar o site, você concorda com estes termos.`,
						],
					],
				},
				{
					title: 'Sites de demonstração',
					paragraphs: [
						[
							'Os sites marcados como demonstração são de negócios fictícios, feitos para mostrar meu trabalho. Preços, cardápios, horários, planos e imóveis que aparecem neles são exemplos e não são ofertas reais. Os formulários não enviam nada.',
						],
						[
							'As fotos desses sites vêm do ',
							{ text: 'Unsplash', href: 'https://unsplash.com/license' },
							' e seguem a licença de lá.',
						],
					],
				},
				{
					title: 'O que pode ser usado',
					paragraphs: [
						[
							'Os textos, o design e o código deste site são meus. Você pode ver, compartilhar o link e se inspirar, mas não pode copiar o site ou um projeto e apresentar como seu.',
						],
						[
							'O código dos projetos no GitHub segue o que estiver indicado em cada repositório. Nomes e marcas de outros serviços, como GitHub, Instagram e WhatsApp, pertencem aos seus donos.',
						],
					],
				},
				{
					title: 'Uso do site',
					paragraphs: [
						[
							'Use o site de boa-fé: não tente derrubar, invadir ou sobrecarregar o site, nem usar o conteúdo dele para algo ilegal ou para enganar alguém.',
						],
					],
				},
				{
					title: 'Links para outros sites',
					paragraphs: [
						[
							'Os links para serviços de fora levam a sites que não controlo, com termos e políticas próprios.',
						],
					],
				},
				{
					title: 'Sem garantias',
					paragraphs: [
						[
							'O site é oferecido como está. Faço o possível para manter tudo no ar e correto, mas o conteúdo pode mudar ou sair do ar sem aviso, e pode ter erros. Não respondo por prejuízos causados pelo uso do site ou por ele estar fora do ar.',
						],
					],
				},
				{
					title: 'Mudanças nestes termos',
					paragraphs: [
						[
							'Estes termos podem mudar quando o site mudar. Vale sempre a versão publicada aqui, com a data no topo.',
						],
					],
				},
				{
					title: 'Lei aplicável e contato',
					paragraphs: [
						['Estes termos seguem as leis do Brasil. Dúvidas sobre eles: ', mailto, '.'],
					],
				},
			],
		},
	},
	en: {
		privacy: {
			title: 'Privacy policy',
			metaTitle: 'Privacy policy · Trindade',
			description:
				"How Trindade's portfolio handles personal data: no cookies, no visitor analytics, and only what you send by e-mail or WhatsApp reaches him.",
			updated: 'Last updated: December 20, 2026',
			sections: [
				{
					title: 'Who looks after your data',
					paragraphs: [
						[
							`This is the personal portfolio of ${owner}, who is responsible for the personal data handled through it, under Brazil's General Data Protection Law (LGPD, Law 13.709/2018).`,
						],
					],
				},
				{
					title: 'What data reaches me',
					paragraphs: [
						[
							'The site has no form and asks for no sign-up. Personal data only reaches me when you get in touch: by e-mail, your address and your message; on WhatsApp, your number, your profile name and the conversation.',
						],
						[
							"The demo websites listed here are for fictional businesses. Their forms don't send or store anything.",
						],
					],
				},
				{
					title: 'What I use it for',
					paragraphs: [
						[
							"Only to answer you and talk about what you asked. I don't sell or lend your data, and I don't use it for advertising. I don't pass it on to anyone either, unless the law requires it.",
						],
					],
				},
				{
					title: 'Cookies and tracking',
					paragraphs: [
						[
							"The site doesn't use cookies, ad pixels or visitor analytics. Fonts and images are served by the site itself.",
						],
					],
				},
				{
					title: 'Hosting and other services',
					paragraphs: [
						[
							'The site is hosted on GitHub Pages, which may log technical access data, such as your IP address, for security, as described in the ',
							{
								text: 'GitHub General Privacy Statement',
								href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
							},
							'. Links to WhatsApp, Instagram and GitHub lead to services with their own policies.',
						],
					],
				},
				{
					title: 'How long I keep it',
					paragraphs: [
						[
							'Conversations stay in my e-mail and WhatsApp while they are useful for the matter at hand. If you want me to delete them, just ask.',
						],
					],
				},
				{
					title: 'Your rights',
					paragraphs: [
						[
							'Under the LGPD, you can ask me to confirm whether I hold your data, to give you access to it, to correct, delete or port it, and you can withdraw consent. Write to ',
							mailto,
							". If you feel your request wasn't met, you can contact Brazil's data protection authority (",
							anpd,
							').',
						],
					],
				},
				{
					title: 'Changes to this policy',
					paragraphs: [
						[
							'This policy may change when the site changes. The date at the top shows the latest version.',
						],
					],
				},
			],
		},
		terms: {
			title: 'Terms of use',
			metaTitle: 'Terms of use · Trindade',
			description:
				"Terms of use of Trindade's portfolio: what the site is, what the demo websites are, and what may or may not be copied.",
			updated: 'Last updated: December 20, 2026',
			sections: [
				{
					title: 'What this site is',
					paragraphs: [
						[
							`The personal portfolio of ${owner}. It shows backend projects and websites I built. By using the site, you agree to these terms.`,
						],
					],
				},
				{
					title: 'Demo websites',
					paragraphs: [
						[
							'Websites marked as demos are for fictional businesses, built to show my work. Prices, menus, opening hours, plans and properties shown on them are examples, not real offers. Their forms send nothing.',
						],
						[
							'Photos on those sites come from ',
							{ text: 'Unsplash', href: 'https://unsplash.com/license' },
							' and follow its license.',
						],
					],
				},
				{
					title: 'What you may use',
					paragraphs: [
						[
							'The text, design and code of this site are mine. You may look, share the link and take inspiration, but you may not copy the site or a project and present it as yours.',
						],
						[
							'The code of the projects on GitHub follows whatever each repository states. Names and trademarks of other services, such as GitHub, Instagram and WhatsApp, belong to their owners.',
						],
					],
				},
				{
					title: 'Using the site',
					paragraphs: [
						[
							"Use the site in good faith: don't try to take it down, break into it or overload it, or use its content for anything illegal or to mislead anyone.",
						],
					],
				},
				{
					title: 'Links to other sites',
					paragraphs: [
						[
							"Links to outside services lead to sites I don't control, with their own terms and policies.",
						],
					],
				},
				{
					title: 'No warranty',
					paragraphs: [
						[
							'The site is provided as is. I do my best to keep it up and accurate, but content may change or go offline without notice, and it may contain mistakes. I am not liable for losses caused by using the site or by it being unavailable.',
						],
					],
				},
				{
					title: 'Changes to these terms',
					paragraphs: [
						[
							'These terms may change when the site changes. The version published here, with the date at the top, is the one that applies.',
						],
					],
				},
				{
					title: 'Governing law and contact',
					paragraphs: [
						['These terms are governed by the laws of Brazil. Questions about them: ', mailto, '.'],
					],
				},
			],
		},
	},
};
