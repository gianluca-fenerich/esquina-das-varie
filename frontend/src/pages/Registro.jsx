
import { useEffect, useState } from "react";

import { listarVendasPorData } from "../services/vendasService";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

const formatadorHorario = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
});

const formatadorMes = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric"
});

const formasPagamento = {
    dinheiro: "Dinheiro",
    pix: "Pix",
    cartao: "Cartão"
};

const diasSemana = [
    "Dom",
    "Seg",
    "Ter",
    "Qua",
    "Qui",
    "Sex",
    "Sáb"
];

function obterDataAtual() {
    const data = new Date();

    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function converterParaDataLocal(data) {
    const [ano, mes, dia] = data.split("-").map(Number);

    return new Date(ano, mes - 1, dia);
}

function formatarData(data) {
    return formatadorData.format(converterParaDataLocal(data));
}

function obterDataISO(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function Registro() {
    const [dataSelecionada, setDataSelecionada] = useState(obterDataAtual);

    const [mesExibido, setMesExibido] = useState(() => {
        const hoje = new Date();

        return new Date(
            hoje.getFullYear(),
            hoje.getMonth(),
            1
        );
    });

    const [vendas, setVendas] = useState([]);
    const [vendaSelecionadaId, setVendaSelecionadaId] = useState(null);

    const [isCarregando, setIsCarregando] = useState(true);
    const [mensagemErro, setMensagemErro] = useState("");

    useEffect(() => {
        let consultaAtiva = true;

        async function carregarVendas() {
            setIsCarregando(true);
            setMensagemErro("");
            setVendas([]);
            setVendaSelecionadaId(null);

            try {
                const dados = await listarVendasPorData(dataSelecionada);

                if (!consultaAtiva) {
                    return;
                }

                setVendas(dados);

                if (dados.length > 0) {
                    setVendaSelecionadaId(dados[0].id);
                }
            } catch (error) {
                if (!consultaAtiva) {
                    return;
                }

                console.error("Erro ao consultar vendas:", error);

                setMensagemErro(
                    error.message || "Erro ao consultar histórico de vendas."
                );
            } finally {
                if (consultaAtiva) {
                    setIsCarregando(false);
                }
            }
        }

        carregarVendas();

        return () => {
            consultaAtiva = false;
        };
    }, [dataSelecionada]);

    const hoje = obterDataAtual();

    const vendaSelecionada = vendas.find(
        (venda) => venda.id === vendaSelecionadaId
    );

    const totaisPorFormaPagamento = vendas.reduce(
        (totais, venda) => {
            if (Object.prototype.hasOwnProperty.call(totais, venda.formaPagamento)) {
                totais[venda.formaPagamento] += venda.totalCentavos;
            }

            return totais;
        },
        {
            pix: 0,
            cartao: 0,
            dinheiro: 0
        }
    );

    const totalVendidoCentavos = vendas.reduce(
        (total, venda) => total + venda.totalCentavos,
        0
    );

    const ano = mesExibido.getFullYear();
    const mes = mesExibido.getMonth();

    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const quantidadeDias = new Date(ano, mes + 1, 0).getDate();

    const diasCalendario = [
        ...Array(primeiroDiaSemana).fill(null),
        ...Array.from(
            { length: quantidadeDias },
            (_, indice) => indice + 1
        )
    ];

    function navegarMes(direcao) {
        setMesExibido(
            new Date(ano, mes + direcao, 1)
        );
    }

    function selecionarDia(dia) {
        const novaData = obterDataISO(
            new Date(ano, mes, dia)
        );

        setDataSelecionada(novaData);
    }

    function selecionarHoje() {
        const dataAtual = new Date();

        setMesExibido(
            new Date(
                dataAtual.getFullYear(),
                dataAtual.getMonth(),
                1
            )
        );

        setDataSelecionada(hoje);
    }

    return (
        <main className="mt-6 space-y-5 text-[#292524]">

            <section className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCDCDC] pb-5">

                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        Consultando o dia
                    </p>

                    <h2 className="mt-1 text-xl font-bold capitalize text-[#3B211B]">
                        {formatarData(dataSelecionada)}
                    </h2>
                </div>

                <div className="flex flex-wrap items-start gap-6">

                    <div>
                        <p className="text-xs font-semibold text-gray-500">
                            Vendas realizadas
                        </p>

                        <p className="mt-1 text-xl font-bold tabular-nums">
                            {isCarregando ? "—" : vendas.length}
                        </p>
                    </div>

                    <div className="h-10 w-px bg-[#DCDCDC]" />

                    <div>
                        <p className="text-xs font-semibold text-gray-500">
                            Total vendido
                        </p>

                        <p className="mt-1 text-xl font-bold tabular-nums text-[#EB1300]">
                            {isCarregando
                                ? "—"
                                : formatadorMoeda.format(
                                      totalVendidoCentavos / 100
                                  )}
                        </p>

                        <div className="mt-2 space-y-1 text-xs text-gray-600">
                            <p>
                                Pix: <span className="font-semibold tabular-nums">
                                    {isCarregando ? "—" : formatadorMoeda.format(totaisPorFormaPagamento.pix / 100)}
                                </span>
                            </p>

                            <p>
                                Cartão: <span className="font-semibold tabular-nums">
                                    {isCarregando ? "—" : formatadorMoeda.format(totaisPorFormaPagamento.cartao / 100)}
                                </span>
                            </p>

                            <p>
                                Dinheiro: <span className="font-semibold tabular-nums">
                                    {isCarregando ? "—" : formatadorMoeda.format(totaisPorFormaPagamento.dinheiro / 100)}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {mensagemErro && (
                <p
                    role="alert"
                    className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
                >
                    {mensagemErro}
                </p>
            )}

            <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(250px,0.85fr)_minmax(280px,1fr)_minmax(340px,1.2fr)]">

                <div className="rounded-xl border border-[#E7E5E4] bg-white p-5 shadow-sm">

                    <div className="mb-5 flex items-center justify-between gap-2">

                        <div>
                            <h3 className="text-base font-bold text-[#3B211B]">
                                Calendário
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                                Selecione uma data
                            </p>
                        </div>
                    </div>

                    <div className="mb-4 flex items-center justify-between">

                        <button
                            type="button"
                            onClick={() => navegarMes(-1)}
                            aria-label="Mês anterior"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E5E4] text-lg font-semibold text-gray-600 transition hover:border-[#EB1300] hover:bg-[#FFF3EF] hover:text-[#EB1300]"
                        >
                            ‹
                        </button>

                        <h4 className="text-sm font-bold capitalize text-[#3B211B]">
                            {formatadorMes.format(mesExibido)}
                        </h4>

                        <button
                            type="button"
                            onClick={() => navegarMes(1)}
                            aria-label="Próximo mês"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E5E4] text-lg font-semibold text-gray-600 transition hover:border-[#EB1300] hover:bg-[#FFF3EF] hover:text-[#EB1300]"
                        >
                            ›
                        </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1">

                        {diasSemana.map((dia) => (
                            <div
                                key={dia}
                                className="flex h-9 items-center justify-center text-[11px] font-bold text-gray-400"
                            >
                                {dia}
                            </div>
                        ))}

                        {diasCalendario.map((dia, indice) => {
                            if (dia === null) {
                                return (
                                    <div
                                        key={`vazio-${indice}`}
                                        className="h-10"
                                    />
                                );
                            }

                            const dataDia = obterDataISO(
                                new Date(ano, mes, dia)
                            );

                            const selecionado =
                                dataDia === dataSelecionada;

                            const ehHoje = dataDia === hoje;

                            return (
                                <button
                                    key={dataDia}
                                    type="button"
                                    onClick={() => selecionarDia(dia)}
                                    aria-pressed={selecionado}
                                    aria-label={`${dia} de ${formatadorMes.format(mesExibido)}`}
                                    className={`
                                        relative flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition
                                        ${
                                            selecionado
                                                ? "bg-[#EB1300] text-white shadow-sm"
                                                : ehHoje
                                                    ? "border border-[#EB1300] bg-[#FFF3EF] text-[#EB1300]"
                                                    : "text-gray-700 hover:bg-[#FFF3EF] hover:text-[#EB1300]"
                                        }
                                    `}
                                >
                                    {dia}

                                    {ehHoje && !selecionado && (
                                        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#EB1300]" />
                                    )}
                                </button>
                            );
                        })}

                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#F0EFED] pt-4">

                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-full bg-[#EB1300]" />
                            <span className="text-[11px] text-gray-500">
                                Selecionado
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-full border border-[#EB1300] bg-[#FFF3EF]" />
                            <span className="text-[11px] text-gray-500">
                                Hoje
                            </span>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#E7E5E4] bg-white shadow-sm">

                    <div className="border-b border-[#E7E5E4] px-5 py-4">

                        <div className="flex items-center justify-between gap-3">
                            <h3 className="font-bold text-[#3B211B]">
                                Vendas do dia
                            </h3>

                            <span className="rounded-full bg-[#FFF3EF] px-3 py-1 text-xs font-bold text-[#EB1300]">
                                {isCarregando ? "..." : vendas.length}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-gray-500">
                            Selecione uma venda para ver os detalhes
                        </p>

                    </div>

                    <div className="max-h-[520px] divide-y divide-[#F0EFED] overflow-y-auto">

                        {isCarregando ? (
                            <p className="px-5 py-8 text-center text-sm text-gray-500">
                                Carregando vendas...
                            </p>
                        ) : mensagemErro ? (
                            <p className="px-5 py-8 text-center text-sm text-gray-500">
                                Não foi possível carregar as vendas.
                            </p>
                        ) : vendas.length === 0 ? (
                            <div className="px-5 py-10 text-center">
                                <p className="text-sm font-semibold text-gray-600">
                                    Nenhuma venda encontrada
                                </p>

                                <p className="mt-2 text-xs text-gray-400">
                                    Não existem vendas registradas nesta data.
                                </p>
                            </div>
                        ) : (
                            vendas.map((venda) => {
                                const selecionada =
                                    venda.id === vendaSelecionadaId;

                                return (
                                    <button
                                        key={venda.id}
                                        type="button"
                                        onClick={() =>
                                            setVendaSelecionadaId(venda.id)
                                        }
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
                                        <div className="flex items-center justify-between gap-3">

                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-[#3B211B]">
                                                    Venda #{venda.id}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {formatadorHorario.format(
                                                        new Date(venda.dataVenda)
                                                    )}
                                                    {" · "}
                                                    {formasPagamento[
                                                        venda.formaPagamento
                                                    ] || venda.formaPagamento}
                                                </p>
                                            </div>

                                            <p className="shrink-0 text-sm font-bold tabular-nums text-[#292524]">
                                                {formatadorMoeda.format(
                                                    venda.totalCentavos / 100
                                                )}
                                            </p>

                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#E7E5E4] bg-white shadow-sm">

                    <div className="border-b border-[#E7E5E4] px-5 py-4">

                        <h3 className="font-bold text-[#3B211B]">
                            Detalhes da venda
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Produtos e valores da operação
                        </p>
                    </div>

                    {!vendaSelecionada ? (
                        <div className="px-5 py-12 text-center">

                            <p className="text-sm font-semibold text-gray-600">
                                {isCarregando
                                    ? "Carregando detalhes..."
                                    : "Nenhuma venda selecionada"}
                            </p>

                            <p className="mt-2 text-xs text-gray-400">
                                {isCarregando
                                    ? "Aguarde enquanto consultamos os dados."
                                    : "Selecione uma venda na lista para consultar seus produtos."}
                            </p>
                        </div>
                    ) : (
                        <div className="p-5">

                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                                <div>
                                    <p className="text-lg font-bold text-[#3B211B]">
                                        Venda #{vendaSelecionada.id}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {formatadorHorario.format(
                                            new Date(vendaSelecionada.dataVenda)
                                        )}
                                    </p>
                                </div>

                                <span className="rounded-lg bg-[#FFF3EF] px-3 py-2 text-xs font-bold text-[#EB1300]">
                                    {formasPagamento[
                                        vendaSelecionada.formaPagamento
                                    ] || vendaSelecionada.formaPagamento}
                                </span>
                            </div>

                            <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-[#E7E5E4] pb-2">

                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                    Produto
                                </p>

                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                    Subtotal
                                </p>
                            </div>

                            <div className="max-h-[330px] space-y-4 overflow-y-auto">

                                {vendaSelecionada.itens.map((item) => (
                                    <div
                                        key={item.id}
                                        className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"
                                    >

                                        <div className="min-w-0">
                                            <p className="break-words text-sm font-semibold text-[#3B211B]">
                                                {item.nome}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {item.quantidade} ×{" "}
                                                {formatadorMoeda.format(
                                                    item.precoUnitarioCentavos / 100
                                                )}
                                            </p>
                                        </div>

                                        <p className="shrink-0 text-sm font-semibold tabular-nums text-[#292524]">
                                            {formatadorMoeda.format(
                                                item.subtotalCentavos / 100
                                            )}
                                        </p>
                                    </div>
                                ))}

                            </div>

                            <div className="mt-6 flex items-center justify-between gap-3 border-t-2 border-[#E7E5E4] pt-4">

                                <span className="text-sm font-bold text-[#3B211B]">
                                    Total da venda
                                </span>

                                <span className="text-xl font-extrabold tabular-nums text-[#EB1300]">
                                    {formatadorMoeda.format(
                                        vendaSelecionada.totalCentavos / 100
                                    )}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Registro;
