/**
 * KONTRAK validateStudent(input)
 * - name  : wajib, setelah di-trim tidak kosong, maks 100 karakter
 * - nim   : wajib, hanya angka, panjang 6-20 digit
 * - major : wajib, setelah di-trim tidak kosong, maks 100 karakter
 * - Input yang bukan object / field yang hilang dianggap kosong (tidak melempar error)
 * - Mengembalikan { valid, errors, values }; values berisi data yang sudah di-trim
 * - Tidak mengubah (mutasi) input
 */
export function validateStudent(input) {
  const src = input && typeof input === 'object' ? input : {};
  const clean = (v) => (typeof v === 'string' ? v.trim() : '');

  const values = {
    name: clean(src.name),
    nim: clean(src.nim),
    major: clean(src.major),
  };
  const errors = {};

  if (!values.name) errors.name = 'Nama wajib diisi';
  else if (values.name.length > 100) errors.name = 'Nama maksimal 100 karakter';

  if (!values.nim) errors.nim = 'NIM wajib diisi';
  else if (!/^\d+$/.test(values.nim)) errors.nim = 'NIM hanya boleh berisi angka';
  else if (values.nim.length < 6 || values.nim.length > 20)
    errors.nim = 'NIM harus 6-20 digit';

  if (!values.major) errors.major = 'Jurusan wajib diisi';
  else if (values.major.length > 100) errors.major = 'Jurusan maksimal 100 karakter';

  return { valid: Object.keys(errors).length === 0, errors, values };
}
