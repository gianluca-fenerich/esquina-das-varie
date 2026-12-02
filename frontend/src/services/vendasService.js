import {
    API_URL,
    requisitarDados
} from "./apiService";

export async function finalizarVenda(dadosVenda) {
    return requisitarDados(
        `${API_URL}/vendas`,
        "Erro ao finalizar venda.",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosVenda)
        }
    );
}

export async function listarVendasPorData(data) {
    return requisitarDados(
        `${API_URL}/vendas?data=${encodeURIComponent(data)}`,
        "Erro ao consultar histórico de vendas."
    );
}