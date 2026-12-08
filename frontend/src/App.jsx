import { useState } from "react";

import Caixa from "./pages/Caixa";
import Produtos from "./pages/Produtos";
import Registro from "./pages/Registro";
import ContasReceber from "./pages/ContasReceber";
import Login from "./pages/Login";

import logoEsquina from "./assets/images/tiopatinhas.png";

import { useAuth } from "./contexts/AuthContext";
import { sairDaSessao } from "./services/supabaseAuthService";

import caixaIcone from "./assets/icons/caixa.png";
import produtosIcone from "./assets/icons/produtos.png";
import registroIcone from "./assets/icons/registro.png";
import contasReceberIcone from "./assets/icons/contas-receber.png";

const paginas = [
    {
        id: "caixa",
        nome: "Caixa",
        descricao: "Frente de caixa",
        simbolo: "C",
        icone: caixaIcone
    },
    {
        id: "produtos",
        nome: "Produtos",
        descricao: "Catálogo e estoque",
        simbolo: "P",
        icone: produtosIcone
    },
    {
        id: "registro",
        nome: "Registro",
        descricao: "Histórico de vendas",
        simbolo: "R",
        icone: registroIcone
    },
    {
        id: "contas-receber",
        nome: "Contas a Receber",
        descricao: "Controle de recebimentos",
        simbolo: "CR",
        icone: contasReceberIcone
    },
];

function IconeNavegacao({ pagina, ativa }) {
    const [iconeCarregado, setIconeCarregado] = useState(false);

    return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center">
            {!pagina.icone || !iconeCarregado ? (
                <span
                    aria-hidden="true"
                    className="text-sm font-bold"
                >
                    {pagina.simbolo}
                </span>
            ) : null}

            {pagina.icone && (
                <img
                    src={pagina.icone}
                    alt=""
                    aria-hidden="true"
                    onLoad={() => setIconeCarregado(true)}
                    onError={() => setIconeCarregado(false)}
                    className={`
                        h-6 w-6 object-contain
                        ${ativa ? "brightness-0" : "brightness-0 invert"}
                        ${iconeCarregado ? "block" : "hidden"}
                    `}
                />
            )}
        </span>
    );
}

