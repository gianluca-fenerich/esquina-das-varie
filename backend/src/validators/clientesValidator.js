export function validarIdCliente(id) {
    if (typeof id !== "string") {
        return false;
    }

    if (!/^[1-9]\d*$/.test(id)) {
        return false;
    }

    const numero = Number(id);

    return Number.isSafeInteger(numero);
}

export function validarCpf(cpf) {
    if (typeof cpf !== "string") {
        return false;
    }

    const numero = cpf.replace(/\D/g, "");

    if (!/^\d{11}$/.test(numero)) {
        return false;
    }

    // Rejeita CPFs com todos os dígitos iguais.
    if (/^(\d)\1{10}$/.test(numero)) {
        return false;
    }

    const digitos = numero.split("").map(Number);

    // Calcula o primeiro dígito verificador.
    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += digitos[i] * (10 - i);
    }

    let resto = (soma * 10) % 11;
    const primeiroDigito = resto === 10 ? 0 : resto;

    if (primeiroDigito !== digitos[9]) {
        return false;
    }

    // Calcula o segundo dígito verificador.
    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += digitos[i] * (11 - i);
    }

    resto = (soma * 10) % 11;
    const segundoDigito = resto === 10 ? 0 : resto;

    return segundoDigito === digitos[10];
}

export function validarDadosCliente(dados) {
    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        return false;
    }

    const camposPermitidos = ["nome", "cpf"];

    if (
        Object.keys(dados).length !== camposPermitidos.length ||
        Object.keys(dados).some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return false;
    }

    if (
        typeof dados.nome !== "string" ||
        dados.nome.trim().length === 0 ||
        dados.nome.trim().length > 120
    ) {
        return false;
    }

    return validarCpf(dados.cpf);
}

export function validarAtualizacaoCliente(dados) {
    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        return false;
    }

    const camposPermitidos = [
        "nome",
        "ativo",
        "compraPrazoAutorizada"
    ];

    const camposRecebidos = Object.keys(dados);

    if (
        camposRecebidos.length === 0 ||
        camposRecebidos.some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return false;
    }

    if (dados.nome !== undefined) {
        if (
            typeof dados.nome !== "string" ||
            dados.nome.trim().length === 0 ||
            dados.nome.trim().length > 120
        ) {
            return false;
        }
    }

    if (
        dados.ativo !== undefined &&
        typeof dados.ativo !== "boolean"
    ) {
        return false;
    }

    if (
        dados.compraPrazoAutorizada !== undefined &&
        typeof dados.compraPrazoAutorizada !== "boolean"
    ) {
        return false;
    }

    return true;
}
