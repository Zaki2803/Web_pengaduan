"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Clock, XCircle, Bell, Eye } from "lucide-react";

interface Notifikasi {
  id: number;
  laporan_id: number | null;
  judul: string;
  pesan: string;
  tipe: string;
  is_read: number;
  created_at: string;
}

const tipeIcon: Record<string, React.ReactNode> = {
  status:      <CheckCircle size={20} className="text-blue-500"   />,
  komentar:    <Clock       size={20} className="text-purple-500" />,
  pengumuman:  <Bell        size={20} className="text-orange-500" />,
};

const tipeStyle: Record<string, string> = {
  status:     "bg-blue-100 text-blue-700",
  komentar:   "bg-purple-100 text-purple-700",
  pengumuman: "bg-orange-100 text-orange-700",
};

// Ikon khusus berdasarkan isi pesan
function getStatusIcon(pesan: string) {
  if (pesan.includes("selesai"))  return <CheckCircle size={20} className="text-green-500" />;
  if (pesan.includes("ditolak"))  return <XCircle     size={20} className="text-red-500"   />;
  if (pesan.includes("diproses")) return <Clock       size={20} className="text-blue-500"  />;
  return <Bell size={20} className="text-gray-400" />;
}

export default function NotifikasiPage() {
  const [list,    setList]    = useState<Notifikasi[]>([]);
  const [loading, setLoading] = useState(true);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchData = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifikasi`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setList(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleMarkAll = async () => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifikasi/read-all`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchData();
  };

  const handleRead = async (id: number) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifikasi/${id}/read`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    setList((prev) => prev.map((n) => n.id === id ? { ...n, is_read: 1 } : n));
  };

  const formatDate = (d: string) => {
    const date      = new Date(d);
    const diffHours = Math.floor((Date.now() - date.getTime()) / 3600000);
    const diffDays  = Math.floor(diffHours / 24);
    if (diffHours < 1)  return "Baru saja";
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays  < 7)  return `${diffDays} hari lalu`;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  };

  const unreadCount = list.filter((n) => !n.is_read).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pusat Notifikasi</h1>
          <p className="text-gray-500 text-sm">
            Pantau status laporan dan aktivitas terbaru Anda.
            {unreadCount > 0 && (
              <span className="ml-2 bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount} belum dibaca
              </span>
            )}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            ✓ Tandai Semua Dibaca
          </button>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400 text-sm">
          Memuat notifikasi...
        </div>
      ) : list.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <Bell size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Belum ada notifikasi.</p>
          <p className="text-gray-300 text-xs mt-1">Notifikasi akan muncul saat status laporan Anda diperbarui.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
          {list.map((n) => (
            <div
              key={n.id}
              className={`flex gap-4 p-5 transition-colors ${!n.is_read ? "bg-blue-50/40" : ""}`}
              onClick={() => !n.is_read && handleRead(n.id)}
            >
              {/* Icon */}
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                {n.tipe === "status" ? getStatusIcon(n.pesan) : (tipeIcon[n.tipe] ?? <Bell size={20} className="text-gray-400" />)}
              </div>

              {/* Konten */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <p className={`text-sm ${!n.is_read ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}>
                    {n.judul}
                  </p>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-gray-400">{formatDate(n.created_at)}</span>
                    {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">{n.pesan}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${tipeStyle[n.tipe] ?? "bg-gray-100 text-gray-600"}`}>
                    {n.tipe}
                  </span>
                  {n.laporan_id && (
                    <Link
                      href={`/dashboard/pengaduan/${n.laporan_id}`}
                      className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Eye size={12} />
                      Lihat Laporan
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