function App() {
    const {
        usuario,
        autenticado,
        carregando
    } = useAuth();

    const [paginaAtual, setPaginaAtual] = useState("caixa");
    const [erroLogout, setErroLogout] = useState("");

    async function handleLogout() {
        setErroLogout("");

        try {
            await sairDaSessao();
        } catch (error) {
            console.error("Erro ao sair do sistema:", error);

            setErroLogout(
                "Não foi possível encerrar a sessão."
            );
        }
    }

    if (carregando) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#FEFCFA]">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCDCDC] border-t-[#EB1300]" />

                    <p className="text-sm font-medium text-gray-500">
                        Verificando sessão...
                    </p>
                </div>
            </main>
        );
    }

    if (!autenticado) {
        return <Login />;
    }

    const paginaSelecionada = paginas.find(
        (pagina) => pagina.id === paginaAtual
    );

    function renderizarPagina() {
        switch (paginaAtual) {
            case "caixa":
                return <Caixa />;

            case "produtos":
                return <Produtos />;

            case "registro":
                return <Registro />;

            case "contas-receber":
                return <ContasReceber />;

            default:
                return <Caixa />;
        }
    }

    function renderizarNavegacao(mobile = false) {
        return (
            <nav
                className={
                    mobile
                        ? "flex gap-2 overflow-x-auto px-4 pb-3"
                        : "flex flex-col gap-2"
                }
                aria-label="Navegação principal"
            >
                {paginas.map((pagina) => {
                    const ativa = paginaAtual === pagina.id;

                    return (
                        <button
                            key={pagina.id}
                            type="button"
                            onClick={() => setPaginaAtual(pagina.id)}
                            aria-current={ativa ? "page" : undefined}
                            className={`
                                flex shrink-0 items-center gap-3
                                rounded-xl px-4 py-3
                                text-left text-sm font-semibold
                                transition-colors duration-150
                                ${
                                    ativa
                                        ? "bg-[#F5CC26] text-[#3B211B] shadow-sm"
                                        : mobile
                                            ? "bg-white/10 text-white hover:bg-white/20"
                                            : "text-white/85 hover:bg-white/10 hover:text-white"
                                }
                            `}
                        >
                            <IconeNavegacao
                                pagina={pagina}
                                ativa={ativa}
                            />

                            <span className="whitespace-nowrap">
                                {pagina.nome}
                            </span>
                        </button>
                    );
                })}
            </nav>
        );
    }

    return (
        <div className="h-screen overflow-hidden bg-[#F5F5F5] text-[#292524]">
            <div className="flex h-full min-h-0">

                <aside className="hidden h-full w-72 shrink-0 flex-col overflow-hidden bg-[#EB1300] text-white lg:flex">

                    <div className="shrink-0 border-b border-white/15 px-6 py-6">
                        <div className="flex flex-col items-center text-center">
                            <img
                                src={logoEsquina}
                                alt="Logo Esquina das Variedades"
                                className="h-24 w-full object-contain"
                            />

                            <h1 className="text-xl font-extrabold leading-tight tracking-tight">
                                Esquina das

                                <span className="block text-[#F5CC26]">
                                    Variedades
                                </span>
                            </h1>
                        </div>
                    </div>

                    <div className="min-h-0 flex-1 px-4 py-6">
                        <p className="mb-4 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
                            Menu principal
                        </p>

                        {renderizarNavegacao()}
                    </div>

                    <div className="shrink-0 border-t border-white/15 p-4">
                        <div className="mb-4 rounded-xl bg-black/10 p-3">
                            <p className="text-xs text-white/60">
                                Operador conectado
                            </p>

                            <p className="mt-1 truncate text-sm font-semibold">
                                {usuario?.email}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center justify-center rounded-xl border border-white/25 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                        >
                            Sair do sistema
                        </button>
                    </div>
                </aside>

                <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">

                    <div className="shrink-0 bg-[#EB1300] pt-3 lg:hidden">
                        {renderizarNavegacao(true)}
                    </div>

                    {erroLogout && (
                        <div className="mx-4 mt-4 shrink-0 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:mx-6 lg:mx-8">
                            {erroLogout}
                        </div>
                    )}

                    <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-2 sm:px-6 sm:pt-6 sm:pb-3 lg:px-8 lg:pt-8 lg:pb-3">
                        <div className="mx-auto w-full max-w-[1600px]">

                            <div className="flex items-center justify-center gap-3">
                                {paginaSelecionada?.icone ? (
                                    <img
                                        src={paginaSelecionada.icone}
                                        alt=""
                                        aria-hidden="true"
                                        className="h-15 w-15 object-contain brightness-0 saturate-100 [filter:brightness(0)_saturate(100%)_invert(16%)_sepia(98%)_saturate(5425%)_hue-rotate(1deg)_brightness(95%)_contrast(112%)]"
                                    />
                                ) : (
                                    <span className="flex h-15 w-15 items-center justify-center text-4xl font-extrabold text-[#EB1300]">
                                        {paginaSelecionada?.simbolo}
                                    </span>
                                )}

                                <h1 className="text-4xl font-extrabold uppercase tracking-wide text-[#EB1300]">
                                    {paginaSelecionada?.nome}
                                </h1>
                            </div>

                            <div className="mt-6">
                                {renderizarPagina()}
                            </div>

                        </div>
                    </main>

                    <footer className="shrink-0 border-t border-[#E7E5E4] bg-white px-4 py-3 text-center text-xs text-gray-500">
                        Esquina das Variedades · Sistema de Gestão
                    </footer>
                </div>
            </div>
        </div>
    );
}

export default App;
