import { supabase } from "../config/supabaseClient.js";

export async function registrarDevolucao(dados) {
    const { data, error } = await supabase.rpc(
        "registrar_devolucao",
        {
            p_venda_id: dados.vendaId,
            p_itens: dados.itens,
            p_observacao: dados.observacao ?? null
        }
    );

    if (error) {
        throw error;
    }

    return data;
}

export async function registrarReembolsoDevolucao(
    devolucaoId,
    dados
) {
    const { data, error } = await supabase.rpc(
        "registrar_reembolso_devolucao",
        {
            p_devolucao_id: devolucaoId,
            p_valor_centavos: dados.valorCentavos,
            p_forma_pagamento: dados.formaPagamento
        }
    );

    if (error) {
        throw error;
    }

    return data;
}

export async function consultarVendaParaDevolucao(vendaId) {
    // Primeiro, consulta a venda e seus itens originais.
    const { data: venda, error: erroVenda } = await supabase
        .from("vendas")
        .select(`
            id,
            data_venda,
            forma_pagamento,
            total_centavos,
            cliente_id,
            vendas_itens (
                id,
                produto_id,
                nome_produto,
                preco_unitario_centavos,
                quantidade,
                subtotal_centavos
            )
        `)
        .eq("id", vendaId)
        .maybeSingle();

    if (erroVenda) {
        throw erroVenda;
    }

    if (!venda) {
        return null;
    }

    // Consulta todas as devoluções já registradas para essa venda.
    const { data: devolucoes, error: erroDevolucoes } =
        await supabase
            .from("devolucoes")
            .select(`
                id,
                venda_id,
                valor_devolvido_centavos,
                valor_reembolso_centavos,
                forma_reembolso,
                observacao,
                criado_em
            `)
            .eq("venda_id", vendaId)
            .order("criado_em", { ascending: false });

    if (erroDevolucoes) {
        throw erroDevolucoes;
    }

    const idsDevolucoes = devolucoes.map(
        (devolucao) => devolucao.id
    );

    let itensDevolvidos = [];
    let reembolsos = [];

    // Consulta os itens devolvidos, se houver devoluções.
    if (idsDevolucoes.length > 0) {
        const {
            data,
            error
        } = await supabase
            .from("devolucoes_itens")
            .select(`
                id,
                devolucao_id,
                venda_item_id,
                produto_id,
                nome_produto,
                quantidade,
                preco_unitario_centavos,
                custo_unitario_centavos,
                subtotal_centavos
            `)
            .in("devolucao_id", idsDevolucoes);

        if (error) {
            throw error;
        }

        itensDevolvidos = data;

        // Consulta os reembolsos vinculados às devoluções.
        const {
            data: dadosReembolsos,
            error: erroReembolsos
        } = await supabase
            .from("reembolsos_devolucoes")
            .select(`
                id,
                devolucao_id,
                valor_centavos,
                forma_pagamento,
                data_reembolso
            `)
            .in("devolucao_id", idsDevolucoes)
            .order("data_reembolso", { ascending: false });

        if (erroReembolsos) {
            throw erroReembolsos;
        }

        reembolsos = dadosReembolsos;
    }

    // Soma as quantidades devolvidas de cada item original.
    const quantidadesDevolvidas = {};

    for (const item of itensDevolvidos) {
        quantidadesDevolvidas[item.venda_item_id] =
            (quantidadesDevolvidas[item.venda_item_id] ?? 0) +
            item.quantidade;
    }

    const itensVenda = (venda.vendas_itens ?? []).map((item) => {
        const quantidadeDevolvida =
            quantidadesDevolvidas[item.id] ?? 0;

        return {
            id: item.id,
            produtoId: item.produto_id,
            nome: item.nome_produto,
            precoUnitarioCentavos:
                item.preco_unitario_centavos,
            quantidadeVendida: item.quantidade,
            quantidadeDevolvida,
            quantidadeDisponivel:
                item.quantidade - quantidadeDevolvida,
            subtotalCentavos: item.subtotal_centavos
        };
    });

    const devolucoesFormatadas = devolucoes.map((devolucao) => {
        const itens = itensDevolvidos
            .filter(
                (item) => item.devolucao_id === devolucao.id
            )
            .map((item) => ({
                id: item.id,
                vendaItemId: item.venda_item_id,
                produtoId: item.produto_id,
                nome: item.nome_produto,
                quantidade: item.quantidade,
                precoUnitarioCentavos:
                    item.preco_unitario_centavos,
                custoUnitarioCentavos:
                    item.custo_unitario_centavos,
                subtotalCentavos: item.subtotal_centavos
            }));

        const reembolsosDaDevolucao = reembolsos
            .filter(
                (reembolso) =>
                    reembolso.devolucao_id === devolucao.id
            )
            .map((reembolso) => ({
                id: reembolso.id,
                valorCentavos: reembolso.valor_centavos,
                formaPagamento: reembolso.forma_pagamento,
                dataReembolso: reembolso.data_reembolso
            }));

        const totalReembolsado =
            devolucao.valor_reembolso_centavos;

        return {
            id: devolucao.id,
            vendaId: devolucao.venda_id,
            valorDevolvidoCentavos:
                devolucao.valor_devolvido_centavos,
            valorReembolsadoCentavos: totalReembolsado,
            valorPendenteReembolsoCentavos: Math.max(
                0,
                devolucao.valor_devolvido_centavos -
                    totalReembolsado
            ),
            formaReembolso: devolucao.forma_reembolso,
            observacao: devolucao.observacao,
            criadoEm: devolucao.criado_em,
            itens,
            reembolsos: reembolsosDaDevolucao
        };
    });

    return {
        id: venda.id,
        dataVenda: venda.data_venda,
        formaPagamento: venda.forma_pagamento,
        totalCentavos: venda.total_centavos,
        clienteId: venda.cliente_id,
        itens: itensVenda,
        devolucoes: devolucoesFormatadas
    };
}
