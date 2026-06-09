"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  TrendingUp,
  Eye,
  Megaphone,
  ShieldCheck,
  Tag,
} from "lucide-react";

interface Laporan {
  id: number;
  judul: string;
  nama_user: string;
  nama_kategori: string;
  status: string;
  created_at: string;
  rt: string;
  rw: string;
}

interface User {
  id: number;
  role: string;
}

const statusStyle: Record<string, string> = {
  selesai:  "bg-green-100 text-green-700",
  diproses: "bg-blue-100 text-blue-700",
  menunggu: "bg-yellow-100 text-yellow-700",
  ditolak:  "bg-red-100 text-red-700",
};

export default function SuperadminDashboardPage() {
  const [laporan,     setLaporan]     = useState<Laporan[]>([]);
  const [users,       setUsers]       = useState<User[]>([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setLaporan(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const total       = laporan.length;
  const diproses    = laporan.filter((l) => l.status === "diproses").length;
  const selesai     = laporan.filter((l) => l.status === "selesai").length;
  const ditolak     = laporan.filter((l) => l.status === "ditolak").length;
  const menunggu    = laporan.filter((l) => l.status === "menunggu" || l.status === "terkirim").length;
  const totalWarga  = users.filter((u) => u.role === "user").length;
  const totalAdmin  = users.filter((u) => u.role === "admin").length;
  const resolusiPct = total > 0 ? Math.round((selesai / total) * 100) : 0;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Super Admin</h1>
          <p className="text-gray-500 text-sm">Pantau seluruh sistem pengaduan warga RT/RW.</p>
        </div>
        <Link
          href="/superadmin/pengumuman/buat"
          className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          <Megaphone size={16} />
          Buat Pengumuman
        </Link>
      </div>

      {/* Stats laporan */}
      <div className="grid grid-cols-4 gap-4 mb-4">
        {[
          { label: "Total Laporan",    value: total,    icon: <FileText   size={22} className="text-blue-500"   />, bg: "bg-blue-50"   },
          { label: "Sedang Diproses",  value: diproses, icon: <Clock      size={22} className="text-orange-400" />, bg: "bg-orange-50" },
          { label: "Laporan Selesai",  value: selesai,  icon: <CheckCircle size={22} className="text-green-500" />, bg: "bg-green-50"  },
          { label: "Ditolak",          value: ditolak,  icon: <XCircle    size={22} className="text-red-400"    />, bg: "bg-red-50"    },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
              {s.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Stats user & sistem */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-yellow-50 flex items-center justify-center">
            <Clock size={22} className="text-yellow-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{menunggu}</p>
            <p className="text-xs text-gray-500">Menunggu Tindakan</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
            <Users size={22} className="text-purple-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalWarga}</p>
            <p className="text-xs text-gray-500">Total Warga</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <ShieldCheck size={22} className="text-blue-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalAdmin}</p>
            <p className="text-xs text-gray-500">Total Admin</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
            <TrendingUp size={22} className="text-green-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{resolusiPct}%</p>
            <p className="text-xs text-gray-500">Tingkat Resolusi</p>
          </div>
        </div>
      </div>

      {/* Shortcut menu */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Manajemen Admin",    desc: "Kelola akun admin",          href: "/superadmin/manajemen-admin", icon: <ShieldCheck size={20} className="text-blue-600"   />, bg: "bg-blue-50"   },
          { label: "Manajemen Kategori", desc: "Tambah & edit kategori",     href: "/superadmin/kategori",        icon: <Tag         size={20} className="text-purple-600" />, bg: "bg-purple-50" },
          { label: "Data Warga",         desc: "Lihat semua warga terdaftar",href: "/superadmin/warga",           icon: <Users       size={20} className="text-green-600"  />, bg: "bg-green-50"  },
        ].map((m) => (
          <Link key={m.href} href={m.href}
            className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
          >
            <div className={`w-10 h-10 rounded-lg ${m.bg} flex items-center justify-center flex-shrink-0`}>
              {m.icon}
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">{m.label}</p>
              <p className="text-xs text-gray-400">{m.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Laporan terbaru */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Laporan Terbaru</h2>
          <Link href="/superadmin/pengaduan" className="text-sm text-blue-600 hover:underline">
            Lihat Semua
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Memuat data...</div>
        ) : laporan.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Belum ada laporan.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Laporan</th>
                <th className="px-4 py-3 font-medium">Pelapor</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {laporan.slice(0, 8).map((l) => (
                <tr key={l.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-3">
                    <p className="font-medium text-gray-800">{l.judul}</p>
                    <p className="text-xs text-gray-400">RT {l.rt} / RW {l.rw}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{l.nama_user}</td>
                  <td className="px-4 py-3">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">{l.nama_kategori}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(l.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusStyle[l.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/superadmin/pengaduan/${l.id}`}>
                      <Eye size={17} className="text-gray-400 hover:text-blue-600 cursor-pointer" />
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
