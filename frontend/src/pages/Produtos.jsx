import {
    SECOES,
    formatarMoeda
} from "../utils/produtosUtils";

import useProdutos from "../hooks/useProdutos";

import ListagemProdutos from "../components/ListagemProdutos";
import CadastroProduto from "../components/CadastroProduto";
import EdicaoProduto from "../components/EdicaoProduto";
import ExclusaoProduto from "../components/ExclusaoProduto";
import DevolucoesProdutos from "../components/DevolucoesProdutos";

function Produtos() {
    const {
        secaoAtual,
        produtos,
        carregandoLista,
        erroLista,

        pesquisa,
        setPesquisa,
        filtroCategoria,
        setFiltroCategoria,
        mostrarTodos,
        setMostrarTodos,
        categorias,
        produtosFiltrados,
        produtosExibidos,

        codigoBarrasCadastro,
        setCodigoBarrasCadastro,
        dadosCadastro,
        formularioCadastroAberto,
        carregandoCadastro,
        mensagemCadastro,
        tipoMensagemCadastro,
        imagemCadastroArquivo,
        atualizarImagemCadastro,

        codigoBarrasEdicao,
        setCodigoBarrasEdicao,
        produtoEdicao,
        dadosEdicao,
        produtoExternoEdicao,
        carregandoEdicao,
        consultandoSI5Edicao,
        salvandoEdicao,
        mensagemEdicao,
        tipoMensagemEdicao,
        imagemEdicaoArquivo,
        atualizarImagemEdicao,
        removerImagemEdicao,
        solicitarRemocaoImagemEdicao,

        produtoExclusao,
        confirmarExclusao,
        setConfirmarExclusao,
        carregandoExclusao,
        mensagemExclusao,
        tipoMensagemExclusao,

        carregarProdutos,
        mudarSecao,
        atualizarCampoCadastro,
        atualizarCampoEdicao,
        iniciarCadastroManual,
        consultarProdutoCadastro,
        salvarCadastroProduto,
        consultarProdutoEdicao,
        selecionarProdutoEdicao,
        consultarDadosSI5Edicao,
        aplicarDadosSI5NaEdicao,
        salvarEdicaoProduto,
        selecionarProdutoExclusao,
        confirmarExclusaoProduto
    } = useProdutos();

    return (
        <main className="mx-auto w-full max-w-7xl space-y-5 px-4 pb-6 sm:px-6">
            <nav
                className="flex flex-wrap gap-2 border-b border-stone-200 pb-3"
                aria-label="Seções de produtos"
            >
                {SECOES.map((secao) => (
                    <button
                        key={secao.id}
                        type="button"
                        onClick={() => mudarSecao(secao.id)}
                        aria-current={
                            secaoAtual === secao.id ? "page" : undefined
                        }
                        className={`
                            rounded-xl px-4 py-2.5 text-sm font-semibold
                            transition-colors duration-150
                            ${
                                secaoAtual === secao.id
                                    ? "bg-[#EB1300] text-white shadow-sm"
                                    : "bg-white text-stone-600 hover:bg-stone-100"
                            }
                        `}
                    >
                        {secao.nome}
                    </button>
                ))}
            </nav>

            {secaoAtual === "listagem" && (
                <ListagemProdutos
                    pesquisa={pesquisa}
                    setPesquisa={setPesquisa}
                    filtroCategoria={filtroCategoria}
                    setFiltroCategoria={setFiltroCategoria}
                    categorias={categorias}
                    carregarProdutos={carregarProdutos}
                    carregandoLista={carregandoLista}
                    erroLista={erroLista}
                    produtosFiltrados={produtosFiltrados}
                    produtosExibidos={produtosExibidos}
                    mostrarTodos={mostrarTodos}
                    setMostrarTodos={setMostrarTodos}
                    formatarMoeda={formatarMoeda}
                />
            )}

            {secaoAtual === "cadastro" && (
                <CadastroProduto
                    codigoBarrasCadastro={codigoBarrasCadastro}
                    setCodigoBarrasCadastro={setCodigoBarrasCadastro}
                    consultarProdutoCadastro={consultarProdutoCadastro}
                    iniciarCadastroManual={iniciarCadastroManual}
                    formularioCadastroAberto={formularioCadastroAberto}
                    carregandoCadastro={carregandoCadastro}
                    mensagemCadastro={mensagemCadastro}
                    tipoMensagemCadastro={tipoMensagemCadastro}
                    dadosCadastro={dadosCadastro}
                    atualizarCampoCadastro={atualizarCampoCadastro}
                    salvarCadastroProduto={salvarCadastroProduto}
                    imagemCadastroArquivo={imagemCadastroArquivo}
                    setImagemCadastroArquivo={atualizarImagemCadastro}
                />
            )}

            {secaoAtual === "edicao" && (
                <EdicaoProduto
                    produtos={produtos}
                    codigoBarrasEdicao={codigoBarrasEdicao}
                    setCodigoBarrasEdicao={setCodigoBarrasEdicao}
                    consultarProdutoEdicao={consultarProdutoEdicao}
                    selecionarProdutoEdicao={selecionarProdutoEdicao}
                    carregandoEdicao={carregandoEdicao}
                    mensagemEdicao={mensagemEdicao}
                    tipoMensagemEdicao={tipoMensagemEdicao}
                    produtoEdicao={produtoEdicao}
                    dadosEdicao={dadosEdicao}
                    produtoExternoEdicao={produtoExternoEdicao}
                    consultandoSI5Edicao={consultandoSI5Edicao}
                    consultarDadosSI5Edicao={consultarDadosSI5Edicao}
                    aplicarDadosSI5NaEdicao={aplicarDadosSI5NaEdicao}
                    atualizarCampoEdicao={atualizarCampoEdicao}
                    salvarEdicaoProduto={salvarEdicaoProduto}
                    salvandoEdicao={salvandoEdicao}
                    imagemEdicaoArquivo={imagemEdicaoArquivo}
                    atualizarImagemEdicao={atualizarImagemEdicao}
                    removerImagemEdicao={removerImagemEdicao}
                    solicitarRemocaoImagemEdicao={solicitarRemocaoImagemEdicao}
                />
            )}

            {secaoAtual === "exclusao" && (
                <ExclusaoProduto
                    produtos={produtos}
                    produtoExclusao={produtoExclusao}
                    selecionarProdutoExclusao={selecionarProdutoExclusao}
                    confirmarExclusao={confirmarExclusao}
                    setConfirmarExclusao={setConfirmarExclusao}
                    carregandoExclusao={carregandoExclusao}
                    mensagemExclusao={mensagemExclusao}
                    tipoMensagemExclusao={tipoMensagemExclusao}
                    confirmarExclusaoProduto={confirmarExclusaoProduto}
                    formatarMoeda={formatarMoeda}
                />
            )}

            {secaoAtual === "devolucoes" && (
                <DevolucoesProdutos />
            )}
        </main>
    );
}

export default Produtos;
