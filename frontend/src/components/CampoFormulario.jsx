function CampoFormulario({
    label,
    value,
    onChange,
    type = "text",
    required = false,
    placeholder = "",
    min,
    step
}) {
    return (
        <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-stone-700">
                {label}
            </span>

            <input
                type={type}
                value={value}
                onChange={onChange}
                required={required}
                placeholder={placeholder}
                min={min}
                step={step}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-[#EB1300] focus:ring-2 focus:ring-red-100"
            />
        </label>
    );
}

export default CampoFormulario;
