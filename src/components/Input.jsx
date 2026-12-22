export default function Input({
  label,
  id,
  error,
  hint,
  className = "",
  ...props
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1">
      {label && <span className="text-xs text-left font-medium text-[#191C1C]">{label}</span>}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={`w-full px-3 py-2 rounded-lg bg-white border text-sm text-[#191C1C] focus:outline-none focus:ring-1 ${
          error
            ? "border-[#BA1A1A] focus:border-[#BA1A1A] focus:ring-[#BA1A1A]"
            : "border-[#BEC9C7] focus:border-[#004541] focus:ring-[#004541]"
        } ${className}`}
        {...props}
      />
      {error ? (
        <span role="alert" className="text-xs text-[#BA1A1A]">
          {error}
        </span>
      ) : (
        hint && <span className="text-xs text-[#3F4947]">{hint}</span>
      )}
    </label>
  );
}