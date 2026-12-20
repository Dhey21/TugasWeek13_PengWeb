import { describe, it, expect } from 'vitest';
import { paginate } from './paginate';

const list = Array.from({ length: 25 }, (_, i) => i + 1);

describe('paginate', () => {
  it('happy path: halaman 1 berisi 10 item pertama', () => {
    const r = paginate(list, 1, 10);
    expect(r.items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(r.totalPages).toBe(3);
    expect(r.hasPrev).toBe(false);
    expect(r.hasNext).toBe(true);
  });

  it('halaman terakhir berisi sisa item', () => {
    const r = paginate(list, 3, 10);
    expect(r.items).toEqual([21, 22, 23, 24, 25]);
    expect(r.hasNext).toBe(false);
    expect(r.hasPrev).toBe(true);
  });

  it('edge: page melebihi batas di-clamp ke halaman terakhir', () => {
    expect(paginate(list, 99, 10).page).toBe(3);
  });

  it('edge: page 0, negatif, atau bukan angka di-clamp ke 1', () => {
    expect(paginate(list, 0, 10).page).toBe(1);
    expect(paginate(list, -5, 10).page).toBe(1);
    expect(paginate(list, 'abc', 10).page).toBe(1);
  });

  it('edge: data kosong -> totalPages 1 dan items kosong', () => {
    const r = paginate([], 1, 10);
    expect(r.items).toEqual([]);
    expect(r.totalPages).toBe(1);
    expect(r.totalItems).toBe(0);
  });

  it('edge: pageSize tidak valid memakai default 10', () => {
    expect(paginate(list, 1, 0).pageSize).toBe(10);
    expect(paginate(list, 1, 2.5).pageSize).toBe(10);
  });

  it('edge: input bukan array dianggap kosong', () => {
    expect(paginate(null, 1, 10).items).toEqual([]);
  });

  it('tidak memutasi array asli', () => {
    const copy = [...list];
    paginate(list, 2, 5);
    expect(list).toEqual(copy);
  });
});
