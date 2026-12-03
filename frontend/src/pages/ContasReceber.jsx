import { useEffect, useState } from "react";

import {
    listarContasReceber,
    registrarRecebimento
} from "../services/contasReceberService";

const FORMAS_PAGAMENTO = [
    { valor: "dinheiro", texto: "Dinheiro" },
    { valor: "pix", texto: "Pix" },
    { valor: "cartao", texto: "Cartão" }
];

const SITUACOES = {
    pendente: "Pendente",
    parcial: "Parcial",
    vencida: "Vencida",
    paga: "Paga"
};

function formatarMoeda(valorCentavos) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(valorCentavos / 100);
}

function formatarData(data) {
    if (!data) {
        return "-";
    }

    const [ano, mes, dia] = data.split("-");

    return `${dia}/${mes}/${ano}`;
}

function formatarDataVenda(data) {
    if (!data) {
        return "-";
    }

    return new Date(data).toLocaleDateString("pt-BR");
}

function obterFormularioInicial() {
    return {
        valorCentavos: "",
        formaPagamento: "dinheiro"
    };
}

function obterEstiloSituacao(situacao) {
    switch (situacao) {
        case "paga":
            return "bg-green-50 text-green-700";

        case "vencida":
            return "bg-red-50 text-red-700";

        case "parcial":
            return "bg-amber-50 text-amber-700";

        default:
            return "bg-slate-100 text-slate-600";
    }
}

