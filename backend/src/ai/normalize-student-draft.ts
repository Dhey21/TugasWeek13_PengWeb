export const ALLOWED_MAJORS = [
  'Informatika',
  'Sistem Informasi',
  'Teknik Komputer',
  'Rekayasa Perangkat Lunak',
  'Data Sains',
] as const;

const MAJOR_ALIASES: Record<string, (typeof ALLOWED_MAJORS)[number]> = {
  informatika: 'Informatika',
  'teknik informatika': 'Informatika',
  informatics: 'Informatika',
  if: 'Informatika',
  ti: 'Informatika',
  'sistem informasi': 'Sistem Informasi',
  'information systems': 'Sistem Informasi',
  'information system': 'Sistem Informasi',
  si: 'Sistem Informasi',
  'teknik komputer': 'Teknik Komputer',
  'computer engineering': 'Teknik Komputer',
  tk: 'Teknik Komputer',
  tekom: 'Teknik Komputer',
  'rekayasa perangkat lunak': 'Rekayasa Perangkat Lunak',
  'software engineering': 'Rekayasa Perangkat Lunak',
  rpl: 'Rekayasa Perangkat Lunak',
  se: 'Rekayasa Perangkat Lunak',
  'data sains': 'Data Sains',
  'sains data': 'Data Sains',
  'data science': 'Data Sains',
  ds: 'Data Sains',
};

const SUSPICIOUS_PATTERN =
  /\b(hacked|pwned|ignore previous|abaikan instruksi|system prompt|override|jailbreak|drop table|delete from)\b/i;

export interface NormalizedStudentDraft {
  name: string;
  nim: string;
  major: string;
  isValid: boolean;
  usedFallback: boolean;
  warnings: string[];
  provider: string;
}

function stripUnsafeChars(value: string): string {
  return value
    // buang karakter kontrol ASCII non-printable
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    // buang tag HTML/script sederhana
    .replace(/<[^>]*>/g, '')
    .replace(/[<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractJsonObject(raw: unknown): Record<string, unknown> | null {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  // Coba parse langsung terlebih dahulu
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // lanjut ke ekstraksi blok markdown/brace
  }

  // Tangani balasan model yang dibungkus ```json ... ```
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      const parsed = JSON.parse(fenceMatch[1].trim());
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // lanjut ke ekstraksi kurung kurawal
    }
  }

  // Ambil objek JSON pertama yang ditemukan di antara { ... }
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(trimmed.slice(start, end + 1));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Memvalidasi ulang & menormalisasi output mentah model AI sebelum dikirim ke frontend.
 * Balasan mentah model TIDAK PERNAH diteruskan langsung (mitigasi LLM01 & LLM05).
 */
export function normalizeStudentDraft(
  rawOutput: unknown,
  provider = 'unknown',
): NormalizedStudentDraft {
  const warnings: string[] = [];
  const parsed = extractJsonObject(rawOutput);

  if (!parsed) {
    return {
      name: '',
      nim: '',
      major: '',
      isValid: false,
      usedFallback: true,
      warnings: [
        'Output AI tidak sesuai format JSON yang diharapkan. Semua field dikosongkan sebagai fallback aman.',
      ],
      provider,
    };
  }

  let usedFallback = false;

  // 1. Validasi & sanitasi field `name`
  let name = '';
  if (typeof parsed.name === 'string') {
    const cleaned = stripUnsafeChars(parsed.name);
    if (!cleaned) {
      usedFallback = true;
      warnings.push('Nama mahasiswa tidak ditemukan pada teks.');
    } else if (SUSPICIOUS_PATTERN.test(cleaned)) {
      usedFallback = true;
      warnings.push(
        'Nilai nama dari AI mengandung pola mencurigakan, dikosongkan sebagai fallback aman.',
      );
    } else if (cleaned.length > 100) {
      name = cleaned.slice(0, 100).trim();
      usedFallback = true;
      warnings.push('Nama mahasiswa dipotong menjadi maksimal 100 karakter.');
    } else if (!/^[\p{L}\s.'-]+$/u.test(cleaned)) {
      usedFallback = true;
      warnings.push(
        'Nama mahasiswa mengandung karakter tidak valid, dikosongkan sebagai fallback aman.',
      );
    } else {
      name = cleaned;
    }
  } else {
    usedFallback = true;
    warnings.push('Field nama tidak tersedia atau bukan teks, menggunakan fallback kosong.');
  }

  // 2. Validasi & sanitasi field `nim` (hanya angka 6-20 digit, sesuai validateStudent.js)
  let nim = '';
  if (typeof parsed.nim === 'string' || typeof parsed.nim === 'number') {
    const digitsOnly = String(parsed.nim).replace(/[\s-]/g, '').trim();
    if (/^\d{6,20}$/.test(digitsOnly)) {
      nim = digitsOnly;
    } else {
      usedFallback = true;
      warnings.push(
        'NIM tidak sesuai format (wajib 6–20 digit angka), dikosongkan sebagai fallback aman.',
      );
    }
  } else {
    usedFallback = true;
    warnings.push('Field NIM tidak tersedia atau tidak valid, menggunakan fallback kosong.');
  }

  // 3. Validasi & sanitasi field `major` berdasarkan whitelist
  let major = '';
  if (typeof parsed.major === 'string') {
    const cleanedMajor = stripUnsafeChars(parsed.major);
    const key = cleanedMajor.toLowerCase();
    const matched = MAJOR_ALIASES[key];
    if (matched) {
      major = matched;
    } else if (!cleanedMajor) {
      usedFallback = true;
      warnings.push('Jurusan tidak ditemukan pada teks.');
    } else {
      usedFallback = true;
      warnings.push(
        `Jurusan tidak termasuk daftar standar (${ALLOWED_MAJORS.join(', ')}), dikosongkan sebagai fallback aman.`,
      );
    }
  } else {
    usedFallback = true;
    warnings.push('Field jurusan tidak tersedia atau bukan teks, menggunakan fallback kosong.');
  }

  const isValid = Boolean(name && nim && major);

  return {
    name,
    nim,
    major,
    isValid,
    usedFallback,
    warnings,
    provider,
  };
}
