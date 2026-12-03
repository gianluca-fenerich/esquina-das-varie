import { useEffect, useRef, useState } from "react";

import {
    buscarProdutoPorCodigoBarras,
    listarProdutos
} from "../services/produtosService";

import { finalizarVenda } from "../services/vendasService";

import { listarClientesAutorizados } from "../services/clientesService";

import ProdutosVenda from "../components/ProdutosVenda";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

function normalizarTexto(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function Caixa() {
    const [codigoBarras, setCodigoBarras] = useState("");
    const temporizadorLeitura = useRef(null);

    const [produtosDisponiveis, setProdutosDisponiveis] = useState([]);
    const [pesquisaProduto, setPesquisaProduto] = useState("");
    const [carregandoProdutos, setCarregandoProdutos] = useState(true);
    const [erroProdutos, setErroProdutos] = useState("");

    const [carrinho, setCarrinho] = useState([]);

    const [mensagemCaixa, setMensagemCaixa] = useState("");
    const [tipoMensagem, setTipoMensagem] = useState("erro");

    const [formaPagamento, setFormaPagamento] = useState("dinheiro");
    const [prazoDias, setPrazoDias] = useState("15");

    const [isFinalizando, setIsFinalizando] = useState(false);
    const finalizacaoEmAndamento = useRef(false);

    const [clientesAutorizados, setClientesAutorizados] = useState([]);
    const [clienteId, setClienteId] = useState("");
    const [carregandoClientes, setCarregandoClientes] = useState(false);

    const totalCentavos = carrinho.reduce((total, produto) => {
        return total + produto.precoVendaCentavos * produto.quantidade;
    }, 0);

    const quantidadeTotal = carrinho.reduce((total, produto) => {
        return total + produto.quantidade;
    }, 0);

    const produtosEncontrados = pesquisaProduto.trim()
        ? produtosDisponiveis
            .filter((produto) => {
                const nome = normalizarTexto(produto.nome || "");
                const marca = normalizarTexto(produto.marca || "");
                const pesquisa = normalizarTexto(pesquisaProduto);

                return nome.includes(pesquisa) || marca.includes(pesquisa);
            })
            .slice(0, 8)
        : [];

    function exibirMensagemCaixa(mensagem, tipo = "erro") {
        setMensagemCaixa(mensagem);
        setTipoMensagem(tipo);
    }

    // Carrega os produtos disponíveis para a pesquisa manual.
    useEffect(() => {
        let componenteAtivo = true;

        async function carregarProdutos() {
            setCarregandoProdutos(true);
            setErroProdutos("");

            try {
                const resposta = await listarProdutos();

                const produtos = Array.isArray(resposta)
                    ? resposta
                    : resposta?.produtos ??
                      resposta?.dados ??
                      [];

                if (componenteAtivo) {
                    setProdutosDisponiveis(produtos);
                }
            } catch (error) {
                if (!componenteAtivo) {
                    return;
                }

                console.error("Erro ao carregar produtos:", error);

                setErroProdutos(
                    error.message || "Erro ao carregar produtos."
                );
            } finally {
                if (componenteAtivo) {
                    setCarregandoProdutos(false);
                }
            }
        }

        carregarProdutos();

        return () => {
            componenteAtivo = false;
        };
    }, []);

    // Limpa o temporizador do leitor quando o componente é desmontado.
    useEffect(() => {
        return () => {
            clearTimeout(temporizadorLeitura.current);
        };
    }, []);

    // Carrega os clientes autorizados quando a venda é a prazo.
    useEffect(() => {
        let componenteAtivo = true;

        if (formaPagamento !== "prazo") {
            setClienteId("");
            setClientesAutorizados([]);
            setCarregandoClientes(false);

            return () => {
                componenteAtivo = false;
            };
        }

        async function carregarClientes() {
            setCarregandoClientes(true);
            setClienteId("");
            setClientesAutorizados([]);

            try {
                const clientes = await listarClientesAutorizados();

                if (!componenteAtivo) {
                    return;
                }

                setClientesAutorizados(clientes);

                if (clientes.length === 0) {
                    exibirMensagemCaixa(
                        "Não existem clientes ativos autorizados para compra a prazo."
                    );
                } else {
                    setMensagemCaixa("");
                }
            } catch (error) {
                if (!componenteAtivo) {
                    return;
                }

                console.error("Erro ao carregar clientes:", error);

                exibirMensagemCaixa(
                    error.message || "Erro ao consultar clientes autorizados."
                );
            } finally {
                if (componenteAtivo) {
                    setCarregandoClientes(false);
                }
            }
        }

        carregarClientes();

        return () => {
            componenteAtivo = false;
        };
    }, [formaPagamento]);

    // Adiciona produtos ao carrinho, independentemente da forma de busca.
    function adicionarAoCarrinho(produto) {
        if (finalizacaoEmAndamento.current) {
            return;
        }

        if (produto.precoVendaCentavos === null) {
            exibirMensagemCaixa(
                "Produto sem preço de venda cadastrado."
            );
            return;
        }

        const estoqueDisponivel = produto.quantidadeEstoque;

        if (
            !Number.isSafeInteger(estoqueDisponivel) ||
            estoqueDisponivel <= 0
        ) {
            exibirMensagemCaixa("Produto sem estoque disponível.");
            return;
        }

        const produtoExistente = carrinho.find(
            (item) => item.id === produto.id
        );

        if (
            produtoExistente &&
            produtoExistente.quantidade >= estoqueDisponivel
        ) {
            exibirMensagemCaixa(
                "Quantidade máxima em estoque atingida."
            );
            return;
        }

        setMensagemCaixa("");

        setCarrinho((carrinhoAtual) => {
            const itemExistente = carrinhoAtual.find(
                (item) => item.id === produto.id
            );

            if (itemExistente) {
                return carrinhoAtual.map((item) =>
                    item.id === produto.id
                        ? {
                              ...item,
                              quantidade: item.quantidade + 1
                          }
                        : item
                );
            }

            return [
                ...carrinhoAtual,
                {
                    id: produto.id,
                    nome: produto.nome,
                    codigoBarras: produto.codigoBarras,
                    marca: produto.marca,
                    imagemUrl: produto.imagemUrl,
                    precoVendaCentavos: produto.precoVendaCentavos,
                    quantidadeEstoque: estoqueDisponivel,
                    quantidade: 1
                }
            ];
        });
    }

    // Pesquisa manual pelo nome ou pela marca.
    function selecionarProdutoPesquisa(produto) {
        adicionarAoCarrinho(produto);
        setPesquisaProduto("");
    }

    function aumentarQuantidade(id) {
        if (finalizacaoEmAndamento.current) {
            return;
        }

        const produto = carrinho.find((item) => item.id === id);

        if (!produto) {
            return;
        }

        if (produto.quantidade >= produto.quantidadeEstoque) {
            exibirMensagemCaixa(
                "Quantidade máxima em estoque atingida."
            );
            return;
        }

        setMensagemCaixa("");

        setCarrinho((carrinhoAtual) =>
            carrinhoAtual.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          quantidade: item.quantidade + 1
                      }
                    : item
            )
        );
    }

    function diminuirQuantidade(id) {
        if (finalizacaoEmAndamento.current) {
            return;
        }

        setCarrinho((carrinhoAtual) =>
            carrinhoAtual
                .map((item) =>
                    item.id === id
                        ? {
                              ...item,
                              quantidade: item.quantidade - 1
                          }
                        : item
                )
                .filter((item) => item.quantidade > 0)
        );
    }

    function removerProduto(id) {
        if (finalizacaoEmAndamento.current) {
            return;
        }

        setCarrinho((carrinhoAtual) =>
            carrinhoAtual.filter((item) => item.id !== id)
        );
    }

    // Fluxo original de leitura por código de barras.
    async function processarLeitura(codigo) {
        try {
            const produto = await buscarProdutoPorCodigoBarras(codigo);

            if (!produto) {
                exibirMensagemCaixa("Produto não encontrado.");
                return;
            }

            adicionarAoCarrinho(produto);
        } catch (error) {
            console.error("Erro ao consultar produto:", error);

            exibirMensagemCaixa(
                error.message || "Erro ao consultar produto."
            );
        } finally {
            setCodigoBarras("");
        }
    }

    function handleChangeCodigo(event) {
        if (finalizacaoEmAndamento.current) {
            return;
        }

        const codigo = event.target.value;

        setCodigoBarras(codigo);

        clearTimeout(temporizadorLeitura.current);

        if (!codigo.trim()) {
            return;
        }

        temporizadorLeitura.current = setTimeout(() => {
            processarLeitura(codigo.trim());
        }, 100);
    }

    function handleLeituraCodigo(event) {
        if (event.key !== "Enter") {
            return;
        }

        event.preventDefault();

        clearTimeout(temporizadorLeitura.current);

        const codigo = codigoBarras.trim();

        if (!codigo) {
            return;
        }

        processarLeitura(codigo);
    }

    async function handleFinalizarVenda() {
        if (
            finalizacaoEmAndamento.current ||
            carrinho.length === 0
        ) {
            return;
        }

        if (formaPagamento === "prazo" && !clienteId) {
            exibirMensagemCaixa(
                "Selecione um cliente autorizado para finalizar a venda a prazo."
            );
            return;
        }

        if (formaPagamento === "prazo") {
            const dias = Number(prazoDias);

            if (
                !Number.isSafeInteger(dias) ||
                dias < 1 ||
                dias > 3650
            ) {
                exibirMensagemCaixa(
                    "Informe um prazo entre 1 e 3650 dias."
                );
                return;
            }
        }

        finalizacaoEmAndamento.current = true;
        setIsFinalizando(true);
        setMensagemCaixa("");

        clearTimeout(temporizadorLeitura.current);

        const dadosVenda = {
            formaPagamento,
            ...(formaPagamento === "prazo"
                ? {
                      clienteId: Number(clienteId),
                      prazoDias: Number(prazoDias)
                  }
                : {}),
            itens: carrinho.map((produto) => ({
                produtoId: produto.id,
                quantidade: produto.quantidade
            }))
        };

        try {
            const venda = await finalizarVenda(dadosVenda);

            setCarrinho([]);
            setClienteId("");
            setPesquisaProduto("");

            exibirMensagemCaixa(
                `Venda #${venda.id} finalizada com sucesso. Total: ${
                    formatadorMoeda.format(venda.totalCentavos / 100)
                }.`,
                "sucesso"
            );

            // Atualiza os estoques exibidos na pesquisa.
            try {
                const resposta = await listarProdutos();

                const produtos = Array.isArray(resposta)
                    ? resposta
                    : resposta?.produtos ??
                      resposta?.dados ??
                      [];

                setProdutosDisponiveis(produtos);
            } catch (error) {
                console.error(
                    "Erro ao atualizar produtos após a venda:",
                    error
                );
            }
        } catch (error) {
            console.error("Erro ao finalizar venda:", error);

            exibirMensagemCaixa(
                error.message || "Erro ao finalizar venda."
            );
        } finally {
            finalizacaoEmAndamento.current = false;
            setIsFinalizando(false);
            setCodigoBarras("");
        }
    }

    return (
        <main className="min-h-screen bg-slate-100 text-slate-900">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-8 lg:grid-cols-3">
                <section className="space-y-6 lg:col-span-2">

                    {/* Leitura por código de barras */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <label
                            htmlFor="codigoBarras"
                            className="mb-3 block text-sm font-semibold"
                        >
                            Código de barras
                        </label>

                        <input
                            id="codigoBarras"
                            type="text"
                            placeholder="Escaneie ou digite o código do produto..."
                            value={codigoBarras}
                            onChange={handleChangeCodigo}
                            onKeyDown={handleLeituraCodigo}
                            autoFocus
                            disabled={isFinalizando}
                            className="w-full rounded-lg border border-slate-300 px-4 py-4 text-base outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />

                        <p className="mt-2 text-sm text-slate-500">
                            Utilize o leitor de código de barras para adicionar produtos.
                        </p>
                    </div>

                    {/* Pesquisa manual de produtos */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <label
                            htmlFor="pesquisaProduto"
                            className="mb-3 block text-sm font-semibold"
                        >
                            Pesquisar produto pelo nome
                        </label>

                        <input
                            id="pesquisaProduto"
                            type="text"
                            placeholder="Digite o nome ou a marca do produto..."
                            value={pesquisaProduto}
                            onChange={(event) => setPesquisaProduto(event.target.value)}
                            disabled={isFinalizando || carregandoProdutos}
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />

                        {carregandoProdutos && (
                            <p className="mt-3 text-sm text-slate-500">
                                Carregando produtos...
                            </p>
                        )}

                        {erroProdutos && (
                            <p className="mt-3 text-sm text-red-600">
                                {erroProdutos}
                            </p>
                        )}

                        {!carregandoProdutos &&
                            pesquisaProduto.trim() !== "" && (
                                <div className="mt-3 space-y-2">
                                    {produtosEncontrados.length > 0 ? (
                                        produtosEncontrados.map((produto) => (
                                            <button
                                                key={produto.id}
                                                type="button"
                                                onClick={() => selecionarProdutoPesquisa(produto)}
                                                disabled={isFinalizando}
                                                className="flex w-full items-center justify-between gap-4 rounded-lg border border-slate-200 p-3 text-left transition hover:border-blue-400 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {produto.nome}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {produto.marca || "Sem marca cadastrada"}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Estoque: {produto.quantidadeEstoque ?? 0}
                                                    </p>
                                                </div>

                                                <div className="shrink-0 text-right">
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {produto.precoVendaCentavos !== null
                                                            ? formatadorMoeda.format(
                                                                  produto.precoVendaCentavos / 100
                                                              )
                                                            : "Sem preço"}
                                                    </p>

                                                    <p className="mt-1 text-xs font-medium text-blue-600">
                                                        Adicionar
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    ) : (
                                        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                                            Nenhum produto encontrado.
                                        </p>
                                    )}
                                </div>
                            )}

                        <p className="mt-3 text-xs text-slate-500">
                            Produtos sem código de barras também podem ser encontrados por aqui.
                        </p>
                    </div>

                    {mensagemCaixa && (
                        <p
                            role="alert"
                            className={`rounded-lg border px-4 py-3 text-sm ${
                                tipoMensagem === "sucesso"
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                    : "border-amber-200 bg-amber-50 text-amber-800"
                            }`}
                        >
                            {mensagemCaixa}
                        </p>
                    )}

                    {/* Produtos da venda */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-200 px-6 py-5">
                            <h2 className="text-lg font-semibold">
                                Produtos da venda
                            </h2>
                        </div>

                        <div className="min-h-72 p-6">
                            <ProdutosVenda
                                carrinho={carrinho}
                                aumentarQuantidade={aumentarQuantidade}
                                diminuirQuantidade={diminuirQuantidade}
                                removerProduto={removerProduto}
                                formatadorMoeda={formatadorMoeda}
                            />
                        </div>
                    </div>
                </section>

                {/* Resumo da venda */}
                <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold">
                        Resumo da venda
                    </h2>

                    <div className="my-6 space-y-3 border-y border-slate-200 py-5">
                        <div className="flex justify-between text-sm text-slate-500">
                            <span>Quantidade de itens</span>
                            <span>{quantidadeTotal}</span>
                        </div>

                        <div className="flex justify-between text-sm text-slate-500">
                            <span>Subtotal</span>
                            <span>
                                {formatadorMoeda.format(totalCentavos / 100)}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="font-semibold">Total</span>

                        <span className="text-2xl font-bold text-slate-900">
                            {formatadorMoeda.format(totalCentavos / 100)}
                        </span>
                    </div>

                    <div className="mt-6">
                        <label
                            htmlFor="formaPagamento"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Forma de pagamento
                        </label>

                        <select
                            id="formaPagamento"
                            value={formaPagamento}
                            onChange={(event) => {
                                setFormaPagamento(event.target.value);
                                setMensagemCaixa("");
                            }}
                            disabled={isFinalizando}
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        >
                            <option value="dinheiro">Dinheiro</option>
                            <option value="pix">Pix</option>
                            <option value="cartao">Cartão</option>
                            <option value="prazo">Prazo</option>
                        </select>
                    </div>

                    {formaPagamento === "prazo" && (
                        <div className="mt-4">
                            <label
                                htmlFor="clientePrazo"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Cliente autorizado
                            </label>

                            <select
                                id="clientePrazo"
                                value={clienteId}
                                onChange={(event) => {
                                    setClienteId(event.target.value);
                                    setMensagemCaixa("");
                                }}
                                disabled={
                                    isFinalizando ||
                                    carregandoClientes ||
                                    clientesAutorizados.length === 0
                                }
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                            >
                                <option value="">
                                    {carregandoClientes
                                        ? "Carregando clientes..."
                                        : "Selecione um cliente"}
                                </option>

                                {clientesAutorizados.map((cliente) => (
                                    <option
                                        key={cliente.id}
                                        value={cliente.id}
                                    >
                                        {cliente.nome}
                                    </option>
                                ))}
                            </select>

                            <div className="mt-4">
                                <label
                                    htmlFor="prazoDias"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    Prazo para pagamento
                                </label>

                                <div className="flex items-center gap-3">
                                    <input
                                        id="prazoDias"
                                        type="number"
                                        min="1"
                                        max="3650"
                                        step="1"
                                        value={prazoDias}
                                        onChange={(event) => {
                                            setPrazoDias(event.target.value);
                                            setMensagemCaixa("");
                                        }}
                                        disabled={isFinalizando}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                                    />

                                    <span className="text-sm text-slate-500">
                                        dias
                                    </span>
                                </div>

                                <p className="mt-2 text-xs text-slate-500">
                                    Informe em quantos dias o cliente deverá pagar.
                                </p>
                            </div>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleFinalizarVenda}
                        disabled={
                            carrinho.length === 0 ||
                            isFinalizando ||
                            (formaPagamento === "prazo" &&
                                (carregandoClientes ||
                                    clientesAutorizados.length === 0))
                        }
                        className={`mt-6 w-full rounded-lg px-4 py-3 font-semibold text-white transition ${
                            carrinho.length === 0 ||
                            isFinalizando ||
                            (formaPagamento === "prazo" &&
                                (carregandoClientes ||
                                    clientesAutorizados.length === 0))
                                ? "cursor-not-allowed bg-slate-300"
                                : "bg-emerald-600 hover:bg-emerald-700"
                        }`}
                    >
                        {isFinalizando
                            ? "Finalizando venda..."
                            : "Finalizar venda"}
                    </button>
                </aside>
            </div>
        </main>
    );
}

export default Caixa;
