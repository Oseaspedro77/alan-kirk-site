
/* =====================================================
   ALAN KIRK — API COMPARTILHADA
   Responsabilidade: armazenamento e funções comuns.
===================================================== */

window.AlanKirkAPI = (() => {

    const CHAVE_CARRINHO = "alanKirk_carrinho";

    /* =====================================================
       LER CARRINHO
    ===================================================== */

    function obterCarrinho() {

        try {

            const dados = localStorage.getItem(CHAVE_CARRINHO);

            if (!dados) {
                return [];
            }

            const carrinho = JSON.parse(dados);

            return Array.isArray(carrinho) ? carrinho : [];

        } catch (erro) {

            console.error("Erro ao carregar carrinho:", erro);

            return [];

        }

    }


    /* =====================================================
       SALVAR CARRINHO
    ===================================================== */

    function salvarCarrinho(carrinho) {

        if (!Array.isArray(carrinho)) {
            console.error("O carrinho precisa ser uma lista.");
            return false;
        }

        try {

            localStorage.setItem(
                CHAVE_CARRINHO,
                JSON.stringify(carrinho)
            );

            return true;

        } catch (erro) {

            console.error("Erro ao salvar carrinho:", erro);

            return false;

        }

    }


    /* =====================================================
       FORMATAR VALORES EM REAL
    ===================================================== */

    function formatarMoeda(valor) {

        return Number(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    }


    /* =====================================================
       FUNÇÕES DISPONÍVEIS PARA AS PÁGINAS
    ===================================================== */

    return {
        obterCarrinho,
        salvarCarrinho,
        formatarMoeda
    };

})();
