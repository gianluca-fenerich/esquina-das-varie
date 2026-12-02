import {
    API_URL,
    requisitarDados
} from "./apiService";

export async function listarClientesAutorizados() {
    const dados = await requisitarDados(
        `${API_URL}/clientes`,
        "Erro ao consultar clientes."
    );

    if (!Array.isArray(dados)) {
        throw new Error(
            "A API retornou uma lista de clientes inválida."
        );
    }

    return dados.filter((cliente) => {
        return (
            cliente.ativo === true &&
            cliente.compraPrazoAutorizada === true
        );
    });
}