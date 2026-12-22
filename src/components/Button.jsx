export default function Button({
  children,
  variant = "primary",
  type = "button",
  disabled = false,
  loading = false,
  className = "",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 min-h-[40px] px-5 py-2 rounded-full font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

  const variants = {
    primary: "bg-[#004541] text-white hover:bg-[#115E59] focus-visible:ring-[#004541]",
    secondary:
      "bg-white text-[#191C1C] border border-[#BEC9C7] hover:bg-[#F2F4F3] focus-visible:ring-[#004541]",
    destructive: "bg-[#BA1A1A] text-white hover:opacity-90 focus-visible:ring-[#BA1A1A]",
    icon: "w-9 h-9 min-h-0 px-0 text-[#3F4947] hover:bg-[#ECEEED] focus-visible:ring-[#004541]",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {loading ? "Saving..." : children}
    </button>
  );
}