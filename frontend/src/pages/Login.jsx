import { useState } from "react";

import { entrarComEmailSenha } from "../services/supabaseAuthService";

function Login() {
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();

        setErro("");
        setCarregando(true);

        try {
            await entrarComEmailSenha(email.trim(), senha);
        } catch (error) {
            console.error("Erro ao realizar login:", error);

            setErro("E-mail ou senha inválidos.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
            <section className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
                <h1 className="mb-2 text-center text-2xl font-bold">
                    Esquina das Variedades
                </h1>

                <p className="mb-6 text-center text-gray-600">
                    Acesse o sistema
                </p>

                <form
                    onSubmit={handleLogin}
                    className="flex flex-col gap-4"
                >
                    <div className="flex flex-col gap-1">
                        <label htmlFor="email" className="font-medium">
                            E-mail
                        </label>

                        <input
                            id="email"
                            type="email"
                            autoComplete="username"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            required
                            disabled={carregando}
                            className="rounded border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label htmlFor="senha" className="font-medium">
                            Senha
                        </label>

                        <input
                            id="senha"
                            type="password"
                            autoComplete="current-password"
                            value={senha}
                            onChange={(event) =>
                                setSenha(event.target.value)
                            }
                            required
                            disabled={carregando}
                            className="rounded border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {erro && (
                        <p
                            role="alert"
                            className="rounded bg-red-100 p-3 text-sm text-red-700"
                        >
                            {erro}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={carregando}
                        className="mt-2 rounded bg-blue-600 p-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {carregando ? "Entrando..." : "Entrar"}
                    </button>
                </form>
            </section>
        </main>
    );
}

export default Login;
