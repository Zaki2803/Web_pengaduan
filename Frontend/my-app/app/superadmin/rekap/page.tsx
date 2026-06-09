"use client";

import { useEffect, useState } from "react";
import { FileText, Download, Filter, CheckCircle, Clock, XCircle, BarChart2 } from "lucide-react";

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
}

const statusStyle: Record<string, string> = {
  selesai:  "bg-green-100 text-green-700",
  diproses: "bg-blue-100 text-blue-700",
  menunggu: "bg-yellow-100 text-yellow-700",
  ditolak:  "bg-red-100 text-red-700",
};

export default function SuperadminRekapPage() {
  const [laporan,           setLaporan]           = useState<Laporan[]>([]);
  const [loading,           setLoading]           = useState(true);
  const [filterStatus,      setFilterStatus]      = useState("Semua");
  const [filterKategori,    setFilterKategori]    = useState("Semua");
  const [filterTanggalDari, setFilterTanggalDari] = useState("");
  const [filterTanggalSampai, setFilterTanggalSampai] = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setLaporan(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const kategoriList = ["Semua", ...Array.from(new Set(laporan.map((l) => l.nama_kategori)))];

  const filtered = laporan.filter((l) => {
    const matchStatus   = filterStatus === "Semua" || (filterStatus === "Menunggu" ? l.status === "menunggu" || l.status === "terkirim" : l.status.toLowerCase() === filterStatus.toLowerCase());
    const matchKategori = filterKategori === "Semua" || l.nama_kategori === filterKategori;
    const tgl           = new Date(l.created_at);
    const matchDari     = filterTanggalDari   ? tgl >= new Date(filterTanggalDari)                    : true;
    const matchSampai   = filterTanggalSampai ? tgl <= new Date(filterTanggalSampai + "T23:59:59")    : true;
    return matchStatus && matchKategori && matchDari && matchSampai;
  });

  // Grafik per bulan (6 bulan terakhir)
  const bulanLabels: string[] = [];
  const bulanData:   number[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const label = d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" });
    const count = laporan.filter((l) => {
      const ld = new Date(l.created_at);
      return ld.getMonth() === d.getMonth() && ld.getFullYear() === d.getFullYear();
    }).length;
    bulanLabels.push(label);
    bulanData.push(count);
  }
  const maxBar = Math.max(...bulanData, 1);

  // Grafik per kategori
  const kategoriCount: Record<string, number> = {};
  laporan.forEach((l) => { kategoriCount[l.nama_kategori] = (kategoriCount[l.nama_kategori] || 0) + 1; });
  const kategoriEntries = Object.entries(kategoriCount).sort((a, b) => b[1] - a[1]);

  const counts = {
    total:    filtered.length,
    selesai:  filtered.filter((l) => l.status === "selesai").length,
    diproses: filtered.filter((l) => l.status === "diproses").length,
    ditolak:  filtered.filter((l) => l.status === "ditolak").length,
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  const handleExportCSV = () => {
    const headers = ["ID", "Judul", "Pelapor", "Kategori", "Status", "Prioritas", "RT", "RW", "Tanggal"];
    const rows    = filtered.map((l) => [l.id, `"${l.judul}"`, `"${l.nama_user}"`, l.nama_kategori, l.status, l.prioritas, l.rt, l.rw, formatDate(l.created_at)]);
    const csv     = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob    = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url     = URL.createObjectURL(blob);
    const a       = document.createElement("a");
    a.href = url; a.download = `rekap-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rekap & Statistik</h1>
          <p className="text-gray-500 text-sm">Analisis data laporan pengaduan warga.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportCSV}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
            <Download size={15} /> Export CSV
          </button>
          <button onClick={() => window.print()}
            className="flex items-center gap-2 bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors">
            <FileText size={15} /> Print
          </button>
        </div>
      </div>

      {/* Grafik bulanan */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={16} className="text-blue-500" />
            <h3 className="font-semibold text-gray-800 text-sm">Laporan per Bulan (6 Bulan Terakhir)</h3>
          </div>
          <div className="flex items-end gap-3 h-32">
            {bulanLabels.map((label, i) => (
              <div key={label} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-500 font-medium">{bulanData[i]}</span>
                <div className="w-full bg-blue-500 rounded-t-md transition-all"
                  style={{ height: `${(bulanData[i] / maxBar) * 96}px`, minHeight: bulanData[i] > 0 ? "4px" : "0" }} />
                <span className="text-xs text-gray-400">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={16} className="text-purple-500" />
            <h3 className="font-semibold text-gray-800 text-sm">Laporan per Kategori</h3>
          </div>
          <div className="space-y-2">
            {kategoriEntries.slice(0, 5).map(([nama, count]) => (
              <div key={nama} className="flex items-center gap-3">
                <span className="text-xs text-gray-600 w-28 truncate">{nama}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full transition-all"
                    style={{ width: `${(count / laporan.length) * 100}%` }} />
                </div>
                <span className="text-xs text-gray-500 w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={16} className="text-gray-500" />
          <h3 className="font-semibold text-gray-700 text-sm">Filter Data</h3>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Status</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              {["Semua", "Menunggu", "Diproses", "Selesai", "Ditolak"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Kategori</label>
            <select value={filterKategori} onChange={(e) => setFilterKategori(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              {kategoriList.map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Dari Tanggal</label>
            <input type="date" value={filterTanggalDari} onChange={(e) => setFilterTanggalDari(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Sampai Tanggal</label>
            <input type="date" value={filterTanggalSampai} onChange={(e) => setFilterTanggalSampai(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        {(filterStatus !== "Semua" || filterKategori !== "Semua" || filterTanggalDari || filterTanggalSampai) && (
          <button onClick={() => { setFilterStatus("Semua"); setFilterKategori("Semua"); setFilterTanggalDari(""); setFilterTanggalSampai(""); }}
            className="mt-3 text-xs text-blue-600 hover:underline">Reset filter</button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: "Total Ditampilkan", value: counts.total,    icon: <FileText    size={18} className="text-blue-500"   />, bg: "bg-blue-50"   },
          { label: "Selesai",           value: counts.selesai,  icon: <CheckCircle size={18} className="text-green-500"  />, bg: "bg-green-50"  },
          { label: "Diproses",          value: counts.diproses, icon: <Clock       size={18} className="text-orange-400" />, bg: "bg-orange-50" },
          { label: "Ditolak",           value: counts.ditolak,  icon: <XCircle     size={18} className="text-red-400"    />, bg: "bg-red-50"    },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center`}>{s.icon}</div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Tidak ada data sesuai filter.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-5 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Judul</th>
                <th className="px-4 py-3 font-medium">Pelapor</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Lokasi</th>
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-400 text-xs">#{l.id}</td>
                  <td className="px-4 py-3"><p className="font-medium text-gray-800 text-xs">{l.judul}</p></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{l.nama_user}</td>
                  <td className="px-4 py-3"><span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{l.nama_kategori}</span></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">RT {l.rt} / RW {l.rw}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(l.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyle[l.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {l.status}
                    </span>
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
