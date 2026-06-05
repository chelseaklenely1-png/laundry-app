import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
        <h1 className="text-5xl md:text-7xl font-black tracking-tight text-gray-900 dark:text-white mb-6">
          Cuci Bersih, <br />
          <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Tanpa Ribet!
          </span>
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-gray-500 dark:text-zinc-400 mb-10">
          Solusi laundry online paling praktis. Kami ambil, cuci, dan antar kembali dalam kondisi sempurna. Hemat waktu Anda untuk hal-hal yang lebih penting.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href="/customer"
            className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-700 transition-all transform hover:scale-105 shadow-xl shadow-blue-200 dark:shadow-none"
          >
            PESAN SEKARANG ✨
          </Link>
          <Link
            href="/tracking"
            className="px-8 py-4 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white border-2 border-gray-100 dark:border-zinc-700 rounded-2xl font-black text-lg hover:bg-gray-50 dark:hover:bg-zinc-700 transition-all"
          >
            LACAK PESANAN 🔍
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white dark:bg-zinc-900 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { title: "Sangat Cepat", icon: "⚡", desc: "Terselia layanan kilat 6 jam selesai untuk kebutuhan mendesak Anda." },
              { title: "Harga Terjamin", icon: "💰", desc: "Harga transparan tanpa biaya tersembunyi. Mulai dari Rp7.000 saja." },
              { title: "Tracking Real-time", icon: "📱", desc: "Pantau status cucian Anda langsung dari layar smartphone kapan saja." }
            ].map((f, i) => (
              <div key={i} className="text-center p-8 rounded-3xl bg-slate-50 dark:bg-zinc-800 transition-hover">
                <div className="text-5xl mb-6">{f.icon}</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{f.title}</h3>
                <p className="text-gray-500 dark:text-zinc-400 leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin Quick Link Footer */}
      <div className="py-12 text-center opacity-50 hover:opacity-100 transition-opacity">
        <Link href="/admin/login" className="text-sm font-semibold text-gray-400 hover:text-blue-600 transition-colors">
          Manajemen Internal →
        </Link>
      </div>
    </div>
  );
}
