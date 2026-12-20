import { describe, it, expect } from 'vitest';
import { filterStudents } from './filterStudents';

const data = [
  { id: 1, name: 'Andi', nim: '123456', major: 'Informatika' },
  { id: 2, name: 'Budi', nim: '123457', major: 'Sistem Informasi' },
  { id: 3, name: 'Citra', nim: '999111', major: 'Informatika' },
];

describe('filterStudents', () => {
  it('happy path: cari berdasarkan nama (tidak peka huruf besar/kecil)', () => {
    const result = filterStudents(data, { query: 'aNdI' });
    expect(result.map((s) => s.id)).toEqual([1]);
  });

  it('happy path: cari berdasarkan NIM', () => {
    const result = filterStudents(data, { query: '9991' });
    expect(result.map((s) => s.id)).toEqual([3]);
  });

  it('filter jurusan + query digabung (AND)', () => {
    const result = filterStudents(data, { query: 'i', major: 'informatika' });
    expect(result.map((s) => s.id)).toEqual([1, 3]);
  });

  it("major 'all' atau kosong tidak memfilter jurusan", () => {
    expect(filterStudents(data, { major: 'all' })).toHaveLength(3);
    expect(filterStudents(data, { major: '' })).toHaveLength(3);
  });

  it('edge: tidak ada yang cocok -> array kosong', () => {
    expect(filterStudents(data, { query: 'zzz' })).toEqual([]);
  });

  it('edge: query hanya spasi dianggap kosong', () => {
    expect(filterStudents(data, { query: '   ' })).toHaveLength(3);
  });

  it('edge: input bukan array -> []', () => {
    expect(filterStudents(null, { query: 'a' })).toEqual([]);
    expect(filterStudents(undefined)).toEqual([]);
  });

  it('tidak memutasi array asli & mempertahankan urutan', () => {
    const copy = [...data];
    const result = filterStudents(data, { query: 'i' });
    expect(data).toEqual(copy);
    expect(result.map((s) => s.id)).toEqual([1, 2, 3]);
  });
});
