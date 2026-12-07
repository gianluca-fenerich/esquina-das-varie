import { useEffect, useState } from "react";

import CampoFormulario from "./CampoFormulario";
import Mensagem from "./Mensagem";

function EdicaoProduto({
    codigoBarrasEdicao,
    setCodigoBarrasEdicao,
    consultarProdutoEdicao,
    carregandoEdicao,
    mensagemEdicao,
    tipoMensagemEdicao,
    produtoEdicao,
    dadosEdicao,
    produtoExternoEdicao,
    consultandoSI5Edicao,
    consultarDadosSI5Edicao,
    aplicarDadosSI5NaEdicao,
    atualizarCampoEdicao,
    salvarEdicaoProduto,
    salvandoEdicao,
    imagemEdicaoArquivo,
    atualizarImagemEdicao,
    removerImagemEdicao,
    solicitarRemocaoImagemEdicao
}) {
    const [imagemPreview, setImagemPreview] = useState("");

    useEffect(() => {
        if (!imagemEdicaoArquivo) {
            setImagemPreview("");
            return;
        }

        const url = URL.createObjectURL(imagemEdicaoArquivo);
        setImagemPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [imagemEdicaoArquivo]);

    function selecionarImagem(event) {
        const arquivo = event.target.files?.[0];

        if (!arquivo) return;

        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!tiposPermitidos.includes(arquivo.type)) {
            alert("Formato inválido. Selecione JPG, PNG ou WebP.");
            event.target.value = "";
            return;
        }

        if (arquivo.size > 5 * 1024 * 1024) {
            alert("A imagem deve ter no máximo 5 MB.");
            event.target.value = "";
            return;
        }

        atualizarImagemEdicao(arquivo);
    }

    function removerImagemSelecionada() {
        atualizarImagemEdicao(null);
    }

    return (
        <section className="max-w-3xl space-y-5">
            <div>
                <h2 className="text-lg font-semibold text-gray-900">
                    Editar produto
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Consulte um produto cadastrado pelo código de barras.
                    Depois, você poderá complementar os dados pela SI5.
                </p>
            </div>

            <form
                onSubmit={consultarProdutoEdicao}
                className="flex flex-col gap-3 sm:flex-row"
            >
                <input
                    value={codigoBarrasEdicao}
                    onChange={(event) =>
                        setCodigoBarrasEdicao(event.target.value)
                    }
                    placeholder="Código de barras do produto"
                    inputMode="numeric"
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
                />

                <button
                    type="submit"
                    disabled={carregandoEdicao}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {carregandoEdicao
                        ? "Consultando..."
                        : "Consultar produto"}
                </button>
            </form>

            <Mensagem tipo={tipoMensagemEdicao}>
                {mensagemEdicao}
            </Mensagem>

            {produtoEdicao && (
                <div className="space-y-5 rounded-xl border border-gray-200 p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        {imagemPreview ? (
                            <img
                                src={imagemPreview}
                                alt={dadosEdicao.nome}
                                className="h-28 w-28 rounded-lg border border-gray-200 bg-white object-contain"
                            />
                        ) : dadosEdicao.imagemUrl && !removerImagemEdicao ? (
                            <img
                                src={dadosEdicao.imagemUrl}
                                alt={dadosEdicao.nome}
                                className="h-28 w-28 rounded-lg border border-gray-200 bg-white object-contain"
                            />
                        ) : (
                            <div className="flex h-28 w-28 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                                Sem imagem
                            </div>
                        )}

                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">
                                {produtoEdicao.nome}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Código: {produtoEdicao.codigoBarras}
                            </p>

                            <button
                                type="button"
                                onClick={consultarDadosSI5Edicao}
                                disabled={consultandoSI5Edicao}
                                className="mt-3 rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                            >
                                {consultandoSI5Edicao
                                    ? "Consultando SI5..."
                                    : "Consultar dados na SI5"}
                            </button>
                        </div>
                    </div>

                    {produtoExternoEdicao && (
                        <div className="space-y-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
                            <div>
                                <h3 className="font-semibold text-blue-900">
                                    Dados encontrados na SI5
                                </h3>

                                <p className="mt-1 text-sm text-blue-800">
                                    Confira os dados. Eles só serão
                                    transferidos para o formulário
                                    quando você clicar em aplicar.
                                </p>
                            </div>

                            {produtoExternoEdicao.imagemUrl && (
                                <img
                                    src={produtoExternoEdicao.imagemUrl}
                                    alt={
                                        produtoExternoEdicao.nome ||
                                        "Imagem externa do produto"
                                    }
                                    className="h-28 w-28 rounded-lg border border-blue-200 bg-white object-contain"
                                />
                            )}

                            <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-blue-700">
                                        Nome
                                    </dt>
                                    <dd className="font-medium text-blue-950">
                                        {produtoExternoEdicao.nome ||
                                            "Não informado"}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-blue-700">
                                        Marca
                                    </dt>
                                    <dd className="font-medium text-blue-950">
                                        {produtoExternoEdicao.marca ||
                                            "Não informada"}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-blue-700">
                                        Categoria
                                    </dt>
                                    <dd className="font-medium text-blue-950">
                                        {produtoExternoEdicao.categoria ||
                                            "Não informada"}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-blue-700">
                                        Imagem
                                    </dt>
                                    <dd className="break-all font-medium text-blue-950">
                                        {produtoExternoEdicao.imagemUrl
                                            ? "Imagem disponível"
                                            : "Não informada"}
                                    </dd>
                                </div>
                            </dl>

                            <button
                                type="button"
                                onClick={aplicarDadosSI5NaEdicao}
                                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                Aplicar dados da SI5
                            </button>
                        </div>
                    )}

                    <form
                        onSubmit={salvarEdicaoProduto}
                        className="space-y-4"
                    >
                        <h3 className="font-semibold text-gray-900">
                            Formulário de edição
                        </h3>

                        <div className="space-y-3">
                            <span className="block text-sm font-medium text-gray-700">
                                Imagem do produto
                            </span>

                            <div className="flex flex-col gap-3">
                                <label className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
                                    Escolher nova imagem
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={selecionarImagem}
                                        className="hidden"
                                    />
                                </label>

                                <p className="text-xs text-gray-500">
                                    JPG, PNG ou WebP. Tamanho máximo: 5 MB.
                                </p>

                                {imagemEdicaoArquivo && (
                                    <div className="flex items-center gap-2">
                                        <span className="max-w-48 truncate text-xs text-gray-600">
                                            {imagemEdicaoArquivo.name}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={removerImagemSelecionada}
                                            className="text-xs font-medium text-red-600 hover:text-red-700"
                                        >
                                            Desfazer seleção
                                        </button>
                                    </div>
                                )}

                                {!imagemEdicaoArquivo &&
                                    dadosEdicao.imagemUrl &&
                                    !removerImagemEdicao && (
                                        <button
                                            type="button"
                                            onClick={solicitarRemocaoImagemEdicao}
                                            className="w-fit text-sm font-medium text-red-600 hover:text-red-700"
                                        >
                                            Remover imagem atual
                                        </button>
                                    )}

                                {removerImagemEdicao && (
                                    <p className="text-sm text-red-600">
                                        A imagem atual será removida ao salvar as alterações.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <CampoFormulario
                                label="Nome"
                                value={dadosEdicao.nome}
                                onChange={(event) =>
                                    atualizarCampoEdicao(
                                        "nome",
                                        event.target.value
                                    )
                                }
                                required
                            />

                            <CampoFormulario
                                label="Código de barras"
                                value={dadosEdicao.codigoBarras}
                                onChange={(event) =>
                                    atualizarCampoEdicao(
                                        "codigoBarras",
                                        event.target.value
                                    )
                                }
                            />

                            <CampoFormulario
                                label="Marca"
                                value={dadosEdicao.marca}
                                onChange={(event) =>
                                    atualizarCampoEdicao(
                                        "marca",
                                        event.target.value
                                    )
                                }
                            />

                            <CampoFormulario
                                label="Categoria"
                                value={dadosEdicao.categoria}
                                onChange={(event) =>
                                    atualizarCampoEdicao(
                                        "categoria",
                                        event.target.value
                                    )
                                }
                            />

                            <CampoFormulario
                                label="Preço de custo (R$)"
                                type="number"
                                min="0"
                                step="0.01"
                                value={dadosEdicao.precoCusto}
                                onChange={(event) =>
                                    atualizarCampoEdicao(
                                        "precoCusto",
                                        event.target.value
                                    )
                                }
                                required
                            />

                            <CampoFormulario
                                label="Preço de venda (R$)"
                                type="number"
                                min="0"
                                step="0.01"
                                value={dadosEdicao.precoVenda}
                                onChange={(event) =>
                                    atualizarCampoEdicao(
                                        "precoVenda",
                                        event.target.value
                                    )
                                }
                                required
                            />

                            <CampoFormulario
                                label="Quantidade em estoque"
                                type="number"
                                min="0"
                                step="1"
                                value={dadosEdicao.quantidadeEstoque}
                                onChange={(event) =>
                                    atualizarCampoEdicao(
                                        "quantidadeEstoque",
                                        event.target.value
                                    )
                                }
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={salvandoEdicao}
                            className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            {salvandoEdicao
                                ? "Salvando..."
                                : "Salvar alterações"}
                        </button>
                    </form>
                </div>
            )}
        </section>
    );
}

export default EdicaoProduto;
