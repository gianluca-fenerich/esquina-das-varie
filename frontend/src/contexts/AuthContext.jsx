import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import {
    obterSessao,
    observarSessao
} from "../services/supabaseAuthService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [sessao, setSessao] = useState(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        let ativo = true;

        const subscription = observarSessao((novaSessao) => {
            if (!ativo) {
                return;
            }

            setSessao(novaSessao);
            setCarregando(false);
        });

        obterSessao()
            .then((sessaoAtual) => {
                if (!ativo) {
                    return;
                }

                setSessao(sessaoAtual);
            })
            .catch((error) => {
                console.error("Erro ao obter sessão:", error);
            })
            .finally(() => {
                if (ativo) {
                    setCarregando(false);
                }
            });

        return () => {
            ativo = false;
            subscription.unsubscribe();
        };
    }, []);

    const usuario = sessao?.user ?? null;
    const autenticado = Boolean(sessao);

    return (
        <AuthContext.Provider
            value={{
                sessao,
                usuario,
                autenticado,
                carregando
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContext);

    if (contexto === null) {
        throw new Error(
            "useAuth deve ser utilizado dentro de AuthProvider."
        );
    }

    return contexto;
}
