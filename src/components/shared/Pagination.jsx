import { RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri';

const Pagination = ({ page, totalPages, onPageChange, theme = 'hospital' }) => {
  if (!totalPages || totalPages < 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 7;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, page - 2);
      let end   = Math.min(totalPages - 1, page + 2);

      if (page <= 3)              end   = Math.min(5, totalPages - 1);
      if (page >= totalPages - 2) start = Math.max(totalPages - 4, 2);

      if (start > 2)              pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1)   pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const isHospital    = theme === 'hospital';
  const activeBg      = isHospital ? 'bg-[#0060a8]'  : 'bg-violet-700';
  const hoverText     = isHospital ? 'hover:text-[#0060a8] hover:bg-blue-50'   : 'hover:text-violet-700 hover:bg-violet-50';
  const activeRing    = isHospital ? 'ring-blue-100'  : 'ring-violet-100';

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm mt-2">
      {/* Info text */}
      <p className="text-xs text-slate-400 font-semibold order-2 sm:order-1">
        Page <span className="font-black text-slate-700">{page}</span> of{' '}
        <span className="font-black text-slate-700">{totalPages}</span>
      </p>

      {/* Nav buttons */}
      <nav className="flex items-center gap-1.5 order-1 sm:order-2" aria-label="Pagination">
        {/* Prev */}
        <button
          onClick={() => page > 1 && onPageChange(page - 1)}
          disabled={page === 1}
          className="flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-500 text-xs font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <RiArrowLeftSLine size={16} />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Page numbers */}
        {getPageNumbers().map((p, idx) =>
          p === '...' ? (
            <span key={`dot-${idx}`} className="px-2 py-2 text-slate-300 text-sm select-none">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`min-w-[38px] h-[38px] flex items-center justify-center rounded-xl text-sm font-bold border transition ring-4 ring-transparent ${
                p === page
                  ? `${activeBg} text-white border-transparent ring-2 ${activeRing} shadow-sm`
                  : `border-slate-200 bg-white text-slate-600 ${hoverText}`
              }`}
            >
              {p}
            </button>
          )
        )}

        {/* Next */}
        <button
          onClick={() => page < totalPages && onPageChange(page + 1)}
          disabled={page === totalPages}
          className="flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-500 text-xs font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <span className="hidden sm:inline">Next</span>
          <RiArrowRightSLine size={16} />
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
