import { supabase } from "../config/supabaseClient.js";

const operadorAutorizadoId = process.env.OPERADOR_SUPABASE_UID;

if (!operadorAutorizadoId) {
    throw new Error(
        "A variável OPERADOR_SUPABASE_UID não foi configurada."
    );
}

export async function autenticarOperador(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            mensagem: "Autenticação necessária."
        });
    }

    const correspondencia = authorization.match(/^Bearer\s+(.+)$/i);

    if (!correspondencia) {
        return res.status(401).json({
            mensagem: "Formato do token de autenticação inválido."
        });
    }

    const token = correspondencia[1];

    try {
        const { data, error } = await supabase.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                mensagem: "Token inválido ou sessão expirada."
            });
        }

        if (data.user.id !== operadorAutorizadoId) {
            return res.status(403).json({
                mensagem: "Você não tem permissão para acessar o sistema."
            });
        }

        req.usuario = data.user;

        return next();
    } catch (error) {
        console.error("Erro ao autenticar usuário:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao verificar autenticação."
        });
    }
}