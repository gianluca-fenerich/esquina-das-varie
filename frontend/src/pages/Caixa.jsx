import { useEffect, useRef, useState } from "react";
import {
    buscarProdutoPorCodigoBarras,
    listarProdutos
} from "../services/produtosService";

import { finalizarVenda } from "../services/vendasService";
import {
    listarClientesAutorizados,
    cadastrarCliente
} from "../services/clientesService";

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
const [valorRecebidoTroco, setValorRecebidoTroco] = useState("");
const [trocoCalculado, setTrocoCalculado] = useState(null);
const [erroTroco, setErroTroco] = useState("");

const [prazoDias, setPrazoDias] = useState("15");
const [isFinalizando, setIsFinalizando] = useState(false);
const finalizacaoEmAndamento = useRef(false);
const [clientesAutorizados, setClientesAutorizados] = useState([]);

const [clienteId, setClienteId] = useState("");
const [carregandoClientes, setCarregandoClientes] = useState(false);

const [mostrarCadastroCliente, setMostrarCadastroCliente] = useState(false);

const [dadosNovoCliente, setDadosNovoCliente] = useState({
        nome: "",
        cpf: ""
    });

const [carregandoCadastroCliente, setCarregandoCadastroCliente] = useState(false);

const totalCentavos = carrinho.reduce(
        (total, produto) =>
            total + produto.precoVendaCentavos * produto.quantidade,
        0
    );

const quantidadeTotal = carrinho.reduce(
        (total, produto) => total + produto.quantidade,
        0
    );

const produtosEncontrados = pesquisaProduto.trim()
        ? produtosDisponiveis
              .filter((produto) => {
const nome = normalizarTexto(produto.nome || "");
const marca = normalizarTexto(produto.marca || "");
const pesquisa = normalizarTexto(pesquisaProduto);
                  return (
                      nome.includes(pesquisa) ||
                      marca.includes(pesquisa)
                  );
              })
              .slice(0, 8)
        : [];

