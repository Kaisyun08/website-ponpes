import Link from 'next/link';

export default function PendaftaranPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md bg-white p-8 rounded-2xl shadow-sm border border-emerald-100">
        <span className="inline-block px-3 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full mb-4">
          PSB TA 2026/2027
        </span>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">
          Pendaftaran Santri Baru
        </h1>
        <p className="text-slate-600 text-sm mb-6">
          Formulir pendaftaran online Pondok Pesantren Al-Hikam PasirTanjung sedang dalam tahap finalisasi sistem.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#064e3b] text-white text-sm font-medium hover:bg-emerald-800 transition"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}