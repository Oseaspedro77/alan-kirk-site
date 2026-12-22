
document.addEventListener("DOMContentLoaded", () => {

    // Atualiza automaticamente o ano do rodapé.
    const elementoAno = document.querySelector("#current-year");

    if (elementoAno) {
        elementoAno.textContent = new Date().getFullYear();
    }

    const livros = [
        {
            id: 1,
            titulo: "Caminhos da Esperança",
            capa: "../assets/books-assets/Alan Kirk’s Golden Mountain Path-3 (1).png",
            sinopse: "Em desenvolvimento"
        },
        {
            id: 2,
            titulo: "O Silêncio das Escolhas",
            capa: "../assets/books-assets/Elegant Forest Green Literary Cover.png",
            sinopse: "Em desenvolvimento"
        },
        {
            id: 3,
            titulo: "Recomeço",
            capa: "../assets/books-assets/Elegant Green and Gold Book Cover-4.png",
            sinopse: "Em desenvolvimento"
        },

        {
            id: 4,
            titulo: "Entre Novos Horizontes",
            capa: "../assets/books-assets/Elegant Green and Gold Book Cover-4.png",
            sinopse: "Em desenvolvimento"
        }
    ];

    const listaLivros = document.querySelector("[data-books-track]");
    const modeloLivro = document.querySelector("#book-card-template");

    // Elementos do modal de sinopse.
    const modal = document.querySelector("#bookModal");
    const modalFechar = document.querySelector(".book-modal-close");
    const modalCapa = document.querySelector(".book-modal-cover");
    const modalTitulo = document.querySelector(".book-modal-title");
    const modalSinopse = document.querySelector(".book-modal-synopsis");

    if (!modal || !modalFechar || !modalCapa || !modalTitulo || !modalSinopse) {
        console.error("Elementos do modal de sinopse não encontrados.");
    }

    if (!listaLivros || !modeloLivro) {
        console.error("Elementos da vitrine de livros não encontrados.");
        return;
    }

    // ABRIR MODAL AO CLICAR NA CAPA

    let elementoAnterior = null;

    listaLivros.addEventListener("click", (event) => {

        const capaClicada = event.target.closest(".book-cover-image");

        if (
            !capaClicada ||
            !modal ||
            !modalFechar ||
            !modalCapa ||
            !modalTitulo ||
            !modalSinopse) return;

        elementoAnterior = capaClicada;

        const idLivro = Number(capaClicada.dataset.livroId);

        const livroSelecionado = livros.find(
            (livro) => livro.id === idLivro
        );

        if (!livroSelecionado) return;

        modalTitulo.textContent = livroSelecionado.titulo;
        modalCapa.src = livroSelecionado.capa;
        modalCapa.alt = `Capa do livro ${livroSelecionado.titulo}`;
        modalSinopse.textContent = livroSelecionado.sinopse;
        modalCapa.loading = "eager";
        modalCapa.decoding = "async";

        modal.style.display = "flex";
        modal.setAttribute("aria-hidden", "false");

        modalFechar.focus();

    });

    // FECHAR MODAL
    function fecharModal() {

        if (!modal) return;

        modal.style.display = "none";
        modal.setAttribute("aria-hidden", "true");

        elementoAnterior?.focus();
    }

    // FECHAR PELO BOTÃO
    if (modalFechar) {
        modalFechar.addEventListener("click", fecharModal);
    }

    // FECHAR AO CLICAR FORA DO CONTEÚDO
    if (modal) {
        modal.addEventListener("click", (event) => {

            if (event.target === modal) {
                fecharModal();
            }

        });
    }

    // FECHAR COM ESC
    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape" && modal?.style.display === "flex") {
            fecharModal();
        }

    });

    // FECHAR MODAL AO CLICAR FORA DO CONTEÚDO
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.style.display = "none";
            modal.setAttribute("aria-hidden", "true");
            elementoAnterior?.focus();
        }
    });

    // FECHAR MODAL COM A TECLA ESC
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.style.display === "flex") {
            modal.style.display = "none";
            modal.setAttribute("aria-hidden", "true");
            elementoAnterior?.focus();
        }
    });


    livros.forEach((livro) => {
        const copia = modeloLivro.content.cloneNode(true);
        const capa = copia.querySelector(".book-cover-image");

        // Impede erro caso o template não contenha a imagem.
        if (!capa) {
            console.error("Imagem da capa não encontrada no template.");
            return;
        }
        capa.src = livro.capa;
        capa.alt = `Capa do livro ${livro.titulo}`;
        capa.dataset.livroId = livro.id;
        capa.loading = "lazy";
        capa.decoding = "async";

        capa.addEventListener("error", () => {
            console.error(`Erro ao carregar a capa: ${livro.titulo}`, livro.capa);
        });

        listaLivros.appendChild(copia);
    });

    // ==========================================
    // NAVEGAÇÃO DO CARROSSEL
    // ==========================================

    const viewport = document.querySelector(".books-viewport");
    const botaoAnterior = document.querySelector("[data-books-prev]");
    const botaoProximo = document.querySelector("[data-books-next]");

    // Verifica se todos os elementos necessários ao carrossel existem.
    if (!viewport || !botaoAnterior || !botaoProximo) {
        console.error("Elementos do carrossel não encontrados.");
        return;
    }

    let indiceAtual = 0;
    let quantidadeVisivel = 1;


    function atualizarCarrossel() {
        const capas = Array.from(listaLivros.querySelectorAll(".book-card"));

        if (!capas.length) return;

        const larguraViewport = viewport.clientWidth;
        const larguraCapa = capas[0].getBoundingClientRect().width;

        const estilos = getComputedStyle(listaLivros);
        const espacamento = parseFloat(estilos.columnGap) || 0;

        // Calcula quantas capas cabem na visualização.
        quantidadeVisivel = Math.max(
            1,
            Math.floor(
                (larguraViewport + espacamento) /
                (larguraCapa + espacamento)
            )
        );

        const totalLivros = capas.length;
        const existeNavegacao = totalLivros > quantidadeVisivel;

        botaoAnterior.style.display = existeNavegacao ? "flex" : "none";
        botaoProximo.style.display = existeNavegacao ? "flex" : "none";


        // Centraliza quando todos os livros cabem.
        if (!existeNavegacao) {
            indiceAtual = 0;
            listaLivros.style.justifyContent = "center";
            listaLivros.style.transform = "translateX(0)";
        } else {
            listaLivros.style.justifyContent = "flex-start";

            const indiceMaximo = totalLivros - quantidadeVisivel;
            indiceAtual = Math.min(indiceAtual, indiceMaximo);

            const deslocamento =
                capas[indiceAtual].offsetLeft - capas[0].offsetLeft;

            listaLivros.style.transform =
                `translateX(-${deslocamento}px)`;
        }

        botaoAnterior.disabled = !existeNavegacao || indiceAtual === 0;
        botaoProximo.disabled =
            !existeNavegacao ||
            indiceAtual >= totalLivros - quantidadeVisivel;
    }

    botaoAnterior.addEventListener("click", () => {
        indiceAtual = Math.max(0, indiceAtual - quantidadeVisivel);
        atualizarCarrossel();
    });

    botaoProximo.addEventListener("click", () => {
        const totalLivros =
            listaLivros.querySelectorAll(".book-card").length;

        const indiceMaximo = totalLivros - quantidadeVisivel;

        indiceAtual = Math.min(
            indiceMaximo,
            indiceAtual + quantidadeVisivel
        );

        atualizarCarrossel();
    });

    window.addEventListener("resize", atualizarCarrossel);

    atualizarCarrossel();


});
