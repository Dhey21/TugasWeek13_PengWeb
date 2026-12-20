/**
 * KONTRAK filterStudents(students, { query, major })
 * - query : pencarian (tidak peka huruf besar/kecil, spasi pinggir diabaikan)
 *           cocok bila ada di nama ATAU NIM; query kosong = semua lolos
 * - major : jurusan persis (tidak peka huruf besar/kecil); '' atau 'all' = semua jurusan
 * - Kedua kriteria digabung dengan AND
 * - Bukan array -> mengembalikan []; array asli tidak boleh diubah; urutan dipertahankan
 */
export function filterStudents(students, { query = '', major = 'all' } = {}) {
  if (!Array.isArray(students)) return [];

  const q = String(query ?? '').trim().toLowerCase();
  const m = String(major ?? '').trim().toLowerCase();
  const anyMajor = m === '' || m === 'all';

  return students.filter((s) => {
    if (!s) return false;
    const matchMajor = anyMajor || String(s.major ?? '').toLowerCase() === m;
    if (!matchMajor) return false;
    if (!q) return true;
    return (
      String(s.name ?? '').toLowerCase().includes(q) ||
      String(s.nim ?? '').toLowerCase().includes(q)
    );
  });
}
