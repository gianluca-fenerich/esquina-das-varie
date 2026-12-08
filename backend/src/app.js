
import express from "express";
import cors from "cors";

import produtosRoutes from "./routes/produtosRoute.js";
import consultaExternaRoutes from "./routes/consultaExternaRoute.js";
import vendasRoutes from "./routes/vendasRoute.js";
import clientesRoutes from "./routes/clientesRoute.js";
import contasReceberRoutes from "./routes/contasReceberRoute.js";
import devolucoesRoutes from "./routes/devolucoesRoute.js";

import { autenticarOperador } from "./middlewares/autenticacaoMiddleware.js";

const app = express();

const origensPermitidas = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: origensPermitidas,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
}));

app.use(express.json());

app.get("/", (req, res) => {
    return res.status(200).json({
        mensagem: "API da Esquina das Variedades está funcionando."
    });
});

app.use("/produtos", autenticarOperador, produtosRoutes);
app.use("/consulta-externa", autenticarOperador, consultaExternaRoutes);
app.use("/vendas", autenticarOperador, vendasRoutes);
app.use("/clientes", autenticarOperador, clientesRoutes);
app.use("/contas-receber", autenticarOperador, contasReceberRoutes);
app.use("/devolucoes", autenticarOperador, devolucoesRoutes);

export default app;
