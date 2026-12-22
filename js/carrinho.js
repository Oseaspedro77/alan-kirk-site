
/* =====================================================
   ALAN KIRK — CARRINHO
   Responsabilidades:
   - Carregar os produtos armazenados.
   - Exibir os itens do carrinho.
   - Alterar quantidades.
   - Remover produtos.
   - Atualizar subtotal e total.
   - Atualizar contador do cabeçalho.

   FUTURO BACKEND:
   - Validação de preços e estoque no servidor.
   - Cálculo de frete por API.
   - Criação de pedidos via Spring Boot.
   - Integração com meios de pagamento.
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // =================================================
    // 1. ELEMENTOS
    // =================================================

    const listaCarrinho = document.querySelector("#cart-items");
    const carrinhoVazio = document.querySelector("#cart-empty");
    const modeloProduto = document.querySelector("#cart-item-template");

    const contadorCarrinho = document.querySelector(".cart-count");

    const quantidadeResumo = document.querySelector("#summary-quantity");
    const subtotalResumo = document.querySelector("#summary-subtotal");
    const freteResumo = document.querySelector("#summary-shipping");
    const totalResumo = document.querySelector("#summary-total");

    const formularioFrete = document.querySelector("#shipping-form");
    const campoCep = document.querySelector("#shipping-cep");
    const mensagemFrete = document.querySelector("#shipping-message");

    const botaoFinalizar = document.querySelector("#checkout-button");
    const mensagemFinalizacao = document.querySelector("#checkout-message");

    // =================================================
    // 2. VALIDAR ELEMENTOS E API
    // =================================================

    if (!listaCarrinho || !carrinhoVazio || !modeloProduto) {
        console.error("Estrutura do carrinho não encontrada.");
        return;
    }

    const API = window.AlanKirkAPI;

    if (
        !API ||
        typeof API.obterCarrinho !== "function" ||
        typeof API.salvarCarrinho !== "function" ||
        typeof API.formatarMoeda !== "function"
    ) {
        console.error("API compartilhada não foi carregada.");
        return;
    }

    // =================================================
    // 3. ESTADO
    // =================================================

    let carrinho = [];

    // =================================================
    // 4. FUNÇÕES DE APOIO
    // =================================================

    function formatarMoeda(valor) {

        return API.formatarMoeda(valor);
    }

    function exibirMensagem(elemento, mensagem) {

        if (!elemento) return;

        elemento.textContent = mensagem;
    }

    function salvarCarrinho() {

        const salvou = API.salvarCarrinho(carrinho);

        if (!salvou) {
            console.error("Não foi possível salvar o carrinho.");
            return false;
        }

        return true;
    }

    // =================================================
    // 5. CARREGAR CARRINHO
    // =================================================

    function carregarCarrinho() {

        try {

            const dados = API.obterCarrinho();

            if (!Array.isArray(dados)) {
                carrinho = [];
                return;
            }

            carrinho = dados.filter((item) => {

                return (
                    item &&
                    typeof item.id === "string" &&
                    typeof item.titulo === "string" &&
                    Number.isFinite(Number(item.preco)) &&
                    Number(item.preco) >= 0 &&
                    Number.isInteger(Number(item.quantidade)) &&
                    Number(item.quantidade) > 0 &&
                    typeof item.capa === "string"
                );

            }).map((item) => ({

                id: item.id,
                titulo: item.titulo,
                preco: Number(item.preco),
                capa: item.capa,
                quantidade: Number(item.quantidade)

            }));

            // Corrige o armazenamento caso existam registros inválidos.
            if (dados.length !== carrinho.length) {
                salvarCarrinho();
            }

        } catch (erro) {

            console.error("Erro ao carregar carrinho:", erro);
            carrinho = [];

        }
    }

    // =================================================
    // 6. CONTADOR DO CABEÇALHO
    // =================================================

    function atualizarContador() {

        if (!contadorCarrinho) return;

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

    // =================================================
    // 7. ATUALIZAR RESUMO
    // =================================================

    function atualizarResumo() {

        const quantidadeTotal = carrinho.reduce(
            (total, item) => total + item.quantidade,
            0
        );

        const subtotal = carrinho.reduce(
            (total, item) => total + item.preco * item.quantidade,
            0
        );

        if (quantidadeResumo) {
            quantidadeResumo.textContent = quantidadeTotal;
        }

        if (subtotalResumo) {
            subtotalResumo.textContent = formatarMoeda(subtotal);
        }

        // O frete ainda não possui integração real.
        if (freteResumo) {
            freteResumo.textContent = "A calcular";
        }

        // O total definitivo depende do cálculo do frete.
        if (totalResumo) {
            totalResumo.textContent = "Aguardando frete";
        }

        if (botaoFinalizar) {
            botaoFinalizar.disabled = carrinho.length === 0;
        }

        atualizarContador();
    }

    // =================================================
    // 8. EXIBIR CARRINHO VAZIO
    // =================================================

    function atualizarEstadoCarrinho() {

        const vazio = carrinho.length === 0;

        carrinhoVazio.hidden = !vazio;
        listaCarrinho.hidden = vazio;
    }

    // =================================================
    // 9. CRIAR ELEMENTO DO PRODUTO
    // =================================================

    function criarItemCarrinho(item) {

        const copia = modeloProduto.content.cloneNode(true);

        const elemento = copia.querySelector("[data-cart-item]");

        const imagem = copia.querySelector(".cart-item-image");
        const titulo = copia.querySelector(".cart-item-title");
        const descricao = copia.querySelector(".cart-item-description");
        const statusEstoque = copia.querySelector(".stock-status");

        const quantidade = copia.querySelector(".quantity-value");
        const preco = copia.querySelector(".cart-item-price");

        const botaoDiminuir = copia.querySelector(".quantity-decrease");
        const botaoAumentar = copia.querySelector(".quantity-increase");
        const botaoRemover = copia.querySelector(".remove-item");

        elemento.dataset.id = item.id;

        imagem.src = item.capa;
        imagem.alt = item.titulo;
        imagem.loading = "lazy";
        imagem.decoding = "async";

        imagem.addEventListener("error", () => {
            imagem.alt = "Capa do livro indisponível";
        });

        titulo.textContent = item.titulo;

        descricao.textContent = "Livro físico";

        // Não afirma disponibilidade de estoque sem consulta ao backend.
        if (statusEstoque) {
            statusEstoque.textContent = "Disponibilidade sob consulta";
        }

        quantidade.textContent = item.quantidade;

        preco.textContent = formatarMoeda(
            item.preco * item.quantidade
        );

        botaoDiminuir.addEventListener("click", () => {
            alterarQuantidade(item.id, -1);
        });

        botaoAumentar.addEventListener("click", () => {
            alterarQuantidade(item.id, 1);
        });

        botaoRemover.addEventListener("click", () => {
            removerItem(item.id);
        });

        return copia;
    }

    // =================================================
    // 10. RENDERIZAR CARRINHO
    // =================================================

    function renderizarCarrinho() {

        listaCarrinho.innerHTML = "";

        carrinho.forEach((item) => {

            const elemento = criarItemCarrinho(item);

            listaCarrinho.appendChild(elemento);

        });

        atualizarEstadoCarrinho();
        atualizarResumo();
    }

    // =================================================
    // 11. ALTERAR QUANTIDADE
    // =================================================

    function alterarQuantidade(id, variacao) {

        const item = carrinho.find(
            (produto) => produto.id === id
        );

        if (!item) return;

        const novaQuantidade = item.quantidade + variacao;

        // A quantidade mínima é 1.
        if (novaQuantidade < 1) return;

        item.quantidade = novaQuantidade;

        if (!salvarCarrinho()) return;

        renderizarCarrinho();
    }

    // =================================================
    // 12. REMOVER PRODUTO
    // =================================================

    function removerItem(id) {

        const novoCarrinho = carrinho.filter(
            (item) => item.id !== id
        );

        const carrinhoAnterior = carrinho;

        carrinho = novoCarrinho;

        if (!salvarCarrinho()) {
            carrinho = carrinhoAnterior;
            return;
        }

        renderizarCarrinho();
    }

    // =================================================
    // 13. FRETE
    // Ainda não existe integração com transportadora.
    // Não gerar preços ou prazos fictícios.
    // =================================================

    if (campoCep) {

        campoCep.addEventListener("input", () => {

            let cep = campoCep.value.replace(/\D/g, "");

            cep = cep.substring(0, 8);

            if (cep.length > 5) {
                cep = cep.replace(/^(\d{5})(\d)/, "$1-$2");
            }

            campoCep.value = cep;
        });
    }

    if (formularioFrete) {

        formularioFrete.addEventListener("submit", (event) => {

            event.preventDefault();

            const cep = campoCep?.value.replace(/\D/g, "") || "";

            if (!/^\d{8}$/.test(cep)) {

                exibirMensagem(
                    mensagemFrete,
                    "Informe um CEP válido com 8 números."
                );

                return;
            }

            exibirMensagem(
                mensagemFrete,
                "A consulta de CEP ainda não está disponível. O cálculo do frete será liberado após a integração com a transportadora"
            );

        });
    }

    // =================================================
    // 14. FINALIZAÇÃO DA COMPRA
    // Não registra pedidos nem realiza pagamentos.
    // =================================================
    if (botaoFinalizar) {

        

        botaoFinalizar.addEventListener("click", () => {

            exibirMensagem(
                mensagemFinalizacao,
                "Finalização da compra em desenvolvimento — aguardando aprovação."
            );

        });
    }

    // =================================================
    // 15. LOGIN
    // =================================================

    const linkLogin = document.querySelector(".login-link");

    if (linkLogin) {

        linkLogin.addEventListener("click", (event) => {

            event.preventDefault();

            exibirMensagem(
                mensagemFinalizacao,
                "Área do cliente em desenvolvimento — aguardando aprovação."
            );

        });
    }

    // =================================================
    // 16. SINCRONIZAÇÃO ENTRE ABAS
    // =================================================

    window.addEventListener("storage", (event) => {

        if (event.key === "alanKirk_carrinho") {

            carregarCarrinho();
            renderizarCarrinho();

        }
    });

    // =================================================
    // 17. INICIALIZAÇÃO
    // =================================================

    carregarCarrinho();
    renderizarCarrinho();

    console.info("Carrinho Alan Kirk inicializado.");

});
