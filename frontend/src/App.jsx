import { useState } from "react";

import Caixa from "./pages/Caixa";
import Produtos from "./pages/Produtos";
import Registro from "./pages/Registro";
import ContasReceber from "./pages/ContasReceber";
import Login from "./pages/Login";

import { useAuth } from "./contexts/AuthContext";
import { sairDaSessao } from "./services/supabaseAuthService";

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

            setErroLogout("Não foi possível encerrar a sessão.");
        }
    }

    if (carregando) {
        return (
            <main className="flex min-h-screen items-center justify-center">
                <p>Verificando sessão...</p>
            </main>
        );
    }

    if (!autenticado) {
        return <Login />;
    }

    return (
        <>
            <header className="flex flex-wrap items-center justify-between gap-4 border-b p-4">
                <nav className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setPaginaAtual("caixa")}
                    >
                        Caixa
                    </button>

                    <button
                        type="button"
                        onClick={() => setPaginaAtual("produtos")}
                    >
                        Produtos
                    </button>

                    <button
                        type="button"
                        onClick={() => setPaginaAtual("registro")}
                    >
                        Registro
                    </button>

                    <button
                        type="button"
                        onClick={() => setPaginaAtual("contas-receber")}
                    >
                        Contas a Receber
                    </button>
                </nav>

                <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">
                        {usuario?.email}
                    </span>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                    >
                        Sair
                    </button>
                </div>
            </header>

            {erroLogout && (
                <p className="m-4 rounded bg-red-100 p-3 text-red-700">
                    {erroLogout}
                </p>
            )}

            {paginaAtual === "caixa" && <Caixa />}
            {paginaAtual === "produtos" && <Produtos />}
            {paginaAtual === "registro" && <Registro />}
            {paginaAtual === "contas-receber" && <ContasReceber />}
        </>
    );
}

export default App;
