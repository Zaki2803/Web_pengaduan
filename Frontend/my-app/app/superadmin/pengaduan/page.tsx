"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, FileText, Clock, CheckCircle, XCircle, Search, Trash2 } from "lucide-react";

interface Laporan {
  id: number;
  judul: string;
  nama_user: string;
  nama_kategori: string;
  status: string;
  prioritas: string;
  created_at: string;
  rt: string;
  rw: string;
  foto: string | null;
}

const statusStyle: Record<string, string> = {
  selesai:  "bg-green-100 text-green-700",
  diproses: "bg-blue-100 text-blue-700",
  menunggu: "bg-yellow-100 text-yellow-700",
  ditolak:  "bg-red-100 text-red-700",
};

const prioritasStyle: Record<string, string> = {
  tinggi: "bg-red-100 text-red-700",
  sedang: "bg-yellow-100 text-yellow-700",
  rendah: "bg-green-100 text-green-700",
};

const tabs = ["Semua", "Menunggu", "Diproses", "Selesai", "Ditolak"];

export default function SuperadminPengaduanPage() {
  const [laporan,   setLaporan]   = useState<Laporan[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState("Semua");
  const [search,    setSearch]    = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchData = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setLaporan(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus laporan ini?")) return;
    setDeletingId(id);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = laporan
    .filter((l) => {
      if (activeTab === "Semua") return true;
      if (activeTab === "Menunggu") return l.status === "menunggu" || l.status === "terkirim";
      return l.status.toLowerCase() === activeTab.toLowerCase();
    })
    .filter((l) =>
      l.judul.toLowerCase().includes(search.toLowerCase()) ||
      l.nama_user.toLowerCase().includes(search.toLowerCase())
    );

  const counts = {
    total:    laporan.length,
    menunggu: laporan.filter((l) => l.status === "menunggu" || l.status === "terkirim").length,
    diproses: laporan.filter((l) => l.status === "diproses").length,
    selesai:  laporan.filter((l) => l.status === "selesai").length,
    ditolak:  laporan.filter((l) => l.status === "ditolak").length,
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Kelola Pengaduan</h1>
        <p className="text-gray-500 text-sm">Tinjau, tindak lanjuti, dan hapus laporan dari warga.</p>
      </div>

      <div className="grid grid-cols-5 gap-3 mb-6">
        {[
          { label: "Total",    value: counts.total,    icon: <FileText    size={18} className="text-blue-500"   /> },
          { label: "Menunggu", value: counts.menunggu, icon: <Clock       size={18} className="text-yellow-500" /> },
          { label: "Diproses", value: counts.diproses, icon: <Clock       size={18} className="text-orange-400" /> },
          { label: "Selesai",  value: counts.selesai,  icon: <CheckCircle size={18} className="text-green-500"  /> },
          { label: "Ditolak",  value: counts.ditolak,  icon: <XCircle     size={18} className="text-red-400"    /> },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
            {s.icon}
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4 gap-4">
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab ? "bg-blue-700 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >{tab}</button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input type="text" placeholder="Cari laporan atau warga..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-1.5 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 w-60 text-gray-900"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Tidak ada laporan.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Laporan</th>
                <th className="px-4 py-3 font-medium">Pelapor</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Prioritas</th>
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {l.foto ? (
                        <img src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${l.foto}`} alt={l.judul}
                          className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <FileText size={14} className="text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-800">{l.judul}</p>
                        <p className="text-xs text-gray-400">RT {l.rt} / RW {l.rw}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-600 text-xs">{l.nama_user}</td>
                  <td className="px-4 py-4">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">{l.nama_kategori}</span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${prioritasStyle[l.prioritas] ?? "bg-gray-100 text-gray-600"}`}>
                      {l.prioritas}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-500 text-xs">{formatDate(l.created_at)}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusStyle[l.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <Link href={`/superadmin/pengaduan/${l.id}`}>
                        <Eye size={17} className="text-gray-400 hover:text-blue-600 cursor-pointer" />
                      </Link>
                      <button onClick={() => handleDelete(l.id)} disabled={deletingId === l.id}
                        className="text-gray-400 hover:text-red-500 disabled:opacity-50">
                        <Trash2 size={16} />
                      </button>
                    </div>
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
