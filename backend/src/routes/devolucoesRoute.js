import { Router } from "express";

import {
    registrarDevolucao,
    registrarReembolsoDevolucao,
    consultarVendaParaDevolucao
} from "../controllers/devolucoesController.js";

const router = Router();

router.get("/venda/:vendaId", consultarVendaParaDevolucao);
router.post("/", registrarDevolucao);
router.post("/:id/reembolsos", registrarReembolsoDevolucao);

export default router;