function exibirMensagemCaixa(mensagem, tipo = "erro") {
        setMensagemCaixa(mensagem);
        setTipoMensagem(tipo);
    }

    function calcularTroco() {
        const valorInformado = valorRecebidoTroco.trim();

        if (!valorInformado) {
            setErroTroco("Informe o valor recebido do cliente.");
            setTrocoCalculado(null);
            return;
        }

        // Aceita valores no formato brasileiro (20,50) ou com ponto (20.50).
        if (!/^\d+(?:[.,]\d{1,2})?$/.test(valorInformado)) {
            setErroTroco("Informe um valor válido, como 20,00.");
            setTrocoCalculado(null);
            return;
        }

        if (carrinho.length === 0 || totalCentavos <= 0) {
            setErroTroco("Adicione produtos à venda antes de calcular o troco.");
            setTrocoCalculado(null);
            return;
        }

        const valorRecebido = Number(valorInformado.replace(",", "."));
        const valorRecebidoCentavos = Math.round(valorRecebido * 100);

        if (
            !Number.isFinite(valorRecebido) ||
            !Number.isSafeInteger(valorRecebidoCentavos)
        ) {
            setErroTroco("Informe um valor válido.");
            setTrocoCalculado(null);
            return;
        }

        if (valorRecebidoCentavos < totalCentavos) {
            setErroTroco("O valor recebido é inferior ao total da venda.");
            setTrocoCalculado(null);
            return;
        }

        setTrocoCalculado(valorRecebidoCentavos - totalCentavos);
        setErroTroco("");
    }

    async function handleCadastrarCliente(event) {
        event.preventDefault();

        if (carregandoCadastroCliente) return;

        const nome = dadosNovoCliente.nome.trim();
        const cpf = dadosNovoCliente.cpf.replace(/\D/g, "");

        if (!nome || !cpf) {
            exibirMensagemCaixa("Preencha o nome e o CPF do cliente.");
            return;
        }

        setCarregandoCadastroCliente(true);
        setMensagemCaixa("");

        try {
            const resposta = await cadastrarCliente({ nome, cpf });
            const cliente = resposta?.cliente ?? resposta?.dados ?? resposta;

            if (!cliente?.id) {
                throw new Error("A API não retornou os dados do cliente cadastrado.");
            }

            setClientesAutorizados(clientesAtuais => [
                ...clientesAtuais.filter(item => item.id !== cliente.id),
                cliente
            ]);
            setClienteId(String(cliente.id));
            setDadosNovoCliente({ nome: "", cpf: "" });
            setMostrarCadastroCliente(false);

            exibirMensagemCaixa(
                "Cliente cadastrado e selecionado para a venda.",
                "sucesso"
            );
        } catch (error) {
            console.error("Erro ao cadastrar cliente:", error);
            exibirMensagemCaixa(error.message || "Erro ao cadastrar cliente.");
        } finally {
            setCarregandoCadastroCliente(false);
        }
    }

    useEffect(() => {
        let componenteAtivo = true;
                async function carregarProdutos() {
                    setCarregandoProdutos(true);
                    setErroProdutos("");
                    try {
                        const resposta = await listarProdutos();
                        const produtos = Array.isArray(resposta)
                            ? resposta
                            : resposta?.produtos ?? resposta?.dados ?? [];
                        if (componenteAtivo) {
                            setProdutosDisponiveis(produtos);
                        }
                    } catch (error) {
                        if (!componenteAtivo) return;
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

    useEffect(() => {
        return () => {
            clearTimeout(temporizadorLeitura.current);
        };
    }, []);

    useEffect(() => {
        setValorRecebidoTroco("");
        setTrocoCalculado(null);
        setErroTroco("");
    }, [carrinho]);

    useEffect(() => {
        let componenteAtivo = true;
            if (formaPagamento !== "prazo") {
                setClienteId("");
                setClientesAutorizados([]);
                setCarregandoClientes(false);
                setMostrarCadastroCliente(false);
                setDadosNovoCliente({ nome: "", cpf: "" });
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
                        if (!componenteAtivo) return;
                        setClientesAutorizados(clientes);
                        setMensagemCaixa("");
                    } catch (error) {
                        if (!componenteAtivo) return;
                        console.error("Erro ao carregar clientes:", error);
                        exibirMensagemCaixa(
                            error.message ||
                                "Erro ao consultar clientes autorizados."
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

function adicionarAoCarrinho(produto) {
        if (finalizacaoEmAndamento.current) return;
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
function selecionarProdutoPesquisa(produto) {
        adicionarAoCarrinho(produto);
        setPesquisaProduto("");
    }
function aumentarQuantidade(id) {
        if (finalizacaoEmAndamento.current) return;
const produto = carrinho.find((item) => item.id === id);
        if (!produto) return;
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
        if (finalizacaoEmAndamento.current) return;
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
        if (finalizacaoEmAndamento.current) return;
        setCarrinho((carrinhoAtual) =>
            carrinhoAtual.filter((item) => item.id !== id)
        );
    }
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
        if (finalizacaoEmAndamento.current) return;
const codigo = event.target.value;
        setCodigoBarras(codigo);
        clearTimeout(temporizadorLeitura.current);
        if (!codigo.trim()) return;
        temporizadorLeitura.current = setTimeout(() => {
            processarLeitura(codigo.trim());
        }, 100);
    }
function handleLeituraCodigo(event) {
        if (event.key !== "Enter") return;
        event.preventDefault();
        clearTimeout(temporizadorLeitura.current);
const codigo = codigoBarras.trim();
        if (!codigo) return;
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
            try {
const resposta = await listarProdutos();
const produtos = Array.isArray(resposta)
                    ? resposta
                    : resposta?.produtos ?? resposta?.dados ?? [];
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
const campoClasse =
        "w-full rounded-lg border border-stone-300 bg-white px-3 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#EB1300] focus:ring-2 focus:ring-red-100 disabled:bg-stone-100";
    return (
        <main className="min-h-full bg-[#FEFCFA] px-4 py-4 text-[#292524] sm:px-6 lg:px-8">
            <div className="mx-auto grid w-full max-w-[1500px] grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
                <section className="min-w-0">
                    {/* Campos de busca */}
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                            <label
                                htmlFor="codigoBarras"
                                className="mb-1.5 block text-sm font-semibold text-[#3B211B]"
                            >
                                Código de barras
                            </label>
                            <input
                                id="codigoBarras"
                                type="text"
                                placeholder="Escaneie ou digite o código..."
                                value={codigoBarras}
                                onChange={handleChangeCodigo}
                                onKeyDown={handleLeituraCodigo}
                                autoFocus
                                disabled={isFinalizando}
                                className={campoClasse}
                            />
                        </div>
                        <div className="relative">
                            <label
                                htmlFor="pesquisaProduto"
                                className="mb-1.5 block text-sm font-semibold text-[#3B211B]"
                            >
                                Buscar produto
                            </label>
                            <input
                                id="pesquisaProduto"
                                type="text"
                                placeholder="Nome ou marca..."
                                value={pesquisaProduto}
                                onChange={(event) =>
                                    setPesquisaProduto(event.target.value)
                                }
                                disabled={isFinalizando || carregandoProdutos}
                                className={campoClasse}
                            />
                            {pesquisaProduto.trim() !== "" &&
                                !carregandoProdutos && (
                                    <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-lg">
                                        {produtosEncontrados.length > 0 ? (
                                            produtosEncontrados.map((produto) => (
                                                <button
                                                    key={produto.id}
                                                    type="button"
                                                    onClick={() =>
                                                        selecionarProdutoPesquisa(produto)
                                                    }
                                                    disabled={isFinalizando}
                                                    className="flex w-full items-center justify-between gap-3 border-b border-stone-100 px-3 py-2.5 text-left last:border-b-0 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    <span className="min-w-0">
                                                        <span className="block truncate text-sm font-semibold text-[#3B211B]">
                                                            {produto.nome}
                                                        </span>
                                                        <span className="mt-0.5 block truncate text-xs text-stone-500">
                                                            {produto.marca || "Sem marca"}
                                                            {" · "}
                                                            Estoque: {produto.quantidadeEstoque ?? 0}
                                                        </span>
                                                    </span>
                                                    <span className="shrink-0 text-sm font-bold text-[#EB1300]">
                                                        {produto.precoVendaCentavos !== null
                                                            ? formatadorMoeda.format(
                                                                  produto.precoVendaCentavos / 100
                                                              )
                                                            : "Sem preço"}
                                                    </span>
                                                </button>
                                            ))
                                        ) : (
                                            <p className="px-3 py-3 text-sm text-stone-500">
                                                Nenhum produto encontrado.
                                            </p>
                                        )}
                                    </div>
                                )}
                        </div>
                    </div>
                    {carregandoProdutos && (
                        <p className="mt-2 text-xs text-stone-500">
                            Carregando produtos...
                        </p>
                    )}
                    {erroProdutos && (
                        <p className="mt-2 text-sm text-red-700">
                            {erroProdutos}
                        </p>
                    )}
                    
                    {mensagemCaixa && (
                        <p
                            role="alert"
                            className={`mt-3 rounded-lg border px-3 py-2 text-sm ${
                                tipoMensagem === "sucesso"
                                    ? "border-green-200 bg-green-50 text-green-800"
                                    : "border-red-200 bg-red-50 text-red-800"
                            }`}
                        >
                            {mensagemCaixa}
                        </p>
                    )}

                    <div className="mt-6">
                        <div className="mb-3 flex items-center justify-between border-b border-stone-200 pb-3">
                            <h2 className="font-bold text-[#3B211B]">
                                Itens da venda
                            </h2>
                            <span className="text-sm text-stone-500">
                                {quantidadeTotal} {quantidadeTotal === 1 ? "item" : "itens"}
                            </span>
                        </div>
                        <ProdutosVenda
                            carrinho={carrinho}
                            aumentarQuantidade={aumentarQuantidade}
                            diminuirQuantidade={diminuirQuantidade}
                            removerProduto={removerProduto}
                            formatadorMoeda={formatadorMoeda}
                        />
                    </div>
                </section>
                
                <aside className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm xl:sticky xl:top-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-stone-600">
                            Total da venda
                        </span>
                        <span className="text-2xl font-extrabold text-[#EB1300]">
                            {formatadorMoeda.format(totalCentavos / 100)}
                        </span>
                    </div>
                    <div className="mt-4 rounded-lg border border-stone-200 bg-[#FEFCFA] p-3">
                        <h3 className="text-sm font-bold text-[#3B211B]">
                            Calculadora de troco
                        </h3>

                        <p className="mt-1 text-xs text-stone-500">
                            Informe quanto o cliente entregou em dinheiro.
                        </p>

                        <div className="mt-3 flex gap-2">
                            <input
                                type="text"
                                inputMode="decimal"
                                value={valorRecebidoTroco}
                                onChange={(event) => {
                                    setValorRecebidoTroco(event.target.value);
                                    setTrocoCalculado(null);
                                    setErroTroco("");
                                }}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        calcularTroco();
                                    }
                                }}
                                placeholder="Ex.: 50,00"
                                aria-label="Valor recebido do cliente"
                                disabled={isFinalizando}
                                className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#EB1300] focus:ring-2 focus:ring-red-100 disabled:bg-stone-100"
                            />

                            <button
                                type="button"
                                onClick={calcularTroco}
                                disabled={isFinalizando || carrinho.length === 0}
                                className="rounded-lg bg-[#3B211B] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#59352D] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Calcular
                            </button>
                        </div>

                        {erroTroco && (
                            <p className="mt-2 text-xs font-medium text-red-700" role="alert">
                                {erroTroco}
                            </p>
                        )}

                        {trocoCalculado !== null && (
                            <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
                                <p className="text-xs font-medium text-green-800">
                                    Troco a devolver
                                </p>

                                <p className="mt-1 text-2xl font-extrabold text-green-700">
                                    {formatadorMoeda.format(trocoCalculado / 100)}
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="mt-3 border-t border-stone-200 pt-3">
                        <div className="mb-3 flex justify-between text-sm text-stone-500">
                            <span>Produtos diferentes</span>
                            <span className="font-semibold text-stone-800">
                                {carrinho.length}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm text-stone-500">
                            <span>Quantidade total</span>
                            <span className="font-semibold text-stone-800">
                                {quantidadeTotal}
                            </span>
                        </div>
                    </div>
                    <div className="mt-4">
                        <label
                            htmlFor="formaPagamento"
                            className="mb-1.5 block text-sm font-semibold text-stone-700"
                        >
                            Pagamento
                        </label>
                        <select
                            id="formaPagamento"
                            value={formaPagamento}
                            onChange={(event) => {
                                setFormaPagamento(event.target.value);
                                setMensagemCaixa("");
                            }}
                            disabled={isFinalizando}
                            className={campoClasse}
                        >
                            <option value="dinheiro">Dinheiro</option>
                            <option value="pix">Pix</option>
                            <option value="cartao">Cartão</option>
                            <option value="prazo">Prazo</option>
                        </select>
                    </div>
                    {formaPagamento === "prazo" && (
                        <div className="mt-3 space-y-3 border-t border-stone-200 pt-3">
                            <div>
                                <label
                                    htmlFor="clientePrazo"
                                    className="mb-1.5 block text-sm font-semibold text-stone-700"
                                >
                                    Cliente
                                </label>
                                <select
                                    id="clientePrazo"
                                    value={clienteId}
                                    onChange={(event) => {
                                        setClienteId(event.target.value);
                                        setMensagemCaixa("");
                                    }}
                                    disabled={isFinalizando || carregandoClientes}
                                    className={campoClasse}
                                >
                                    <option value="">
                                        {carregandoClientes
                                            ? "Carregando clientes..."
                                            : "Selecione um cliente"}
                                    </option>
                                    {clientesAutorizados.map((cliente) => (
                                        <option key={cliente.id} value={cliente.id}>
                                            {cliente.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {!carregandoClientes && (
                                <div className="space-y-3">
                                    {!mostrarCadastroCliente ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMostrarCadastroCliente(true);
                                                setMensagemCaixa("");
                                            }}
                                            disabled={isFinalizando}
                                            className="text-sm font-semibold text-[#EB1300] hover:text-[#c91000] disabled:opacity-50"
                                        >
                                            + Cadastrar novo cliente
                                        </button>
                                    ) : (
                                        <form
                                            onSubmit={handleCadastrarCliente}
                                            className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
                                        >
                                            <h3 className="text-sm font-bold text-stone-800">
                                                Novo cliente
                                            </h3>

                                            <div>
                                                <label
                                                    htmlFor="nomeNovoCliente"
                                                    className="mb-1.5 block text-sm font-semibold text-stone-700"
                                                >
                                                    Nome
                                                </label>
                                                <input
                                                    id="nomeNovoCliente"
                                                    type="text"
                                                    value={dadosNovoCliente.nome}
                                                    onChange={(event) =>
                                                        setDadosNovoCliente((dados) => ({
                                                            ...dados,
                                                            nome: event.target.value
                                                        }))
                                                    }
                                                    maxLength={120}
                                                    placeholder="Nome completo"
                                                    disabled={carregandoCadastroCliente}
                                                    required
                                                    className={campoClasse}
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="cpfNovoCliente"
                                                    className="mb-1.5 block text-sm font-semibold text-stone-700"
                                                >
                                                    CPF
                                                </label>
                                                <input
                                                    id="cpfNovoCliente"
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={dadosNovoCliente.cpf}
                                                    onChange={(event) =>
                                                        setDadosNovoCliente((dados) => ({
                                                            ...dados,
                                                            cpf: event.target.value.replace(/\D/g, "").slice(0, 11)
                                                        }))
                                                    }
                                                    maxLength={11}
                                                    placeholder="Somente números"
                                                    disabled={carregandoCadastroCliente}
                                                    required
                                                    className={campoClasse}
                                                />
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    type="submit"
                                                    disabled={carregandoCadastroCliente}
                                                    className="flex-1 rounded-lg bg-[#EB1300] px-3 py-2.5 text-sm font-bold text-white transition hover:bg-[#c91000] disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {carregandoCadastroCliente
                                                        ? "Cadastrando..."
                                                        : "Cadastrar cliente"}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMostrarCadastroCliente(false);
                                                        setDadosNovoCliente({ nome: "", cpf: "" });
                                                    }}
                                                    disabled={carregandoCadastroCliente}
                                                    className="rounded-lg border border-stone-300 px-3 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 disabled:opacity-50"
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="prazoDias"
                                    className="mb-1.5 block text-sm font-semibold text-stone-700"
                                >
                                    Prazo para pagamento
                                </label>
                                <div className="flex items-center gap-2">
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
                                        className={campoClasse}
                                    />
                                    <span className="text-sm text-stone-500">
                                        dias
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={handleFinalizarVenda}
                        disabled={
                            carrinho.length === 0 ||
                            isFinalizando ||
                            (formaPagamento === "prazo" && carregandoClientes)
                        }
                        className={`mt-5 w-full rounded-lg px-4 py-3 text-sm font-bold text-white transition ${
                            carrinho.length === 0 ||
                            isFinalizando ||
                            (formaPagamento === "prazo" && carregandoClientes)
                                ? "cursor-not-allowed bg-stone-300"
                                : "bg-[#EB1300] hover:bg-[#c91000]"
                        }`}
                    >
                        {isFinalizando
                            ? "Finalizando..."
                            : "Finalizar venda"}
                    </button>
                </aside>
            </div>
        </main>
    );
}
export default Caixa;