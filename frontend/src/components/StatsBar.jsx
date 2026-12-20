export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <section aria-label="Statistik" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <div className="rounded-xl bg-blue-700 p-4 text-white shadow">
        <p className="text-sm text-blue-100">Total Mahasiswa</p>
        <p className="text-3xl font-bold">{stats.total}</p>
      </div>
      {stats.perMajor.map((m) => (
        <div key={m.major} className="rounded-xl bg-white p-4 shadow">
          <p className="truncate text-sm text-slate-600">{m.major}</p>
          <p className="text-2xl font-bold text-slate-800">{m.count}</p>
        </div>
      ))}
    </section>
  );
}
