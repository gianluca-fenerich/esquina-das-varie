function Mensagem({ tipo = "erro", children }) {
    if (!children) {
        return null;
    }

    const classes =
        tipo === "sucesso"
            ? "border-green-200 bg-green-50 text-green-800"
            : "border-red-200 bg-red-50 text-red-800";

    return (
        <div
            role="alert"
            className={`rounded-xl border px-4 py-3 text-sm ${classes}`}
        >
            {children}
        </div>
    );
}

export default Mensagem;
