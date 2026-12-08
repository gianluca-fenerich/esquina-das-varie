
import {
    registrarDevolucao as registrarDevolucaoData,
    registrarReembolsoDevolucao as registrarReembolsoDevolucaoData,
    consultarVendaParaDevolucao as consultarVendaParaDevolucaoData
} from "../data/devolucoesData.js";

import {
    validarIdPositivo,
    validarDadosDevolucao,
    validarDadosReembolso
} from "../validators/devolucoesValidator.js";

function tratarErroDevolucao(res, error, operacao) {
    console.error(`Erro ao ${operacao}:`, error);

    const codigosErroValidacao = [
        "P0001",
        "23503",
        "23505",
        "23514"
    ];

    if (codigosErroValidacao.includes(error?.code)) {
        return res.status(400).json({
            mensagem: error.message
        });
    }

    return res.status(500).json({
        mensagem: `Erro interno ao ${operacao}.`
    });
}

export async function consultarVendaParaDevolucao(req, res) {
    const { vendaId } = req.params;

    if (!validarIdPositivo(vendaId)) {
        return res.status(400).json({
            mensagem: "O ID da venda é inválido."
        });
    }

    try {
        const venda = await consultarVendaParaDevolucaoData(
            Number(vendaId)
        );

        if (!venda) {
            return res.status(404).json({
                mensagem: "Venda não encontrada."
            });
        }

        return res.status(200).json(venda);
    } catch (error) {
        return tratarErroDevolucao(
            res,
            error,
            "consultar a venda para devolução"
        );
    }
}

export async function registrarDevolucao(req, res) {
    const dados = req.body;

    if (!validarDadosDevolucao(dados)) {
        return res.status(400).json({
            mensagem: "Os dados da devolução são inválidos."
        });
    }

    try {
        const devolucao = await registrarDevolucaoData(dados);

        return res.status(201).json(devolucao);
    } catch (error) {
        return tratarErroDevolucao(
            res,
            error,
            "registrar a devolução"
        );
    }
}

export async function registrarReembolsoDevolucao(req, res) {
    const { id } = req.params;
    const dados = req.body;

    if (!validarIdPositivo(id)) {
        return res.status(400).json({
            mensagem: "O ID da devolução é inválido."
        });
    }

    if (!validarDadosReembolso(dados)) {
        return res.status(400).json({
            mensagem: "Os dados do reembolso são inválidos."
        });
    }

    try {
        const reembolso = await registrarReembolsoDevolucaoData(
            Number(id),
            dados
        );

        return res.status(201).json(reembolso);
    } catch (error) {
        return tratarErroDevolucao(
            res,
            error,
            "registrar o reembolso"
        );
    }
}
