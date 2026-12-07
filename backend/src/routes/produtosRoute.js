import { Router } from "express";

import {
    listarProdutos,
    buscarProdutoPorId,
    buscarProdutoPorCodigoBarras,
    cadastrarProduto,
    atualizarProduto,
    deletarProduto
} from "../controllers/produtosController.js";

import {
    receberImagemProduto
} from "../middlewares/uploadImagemMiddleware.js";

const router = Router();

router.get("/", listarProdutos);

router.get("/codigo-barras/:codigoBarras", buscarProdutoPorCodigoBarras);

router.get("/:id", buscarProdutoPorId);

router.post("/", receberImagemProduto, cadastrarProduto);

router.put("/:id", receberImagemProduto, atualizarProduto);

router.delete("/:id", deletarProduto);

export default router;
