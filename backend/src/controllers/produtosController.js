import {
    listarProdutos as listarProdutosData,
    buscarProdutoPorId as buscarProdutoPorIdData,
    buscarProdutoPorCodigoBarras as buscarProdutoPorCodigoBarrasData,
    cadastrarProduto as cadastrarProdutoData,
    atualizarProduto as atualizarProdutoData,
    deletarProduto as deletarProdutoData
} from "../data/produtosData.js";

import {
    validarIdProduto,
    validarDadosProduto,
    validarDadosProdutoCompleto
} from "../validators/produtosValidator.js";

import {
    copiarImagemSi5ParaStorage,
    enviarImagemProdutoParaStorage,
    excluirImagemProdutoDoStorage
} from "../services/imagensProdutosService.js";

async function prepararImagemProduto(imagemUrl) {
    if (!imagemUrl) {
        return null;
    }

    try {
        const endereco = new URL(imagemUrl);

        if (endereco.hostname === "cdn3.si5.com.br") {
            return await copiarImagemSi5ParaStorage(imagemUrl);
        }

        return imagemUrl;
    } catch (error) {
        console.warn("URL de imagem inválida:", error.message);
        return null;
    }
}

async function tentarExcluirImagem(imagemUrl, contexto) {
    if (!imagemUrl) return;

    try {
        await excluirImagemProdutoDoStorage(imagemUrl);
    } catch (error) {
        console.error(
            `Não foi possível excluir a imagem do Storage (${contexto}):`,
            error.message
        );
    }
}

function normalizarDadosProduto(dados) {
    const dadosNormalizados = { ...dados };

    const camposTextoOpcionais = [
        "codigoBarras",
        "marca",
        "categoria",
        "imagemUrl"
    ];

    for (const campo of camposTextoOpcionais) {
        if (
            typeof dadosNormalizados[campo] === "string" &&
            dadosNormalizados[campo].trim() === ""
        ) {
            dadosNormalizados[campo] = null;
        }
    }

    const camposNumericos = [
        "precoCustoCentavos",
        "precoVendaCentavos",
        "quantidadeEstoque"
    ];

    for (const campo of camposNumericos) {
        const valor = dadosNormalizados[campo];

        if (typeof valor === "string") {
            if (valor.trim() === "") {
                dadosNormalizados[campo] = null;
                continue;
            }

            if (!/^\d+$/.test(valor.trim())) {
                continue;
            }

            dadosNormalizados[campo] = Number(valor);
        }
    }

    return dadosNormalizados;
}

export async function listarProdutos(req, res) {
    try {
        const produtos = await listarProdutosData();

        return res.status(200).json(produtos);
    } catch (error) {
        console.error("Erro ao listar produtos:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao consultar os produtos."
        });
    }
}

export async function buscarProdutoPorId(req, res) {
    const { id } = req.params;

    if (!validarIdProduto(id)) {
        return res.status(400).json({
            mensagem: "ID do produto inválido."
        });
    }

    try {
        const produto = await buscarProdutoPorIdData(Number(id));

        if (!produto) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json(produto);
    } catch (error) {
        console.error("Erro ao buscar produto por ID:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao consultar o produto."
        });
    }
}

export async function buscarProdutoPorCodigoBarras(req, res) {
    const { codigoBarras } = req.params;

    if (
        typeof codigoBarras !== "string" ||
        codigoBarras.trim() === ""
    ) {
        return res.status(400).json({
            mensagem: "Código de barras inválido."
        });
    }

    try {
        const produto = await buscarProdutoPorCodigoBarrasData(
            codigoBarras
        );

        if (!produto) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json(produto);
    } catch (error) {
        console.error("Erro ao buscar produto por código de barras:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao consultar o produto."
        });
    }
}

export async function cadastrarProduto(req, res) {
    const dados = normalizarDadosProduto(req.body);

    if (!validarDadosProduto(dados)) {
        return res.status(400).json({
            mensagem: "Dados do produto inválidos."
        });
    }

    let imagemNovaParaLimpar = null;

    try {
        let imagemUrl = null;

        if (req.file) {
            imagemUrl = await enviarImagemProdutoParaStorage(req.file);
            imagemNovaParaLimpar = imagemUrl;
        } else {
            imagemUrl = await prepararImagemProduto(dados.imagemUrl);

            if (imagemUrl) {
                imagemNovaParaLimpar = imagemUrl;
            }
        }

        const dadosProduto = {
            ...dados,
            imagemUrl
        };

        const produto = await cadastrarProdutoData(dadosProduto);

        imagemNovaParaLimpar = null;

        return res.status(201).json(produto);
    } catch (error) {
        console.error("Erro ao cadastrar produto:", error);

        await tentarExcluirImagem(
            imagemNovaParaLimpar,
            "falha no cadastro"
        );

        return res.status(500).json({
            mensagem: "Erro interno ao cadastrar o produto."
        });
    }
}

export async function atualizarProduto(req, res) {
    const { id } = req.params;

    if (!validarIdProduto(id)) {
        return res.status(400).json({
            mensagem: "ID do produto inválido."
        });
    }

    const {
        removerImagem,
        ...dadosRecebidos
    } = req.body;

    const dados = normalizarDadosProduto(dadosRecebidos);

    if (!validarDadosProdutoCompleto(dados)) {
        return res.status(400).json({
            mensagem: "Dados do produto inválidos."
        });
    }

    let imagemNovaParaLimpar = null;

    try {
        const produtoAtual = await buscarProdutoPorIdData(Number(id));

        if (!produtoAtual) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        let imagemUrl = produtoAtual.imagemUrl;

        if (req.file) {
            imagemUrl = await enviarImagemProdutoParaStorage(req.file);
            imagemNovaParaLimpar = imagemUrl;
        } else if (removerImagem === "true") {
            imagemUrl = null;
        } else if (dados.imagemUrl) {
            const imagemPreparada = await prepararImagemProduto(
                dados.imagemUrl
            );

            if (imagemPreparada) {
                imagemUrl = imagemPreparada;

                if (imagemUrl !== produtoAtual.imagemUrl) {
                    imagemNovaParaLimpar = imagemUrl;
                }
            }
        }

        const dadosProduto = {
            ...dados,
            imagemUrl
        };

        const produto = await atualizarProdutoData(
            Number(id),
            dadosProduto
        );

        imagemNovaParaLimpar = null;

        if (produtoAtual.imagemUrl !== imagemUrl) {
            await tentarExcluirImagem(
                produtoAtual.imagemUrl,
                "substituição ou remoção"
            );
        }

        return res.status(200).json(produto);
    } catch (error) {
        console.error("Erro ao atualizar produto:", error);

        await tentarExcluirImagem(
            imagemNovaParaLimpar,
            "falha na atualização"
        );

        return res.status(500).json({
            mensagem: "Erro interno ao atualizar o produto."
        });
    }
}

export async function deletarProduto(req, res) {
    const { id } = req.params;

    if (!validarIdProduto(id)) {
        return res.status(400).json({
            mensagem: "ID do produto inválido."
        });
    }

    try {
        const produtoAtual = await buscarProdutoPorIdData(Number(id));

        if (!produtoAtual) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        const produto = await deletarProdutoData(Number(id));

        if (!produto) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        await tentarExcluirImagem(
            produtoAtual.imagemUrl,
            "exclusão do produto"
        );

        return res.status(204).send();
    } catch (error) {
        console.error("Erro ao deletar produto:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao excluir o produto."
        });
    }
}
