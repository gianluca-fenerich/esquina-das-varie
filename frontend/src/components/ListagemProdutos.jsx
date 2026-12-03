import Mensagem from "./Mensagem";

function ListagemProdutos({
    pesquisa,
    setPesquisa,
    filtroCategoria,
    setFiltroCategoria,
    categorias,
    carregarProdutos,
    carregandoLista,
    erroLista,
    produtosFiltrados,
    produtosExibidos,
    mostrarTodos,
    setMostrarTodos,
    formatarMoeda
}) {
    return (
        <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
                <input
                    type="search"
                    value={pesquisa}
                    onChange={(event) => setPesquisa(event.target.value)}
                    placeholder="Pesquisar por nome, código ou marca..."
                    className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#EB1300] focus:ring-2 focus:ring-red-100"
                />

                <select
                    value={filtroCategoria}
                    onChange={(event) =>
                        setFiltroCategoria(event.target.value)
                    }
                    className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-[#EB1300] focus:ring-2 focus:ring-red-100"
                >
                    <option value="">Todas as categorias</option>

                    {categorias.map((categoria) => (
                        <option key={categoria} value={categoria}>
                            {categoria}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={carregarProdutos}
                    disabled={carregandoLista}
                    className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-50"
                >
                    {carregandoLista ? "Atualizando..." : "Atualizar"}
                </button>
            </div>

            <Mensagem>{erroLista}</Mensagem>

            {carregandoLista ? (
                <p className="py-10 text-center text-sm text-stone-500">
                    Carregando produtos...
                </p>
            ) : produtosFiltrados.length === 0 ? (
                <p className="rounded-xl border border-stone-200 bg-white py-10 text-center text-sm text-stone-500">
                    Nenhum produto encontrado.
                </p>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-stone-100 text-stone-600">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">
                                        Produto
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Código de barras
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Categoria
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Preço
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Estoque
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-100">
                                {produtosExibidos.map((produto) => (
                                    <tr
                                        key={produto.id}
                                        className="transition-colors hover:bg-stone-50"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                {produto.imagemUrl ? (
                                                    <img
                                                        src={produto.imagemUrl}
                                                        alt={produto.nome}
                                                        className="h-11 w-11 shrink-0 rounded-lg border border-stone-200 bg-white object-contain p-1"
                                                    />
                                                ) : (
                                                    <div className="h-11 w-11 shrink-0 rounded-lg bg-stone-100" />
                                                )}

                                                <div className="min-w-0">
                                                    <p className="font-semibold text-stone-800">
                                                        {produto.nome}
                                                    </p>

                                                    {produto.marca && (
                                                        <p className="mt-0.5 text-xs text-stone-500">
                                                            {produto.marca}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3 text-stone-600">
                                            {produto.codigoBarras || "—"}
                                        </td>

                                        <td className="px-4 py-3 text-stone-600">
                                            {produto.categoria || "—"}
                                        </td>

                                        <td className="px-4 py-3 font-semibold text-stone-800">
                                            {formatarMoeda(
                                                produto.precoVendaCentavos
                                            )}
                                        </td>

                                        <td className="px-4 py-3 text-stone-600">
                                            {produto.quantidadeEstoque ?? "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-stone-500">
                        <span>
                            Exibindo {produtosExibidos.length} de{" "}
                            {produtosFiltrados.length} produtos
                        </span>

                        {produtosFiltrados.length > 10 && (
                            <button
                                type="button"
                                onClick={() =>
                                    setMostrarTodos((atual) => !atual)
                                }
                                className="font-semibold text-[#EB1300] transition hover:text-[#B81000]"
                            >
                                {mostrarTodos
                                    ? "Mostrar menos"
                                    : "Mostrar todos"}
                            </button>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}

export default ListagemProdutos;
