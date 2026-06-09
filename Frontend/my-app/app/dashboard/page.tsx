"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Clock, CheckCircle, Eye, PlusCircle } from "lucide-react";

interface Laporan {
  id: number;
  judul: string;
  deskripsi: string;
  nama_kategori: string;
  status: string;
  created_at: string;
  rt: string;
  rw: string;
}

interface Category {
  id: number;
  nama_kategori: string;
}

const statusStyle: Record<string, string> = {
  selesai: "bg-green-100 text-green-700",
  diproses: "bg-blue-100 text-blue-700",
  terkirim: "bg-yellow-100 text-yellow-700",
  menunggu: "bg-yellow-100 text-yellow-700",
  ditolak: "bg-red-100 text-red-700",
};

export default function DashboardPage() {
  const [user, setUser] = useState<{ nama: string; rt?: string; rw?: string } | null>(null);
  const [laporan, setLaporan] = useState<Laporan[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeKategori, setActiveKategori] = useState("Semua");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));

    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setLaporan(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []));
  }, []);

  const total = laporan.length;
  const diproses = laporan.filter((l) => l.status === "diproses").length;
  const selesai = laporan.filter((l) => l.status === "selesai").length;
  const resolusiPct = total > 0 ? Math.round((selesai / total) * 100) : 0;

  const filteredLaporan =
    activeKategori === "Semua"
      ? laporan
      : laporan.filter((l) => l.nama_kategori === activeKategori);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Halo, {user?.nama ?? "Pengguna"}</h1>
          <p className="text-gray-500 text-sm">Selamat datang di pusat layanan pengaduan warga.</p>
        </div>
        <Link
          href="/dashboard/buat-laporan"
          className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
         <PlusCircle size={18} />
          Buat Laporan Baru
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="text-blue-500" size={24} />
            <span className="text-xs text-gray-500 uppercase tracking-wide">Total Laporan</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{total}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="text-orange-400" size={24} />
            <span className="text-xs text-gray-500 uppercase tracking-wide">Sedang Diproses</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{diproses}</p>
          <p className="text-xs text-gray-400 mt-1">Update terakhir hari ini</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="text-green-500" size={24} />
            <span className="text-xs text-gray-500 uppercase tracking-wide">Laporan Selesai</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{selesai}</p>
          <p className="text-xs text-green-600 font-medium mt-1">Tingkat resolusi {resolusiPct}%</p>
        </div>
      </div>

      {/* Riwayat Laporan */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Riwayat Laporan</h2>
          <Link href="/dashboard/pengaduan" className="text-sm text-blue-600 hover:underline">
            Lihat Semua Laporan Saya
          </Link>
        </div>

        {/* Filter Kategori */}
        <div className="flex gap-2 px-6 py-3 border-b border-gray-100 flex-wrap">
          {["Semua", ...categories.map((c) => c.nama_kategori)].map((kat) => (
            <button
              key={kat}
              onClick={() => setActiveKategori(kat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                activeKategori === kat
                  ? "bg-blue-700 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {kat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Memuat data...</div>
        ) : filteredLaporan.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Belum ada laporan.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Laporan</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody>
              {filteredLaporan.slice(0, 5).map((l) => (
                <tr key={l.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3">
                    <p className="font-medium text-gray-800">{l.judul}</p>
                    <p className="text-xs text-gray-400">RT {l.rt} / RW {l.rw}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">{l.nama_kategori}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(l.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusStyle[l.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/pengaduan/${l.id}`}>
                      <Eye size={18} className="text-gray-400 hover:text-blue-600 cursor-pointer" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
