"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Megaphone, Plus, Pencil, Trash2, Calendar, User } from "lucide-react";

interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  kategori: string;
  nama_admin: string;
  created_at: string;
}

const kategoriStyle: Record<string, string> = {
  "kerja bakti": "bg-green-100 text-green-700",
  "rapat warga": "bg-blue-100 text-blue-700",
  "info keamanan": "bg-red-100 text-red-700",
  umum: "bg-gray-100 text-gray-600",
};

export default function AdminPengumumanPage() {
  const [list, setList] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchData = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pengumuman`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setList(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus pengumuman ini?")) return;
    setDeletingId(id);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pengumuman/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pengumuman Warga</h1>
          <p className="text-gray-500 text-sm">Kelola informasi dan pengumuman untuk warga.</p>
        </div>
        <Link
          href="/admin/pengumuman/buat"
          className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          <Plus size={16} />
          Buat Pengumuman
        </Link>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400 text-sm">
          Memuat data...
        </div>
      ) : list.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <Megaphone size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Belum ada pengumuman.</p>
          <Link
            href="/admin/pengumuman/buat"
            className="mt-3 inline-block text-blue-600 text-sm hover:underline"
          >
            Buat pengumuman pertama
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {list.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                        kategoriStyle[p.kategori.toLowerCase()] ?? "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.kategori}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{p.judul}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2">{p.isi}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <User size={12} />
                      {p.nama_admin}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {formatDate(p.created_at)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Link
                    href={`/admin/pengumuman/${p.id}/edit`}
                    className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                  >
                    <Pencil size={16} />
                  </Link>
                  <button
                    onClick={() => handleDelete(p.id)}
                    disabled={deletingId === p.id}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
