// Catálogo da loja de demonstração. Uma lista só alimenta a home, as categorias e a página de produto.
const PRODUTOS = [
	{ id: "vestido-midi-mare", nome: "Vestido Midi Maré, linho areia", cat: "feminino", tipo: "Vestidos", preco: 349, img: "vestido.jpg", desc: "Midi solto com mangas bufantes e franzido na cintura. Linho lavado que já chega macio e amassa do jeito bonito.", comp: "100% linho. Lavar à mão ou na máquina em ciclo delicado, secar à sombra.", novo: true },
	{ id: "camisa-linho-cru", nome: "Camisa de Linho Cru", cat: "feminino", tipo: "Camisas", preco: 289, img: "camisa-linho.jpg", desc: "Modelagem ampla, pra usar aberta sobre o biquíni ou fechada com calça. A peça que vai com tudo.", comp: "100% linho. Lavar em água fria, passar ainda úmida.", novo: true },
	{ id: "vestido-reto-linho", nome: "Vestido Reto de Linho", cat: "feminino", tipo: "Vestidos", preco: 319, img: "vestido-linho-cru.jpg", desc: "Corte reto, sem alças marcadas, com decote canoa. Fresco do almoço ao fim de tarde.", comp: "100% linho. Lavar à mão, secar à sombra." },
	{ id: "kimono-listrado", nome: "Kimono Longo Listrado", cat: "feminino", tipo: "Sobreposições", preco: 389, img: "kimono-linho.jpg", desc: "Kimono longo em listras finas, com mangas largas. Funciona como saída de praia ou sobre vestido.", comp: "55% linho, 45% algodão. Lavar na máquina em ciclo delicado." },
	{ id: "vestido-alca-salvia", nome: "Vestido de Alça Sálvia", cat: "feminino", tipo: "Vestidos", preco: 279, img: "vestido-alca-salvia.jpg", desc: "Alças finas reguláveis e saia midi com caimento leve. O verde sálvia combina com pele bronzeada.", comp: "100% viscose de fonte certificada. Lavar à mão em água fria." },
	{ id: "vestido-curto-corda", nome: "Vestido Curto com Cinto de Corda", cat: "feminino", tipo: "Vestidos", preco: 299, img: "vestido-curto-corda.jpg", desc: "Curto, de mangas curtinhas, com cinto de corda trançada que dá pra amarrar do jeito que quiser.", comp: "100% linho. Cinto em algodão. Lavar sem o cinto." },
	{ id: "chemise-terracota", nome: "Chemise Terracota", cat: "feminino", tipo: "Vestidos", preco: 309, img: "chemise-terracota.jpg", desc: "Chemise com botões na frente e faixa na cintura, na cor de telha que fica bonita em foto.", comp: "100% linho. Lavar separado nas primeiras lavagens." },
	{ id: "camisa-oversized-ceu", nome: "Camisa Oversized Céu", cat: "masculino", tipo: "Camisas", preco: 259, img: "caminhada.jpg", desc: "Manga longa pra dobrar até o cotovelo, ombro caído e tecido leve que não gruda no corpo.", comp: "100% linho. Lavar na máquina em água fria.", novo: true },
	{ id: "conjunto-linho-duna", nome: "Conjunto Linho Duna", cat: "masculino", tipo: "Conjuntos", preco: 419, img: "linho-homem.jpg", desc: "Camisa de gola padre e calça com cordão, no mesmo tom cru. Do casamento na praia ao passeio no fim do dia.", comp: "100% linho. Vendido como conjunto.", novo: true },
	{ id: "camisa-linho-branca", nome: "Camisa de Linho Branca", cat: "masculino", tipo: "Camisas", preco: 269, img: "camisa-branca-homem.jpg", desc: "A camisa branca que todo mundo precisa ter, em linho encorpado e corte reto.", comp: "100% linho. Passar do avesso." },
	{ id: "camisa-mare-manga-curta", nome: "Camisa Manga Curta Maré", cat: "masculino", tipo: "Camisas", preco: 229, img: "camisa-azul-varal.jpg", desc: "Manga curta, estampa miúda em azul e gola tradicional. Fresca pro calor de verdade.", comp: "100% algodão. Lavar na máquina." },
	{ id: "camisa-indigo", nome: "Camisa Índigo Lavada", cat: "masculino", tipo: "Camisas", preco: 279, img: "camisa-indigo.jpg", desc: "Linho tingido em índigo e lavado depois, pra ganhar aquele desbotado natural desde a primeira vez.", comp: "100% linho. Lavar separado." },
	{ id: "camisa-celeste", nome: "Camisa Celeste", cat: "masculino", tipo: "Camisas", preco: 249, img: "camisa-celeste.jpg", desc: "Azul bem clarinho, botões de casca de coco e bolso no peito.", comp: "100% linho. Lavar em água fria." },
	{ id: "camisa-azul-serra", nome: "Camisa Azul Serra", cat: "masculino", tipo: "Camisas", preco: 259, img: "camisa-azul-serra.jpg", desc: "Azul médio, manga longa, pra noites mais frescas na serra ou na praia.", comp: "100% linho. Lavar na máquina em ciclo delicado." },
	{ id: "calca-linho-cinza", nome: "Calça de Linho Cinza", cat: "masculino", tipo: "Calças", preco: 299, img: "calca-cinza.jpg", desc: "Calça de alfaiataria leve, com pregas e barra italiana. Combina com qualquer camisa da coleção.", comp: "100% linho. Passar em temperatura média." },
	{ id: "conjunto-trilha", nome: "Conjunto Trilha Branco", cat: "masculino", tipo: "Conjuntos", preco: 399, img: "trilha.jpg", desc: "Camisa e calça brancas em linho leve, pensadas pra viagem: amassam pouco e secam rápido.", comp: "100% linho. Vendido como conjunto." }
];

const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

// sacola guardada no navegador, se der; se não der, conta só nesta página
const Sacola = {
	ler() { try { return Number(localStorage.getItem("restinga-sacola")) || 0; } catch { return 0; } },
	somar() {
		const n = this.ler() + 1;
		try { localStorage.setItem("restinga-sacola", n); } catch {}
		this.mostrar(n);
	},
	mostrar(n = this.ler()) { document.querySelectorAll("#qtd").forEach((el) => (el.textContent = n)); }
};

function cartao(p) {
	return `<article class="produto">
		<a class="capa" href="produto.html?p=${p.id}"><img src="./images/${p.img}" alt="${p.nome}" loading="lazy" width="900" height="1200"></a>
		<h3><a href="produto.html?p=${p.id}">${p.nome}</a></h3>
		<div class="linha"><span class="preco">${brl(p.preco)}</span><button data-add="${p.id}">Adicionar</button></div>
	</article>`;
}

function ligarBotoes(raiz = document) {
	raiz.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
		Sacola.somar();
		b.textContent = "Na sacola";
		b.dataset.ok = "";
	}));
}

document.addEventListener("DOMContentLoaded", () => Sacola.mostrar());
