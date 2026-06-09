import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        {/* Angka 404 */}
        <h1 className="text-8xl font-bold text-blue-600 mb-2">404</h1>

        {/* Garis */}
        <div className="w-16 h-1 bg-blue-600 rounded-full mx-auto mb-6" />

        {/* Pesan */}
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Halaman Tidak Ditemukan
        </h2>
        <p className="text-gray-500 text-sm mb-8 max-w-sm mx-auto">
          Halaman yang kamu cari tidak ada atau sudah dipindahkan.
          Coba kembali ke halaman utama.
        </p>

        {/* Tombol */}
        <Link
          href="/login"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Kembali ke Login
        </Link>
      </div>
    </div>
  );
}
