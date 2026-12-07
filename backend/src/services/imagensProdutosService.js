import { randomUUID } from "node:crypto";
import { supabase } from "../config/supabaseClient.js";

const HOST_SI5_PERMITIDO = "cdn3.si5.com.br";
const BUCKET_PRODUTOS = "produtos";
const LIMITE_IMAGEM_BYTES = 5 * 1024 * 1024;
const TEMPO_LIMITE_MS = 10000;

const EXTENSOES_IMAGEM = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
};

function validarAssinaturaImagem(buffer, tipo) {
    if (tipo === "image/jpeg") {
        return buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff;
    }

    if (tipo === "image/png") {
        return buffer.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        );
    }

    if (tipo === "image/webp") {
        return buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP";
    }

    return false;
}

async function enviarImagemParaStorage(buffer, tipo, extensao) {
    const nomeArquivo = `${randomUUID()}.${extensao}`;

    const { error } = await supabase.storage
        .from(BUCKET_PRODUTOS)
        .upload(nomeArquivo, buffer, {
            contentType: tipo,
            cacheControl: "31536000",
            upsert: false
        });

    if (error) {
        throw error;
    }

    const { data } = supabase.storage
        .from(BUCKET_PRODUTOS)
        .getPublicUrl(nomeArquivo);

    return data.publicUrl;
}

async function baixarImagem(url) {
    const endereco = new URL(url);

    if (
        endereco.protocol !== "https:" ||
        endereco.hostname !== HOST_SI5_PERMITIDO ||
        endereco.port !== "" ||
        endereco.username ||
        endereco.password
    ) {
        throw new Error("Endereço de imagem não permitido.");
    }

    const resposta = await fetch(endereco, {
        method: "GET",
        headers: {
            Accept: "image/jpeg, image/png, image/webp"
        },
        redirect: "manual",
        signal: AbortSignal.timeout(TEMPO_LIMITE_MS)
    });

    if (!resposta.ok) {
        throw new Error(`Falha ao baixar imagem: HTTP ${resposta.status}.`);
    }

    const tipo = resposta.headers
        .get("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase();

    const extensao = EXTENSOES_IMAGEM[tipo];

    if (!extensao) {
        throw new Error("Formato de imagem não permitido.");
    }

    const tamanhoDeclarado = Number(
        resposta.headers.get("content-length")
    );

    if (
        Number.isFinite(tamanhoDeclarado) &&
        tamanhoDeclarado > LIMITE_IMAGEM_BYTES
    ) {
        throw new Error("A imagem ultrapassa o limite de 5 MB.");
    }

    if (!resposta.body) {
        throw new Error("A resposta não contém uma imagem.");
    }

    const leitor = resposta.body.getReader();
    const partes = [];
    let tamanhoTotal = 0;

    try {
        while (true) {
            const { done, value } = await leitor.read();

            if (done) break;

            tamanhoTotal += value.length;

            if (tamanhoTotal > LIMITE_IMAGEM_BYTES) {
                await leitor.cancel();
                throw new Error("A imagem ultrapassa o limite de 5 MB.");
            }

            partes.push(Buffer.from(value));
        }
    } finally {
        leitor.releaseLock();
    }

    const imagem = Buffer.concat(partes);

    if (!validarAssinaturaImagem(imagem, tipo)) {
        throw new Error("O conteúdo recebido não corresponde a uma imagem válida.");
    }

    return {
        buffer: imagem,
        tipo,
        extensao
    };
}

export async function copiarImagemSi5ParaStorage(imagemUrl) {
    try {
        const { buffer, tipo, extensao } = await baixarImagem(imagemUrl);

        return await enviarImagemParaStorage(buffer, tipo, extensao);
    } catch (error) {
        console.warn(
            "Não foi possível armazenar a imagem do produto:",
            error.message
        );

        return null;
    }
}

export async function enviarImagemProdutoParaStorage(arquivo) {
    if (!arquivo || !Buffer.isBuffer(arquivo.buffer)) {
        throw new Error("Nenhum arquivo de imagem foi recebido.");
    }

    if (arquivo.size > LIMITE_IMAGEM_BYTES) {
        throw new Error("A imagem ultrapassa o limite de 5 MB.");
    }

    const tipo = arquivo.mimetype;
    const extensao = EXTENSOES_IMAGEM[tipo];

    if (!extensao) {
        throw new Error("Formato de imagem não permitido.");
    }

    if (!validarAssinaturaImagem(arquivo.buffer, tipo)) {
        throw new Error("O conteúdo enviado não corresponde a uma imagem válida.");
    }

    return enviarImagemParaStorage(
        arquivo.buffer,
        tipo,
        extensao
    );
}

function obterCaminhoImagemStorage(imagemUrl) {
    if (!imagemUrl) {
        return null;
    }

    try {
        const endereco = new URL(imagemUrl);
        const urlProjeto = new URL(process.env.SUPABASE_URL);

        if (endereco.origin !== urlProjeto.origin) {
            return null;
        }

        if (endereco.search || endereco.hash) {
            return null;
        }

        const prefixo = `/storage/v1/object/public/${BUCKET_PRODUTOS}/`;

        if (!endereco.pathname.startsWith(prefixo)) {
            return null;
        }

        const caminho = decodeURIComponent(
            endereco.pathname.slice(prefixo.length)
        );

        const nomeValido = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

        if (!nomeValido.test(caminho)) {
            return null;
        }

        return caminho;
    } catch {
        return null;
    }
}

export async function excluirImagemProdutoDoStorage(imagemUrl) {
    const caminho = obterCaminhoImagemStorage(imagemUrl);

    if (!caminho) {
        return false;
    }

    const { error } = await supabase.storage
        .from(BUCKET_PRODUTOS)
        .remove([caminho]);

    if (error) {
        throw error;
    }

    return true;
}
