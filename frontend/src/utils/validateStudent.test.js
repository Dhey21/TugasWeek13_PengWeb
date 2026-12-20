import { describe, it, expect } from 'vitest';
import { validateStudent } from './validateStudent';

describe('validateStudent', () => {
  it('happy path: data lengkap & valid', () => {
    // Arrange
    const input = { name: 'Andi', nim: '123456', major: 'Informatika' };
    // Act
    const result = validateStudent(input);
    // Assert
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('spasi di pinggir dipangkas pada values', () => {
    const result = validateStudent({ name: '  Budi  ', nim: ' 123457 ', major: ' SI ' });
    expect(result.valid).toBe(true);
    expect(result.values).toEqual({ name: 'Budi', nim: '123457', major: 'SI' });
  });

  it('edge: semua field kosong -> 3 error wajib diisi', () => {
    const result = validateStudent({ name: '', nim: '', major: '   ' });
    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors)).toEqual(['name', 'nim', 'major']);
  });

  it('edge: NIM berisi huruf ditolak', () => {
    const result = validateStudent({ name: 'Citra', nim: '12AB56', major: 'TK' });
    expect(result.valid).toBe(false);
    expect(result.errors.nim).toBe('NIM hanya boleh berisi angka');
  });

  it('edge: NIM terlalu pendek / terlalu panjang ditolak', () => {
    expect(validateStudent({ name: 'A', nim: '123', major: 'X' }).errors.nim).toBe('NIM harus 6-20 digit');
    expect(validateStudent({ name: 'A', nim: '1'.repeat(21), major: 'X' }).errors.nim).toBe('NIM harus 6-20 digit');
  });

  it('edge: nama > 100 karakter ditolak', () => {
    const result = validateStudent({ name: 'a'.repeat(101), nim: '123456', major: 'X' });
    expect(result.errors.name).toBe('Nama maksimal 100 karakter');
  });

  it('input tidak valid (null/undefined/string) tidak melempar error', () => {
    expect(validateStudent(null).valid).toBe(false);
    expect(validateStudent(undefined).valid).toBe(false);
    expect(validateStudent('abc').valid).toBe(false);
  });

  it('tidak memutasi input', () => {
    const input = { name: ' Andi ', nim: '123456', major: 'IF' };
    validateStudent(input);
    expect(input.name).toBe(' Andi ');
  });
});
