export default function Select({
  label,
  id,
  options = [],
  placeholder = "Select...",
  error,
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1">
      {label && <span className="text-xs font-medium text-[#191C1C]">{label}</span>}
      <select
        id={id}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-1 ${
          disabled
            ? "bg-[#ECEEED] text-[#3F4947] opacity-60 cursor-not-allowed"
            : "bg-white text-[#191C1C]"
        } ${
          error
            ? "border-[#BA1A1A] focus:ring-[#BA1A1A]"
            : "border-[#BEC9C7] focus:border-[#004541] focus:ring-[#004541]"
        } ${className}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span role="alert" className="text-xs text-[#BA1A1A]">
          {error}
        </span>
      )}
    </label>
  );
}