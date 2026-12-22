
/* =====================================================
   ALAN KIRK — LOJA
   Catálogo, ordenação, carrossel e carrinho demonstrativo.

   ARQUITETURA FUTURA:
   - O catálogo será obtido pela API REST.
   - O carrinho será validado pelo backend Java.
   - Preços e estoque definitivos serão responsabilidade
     do servidor, nunca do navegador.
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // =================================================
    // 1. ELEMENTOS DA PÁGINA
    // =================================================

    const gradeLivros = document.querySelector("#book-grid");
    const seletorOrdenacao = document.querySelector("#sort-books");
    const estadoVazio = document.querySelector("#empty-state");

    const botaoAnterior = document.querySelector("[data-books-prev]");
    const botaoProximo = document.querySelector("[data-books-next]");
    const viewport = document.querySelector(".books-viewport");

    const contadorCarrinho = document.querySelector(".cart-count");
    const notificacao = document.querySelector("#toast");

    if (!gradeLivros || !seletorOrdenacao || !viewport) {
        console.error("Elementos principais da loja não encontrados.");
        return;
    }

    // =================================================
    // 2. VALIDAR API COMPARTILHADA
    // =================================================

    const API = window.AlanKirkAPI;

    if (
        !API ||
        typeof API.obterCarrinho !== "function" ||
        typeof API.salvarCarrinho !== "function" ||
        typeof API.formatarMoeda !== "function"
    ) {
        console.error("API compartilhada do site não foi carregada.");
        return;
    }

    // =================================================
    // 3. CATÁLOGO DE LIVROS
    // Os dados atuais vêm dos atributos do HTML.
    // Futuramente serão recebidos da API REST.
    // =================================================

    const livros = Array.from(
        gradeLivros.querySelectorAll(".book-card")
    ).map((card) => {

        const imagem = card.querySelector(".book-cover-image");
        const titulo = card.querySelector("h3");
        const preco = Number(card.dataset.price);

        return {
            id: card.dataset.id,
            titulo: card.dataset.name || titulo?.textContent.trim() || "",
            preco,
            capa: imagem?.getAttribute("src") || "",
            categoria: card.dataset.category || "",
            card
        };
    });

    if (
        livros.length === 0 ||
        livros.some((livro) =>
            !livro.id ||
            !livro.titulo ||
            !Number.isFinite(livro.preco) ||
            livro.preco < 0
        )
    ) {
        console.error("O catálogo possui livros com dados inválidos.");
        return;
    }

    // =================================================
    // 4. NOTIFICAÇÕES
    // =================================================

    function mostrarNotificacao(mensagem) {

        if (!notificacao) {
            console.info(mensagem);
            return;
        }

        notificacao.textContent = mensagem;
        notificacao.classList.add("show");

        if (window.alanKirkToastTimeout) {
            clearTimeout(window.alanKirkToastTimeout);
        }

        window.alanKirkToastTimeout = setTimeout(() => {
            notificacao.classList.remove("show");
        }, 3000);
    }

    // =================================================
    // 5. CARRINHO
    // Armazenamento local demonstrativo.
    // =================================================

    function obterCarrinhoSeguro() {

        const carrinho = API.obterCarrinho();

        if (!Array.isArray(carrinho)) {
            return [];
        }

        return carrinho.filter((item) =>
            item &&
            typeof item.id === "string" &&
            Number.isInteger(item.quantidade) &&
            item.quantidade > 0 &&
            livros.some((livro) => livro.id === item.id)
        );
    }

    function atualizarContadorCarrinho() {

        if (!contadorCarrinho) return;

        const carrinho = obterCarrinhoSeguro();

        const quantidadeTotal = carrinho.reduce(
            (total, item) => total + item.quantidade,
            0
        );

        contadorCarrinho.textContent = quantidadeTotal;
        contadorCarrinho.setAttribute(
            "aria-label",
            `${quantidadeTotal} itens no carrinho`
        );
    }

    function adicionarAoCarrinho(idLivro) {

        const livro = livros.find((item) => item.id === idLivro);

        if (!livro) {
            mostrarNotificacao("Livro não encontrado.");
            return;
        }

        const carrinho = obterCarrinhoSeguro();

        const itemExistente = carrinho.find(
            (item) => item.id === idLivro
        );

        if (itemExistente) {
            itemExistente.quantidade += 1;
        } else {
            carrinho.push({
                id: livro.id,
                titulo: livro.titulo,
                preco: livro.preco,
                capa: livro.capa,
                quantidade: 1
            });
        }

        const salvou = API.salvarCarrinho(carrinho);

        if (!salvou) {
            mostrarNotificacao("Não foi possível atualizar o carrinho.");
            return;
        }

        atualizarContadorCarrinho();

        mostrarNotificacao(
            `${livro.titulo} adicionado ao carrinho.`
        );
    }

    // =================================================
    // 6. BOTÕES COMPRAR
    // Delegação de eventos para os produtos.
    // =================================================

    gradeLivros.addEventListener("click", (event) => {

        const botao = event.target.closest("[data-add]");

        if (!botao || !gradeLivros.contains(botao)) return;

        const idLivro = botao.dataset.add;

        adicionarAoCarrinho(idLivro);
    });

    // =================================================
    // 7. ORDENAÇÃO DO CATÁLOGO
    // =================================================

    function ordenarLivros(tipo) {

        const livrosOrdenados = [...livros];

        switch (tipo) {

            case "price-asc":
                livrosOrdenados.sort(
                    (a, b) => a.preco - b.preco
                );
                break;

            case "price-desc":
                livrosOrdenados.sort(
                    (a, b) => b.preco - a.preco
                );
                break;

            case "name":
                livrosOrdenados.sort(
                    (a, b) => a.titulo.localeCompare(
                        b.titulo,
                        "pt-BR"
                    )
                );
                break;

            case "featured":
            default:
                livrosOrdenados.sort(
                    (a, b) => livros.indexOf(a) - livros.indexOf(b)
                );
                break;
        }

        livrosOrdenados.forEach((livro) => {
            gradeLivros.appendChild(livro.card);
        });

        atualizarCarrossel();
    }

    seletorOrdenacao.addEventListener("change", () => {
        ordenarLivros(seletorOrdenacao.value);
    });

    // =================================================
    // 8. ESTADO VAZIO
    // =================================================

    function atualizarEstadoVazio() {

        if (!estadoVazio) return;

        const quantidade = gradeLivros.querySelectorAll(
            ".book-card:not([hidden])"
        ).length;

        estadoVazio.hidden = quantidade > 0;
    }

    // =================================================
    // 9. CARROSSEL
    // =================================================

    let indiceAtual = 0;
    let quantidadeVisivel = 1;

    function atualizarCarrossel() {

        const cards = Array.from(
            gradeLivros.querySelectorAll(".book-card")
        );

        if (!cards.length) return;

        const larguraViewport = viewport.clientWidth;
        const larguraCard = cards[0].getBoundingClientRect().width;

        if (larguraViewport <= 0 || larguraCard <= 0) return;

        const estilos = getComputedStyle(gradeLivros);

        const espacamento =
            parseFloat(estilos.columnGap) ||
            parseFloat(estilos.gap) ||
            0;

        quantidadeVisivel = Math.max(
            1,
            Math.floor(
                (larguraViewport + espacamento) /
                (larguraCard + espacamento)
            )
        );

        const indiceMaximo = Math.max(
            0,
            cards.length - quantidadeVisivel
        );

        indiceAtual = Math.min(indiceAtual, indiceMaximo);

        const deslocamento =
            cards[indiceAtual].offsetLeft - cards[0].offsetLeft;

        gradeLivros.style.transform =
            `translateX(-${deslocamento}px)`;

        const existeNavegacao = cards.length > quantidadeVisivel;

        if (botaoAnterior) {
            botaoAnterior.style.display =
                existeNavegacao ? "flex" : "none";

            botaoAnterior.disabled =
                !existeNavegacao || indiceAtual === 0;
        }

        if (botaoProximo) {
            botaoProximo.style.display =
                existeNavegacao ? "flex" : "none";

            botaoProximo.disabled =
                !existeNavegacao || indiceAtual >= indiceMaximo;
        }
    }

    if (botaoAnterior) {

        botaoAnterior.addEventListener("click", () => {

            indiceAtual = Math.max(
                0,
                indiceAtual - quantidadeVisivel
            );

            atualizarCarrossel();
        });
    }

    if (botaoProximo) {

        botaoProximo.addEventListener("click", () => {

            const totalLivros = gradeLivros.querySelectorAll(
                ".book-card"
            ).length;

            const indiceMaximo = Math.max(
                0,
                totalLivros - quantidadeVisivel
            );

            indiceAtual = Math.min(
                indiceMaximo,
                indiceAtual + quantidadeVisivel
            );

            atualizarCarrossel();
        });
    }

    // =================================================
    // 10. RESPONSIVIDADE
    // =================================================

    let redimensionamentoPendente = false;

    window.addEventListener("resize", () => {

        if (redimensionamentoPendente) return;

        redimensionamentoPendente = true;

        requestAnimationFrame(() => {
            atualizarCarrossel();
            redimensionamentoPendente = false;
        });
    });

    // =================================================
    // 11. INICIALIZAÇÃO
    // =================================================

    atualizarContadorCarrinho();
    atualizarEstadoVazio();

    ordenarLivros(seletorOrdenacao.value);

    atualizarCarrossel();

    console.info("Loja Alan Kirk inicializada.");

    // =================================================
    //10.1. DESTAQUE DO CONTATO
    // =================================================

    function destacarContato() {

        if (window.location.hash !== "#contato") return;

        const contato = document.querySelector("#contato");

        if (!contato) return;

        contato.classList.remove("contato-destaque");

        void contato.offsetWidth;

        contato.classList.add("contato-destaque");

        setTimeout(() => {
            contato.classList.remove("contato-destaque");
        }, 3000);
    }

    destacarContato();

    // =================================================
    // 11. INICIALIZAÇÃO
    // =================================================

    atualizarContadorCarrinho();
    atualizarEstadoVazio();

    ordenarLivros(seletorOrdenacao.value);

    atualizarCarrossel();

    console.info("Loja Alan Kirk inicializada.");
});
