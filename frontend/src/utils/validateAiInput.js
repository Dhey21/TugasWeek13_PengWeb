export const AI_TEXT_MIN = 5;
export const AI_TEXT_MAX = 500;

export function validateAiInput(rawText) {
  const text = typeof rawText === 'string' ? rawText.trim() : '';
  if (!text) {
    return { valid: false, text, error: 'Masukkan teks deskripsi mahasiswa terlebih dahulu.' };
  }
  if (text.length < AI_TEXT_MIN) {
    return { valid: false, text, error: `Teks minimal ${AI_TEXT_MIN} karakter.` };
  }
  if (text.length > AI_TEXT_MAX) {
    return { valid: false, text, error: `Teks maksimal ${AI_TEXT_MAX} karakter.` };
  }
  return { valid: true, text, error: '' };
}
