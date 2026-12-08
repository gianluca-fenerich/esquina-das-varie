import { supabase } from "./supabaseAuthService";

export const API_URL = import.meta.env.VITE_API_URL;

export async function requisitarDados(
    url,
    mensagemErro,
    opcoes = {}
) {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        throw new Error("Erro ao obter sessão de autenticação.");
    }

    const token = data.session?.access_token;

    const headers = new Headers(opcoes.headers || {});

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(url, {
        ...opcoes,
        headers
    });

    const texto = await response.text();

    let dados = {};

    try {
        dados = texto ? JSON.parse(texto) : {};
    } catch {
        throw new Error("A API retornou uma resposta inválida.");
    }

    if (!response.ok) {
        throw new Error(dados.mensagem || mensagemErro);
    }

    return dados;
}