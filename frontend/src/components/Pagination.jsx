export default function Pagination({ page, totalPages, hasPrev, hasNext, onChange }) {
  if (totalPages <= 1) return null;
  const btn =
    'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50';
  return (
    <nav aria-label="Navigasi halaman" className="flex items-center justify-between pt-1">
      <button className={btn} disabled={!hasPrev} onClick={() => onChange(page - 1)}>
        <span aria-hidden="true">←</span>
        <span className="sr-only sm:not-sr-only sm:ml-1">Sebelumnya</span>
      </button>
      <span className="text-xs text-slate-600 sm:text-sm">
        Halaman {page} dari {totalPages}
      </span>
      <button className={btn} disabled={!hasNext} onClick={() => onChange(page + 1)}>
        <span className="sr-only sm:not-sr-only sm:mr-1">Berikutnya</span>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
