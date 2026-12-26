/** Every artist, label, album, track, date and price here is invented. */
type Row = [
	drawer: string,
	sub: string,
	title: string,
	artist: string,
	label: string,
	year: number,
	price: number,
	review: string,
	tracks: string,
	soldOut?: boolean,
];

// Newest arrivals first: each block of eight is one edition of the bulletin.
const rows: Row[] = [
	[
		'Samba',
		'Samba de roda',
		'Sambas de Segunda Via',
		'Neide Ferraz e o Conjunto Maré Baixa',
		'Selo Carbono',
		1974,
		120,
		'Palma, prato e faca do começo ao fim. A capa tem um canto amassado e o disco toca inteiro. Se "Fila de sexta" não fizer ninguém levantar da cadeira, o problema é a cadeira.',
		'Perdi a primeira|Fila de sexta|Xerox do meu amor|Volte amanhã',
	],
	[
		'Rock',
		'Garagem',
		'Protocolo',
		'Os Carimbadores',
		'Grampo Discos',
		1981,
		95,
		'Gravado em duas tardes, e dá pra ouvir as duas. Guitarra alta, bateria correndo atrás. Não recomendado antes das nove da manhã.',
		'Número de ordem|Indeferido|Grampo|Sem vista do processo',
	],
	[
		'MPB',
		'Voz e violão',
		'Aguarde Ser Chamada',
		'Dulce Amaral',
		'Selo Carbono',
		1978,
		140,
		'Dulce canta baixo, perto do microfone, e o violão não se mete. Faz a espera parecer curta. O lado B é o melhor lado B desta gaveta.',
		'Cadeira de plástico|Ventilador de teto|Senha quarenta|Meio expediente',
	],
	[
		'Eletrônica',
		'Teclado caseiro',
		'Ponto Facultativo',
		'Setor 7',
		'Almoxarifado Sonoro',
		1986,
		180,
		'Um teclado emprestado do almoxarifado (nunca devolvido), uma bateria eletrônica e muita paciência. Soa como um prédio vazio num feriado, no bom sentido.',
		'Emenda de feriado|Sistema fora do ar|Impressora matricial|Crachá',
	],
	[
		'Forró',
		'Baião',
		'Baião de Arquivo',
		'Trio Almoxarifado',
		'Almoxarifado Sonoro',
		1969,
		110,
		'Sanfona, zabumba e triângulo, sem convidado e sem enfeite. Veio com poeira de gaveta, que foi retirada.',
		'Pasta suspensa|Forró da traça|Gaveta emperrada|Inventário',
	],
	[
		'Soul e funk',
		'Soul',
		'Recesso',
		'Marlene Quartzo',
		'Selo Carbono',
		1976,
		210,
		'O disco de verão que a repartição ouve de porta fechada. Metais gordos e uma cantora sem pressa de voltar. O último exemplar saiu na sexta.',
		'Até janeiro|Areia no sapato|Recado na porta|Retorno',
		true,
	],
	[
		'Bolero',
		'Romântico',
		'Firma Reconhecida',
		'Osvaldo Pires',
		'Cartório Fonográfico',
		1965,
		75,
		'Romântico até demais, com orquestra chorando junto. A assinatura na capa é dele mesmo, conferimos três vezes.',
		'Por extenso|Testemunha|Cartório do coração|Dou fé',
	],
	[
		'Vocal',
		'Trios',
		'Em Três Vias',
		'As Datilógrafas',
		'Cartório Fonográfico',
		1972,
		88,
		'Três vozes, uma por via. A terceira sai um pouco mais fraca, como deve ser. Harmonia de arrepiar em "Errata".',
		'Papel carbono|Margem esquerda|Errata|Sem mais para o momento',
	],

	[
		'Samba',
		'Samba de breque',
		'Parado na Portaria',
		'Juca Crachá',
		'Grampo Discos',
		1958,
		160,
		'Juca para a música pra discutir com o porteiro, volta, para de novo. Quem gosta de breque vai ouvir duas vezes seguidas.',
		'O porteiro|Sem documento|Meu nome não consta|Entrei pela janela',
	],
	[
		'Rock',
		'Progressivo',
		'Tramitação',
		'Conselho Superior',
		'Almoxarifado Sonoro',
		1975,
		150,
		'Duas músicas, uma de cada lado, ambas demoradas e ambas chegam a algum lugar. Tem flauta. Avisamos.',
		'Tramitação, partes 1 a 4|Recurso em sete tempos',
	],
	[
		'MPB',
		'Orquestrada',
		'Ofício Circular',
		'Ernesto Valadão',
		'Cartório Fonográfico',
		1969,
		130,
		'Cordas por todo lado e um cantor de terno. Elegante sem ser chato, o que na nossa experiência é raro.',
		'Prezados|Em anexo|Atenciosamente|P.S.',
	],
	[
		'Forró',
		'Xote',
		'Xote do Intervalo',
		'Zefa do Protocolo',
		'Selo Carbono',
		1980,
		70,
		'Quinze minutos cada lado, a medida exata de um café. Zefa toca e canta como quem não vai voltar do intervalo.',
		'Café passado|Banco da praça|Só mais um|Já vou',
	],
	[
		'Soul e funk',
		'Funk',
		'Hora Extra',
		'Banda Plantão',
		'Grampo Discos',
		1977,
		190,
		'Baixo na frente, mesa de som no talo. Foi gravado depois das seis e ninguém recebeu por isso.',
		'Depois das seis|Luz do corredor|Vigia|Último ônibus',
	],
	[
		'Eletrônica',
		'Experimental',
		'Linha Ocupada',
		'Ramal 204',
		'Almoxarifado Sonoro',
		1983,
		115,
		'Telefone, fita cortada e um oscilador nervoso. Difícil. Um funcionário adorou, os outros pediram pra trocar.',
		'Ocupado|Aguarde na linha|Transferindo|Caiu',
	],
	[
		'Bolero',
		'Serenata',
		'Janela do Segundo Andar',
		'Irmãos Sobral',
		'Cartório Fonográfico',
		1961,
		60,
		'Dois violões e duas vozes embaixo de uma janela. Chiado honesto de disco que foi amado.',
		'Acenda a luz|Seu pai|Sereno|Boa noite',
	],
	[
		'Vocal',
		'Corais',
		'Coral da Repartição',
		'Servidores do 3º Andar',
		'Selo Carbono',
		1979,
		45,
		'Desafinam com convicção. Vale pela faixa de fim de ano, que ninguém aqui consegue ouvir sem rir.',
		'Hino do expediente|Parabéns coletivo|Amigo secreto|Feliz recesso',
	],

	[
		'Samba',
		'Samba-canção',
		'Gaveta Trancada',
		'Leonor Braga',
		'Cartório Fonográfico',
		1955,
		200,
		'Dor de cotovelo de primeira, com piano. O disco mais velho desta remessa e o mais bem cuidado.',
		'A chave|Cartas antigas|Não abra|Outra vez',
	],
	[
		'Rock',
		'Garagem',
		'Grampeador',
		'As Traças',
		'Grampo Discos',
		1967,
		240,
		'Barulho adolescente de excelente procedência. Um minuto e meio por música, nenhuma desperdiçada. Raro.',
		'Traça|Mordida|Papel velho|Naftalina',
		true,
	],
	[
		'MPB',
		'Voz e violão',
		'Rascunho',
		'Tito Marins',
		'Selo Carbono',
		1973,
		85,
		'Parece ensaio, e é por isso que presta. Dá pra ouvir a cadeira ranger.',
		'Primeira versão|Risquei|Margem|Passar a limpo',
	],
	[
		'Forró',
		'Baião',
		'Sanfona do Arquivo Morto',
		'Mestre Aderaldo Luz',
		'Almoxarifado Sonoro',
		1963,
		135,
		'Instrumental de ponta a ponta. O homem toca como se a sanfona devesse dinheiro a ele.',
		'Arquivo morto|Caixa 12|Sem etiqueta|Incinerar em 1990',
	],
	[
		'Soul e funk',
		'Soul',
		'Abono',
		'Rosa Cardim',
		'Grampo Discos',
		1974,
		125,
		'Voz rouca, órgão quente, letras sobre dinheiro que não chegou. Todo mundo aqui se identificou.',
		'Dia cinco|Vale|Décimo terceiro|Fiado',
	],
	[
		'Eletrônica',
		'Teclado caseiro',
		'Planilha',
		'Célula B7',
		'Almoxarifado Sonoro',
		1989,
		55,
		'Ritmo quadradinho, melodia de espera telefônica. Ótimo pra trabalhar, péssimo pra festa.',
		'Soma|Média|Referência circular|Salvar como',
	],
	[
		'Rock',
		'Progressivo',
		'O Elevador Não Para no Quarto',
		'Poço Fundo',
		'Grampo Discos',
		1978,
		145,
		'Disco conceitual sobre um elevador. Sim. E é bom, especialmente quando ele finalmente para.',
		'Térreo|Entre andares|Alarme|Quinto, pela escada',
	],
	[
		'Samba',
		'Samba de roda',
		'Roda da Sexta',
		'Grupo Ponto Batido',
		'Selo Carbono',
		1982,
		90,
		'Gravado no pátio dos fundos, com copo batendo e vizinho reclamando na terceira faixa.',
		'Bate o ponto|Pátio|O vizinho|Saideira',
	],
];

