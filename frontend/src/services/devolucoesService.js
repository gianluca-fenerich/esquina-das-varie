import { API_URL, requisitarDados } from "./apiService.js";

export async function consultarVendaParaDevolucao(vendaId) {
    return requisitarDados(
        `${API_URL}/devolucoes/venda/${encodeURIComponent(vendaId)}`,
        "Erro ao consultar venda para devolução."
    );
}

export async function registrarDevolucao(dadosDevolucao) {
    return requisitarDados(
        `${API_URL}/devolucoes`,
        "Erro ao registrar devolução.",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosDevolucao)
        }
    );
}

export async function registrarReembolsoDevolucao(
    devolucaoId,
    dadosReembolso
) {
    return requisitarDados(
        `${API_URL}/devolucoes/${encodeURIComponent(devolucaoId)}/reembolsos`,
        "Erro ao registrar reembolso.",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosReembolso)
        }
    );
}