function ContasReceber() {
    const [contas, setContas] = useState([]);
    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    const [contaSelecionadaId, setContaSelecionadaId] = useState(null);
    const [contaEmProcessamento, setContaEmProcessamento] = useState(null);

    const [formularios, setFormularios] = useState({});
    const [filtroSituacao, setFiltroSituacao] = useState("abertas");

    async function carregarContas() {
        setErro("");

        try {
            const dados = await listarContasReceber();

            setContas(dados);

            setContaSelecionadaId((idAtual) => {
                if (dados.some((conta) => conta.id === idAtual)) {
                    return idAtual;
                }

                const primeiraAberta = dados.find(
                    (conta) => conta.saldoCentavos > 0
                );

                return primeiraAberta?.id ?? dados[0]?.id ?? null;
            });
        } catch (error) {
            setErro(error.message || "Erro ao carregar contas a receber.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarContas();
    }, []);

    function atualizarFormulario(contaId, campo, valor) {
        setFormularios((formulariosAtuais) => ({
            ...formulariosAtuais,
            [contaId]: {
                ...obterFormularioInicial(),
                ...formulariosAtuais[contaId],
                [campo]: valor
            }
        }));
    }

    async function handleRegistrarRecebimento(event, conta) {
        event.preventDefault();

        setErro("");
        setMensagem("");

        const formulario = formularios[conta.id] || obterFormularioInicial();

        const valor = Number(formulario.valorCentavos);

        if (!Number.isFinite(valor) || valor <= 0) {
            setErro("Informe um valor de recebimento válido.");
            return;
        }

        const valorEmCentavos = Math.round(valor * 100);

        if (valorEmCentavos > conta.saldoCentavos) {
            setErro("O valor informado é maior que o saldo pendente.");
            return;
        }

        setContaEmProcessamento(conta.id);

        try {
            await registrarRecebimento(conta.id, {
                valorCentavos: valorEmCentavos,
                formaPagamento: formulario.formaPagamento
            });

            setMensagem("Recebimento registrado com sucesso.");

            setFormularios((formulariosAtuais) => ({
                ...formulariosAtuais,
                [conta.id]: obterFormularioInicial()
            }));

            await carregarContas();
        } catch (error) {
            setErro(error.message || "Não foi possível registrar o recebimento.");
        } finally {
            setContaEmProcessamento(null);
        }
    }

    const contaSelecionada = contas.find(
        (conta) => conta.id === contaSelecionadaId
    );

    const contasAbertas = contas.filter(
        (conta) => conta.saldoCentavos > 0
    );

    const totalPendenteCentavos = contasAbertas.reduce(
        (total, conta) => total + conta.saldoCentavos,
        0
    );

    const totalRecebidoCentavos = contas.reduce(
        (total, conta) => total + conta.totalRecebidoCentavos,
        0
    );

    const contasFiltradas = contas.filter((conta) => {
        if (filtroSituacao === "abertas") {
            return conta.saldoCentavos > 0;
        }

        if (filtroSituacao === "todas") {
            return true;
        }

        return conta.situacao === filtroSituacao;
    });

    if (carregando) {
        return (
            <main className="mt-6 flex min-h-64 items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#DCDCDC] border-t-[#EB1300]" />

                    <p className="text-sm font-medium text-gray-500">
                        Carregando contas a receber...
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="mt-6 space-y-5 text-[#292524]">

            {/* Resumo financeiro */}
            <section className="flex flex-wrap items-center justify-between gap-5 border-b border-[#DCDCDC] pb-5">

                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        Controle financeiro
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-[#3B211B]">
                        Recebimentos
                    </h2>
                </div>

                <div className="flex flex-wrap items-center gap-6">

                    <div>
                        <p className="text-xs font-semibold text-gray-500">
                            Contas em aberto
                        </p>

                        <p className="mt-1 text-xl font-bold tabular-nums">
                            {contasAbertas.length}
                        </p>
                    </div>

                    <div className="h-10 w-px bg-[#DCDCDC]" />

                    <div>
                        <p className="text-xs font-semibold text-gray-500">
                            Total pendente
                        </p>

                        <p className="mt-1 text-xl font-bold tabular-nums text-[#EB1300]">
                            {formatarMoeda(totalPendenteCentavos)}
                        </p>
                    </div>

                    <div className="h-10 w-px bg-[#DCDCDC]" />

                    <div>
                        <p className="text-xs font-semibold text-gray-500">
                            Total recebido
                        </p>

                        <p className="mt-1 text-xl font-bold tabular-nums text-green-700">
                            {formatarMoeda(totalRecebidoCentavos)}
                        </p>
                    </div>

                </div>
            </section>

            {/* Mensagens */}
            {erro && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {erro}
                </p>
            )}

            {mensagem && (
                <p
                    role="status"
                    className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                >
                    {mensagem}
                </p>
            )}

            {/* Área principal */}
            <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(320px,1fr)_minmax(360px,1.15fr)]">

                {/* Lista de contas */}
                <div className="overflow-hidden rounded-xl border border-[#E7E5E4] bg-white shadow-sm">

                    <div className="border-b border-[#E7E5E4] px-5 py-4">

                        <div className="flex items-center justify-between gap-3">

                            <div>
                                <h3 className="font-bold text-[#3B211B]">
                                    Contas cadastradas
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                    Selecione uma conta para consultar
                                </p>
                            </div>

                            <span className="rounded-full bg-[#FFF3EF] px-3 py-1 text-xs font-bold text-[#EB1300]">
                                {contasFiltradas.length}
                            </span>

                        </div>

                        {/* Filtros */}
                        <div className="mt-4 flex flex-wrap gap-2">

                            {[
                                { valor: "abertas", texto: "Em aberto" },
                                { valor: "vencida", texto: "Vencidas" },
                                { valor: "parcial", texto: "Parciais" },
                                { valor: "paga", texto: "Pagas" },
                                { valor: "todas", texto: "Todas" }
                            ].map((filtro) => {
                                const ativo = filtroSituacao === filtro.valor;

                                return (
                                    <button
                                        key={filtro.valor}
                                        type="button"
                                        onClick={() => setFiltroSituacao(filtro.valor)}
                                        className={`
                                            rounded-lg px-3 py-2 text-xs font-semibold transition
                                            ${
                                                ativo
                                                    ? "bg-[#EB1300] text-white"
                                                    : "bg-[#F5F5F4] text-gray-600 hover:bg-[#FFF3EF] hover:text-[#EB1300]"
                                            }
                                        `}
                                    >
                                        {filtro.texto}
                                    </button>
                                );
                            })}

                        </div>

                    </div>

                    {/* Itens da lista */}
                    <div className="max-h-[620px] divide-y divide-[#F0EFED] overflow-y-auto">

                        {contasFiltradas.length === 0 ? (
                            <div className="px-5 py-10 text-center">

                                <p className="text-sm font-semibold text-gray-600">
                                    Nenhuma conta encontrada
                                </p>

                                <p className="mt-2 text-xs text-gray-400">
                                    Não existem contas nesta categoria.
                                </p>

                            </div>
                        ) : (
                            contasFiltradas.map((conta) => {
                                const selecionada =
                                    conta.id === contaSelecionadaId;

                                return (
                                    <button
                                        key={conta.id}
                                        type="button"
                                        onClick={() => {
                                            setContaSelecionadaId(conta.id);
                                            setErro("");
                                            setMensagem("");
                                        }}
                                        aria-pressed={selecionada}
                                        className={`
                                            w-full border-l-4 px-5 py-4 text-left transition
                                            ${
                                                selecionada
                                                    ? "border-[#EB1300] bg-[#FFF3EF]"
                                                    : "border-transparent hover:bg-[#FAF9F7]"
                                            }
                                        `}
                                    >
                                        <div className="flex items-start justify-between gap-3">

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-[#3B211B]">
                                                    {conta.clienteNome}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    Venda #{conta.vendaId ?? conta.id}
                                                    {" · "}
                                                    Venc. {formatarData(conta.dataVencimento)}
                                                </p>
                                            </div>

                                            <span
                                                className={`
                                                    shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold
                                                    ${obterEstiloSituacao(conta.situacao)}
                                                `}
                                            >
                                                {SITUACOES[conta.situacao] || conta.situacao}
                                            </span>

                                        </div>

                                        <div className="mt-3 flex items-center justify-between gap-3">

                                            <p className="text-xs text-gray-500">
                                                Saldo pendente
                                            </p>

                                            <p className="text-sm font-bold tabular-nums text-[#EB1300]">
                                                {formatarMoeda(conta.saldoCentavos)}
                                            </p>

                                        </div>

                                    </button>
                                );
                            })
                        )}

                    </div>

                </div>

                {/* Detalhes e recebimento */}
                <div className="overflow-hidden rounded-xl border border-[#E7E5E4] bg-white shadow-sm">

                    <div className="border-b border-[#E7E5E4] px-5 py-4">

                        <h3 className="font-bold text-[#3B211B]">
                            Detalhes da conta
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Consulte a dívida e registre pagamentos
                        </p>

                    </div>

                    {!contaSelecionada ? (
                        <div className="px-5 py-12 text-center">

                            <p className="text-sm font-semibold text-gray-600">
                                Nenhuma conta selecionada
                            </p>

                            <p className="mt-2 text-xs text-gray-400">
                                Selecione uma conta na lista para visualizar os detalhes.
                            </p>

                        </div>
                    ) : (
                        <div className="p-5">

                            {/* Identificação */}
                            <div className="flex flex-wrap items-start justify-between gap-3">

                                <div>
                                    <p className="text-lg font-bold text-[#3B211B]">
                                        {contaSelecionada.clienteNome}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Venda #{contaSelecionada.vendaId ?? contaSelecionada.id}
                                    </p>
                                </div>

                                <span
                                    className={`
                                        rounded-lg px-3 py-2 text-xs font-bold
                                        ${obterEstiloSituacao(contaSelecionada.situacao)}
                                    `}
                                >
                                    {SITUACOES[contaSelecionada.situacao] ||
                                        contaSelecionada.situacao}
                                </span>

                            </div>

                            {/* Informações financeiras */}
                            <div className="mt-6 grid grid-cols-2 gap-4">

                                <div className="rounded-lg bg-[#F8F7F5] p-4">
                                    <p className="text-xs font-semibold text-gray-500">
                                        Valor original
                                    </p>

                                    <p className="mt-2 text-base font-bold tabular-nums text-[#3B211B]">
                                        {formatarMoeda(
                                            contaSelecionada.valorOriginalCentavos
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-[#F8F7F5] p-4">
                                    <p className="text-xs font-semibold text-gray-500">
                                        Total recebido
                                    </p>

                                    <p className="mt-2 text-base font-bold tabular-nums text-green-700">
                                        {formatarMoeda(
                                            contaSelecionada.totalRecebidoCentavos
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-[#FFF3EF] p-4">
                                    <p className="text-xs font-semibold text-gray-500">
                                        Saldo pendente
                                    </p>

                                    <p className="mt-2 text-lg font-extrabold tabular-nums text-[#EB1300]">
                                        {formatarMoeda(
                                            contaSelecionada.saldoCentavos
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-[#F8F7F5] p-4">
                                    <p className="text-xs font-semibold text-gray-500">
                                        Vencimento
                                    </p>

                                    <p className="mt-2 text-base font-bold text-[#3B211B]">
                                        {formatarData(
                                            contaSelecionada.dataVencimento
                                        )}
                                    </p>
                                </div>

                            </div>

                            {/* Recebimento */}
                            <div className="mt-7 border-t border-[#E7E5E4] pt-5">

                                <h4 className="font-bold text-[#3B211B]">
                                    Registrar recebimento
                                </h4>

                                <p className="mt-1 text-xs text-gray-500">
                                    Informe o valor recebido e a forma de pagamento.
                                </p>

                                {contaSelecionada.saldoCentavos === 0 ? (
                                    <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4">

                                        <p className="text-sm font-bold text-green-700">
                                            Conta quitada
                                        </p>

                                        <p className="mt-1 text-xs text-green-600">
                                            Não existe saldo pendente para esta conta.
                                        </p>

                                    </div>
                                ) : (
                                    <form
                                        className="mt-5 space-y-4"
                                        onSubmit={(event) =>
                                            handleRegistrarRecebimento(
                                                event,
                                                contaSelecionada
                                            )
                                        }
                                    >

                                        <div>
                                            <label
                                                htmlFor="valorRecebimento"
                                                className="mb-2 block text-xs font-bold text-gray-600"
                                            >
                                                Valor do recebimento (R$)
                                            </label>

                                            <input
                                                id="valorRecebimento"
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                max={contaSelecionada.saldoCentavos / 100}
                                                placeholder="Ex.: 50,00"
                                                value={
                                                    (formularios[contaSelecionada.id] ||
                                                        obterFormularioInicial()
                                                    ).valorCentavos
                                                }
                                                onChange={(event) =>
                                                    atualizarFormulario(
                                                        contaSelecionada.id,
                                                        "valorCentavos",
                                                        event.target.value
                                                    )
                                                }
                                                required
                                                className="w-full rounded-lg border border-[#DCDCDC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#EB1300] focus:ring-2 focus:ring-[#EB1300]/10"
                                            />

                                            <p className="mt-2 text-xs text-gray-400">
                                                Saldo máximo: {formatarMoeda(
                                                    contaSelecionada.saldoCentavos
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="formaRecebimento"
                                                className="mb-2 block text-xs font-bold text-gray-600"
                                            >
                                                Forma de pagamento
                                            </label>

                                            <select
                                                id="formaRecebimento"
                                                value={
                                                    (formularios[contaSelecionada.id] ||
                                                        obterFormularioInicial()
                                                    ).formaPagamento
                                                }
                                                onChange={(event) =>
                                                    atualizarFormulario(
                                                        contaSelecionada.id,
                                                        "formaPagamento",
                                                        event.target.value
                                                    )
                                                }
                                                className="w-full rounded-lg border border-[#DCDCDC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#EB1300] focus:ring-2 focus:ring-[#EB1300]/10"
                                            >
                                                {FORMAS_PAGAMENTO.map((forma) => (
                                                    <option
                                                        key={forma.valor}
                                                        value={forma.valor}
                                                    >
                                                        {forma.texto}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={
                                                contaEmProcessamento ===
                                                contaSelecionada.id
                                            }
                                            className="w-full rounded-lg bg-[#EB1300] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#C91000] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {contaEmProcessamento ===
                                            contaSelecionada.id
                                                ? "Registrando recebimento..."
                                                : "Registrar recebimento"}
                                        </button>

                                    </form>
                                )}

                            </div>

                        </div>
                    )}

                </div>

            </section>

        </main>
    );
}

export default ContasReceber;
