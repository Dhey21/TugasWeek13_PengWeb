import { describe, expect, it } from 'vitest';
import { validateAiInput } from './validateAiInput';

describe('validateAiInput', () => {
  it('menolak teks kosong atau terlalu pendek', () => {
    expect(validateAiInput('').valid).toBe(false);
    expect(validateAiInput('  hi  ').valid).toBe(false);
  });

  it('menolak teks melebihi 500 karakter', () => {
    expect(validateAiInput('a'.repeat(501)).valid).toBe(false);
  });

  it('menerima teks valid dan mengembalikan nilai yang sudah di-trim', () => {
    const res = validateAiInput('  Daftarkan Budi NIM 103022400999 Informatika  ');
    expect(res.valid).toBe(true);
    expect(res.text).toBe('Daftarkan Budi NIM 103022400999 Informatika');
    expect(res.error).toBe('');
  });
});
