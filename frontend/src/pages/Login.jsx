import { useState } from "react";

import { entrarComEmailSenha } from "../services/supabaseAuthService";
import logoEsquina from "../assets/images/tiopatinhas.png";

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
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FEFCFA] px-4 py-12">
            {/* Detalhes decorativos do fundo */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#F5CC26]/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-[#FB560B]/10 blur-3xl" />

            <section className="relative z-10 w-full max-w-md">
                {/* Logo da loja */}
                <div className="mb-[-1.5rem] flex justify-center">
                    <img
                        src={logoEsquina}
                        alt="Logo Esquina das Variedades"
                        className="h-38 w-54 object-contain sm:h-50"
                    />
                </div>

                {/* Painel de login */}
                <div className="rounded-[1rem] bg-[#EB1300] px-6 pb-8 pt-6 shadow-[0_20px_50px_rgba(120,30,15,0.16)] sm:px-10 sm:pb-5">
                    <div className="mb-8 text-center">
                        <h1 className="text-5xl font-black text-[#F5CC26]">
                            LOGIN
                        </h1>

                        <p className="mt-2 text-sm font-medium text-white/85">
                            Acesse o sistema de gestão da Esquina das Variedades.
                        </p>
                    </div>

                    <form
                        onSubmit={handleLogin}
                        className="flex flex-col gap-2"
                    >
                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="email"
                                className="text-xs font-bold uppercase tracking-wide text-white"
                            >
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
                                placeholder="operador@loja.com"
                                className="w-full rounded-full border-2 border-transparent bg-[#FEFCFA] px-5 py-3 text-sm text-[#292524] outline-none transition placeholder:text-gray-400 focus:border-[#F5CC26] focus:ring-4 focus:ring-[#F5CC26]/20 disabled:opacity-60"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="senha"
                                className="text-xs font-bold uppercase tracking-wide text-white"
                            >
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
                                placeholder="Digite sua senha"
                                className="w-full rounded-full border-2 border-transparent bg-[#FEFCFA] px-5 py-3 text-sm text-[#292524] outline-none transition placeholder:text-gray-400 focus:border-[#F5CC26] focus:ring-4 focus:ring-[#F5CC26]/20 disabled:opacity-60"
                            />
                        </div>

                        <p className="text-center text-[11px] font-medium leading-relaxed text-black">
                            Acesso exclusivo ao proprietário e operador autorizado.
                        </p>

                        {erro && (
                            <div
                                role="alert"
                                className="rounded-xl border border-white/20 bg-black/10 px-4 py-3 text-center text-sm font-medium text-white"
                            >
                                {erro}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={carregando}
                            className="mt-1 rounded-full bg-[#F5CC26] px-6 py-3.5 text-sm font-extrabold uppercase tracking-wide text-white shadow-md transition hover:bg-[#F9D94B] hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {carregando ? "Entrando..." : "Entrar"}
                        </button>
                    </form>
                </div>
            </section>
        </main>
    );
}

export default Login;
