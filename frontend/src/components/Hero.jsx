export default function Hero() {
  return (
    <header className="relative overflow-hidden rounded-2xl">
      {/* OPTIMISASI GAMBAR: webp, srcset 600/1200, width/height (cegah layout shift),
          fetchPriority high karena ini elemen LCP (tidak boleh lazy) */}
      <img
        src="/img/hero-1200.webp"
        srcSet="/img/hero-600.webp 600w, /img/hero-1200.webp 1200w"
        sizes="(max-width: 1152px) 100vw, 1152px"
        width="1200"
        height="450"
        fetchpriority="high"
        alt="Ilustrasi gradasi biru"
        className="h-44 w-full object-cover md:h-56"
      />
      <div className="absolute inset-0 flex flex-col justify-center bg-blue-950/30 px-6 text-white">
        <h1 className="text-2xl font-bold md:text-4xl">Data Mahasiswa</h1>
        <p className="mt-1 text-sm md:text-base">Kelola, cari, dan filter data mahasiswa dengan mudah.</p>
      </div>
    </header>
  );
}
