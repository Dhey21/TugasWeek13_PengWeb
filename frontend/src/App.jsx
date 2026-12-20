import { useCallback, useEffect, useMemo, useState } from 'react';
import { createStudent, deleteStudent, getStats, getStudents, updateStudent } from './api/students';
import { filterStudents } from './utils/filterStudents';
import { paginate } from './utils/paginate';
import { useDebounce } from './hooks/useDebounce';
import Hero from './components/Hero';
import StatsBar from './components/StatsBar';
import StudentForm from './components/StudentForm';
import AiDraftPanel from './components/AiDraftPanel';
import StudentRow from './components/StudentRow';
import Pagination from './components/Pagination';

const PAGE_SIZE = 10;

export default function App() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [query, setQuery] = useState('');
  const [major, setMajor] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [aiDraft, setAiDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [list, st] = await Promise.all([getStudents(), getStats()]);
      setStudents(list);
      setStats(st);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // OPTIMISASI 1 (debounce): pencarian baru diproses 300ms setelah user berhenti mengetik
  const debouncedQuery = useDebounce(query, 300);

  // OPTIMISASI 2 (useMemo): hasil filter & daftar jurusan hanya dihitung ulang bila inputnya berubah
  const filtered = useMemo(
    () => filterStudents(students, { query: debouncedQuery, major }),
    [students, debouncedQuery, major],
  );
  const majors = useMemo(() => [...new Set(students.map((s) => s.major))].sort(), [students]);

  // OPTIMISASI 3 (pagination): hanya 10 baris yang dirender per halaman
  const pageData = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page]);

  // kembali ke halaman 1 setiap kali kriteria pencarian/filter berubah
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, major]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editing) await updateStudent(editing.id, values);
      else await createStudent(values);
      setEditing(null);
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // OPTIMISASI 4 (useCallback): referensi fungsi stabil agar React.memo pada StudentRow efektif
  const handleDelete = useCallback(async (student) => {
    if (!window.confirm(`Hapus ${student.name}?`)) return;
    try {
      await deleteStudent(student.id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }, []);

  const handleEdit = useCallback((student) => {
    setAiDraft(null);
    setEditing(student);
    // di mobile form berada di bawah daftar, jadi gulir ke form saat tombol Ubah ditekan
    document.getElementById('form-mahasiswa')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleApplyDraft = useCallback((draft) => {
    setEditing(null);
    setAiDraft({ ...draft, nonce: Date.now() });
    document.getElementById('form-mahasiswa')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 overflow-x-hidden p-3 sm:p-4 md:p-6">
      <Hero />
      <StatsBar stats={stats} />

      {error && <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-5 md:grid-cols-3">
        <div id="form-mahasiswa" className="order-2 min-w-0 space-y-4 scroll-mt-4 md:order-1 md:col-span-1">
          <AiDraftPanel onApplyDraft={handleApplyDraft} />
          <StudentForm
            editing={editing}
            draft={aiDraft}
            onClearDraft={() => setAiDraft(null)}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
            submitting={submitting}
          />
        </div>

        <section className="order-1 min-w-0 space-y-3 md:order-2 md:col-span-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="search"
              aria-label="Cari mahasiswa"
              placeholder="Cari nama atau NIM..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm"
            />
            <select
              aria-label="Filter jurusan"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:w-auto sm:max-w-[14rem] sm:text-sm"
            >
              <option value="all">Semua jurusan</option>
              {majors.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <p className="text-sm text-slate-600">Menampilkan {pageData.items.length} dari {filtered.length} hasil ({students.length} total mahasiswa)</p>

          {loading ? (
            <p className="text-slate-500">Memuat data...</p>
          ) : filtered.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-center text-slate-500">Tidak ada data yang cocok.</p>
          ) : (
            <ul className="space-y-2">
              {pageData.items.map((s) => (
                <StudentRow key={s.id} student={s} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
            </ul>
          )}

          <Pagination {...pageData} onChange={setPage} />
        </section>
      </div>
    </main>
  );
}
