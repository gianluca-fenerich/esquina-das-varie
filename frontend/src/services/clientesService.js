import { API_URL, requisitarDados } from "./apiService";

export async function listarClientesAutorizados() {
    const dados = await requisitarDados(
        `${API_URL}/clientes`,
        "Erro ao consultar clientes."
    );

    if (!Array.isArray(dados)) {
        throw new Error("A API retornou uma lista de clientes inválida.");
    }

    return dados.filter(cliente =>
        cliente.ativo === true &&
        cliente.compraPrazoAutorizada === true
    );
}

export async function cadastrarCliente(dados) {
    return await requisitarDados(
        `${API_URL}/clientes`,
        "Erro ao cadastrar cliente.",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        }
    );
}
