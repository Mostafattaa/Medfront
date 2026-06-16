import { RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri';

const Pagination = ({ page, totalPages, onPageChange, theme = 'hospital' }) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      
      let start = Math.max(2, page - 1);
      let end = Math.min(totalPages - 1, page + 1);
      
      if (page <= 2) {
        end = 4;
      } else if (page >= totalPages - 1) {
        start = totalPages - 3;
      }
      
      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');
      
      pages.push(totalPages);
    }
    return pages;
  };

  const isHospital = theme === 'hospital';
  const activeBtnClass = isHospital
    ? 'bg-[#0060a8] text-white'
    : 'bg-violet-700 text-white';
  
  const hoverClass = isHospital
    ? 'hover:bg-blue-50 hover:text-[#0060a8]'
    : 'hover:bg-violet-50 hover:text-violet-700';

  return (
    <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 sm:px-6 mt-4 bg-white rounded-xl shadow-sm">
      <div className="flex flex-1 justify-between sm:hidden">
        <button
          onClick={() => page > 1 && onPageChange(page - 1)}
          disabled={page === 1}
          className="relative inline-flex items-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Previous
        </button>
        <button
          onClick={() => page < totalPages && onPageChange(page + 1)}
          disabled={page === totalPages}
          className="relative ml-3 inline-flex items-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Next
        </button>
      </div>
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            Showing Page <span className="font-black text-gray-800">{page}</span> of{' '}
            <span className="font-black text-gray-800">{totalPages}</span>
          </p>
        </div>
        <div>
          <nav className="isolate inline-flex -space-x-px rounded-md gap-1" aria-label="Pagination">
            <button
              onClick={() => page > 1 && onPageChange(page - 1)}
              disabled={page === 1}
              className="relative inline-flex items-center rounded-xl p-2 text-gray-400 border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <span className="sr-only">Previous</span>
              <RiArrowLeftSLine className="h-5 w-5" aria-hidden="true" />
            </button>
            {getPageNumbers().map((p, idx) => (
              <button
                key={idx}
                disabled={p === '...'}
                onClick={() => typeof p === 'number' && onPageChange(p)}
                className={`relative inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold border transition ${
                  p === '...'
                    ? 'border-transparent text-gray-400 bg-transparent cursor-default'
                    : p === page
                    ? `${activeBtnClass} border-transparent shadow-sm`
                    : `border-gray-200 bg-white text-gray-500 ${hoverClass}`
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => page < totalPages && onPageChange(page + 1)}
              disabled={page === totalPages}
              className="relative inline-flex items-center rounded-xl p-2 text-gray-400 border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <span className="sr-only">Next</span>
              <RiArrowRightSLine className="h-5 w-5" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Pagination;
