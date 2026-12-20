/**
 * KONTRAK paginate(items, page, pageSize = 10)
 * - Mengembalikan { items, page, pageSize, totalItems, totalPages, hasPrev, hasNext }
 * - page dimulai dari 1; di luar rentang / bukan angka akan di-clamp ke [1, totalPages]
 * - pageSize tidak valid (<1, bukan bilangan bulat) -> dipakai 10
 * - Data kosong -> totalPages = 1, items = []
 * - Bukan array -> diperlakukan sebagai data kosong; array asli tidak diubah
 */
export function paginate(items, page = 1, pageSize = 10) {
  const list = Array.isArray(items) ? items : [];
  const size = Number.isInteger(pageSize) && pageSize >= 1 ? pageSize : 10;
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / size));

  const requested = Number.isFinite(Number(page)) ? Math.trunc(Number(page)) : 1;
  const current = Math.min(Math.max(requested, 1), totalPages);
  const start = (current - 1) * size;

  return {
    items: list.slice(start, start + size),
    page: current,
    pageSize: size,
    totalItems,
    totalPages,
    hasPrev: current > 1,
    hasNext: current < totalPages,
  };
}
