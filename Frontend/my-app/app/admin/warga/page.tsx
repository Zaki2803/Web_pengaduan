"use client";

import { useEffect, useState } from "react";
import { Users, Search, CheckCircle, XCircle, MapPin, Phone, Calendar } from "lucide-react";

interface Warga {
  id: number;
  nama: string;
  email: string;
  no_hp: string;
  alamat: string;
  rt: string;
  rw: string;
  is_active: number;
  created_at: string;
}

export default function AdminWargaPage() {
  const [warga, setWarga] = useState<Warga[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchData = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/warga`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setWarga(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleAktif = async (id: number) => {
    setTogglingId(id);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/warga/${id}/toggle-aktif`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = warga
    .filter((w) => {
      if (filterStatus === "Aktif") return w.is_active === 1;
      if (filterStatus === "Nonaktif") return w.is_active === 0;
      return true;
    })
    .filter(
      (w) =>
        w.nama.toLowerCase().includes(search.toLowerCase()) ||
        w.email.toLowerCase().includes(search.toLowerCase()) ||
        `rt ${w.rt}`.includes(search.toLowerCase()) ||
        `rw ${w.rw}`.includes(search.toLowerCase())
    );

  const totalAktif = warga.filter((w) => w.is_active === 1).length;
  const totalNonaktif = warga.filter((w) => w.is_active === 0).length;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Data Warga</h1>
        <p className="text-gray-500 text-sm">Kelola dan verifikasi akun warga terdaftar.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Warga", value: warga.length, icon: <Users size={20} className="text-blue-500" />, bg: "bg-blue-50" },
          { label: "Akun Aktif", value: totalAktif, icon: <CheckCircle size={20} className="text-green-500" />, bg: "bg-green-50" },
          { label: "Akun Nonaktif", value: totalNonaktif, icon: <XCircle size={20} className="text-red-400" />, bg: "bg-red-50" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
              {s.icon}
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Search */}
      <div className="flex items-center justify-between mb-4 gap-4">
        <div className="flex gap-2">
          {["Semua", "Aktif", "Nonaktif"].map((f) => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filterStatus === f
                  ? "bg-blue-700 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input
            type="text"
            placeholder="Cari nama, email, RT/RW..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-1.5 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Tidak ada warga ditemukan.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Warga</th>
                <th className="px-4 py-3 font-medium">Kontak</th>
                <th className="px-4 py-3 font-medium">Lokasi</th>
                <th className="px-4 py-3 font-medium">Bergabung</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((w) => (
                <tr key={w.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-sm font-bold uppercase flex-shrink-0">
                        {w.nama?.[0] ?? "?"}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{w.nama}</p>
                        <p className="text-xs text-gray-400">{w.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                      <Phone size={12} />
                      {w.no_hp || "-"}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                      <MapPin size={12} />
                      RT {w.rt} / RW {w.rw}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                      <Calendar size={12} />
                      {formatDate(w.created_at)}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        w.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {w.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => handleToggleAktif(w.id)}
                      disabled={togglingId === w.id}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                        w.is_active
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-green-50 text-green-600 hover:bg-green-100"
                      }`}
                    >
                      {togglingId === w.id
                        ? "..."
                        : w.is_active
                        ? "Nonaktifkan"
                        : "Aktifkan"}
                    </button>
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
