import { useState } from "react";

import {
    consultarVendaParaDevolucao,
    registrarDevolucao,
    registrarReembolsoDevolucao
} from "../services/devolucoesService.js";

function formatarMoeda(valorCentavos = 0) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(Number(valorCentavos) / 100);
}

function formatarData(data) {
    if (!data) return "Data não disponível";

    return new Date(data).toLocaleString("pt-BR");
}

function formatarFormaPagamento(forma) {
    const formas = {
        dinheiro: "Dinheiro",
        pix: "Pix",
        cartao: "Cartão",
        prazo: "Venda a prazo"
    };

    return formas[forma] ?? forma;
}

function converterParaCentavos(valor) {
    const texto = String(valor).trim().replace(",", ".");

    if (!/^\d+(\.\d{1,2})?$/.test(texto)) {
        return null;
    }

    const numero = Number(texto);

    if (!Number.isFinite(numero) || numero <= 0) {
        return null;
    }

    const centavos = Math.round(numero * 100);

    return Number.isSafeInteger(centavos) && centavos > 0
        ? centavos
        : null;
}

function DevolucoesProdutos() {
    const [vendaId, setVendaId] = useState("");
    const [venda, setVenda] = useState(null);

    const [quantidades, setQuantidades] = useState({});
    const [observacao, setObservacao] = useState("");

    const [valorReembolso, setValorReembolso] = useState({});
    const [formaReembolso, setFormaReembolso] = useState({});

    const [carregandoConsulta, setCarregandoConsulta] = useState(false);
    const [carregandoOperacao, setCarregandoOperacao] = useState(false);

    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    async function consultarVenda(id = vendaId) {
        const idNumerico = Number(id);

        if (
            !String(id).trim() ||
            !Number.isSafeInteger(idNumerico) ||
            idNumerico <= 0
        ) {
            setErro("Informe um ID de venda válido.");
            setVenda(null);
            return;
        }

        setCarregandoConsulta(true);
        setErro("");
        setMensagem("");

        try {
            const dados = await consultarVendaParaDevolucao(idNumerico);

            setVenda(dados);

            setQuantidades({});
            setObservacao("");
            setValorReembolso({});
            setFormaReembolso({});

        } catch (error) {
            setVenda(null);
            setErro(error.message || "Não foi possível consultar a venda.");
        } finally {
            setCarregandoConsulta(false);
        }
    }

    function atualizarQuantidade(itemId, valor) {
        setQuantidades((estadoAtual) => ({
            ...estadoAtual,
            [itemId]: valor
        }));
    }

    function calcularTotalDevolucao() {
        if (!venda) return 0;

        return venda.itens.reduce((total, item) => {
            const quantidade = Number(quantidades[item.id] || 0);

            return total +
                quantidade * item.precoUnitarioCentavos;
        }, 0);
    }

    async function enviarDevolucao(event) {
        event.preventDefault();

        if (!venda) return;

        const itensSelecionados = venda.itens
            .filter((item) => Number(quantidades[item.id]) > 0)
            .map((item) => ({
                vendaItemId: item.id,
                quantidade: Number(quantidades[item.id])
            }));

        if (itensSelecionados.length === 0) {
            setErro("Selecione pelo menos um item para devolver.");
            return;
        }

        for (const item of itensSelecionados) {
            const itemOriginal = venda.itens.find(
                (produto) => produto.id === item.vendaItemId
            );

            if (
                !itemOriginal ||
                !Number.isSafeInteger(item.quantidade) ||
                item.quantidade <= 0 ||
                item.quantidade > itemOriginal.quantidadeDisponivel
            ) {
                setErro("Verifique as quantidades informadas.");
                return;
            }
        }

        setCarregandoOperacao(true);
        setErro("");
        setMensagem("");

        try {
            await registrarDevolucao({
                vendaId: venda.id,
                itens: itensSelecionados,
                observacao: observacao.trim() || null
            });

            setMensagem("Devolução registrada com sucesso.");

            setQuantidades({});
            setObservacao("");

            await consultarVenda(venda.id);

        } catch (error) {
            setErro(error.message || "Não foi possível registrar a devolução.");
        } finally {
            setCarregandoOperacao(false);
        }
    }

    async function enviarReembolso(devolucao) {
        const valorInformado = valorReembolso[devolucao.id] ?? "";

        const valorCentavos = converterParaCentavos(valorInformado);

        const formaPagamento =
            formaReembolso[devolucao.id] || "dinheiro";

        if (valorCentavos === null) {
            setErro("Informe um valor de reembolso válido.");
            return;
        }

        if (valorCentavos > devolucao.valorPendenteReembolsoCentavos) {
            setErro(
                "O valor informado é maior que o reembolso pendente."
            );
            return;
        }

        setCarregandoOperacao(true);
        setErro("");
        setMensagem("");

        try {
            await registrarReembolsoDevolucao(devolucao.id, {
                valorCentavos,
                formaPagamento
            });

            setMensagem("Reembolso registrado com sucesso.");

            setValorReembolso((estadoAtual) => ({
                ...estadoAtual,
                [devolucao.id]: ""
            }));

            await consultarVenda(venda.id);

        } catch (error) {
            setErro(error.message || "Não foi possível registrar o reembolso.");
        } finally {
            setCarregandoOperacao(false);
        }
    }

    return (
        <section className="space-y-6">
            <header>
                <h2 className="text-xl font-bold text-[#3B211B]">
                    Devoluções e reembolsos
                </h2>

                <p className="mt-1 text-sm text-stone-600">
                    Consulte uma venda para verificar os itens disponíveis
                    para devolução e acompanhar os reembolsos.
                </p>
            </header>

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    consultarVenda();
                }}
                className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
            >
                <label
                    htmlFor="vendaId"
                    className="mb-2 block text-sm font-semibold text-stone-700"
                >
                    ID da venda
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        id="vendaId"
                        type="number"
                        min="1"
                        step="1"
                        value={vendaId}
                        onChange={(event) => setVendaId(event.target.value)}
                        placeholder="Informe o ID da venda"
                        className="min-w-0 flex-1 rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-[#EB1300] focus:ring-2 focus:ring-red-100"
                    />

                    <button
                        type="submit"
                        disabled={carregandoConsulta || carregandoOperacao}
                        className="rounded-lg bg-[#EB1300] px-6 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {carregandoConsulta ? "Consultando..." : "Consultar venda"}
                    </button>
                </div>
            </form>

            {erro && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {erro}
                </div>
            )}

            {mensagem && (
                <div
                    role="status"
                    className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                >
                    {mensagem}
                </div>
            )}

            {venda && (
                <>
                    <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                        <h3 className="mb-4 text-lg font-bold text-[#3B211B]">
                            Dados da venda #{venda.id}
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <p className="text-xs font-medium text-stone-500">
                                    Data da venda
                                </p>
                                <p className="mt-1 font-semibold text-stone-800">
                                    {formatarData(venda.dataVenda)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-stone-500">
                                    Forma de pagamento
                                </p>
                                <p className="mt-1 font-semibold text-stone-800">
                                    {formatarFormaPagamento(venda.formaPagamento)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-stone-500">
                                    Valor original
                                </p>
                                <p className="mt-1 font-semibold text-stone-800">
                                    {formatarMoeda(venda.totalCentavos)}
                                </p>
                            </div>
                        </div>
                    </section>

                    <form
                        onSubmit={enviarDevolucao}
                        className="space-y-5 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
                    >
                        <div>
                            <h3 className="text-lg font-bold text-[#3B211B]">
                                Registrar devolução
                            </h3>

                            <p className="mt-1 text-sm text-stone-600">
                                Informe a quantidade de cada produto que será
                                devolvida. Utilize zero para manter o item.
                            </p>
                        </div>

                        {venda.itens.length === 0 ? (
                            <p className="rounded-lg bg-stone-50 p-4 text-sm text-stone-600">
                                Esta venda não possui itens registrados.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {venda.itens.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col gap-3 rounded-lg border border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-stone-800">
                                                {item.nome}
                                            </p>

                                            <p className="mt-1 text-sm text-stone-500">
                                                Preço unitário:{" "}
                                                {formatarMoeda(item.precoUnitarioCentavos)}
                                            </p>

                                            <p className="text-sm text-stone-500">
                                                Vendidos: {item.quantidadeVendida}
                                                {" · "}
                                                Devolvidos: {item.quantidadeDevolvida}
                                                {" · "}
                                                Disponíveis: {item.quantidadeDisponivel}
                                            </p>
                                        </div>

                                        <div className="w-full sm:w-32">
                                            <label
                                                htmlFor={`quantidade-${item.id}`}
                                                className="mb-1 block text-xs font-semibold text-stone-600"
                                            >
                                                Quantidade
                                            </label>

                                            <input
                                                id={`quantidade-${item.id}`}
                                                type="number"
                                                min="0"
                                                max={item.quantidadeDisponivel}
                                                step="1"
                                                value={quantidades[item.id] ?? "0"}
                                                disabled={
                                                    item.quantidadeDisponivel <= 0 ||
                                                    carregandoOperacao
                                                }
                                                onChange={(event) =>
                                                    atualizarQuantidade(
                                                        item.id,
                                                        event.target.value
                                                    )
                                                }
                                                className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-[#EB1300] disabled:bg-stone-100"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="observacaoDevolucao"
                                className="mb-2 block text-sm font-semibold text-stone-700"
                            >
                                Observação (opcional)
                            </label>

                            <textarea
                                id="observacaoDevolucao"
                                maxLength={1000}
                                rows={3}
                                value={observacao}
                                onChange={(event) =>
                                    setObservacao(event.target.value)
                                }
                                placeholder="Descreva o motivo da devolução, se necessário."
                                disabled={carregandoOperacao}
                                className="w-full resize-y rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-[#EB1300] disabled:bg-stone-100"
                            />
                        </div>

                        <div className="flex flex-col gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-stone-500">
                                    Total estimado da devolução
                                </p>

                                <p className="text-xl font-bold text-[#3B211B]">
                                    {formatarMoeda(calcularTotalDevolucao())}
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    carregandoOperacao ||
                                    venda.itens.every(
                                        (item) => item.quantidadeDisponivel <= 0
                                    ) ||
                                    calcularTotalDevolucao() <= 0
                                }
                                className="rounded-lg bg-[#EB1300] px-6 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {carregandoOperacao
                                    ? "Processando..."
                                    : "Registrar devolução"}
                            </button>
                        </div>
                    </form>

                    <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                        <div>
                            <h3 className="text-lg font-bold text-[#3B211B]">
                                Histórico de devoluções
                            </h3>

                            <p className="mt-1 text-sm text-stone-600">
                                Consulte as devoluções e os reembolsos
                                registrados para esta venda.
                            </p>
                        </div>

                        {venda.devolucoes.length === 0 ? (
                            <p className="rounded-lg bg-stone-50 p-4 text-sm text-stone-600">
                                Nenhuma devolução registrada para esta venda.
                            </p>
                        ) : (
                            venda.devolucoes.map((devolucao) => (
                                <article
                                    key={devolucao.id}
                                    className="space-y-4 rounded-lg border border-stone-200 p-4"
                                >
                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <h4 className="font-bold text-stone-800">
                                                Devolução #{devolucao.id}
                                            </h4>

                                            <p className="text-sm text-stone-500">
                                                {formatarData(devolucao.criadoEm)}
                                            </p>
                                        </div>

                                        <div className="text-left sm:text-right">
                                            <p className="text-xs text-stone-500">
                                                Valor devolvido
                                            </p>
                                            <p className="font-bold text-[#3B211B]">
                                                {formatarMoeda(
                                                    devolucao.valorDevolvidoCentavos
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-sm font-semibold text-stone-700">
                                            Produtos devolvidos
                                        </p>

                                        <div className="space-y-2">
                                            {devolucao.itens.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex justify-between gap-3 text-sm"
                                                >
                                                    <span className="text-stone-600">
                                                        {item.nome} × {item.quantidade}
                                                    </span>

                                                    <span className="font-medium text-stone-800">
                                                        {formatarMoeda(item.subtotalCentavos)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {devolucao.observacao && (
                                        <p className="text-sm text-stone-600">
                                            <strong>Observação:</strong>{" "}
                                            {devolucao.observacao}
                                        </p>
                                    )}

                                    <div className="grid gap-3 rounded-lg bg-stone-50 p-3 sm:grid-cols-3">
                                        <div>
                                            <p className="text-xs text-stone-500">
                                                Reembolsado
                                            </p>
                                            <p className="font-semibold text-stone-800">
                                                {formatarMoeda(
                                                    devolucao.valorReembolsadoCentavos
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-stone-500">
                                                Pendente
                                            </p>
                                            <p className="font-semibold text-stone-800">
                                                {formatarMoeda(
                                                    devolucao.valorPendenteReembolsoCentavos
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-stone-500">
                                                Forma de reembolso
                                            </p>
                                            <p className="font-semibold text-stone-800">
                                                {devolucao.formaReembolso
                                                    ? formatarFormaPagamento(
                                                        devolucao.formaReembolso
                                                    )
                                                    : "Não informado"}
                                            </p>
                                        </div>
                                    </div>

                                    {devolucao.reembolsos.length > 0 && (
                                        <div>
                                            <p className="mb-2 text-sm font-semibold text-stone-700">
                                                Reembolsos realizados
                                            </p>

                                            <div className="space-y-2">
                                                {devolucao.reembolsos.map((reembolso) => (
                                                    <div
                                                        key={reembolso.id}
                                                        className="flex flex-col justify-between gap-1 text-sm sm:flex-row"
                                                    >
                                                        <span className="text-stone-600">
                                                            {formatarData(reembolso.dataReembolso)}
                                                            {" · "}
                                                            {formatarFormaPagamento(
                                                                reembolso.formaPagamento
                                                            )}
                                                        </span>

                                                        <span className="font-semibold text-stone-800">
                                                            {formatarMoeda(
                                                                reembolso.valorCentavos
                                                            )}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {devolucao.valorPendenteReembolsoCentavos > 0 && (
                                        <div className="space-y-3 border-t border-stone-200 pt-4">
                                            <h5 className="font-semibold text-stone-800">
                                                Registrar reembolso pendente
                                            </h5>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div>
                                                    <label
                                                        htmlFor={`valorReembolso-${devolucao.id}`}
                                                        className="mb-1 block text-sm font-medium text-stone-600"
                                                    >
                                                        Valor (R$)
                                                    </label>

                                                    <input
                                                        id={`valorReembolso-${devolucao.id}`}
                                                        type="text"
                                                        inputMode="decimal"
                                                        placeholder="0,00"
                                                        value={
                                                            valorReembolso[devolucao.id] ?? ""
                                                        }
                                                        disabled={carregandoOperacao}
                                                        onChange={(event) =>
                                                            setValorReembolso(
                                                                (estadoAtual) => ({
                                                                    ...estadoAtual,
                                                                    [devolucao.id]: event.target.value
                                                                })
                                                            )
                                                        }
                                                        className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-[#EB1300] disabled:bg-stone-100"
                                                    />

                                                    <p className="mt-1 text-xs text-stone-500">
                                                        Pendente:{" "}
                                                        {formatarMoeda(
                                                            devolucao.valorPendenteReembolsoCentavos
                                                        )}
                                                    </p>
                                                </div>

                                                <div>
                                                    <label
                                                        htmlFor={`formaReembolso-${devolucao.id}`}
                                                        className="mb-1 block text-sm font-medium text-stone-600"
                                                    >
                                                        Forma de pagamento
                                                    </label>

                                                    <select
                                                        id={`formaReembolso-${devolucao.id}`}
                                                        value={
                                                            formaReembolso[devolucao.id] ?? "dinheiro"
                                                        }
                                                        disabled={carregandoOperacao}
                                                        onChange={(event) =>
                                                            setFormaReembolso(
                                                                (estadoAtual) => ({
                                                                    ...estadoAtual,
                                                                    [devolucao.id]: event.target.value
                                                                })
                                                            )
                                                        }
                                                        className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-[#EB1300] disabled:bg-stone-100"
                                                    >
                                                        <option value="dinheiro">
                                                            Dinheiro
                                                        </option>
                                                        <option value="pix">
                                                            Pix
                                                        </option>
                                                        <option value="cartao">
                                                            Cartão
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={carregandoOperacao}
                                                onClick={() => enviarReembolso(devolucao)}
                                                className="rounded-lg bg-[#3B211B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#56352D] disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                Registrar reembolso
                                            </button>
                                        </div>
                                    )}
                                </article>
                            ))
                        )}
                    </section>
                </>
            )}
        </section>
    );
}

export default DevolucoesProdutos;
