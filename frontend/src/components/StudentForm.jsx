import { useEffect, useState } from 'react';
import { validateStudent } from '../utils/validateStudent';

const EMPTY = { name: '', nim: '', major: '' };

export default function StudentForm({
  editing,
  draft,
  onClearDraft,
  onSubmit,
  onCancel,
  submitting,
}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(editing ? { name: editing.name, nim: editing.nim, major: editing.major } : EMPTY);
    setErrors({});
  }, [editing]);

  useEffect(() => {
    if (!draft) return;
    setValues({
      name: draft.name || '',
      nim: draft.nim || '',
      major: draft.major || '',
    });
    setErrors({});
  }, [draft]);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = validateStudent(values);
    setErrors(result.errors);
    if (!result.valid) return;
    const ok = await onSubmit(result.values);
    if (ok) {
      setValues(EMPTY);
      if (draft && onClearDraft) onClearDraft();
    }
  };

  const handleClearDraft = () => {
    setValues(EMPTY);
    setErrors({});
    if (onClearDraft) onClearDraft();
  };

  const field = (name, label, placeholder) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={values[name]}
        onChange={handleChange}
        placeholder={placeholder}
        className={`w-full rounded-lg border px-3 py-2 text-base outline-none focus:ring-2 sm:text-sm focus:ring-blue-500 ${
          errors[name] ? 'border-red-500' : 'border-slate-300'
        }`}
      />
      {errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3 rounded-xl bg-white p-4 shadow">
      <h2 className="text-lg font-semibold text-slate-800">
        {editing ? 'Ubah Mahasiswa' : 'Tambah Mahasiswa'}
      </h2>

      {!editing && draft && (
        <div
          role="status"
          className={`rounded-lg border px-3 py-2 text-xs ${
            draft.usedFallback
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-blue-200 bg-blue-50 text-blue-900'
          }`}
        >
          <p className="font-semibold">
            {draft.usedFallback
              ? 'Draf AI (dengan fallback) — lengkapi field kosong'
              : 'Draf dari AI — belum tersimpan'}
          </p>
          <p className="mt-0.5">
            Periksa nama, NIM, dan jurusan lalu klik tombol <strong>Tambah</strong> untuk menyimpan ke database.
          </p>
        </div>
      )}

      {field('name', 'Nama', 'Contoh: Andi Saputra')}
      {field('nim', 'NIM', 'Contoh: 103022400066')}
      {field('major', 'Jurusan', 'Contoh: Rekayasa Perangkat Lunak')}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {editing ? 'Simpan Perubahan' : 'Tambah'}
        </button>
        {editing && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Batal
          </button>
        )}
        {!editing && draft && (
          <button
            type="button"
            onClick={handleClearDraft}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Bersihkan Draf
          </button>
        )}
      </div>
    </form>
  );
}
