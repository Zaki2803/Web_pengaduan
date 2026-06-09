"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, FileText, CheckCircle, Clock, XCircle, Eye } from "lucide-react";

interface Laporan {
  id: number;
  judul: string;
  nama_user: string;
  status: string;
  created_at: string;
  rt: string;
  rw: string;
}

const statusStyle: Record<string, string> = {
  selesai:  "bg-green-100 text-green-700",
  diproses: "bg-blue-100 text-blue-700",
  menunggu: "bg-yellow-100 text-yellow-700",
  terkirim: "bg-yellow-100 text-yellow-700",
  ditolak:  "bg-red-100 text-red-700",
};

const statusIcon: Record<string, React.ReactNode> = {
  selesai:  <CheckCircle size={16} className="text-green-500" />,
  diproses: <Clock       size={16} className="text-blue-500"  />,
  menunggu: <Bell        size={16} className="text-yellow-500"/>,
  terkirim: <Bell        size={16} className="text-yellow-500"/>,
  ditolak:  <XCircle     size={16} className="text-red-400"   />,
};

export default function AdminNotifikasiPage() {
  const [laporan, setLaporan] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState(true);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setLaporan(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const laporanBaru   = laporan.filter((l) => l.status === "menunggu" || l.status === "terkirim");
  const laporanUpdate = laporan.filter((l) => l.status === "diproses" || l.status === "selesai" || l.status === "ditolak");

  const formatDate = (d: string) => {
    const date      = new Date(d);
    const diffHours = Math.floor((Date.now() - date.getTime()) / 3600000);
    const diffDays  = Math.floor(diffHours / 24);
    if (diffHours < 1)  return "Baru saja";
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays  < 7)  return `${diffDays} hari lalu`;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  };

  const NotifItem = ({ l }: { l: Laporan }) => (
    <div className="flex items-start gap-3 px-5 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
      <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
        {statusIcon[l.status] ?? <FileText size={16} className="text-gray-400" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-800">
          <span className="font-medium">{l.nama_user}</span> melaporkan{" "}
          <span className="font-medium">&quot;{l.judul}&quot;</span>
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          RT {l.rt} / RW {l.rw} · {formatDate(l.created_at)}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyle[l.status] ?? "bg-gray-100 text-gray-600"}`}>
          {l.status}
        </span>
        <Link href={`/admin/pengaduan/${l.id}`}>
          <Eye size={16} className="text-gray-400 hover:text-blue-600" />
        </Link>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notifikasi</h1>
        <p className="text-gray-500 text-sm">Laporan baru dan aktivitas terkini dari warga.</p>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400 text-sm">
          Memuat notifikasi...
        </div>
      ) : (
        <div className="space-y-5">
          {/* Laporan baru menunggu tindakan */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
              <Bell size={17} className="text-yellow-500" />
              <h2 className="font-semibold text-gray-800 text-sm">Laporan Baru</h2>
              {laporanBaru.length > 0 && (
                <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {laporanBaru.length}
                </span>
              )}
            </div>
            {laporanBaru.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">
                Tidak ada laporan baru yang menunggu.
              </div>
            ) : (
              laporanBaru.map((l) => <NotifItem key={l.id} l={l} />)
            )}
          </div>

          {/* Aktivitas laporan */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
              <CheckCircle size={17} className="text-blue-500" />
              <h2 className="font-semibold text-gray-800 text-sm">Aktivitas Laporan</h2>
            </div>
            {laporanUpdate.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">
                Belum ada aktivitas.
              </div>
            ) : (
              laporanUpdate.slice(0, 20).map((l) => <NotifItem key={l.id} l={l} />)
            )}
          </div>
        </div>
      )}
    </div>
  );
}