export interface Item {
	id: string;
	number: number;
	edition: string;
	drawer: string;
	sub: string;
	title: string;
	artist: string;
	label: string;
	year: number;
	price: number;
	review: string;
	sideA: string[];
	sideB: string[];
	soldOut: boolean;
}

export const editions = ['2026-12-22', '2026-12-15', '2026-12-08'];

export const slug = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

export const records: Item[] = rows.map(
	([drawer, sub, title, artist, label, year, price, review, tracks, soldOut], i) => {
		const all = tracks.split('|');
		const half = Math.ceil(all.length / 2);
		return {
			id: slug(title),
			number: rows.length - i,
			edition: editions[Math.floor(i / 8)] ?? '',
			drawer,
			sub,
			title,
			artist,
			label,
			year,
			price,
			review,
			sideA: all.slice(0, half),
			sideB: all.slice(half),
			soldOut: soldOut ?? false,
		};
	},
);

export const decade = (record: Item) => `${Math.floor(record.year / 10) * 10}`;

/** Unique values with how many records carry each one. */
export function tally(values: string[]): [name: string, count: number][] {
	const counts = new Map<string, number>();
	for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
	return [...counts].sort(([a], [b]) => a.localeCompare(b, 'pt-BR'));
}

export const hearings = [
	['2027-01-09', 'Audição comentada de Recesso', 'Cabine 1'],
	['2027-02-13', 'Trio Almoxarifado ao vivo', 'Sala de espera'],
	['2027-03-20', 'As Datilógrafas, três vias', 'Guichê 2'],
] as const;
