import multer from "multer";

const LIMITE_IMAGEM_BYTES = 5 * 1024 * 1024;

const TIPOS_PERMITIDOS = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const armazenamento = multer.memoryStorage();

const upload = multer({
    storage: armazenamento,

    limits: {
        fileSize: LIMITE_IMAGEM_BYTES,
        files: 1
    },

    fileFilter: (req, arquivo, callback) => {
        if (!TIPOS_PERMITIDOS.includes(arquivo.mimetype)) {
            return callback(
                new Error("Formato de imagem não permitido. Utilize JPEG, PNG ou WebP.")
            );
        }

        callback(null, true);
    }
});

export function receberImagemProduto(req, res, next) {
    upload.single("imagem")(req, res, (error) => {
        if (!error) {
            return next();
        }

        if (error instanceof multer.MulterError) {
            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    mensagem: "A imagem ultrapassa o limite de 5 MB."
                });
            }

            return res.status(400).json({
                mensagem: "Não foi possível receber a imagem enviada."
            });
        }

        return res.status(400).json({
            mensagem: error.message || "Arquivo de imagem inválido."
        });
    });
}
