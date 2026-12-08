import { Router } from "express";

import {
    registrarDevolucao,
    registrarReembolso,
    listarDevolucoesPorVenda
} from "../controllers/devolucoesController.js";

const router = Router();

router.get("/venda/:vendaId", listarDevolucoesPorVenda);
router.post("/", registrarDevolucao);
router.post("/:id/reembolsos", registrarReembolso);

export default router;