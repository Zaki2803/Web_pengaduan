"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, FileText, Clock, CheckCircle, XCircle } from "lucide-react";

interface Laporan {
  id: number;
  judul: string;
  deskripsi: string;
  nama_kategori: string;
  status: string;
  created_at: string;
  rt: string;
  rw: string;
  foto: string | null;
}

const statusStyle: Record<string, string> = {
  selesai: "bg-green-100 text-green-700",
  diproses: "bg-blue-100 text-blue-700",
  terkirim: "bg-yellow-100 text-yellow-700",
  menunggu: "bg-yellow-100 text-yellow-700",
  ditolak: "bg-red-100 text-red-700",
};

const tabs = ["Semua", "Terkirim", "Diproses", "Selesai", "Ditolak"];

export default function PengaduanPage() {
  const [laporan, setLaporan] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Semua");

  useEffect(() => {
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
  }, []);

  const filtered =
    activeTab === "Semua"
      ? laporan
      : laporan.filter((l) => l.status.toLowerCase() === activeTab.toLowerCase());

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  const counts = {
    total: laporan.length,
    diproses: laporan.filter((l) => l.status === "diproses").length,
    selesai: laporan.filter((l) => l.status === "selesai").length,
    ditolak: laporan.filter((l) => l.status === "ditolak").length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daftar Pengaduan</h1>
          <p className="text-gray-500 text-sm">Kelola dan pantau semua laporan Anda.</p>
        </div>
        <Link
          href="/dashboard/buat-laporan"
          className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          + Buat Laporan
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total", value: counts.total, icon: <FileText size={20} className="text-blue-500" /> },
          { label: "Diproses", value: counts.diproses, icon: <Clock size={20} className="text-orange-400" /> },
          { label: "Selesai", value: counts.selesai, icon: <CheckCircle size={20} className="text-green-500" /> },
          { label: "Ditolak", value: counts.ditolak, icon: <XCircle size={20} className="text-red-400" /> },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
            {s.icon}
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-blue-700 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Tidak ada laporan.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Judul & Detail</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-4 flex items-center gap-3">
                    {l.foto ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${l.foto}`}
                        alt={l.judul}
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <FileText size={16} className="text-gray-400" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-800">{l.judul}</p>
                      <p className="text-xs text-gray-400">RT {l.rt} / RW {l.rw}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">{l.nama_kategori}</span>
                  </td>
                  <td className="px-4 py-4 text-gray-500">{formatDate(l.created_at)}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusStyle[l.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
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
