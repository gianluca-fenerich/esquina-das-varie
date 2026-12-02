import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(
        "As variáveis de ambiente do Supabase não foram configuradas."
    );
}

export const supabase = createClient(
    supabaseUrl,
    supabasePublishableKey
);

export async function entrarComEmailSenha(email, senha) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: senha
    });

    if (error) {
        throw error;
    }

    return data;
}

export async function obterSessao() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        throw error;
    }

    return data.session;
}

export async function sairDaSessao() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        throw error;
    }
}

export function observarSessao(callback) {
    const { data } = supabase.auth.onAuthStateChange(
        (_evento, sessao) => {
            callback(sessao);
        }
    );

    return data.subscription;
}
