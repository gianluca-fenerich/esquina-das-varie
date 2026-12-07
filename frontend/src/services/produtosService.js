import {
    API_URL,
    requisitarDados
} from "./apiService";


function prepararFormData(dadosProduto, imagemArquivo, removerImagem = false) {
    const formData = new FormData();

    for (const [campo, valor] of Object.entries(dadosProduto)) {
        if (valor !== undefined) {
            formData.append(
                campo,
                valor === null ? "" : String(valor)
            );
        }
    }

    if (imagemArquivo) {
        formData.append("imagem", imagemArquivo);
    }

    if (removerImagem) {
        formData.append("removerImagem", "true");
    }

    return formData;
}


export async function listarProdutos() {
    return requisitarDados(
        `${API_URL}/produtos`,
        "Erro ao listar produtos."
    );
}

export async function buscarProdutoPorCodigoBarras(codigoBarras) {
    return requisitarDados(
        `${API_URL}/produtos/codigo-barras/${encodeURIComponent(codigoBarras)}`,
        "Erro ao buscar produto."
    );
}

export async function consultarProdutoExterno(codigoBarras) {
    return requisitarDados(
        `${API_URL}/consulta-externa/produtos/${encodeURIComponent(codigoBarras)}`,
        "Erro ao consultar produto na SI5."
    );
}

export async function cadastrarProduto(dadosProduto, imagemArquivo = null) {
    return requisitarDados(
        `${API_URL}/produtos`,
        "Erro ao cadastrar produto.",
        {
            method: "POST",
            body: prepararFormData(dadosProduto, imagemArquivo)
        }
    );
}

export async function atualizarProduto(
    id,
    dadosProduto,
    imagemArquivo = null,
    removerImagem = false
) {
    return requisitarDados(
        `${API_URL}/produtos/${encodeURIComponent(id)}`,
        "Erro ao atualizar produto.",
        {
            method: "PUT",
            body: prepararFormData(
                dadosProduto,
                imagemArquivo,
                removerImagem
            )
        }
    );
}

export async function excluirProduto(id) {
    return requisitarDados(
        `${API_URL}/produtos/${encodeURIComponent(id)}`,
        "Erro ao excluir produto.",
        {
            method: "DELETE"
        }
    );
}
