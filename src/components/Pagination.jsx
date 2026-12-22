import Button from "./Button";

export default function Pagination({ page, totalPages, total, limit, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-[#BEC9C7] bg-[#F2F4F3]"
    >
      <span className="text-xs text-[#3F4947] tabular-nums">
        Showing {start}–{end} of {total} parts
      </span>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="min-h-[32px] px-3 text-xs"
        >
          Previous
        </Button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`w-8 h-8 rounded-full text-xs font-medium tabular-nums ${
              p === page
                ? "bg-[#004541] text-white"
                : "bg-white border border-[#BEC9C7] text-[#191C1C] hover:bg-[#ECEEED]"
            }`}
          >
            {p}
          </button>
        ))}

        <Button
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="min-h-[32px] px-3 text-xs"
        >
          Next
        </Button>
      </div>
    </nav>
  );
}