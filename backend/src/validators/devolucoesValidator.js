const FORMAS_REEMBOLSO = [
    "dinheiro",
    "pix",
    "cartao"
];

export function validarIdPositivo(id) {
    const idConvertido = Number(id);

    return (
        Number.isSafeInteger(idConvertido) &&
        idConvertido > 0
    );
}

export function validarDadosDevolucao(dados) {
    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        return false;
    }

    if (!validarIdPositivo(dados.vendaId)) {
        return false;
    }

    if (
        !Array.isArray(dados.itens) ||
        dados.itens.length === 0
    ) {
        return false;
    }

    if (
        dados.observacao !== undefined &&
        dados.observacao !== null &&
        (
            typeof dados.observacao !== "string" ||
            dados.observacao.length > 1000
        )
    ) {
        return false;
    }

    const itensUnicos = new Set();

    for (const item of dados.itens) {
        if (
            !item ||
            typeof item !== "object" ||
            Array.isArray(item) ||
            !validarIdPositivo(item.vendaItemId) ||
            !Number.isSafeInteger(item.quantidade) ||
            item.quantidade <= 0
        ) {
            return false;
        }

        if (itensUnicos.has(item.vendaItemId)) {
            return false;
        }

        itensUnicos.add(item.vendaItemId);
    }

    return true;
}

export function validarDadosReembolso(dados) {
    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        return false;
    }

    return (
        Number.isSafeInteger(dados.valorCentavos) &&
        dados.valorCentavos > 0 &&
        FORMAS_REEMBOLSO.includes(dados.formaPagamento)
    );
}
