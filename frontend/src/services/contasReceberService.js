import {
    API_URL,
    requisitarDados
} from "./apiService";

export async function listarContasReceber() {
    return requisitarDados(
        `${API_URL}/contas-receber`,
        "Erro ao listar contas a receber."
    );
}

export async function registrarRecebimento(
    contaReceberId,
    dadosRecebimento
) {
    return requisitarDados(
        `${API_URL}/contas-receber/${encodeURIComponent(contaReceberId)}/recebimentos`,
        "Erro ao registrar recebimento.",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosRecebimento)
        }
    );
}