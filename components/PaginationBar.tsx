"use client";

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ececec] pt-4 text-xs">
      <p className="font-mono text-[11px] text-[#6e6e6e]">
        Showing <span className="font-semibold text-[#111111]">{start}</span>–
        <span className="font-semibold text-[#111111]">{end}</span> of{" "}
        <span className="font-semibold text-[#111111]">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="cursor-pointer rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#111111] transition-colors hover:border-[#111111] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Prev
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={page === safePage ? "page" : undefined}
            className={`h-7 min-w-[28px] cursor-pointer rounded-lg px-2 font-mono text-[11px] font-semibold transition-colors ${
              page === safePage
                ? "bg-[#111111] text-[#fbbf24]"
                : "border border-[#e5e5e5] bg-white text-[#525252] hover:border-[#111111] hover:text-[#111111]"
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="cursor-pointer rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#111111] transition-colors hover:border-[#111111] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
