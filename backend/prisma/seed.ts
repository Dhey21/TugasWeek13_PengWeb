import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const data = [
    { name: 'Andi', nim: '123456', major: 'Informatika' },
    { name: 'Budi', nim: '123457', major: 'Sistem Informasi' },
    { name: 'Citra', nim: '123458', major: 'Teknik Komputer' },
  ];

  // Data tambahan (dibangkitkan) agar daftar cukup panjang untuk uji pagination & performa
  const first = ['Dewi', 'Eko', 'Fajar', 'Gita', 'Hadi', 'Indah', 'Joko', 'Kiki', 'Lina', 'Maman', 'Nina', 'Oka', 'Putri', 'Rizky', 'Sari'];
  const last = ['Pratama', 'Wijaya', 'Santoso', 'Lestari', 'Hidayat', 'Nugroho', 'Putra', 'Kusuma', 'Saputra', 'Permana'];
  const majors = ['Informatika', 'Sistem Informasi', 'Teknik Komputer', 'Rekayasa Perangkat Lunak', 'Data Sains'];
  for (let i = 0; i < 150; i++) {
    data.push({
      name: `${first[i % first.length]} ${last[Math.floor(i / first.length) % last.length]} ${i + 1}`,
      nim: String(103022400100 + i),
      major: majors[i % majors.length],
    });
  }

  for (const s of data) {
    await prisma.student.upsert({
      where: { nim: s.nim },
      update: {},
      create: s,
    });
  }
  console.log('Seed selesai');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
