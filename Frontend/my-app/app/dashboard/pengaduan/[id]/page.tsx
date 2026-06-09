"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  MapPin,
  Calendar,
  Tag,
  AlertCircle,
  MessageSquare,
  Send,
} from "lucide-react";

interface Laporan {
  id: number;
  judul: string;
  deskripsi: string;
  nama_kategori: string;
  status: string;
  prioritas: string;
  created_at: string;
  rt: string;
  rw: string;
  foto: string | null;
  nama_user: string;
}

interface Comment {
  id: number;
  isi_komentar: string;
  nama_user: string;
  role: string;
  created_at: string;
}

const statusStyle: Record<string, string> = {
  selesai: "bg-green-100 text-green-700",
  diproses: "bg-blue-100 text-blue-700",
  terkirim: "bg-yellow-100 text-yellow-700",
  ditolak: "bg-red-100 text-red-700",
};

const prioritasStyle: Record<string, string> = {
  tinggi: "bg-red-100 text-red-700",
  sedang: "bg-yellow-100 text-yellow-700",
  rendah: "bg-green-100 text-green-700",
};

export default function DetailLaporanPage() {
  const { id } = useParams();
  const router = useRouter();

  const [laporan, setLaporan] = useState<Laporan | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [komentar, setKomentar] = useState("");
  const [sending, setSending] = useState(false);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    if (!id) return;

    // Fetch laporan detail
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setLaporan(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Fetch komentar
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/comments/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setComments(Array.isArray(data) ? data : []));
  }, [id]);

  const handleSendComment = async () => {
    if (!komentar.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ laporan_id: id, isi_komentar: komentar }),
      });
      if (res.ok) {
        setKomentar("");
        // Refresh komentar
        const updated = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/comments/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        ).then((r) => r.json());
        setComments(Array.isArray(updated) ? updated : []);
      }
    } finally {
      setSending(false);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        Memuat detail laporan...
      </div>
    );
  }

  if (!laporan) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <AlertCircle size={40} className="text-red-400" />
        <p className="text-gray-500 text-sm">Laporan tidak ditemukan.</p>
        <button
          onClick={() => router.back()}
          className="text-blue-600 text-sm hover:underline"
        >
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Detail Laporan</h1>
          <p className="text-gray-400 text-xs">ID #{laporan.id}</p>
        </div>
      </div>

      {/* Card utama */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mb-5">
        {/* Foto */}
        {laporan.foto && (
          <img
            src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${laporan.foto}`}
            alt={laporan.judul}
            className="w-full max-h-72 object-cover"
          />
        )}

        <div className="p-6">
          {/* Judul & badge */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <h2 className="text-lg font-bold text-gray-900">{laporan.judul}</h2>
            <div className="flex gap-2 flex-shrink-0">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                  statusStyle[laporan.status] ?? "bg-gray-100 text-gray-600"
                }`}
              >
                {laporan.status}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                  prioritasStyle[laporan.prioritas] ?? "bg-gray-100 text-gray-600"
                }`}
              >
                {laporan.prioritas}
              </span>
            </div>
          </div>

          {/* Meta info */}
          <div className="grid grid-cols-2 gap-3 mb-5 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Tag size={15} className="text-gray-400" />
              <span>{laporan.nama_kategori}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={15} className="text-gray-400" />
              <span>RT {laporan.rt} / RW {laporan.rw}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={15} className="text-gray-400" />
              <span>{formatDate(laporan.created_at)}</span>
            </div>
            <div className="flex items-center gap-2">
              <FileText size={15} className="text-gray-400" />
              <span>{laporan.nama_user}</span>
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Deskripsi
            </p>
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
              {laporan.deskripsi}
            </p>
          </div>
        </div>
      </div>

      {/* Komentar */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare size={18} className="text-blue-600" />
          <h3 className="font-semibold text-gray-800 text-sm">
            Komentar ({comments.length})
          </h3>
        </div>

        {/* List komentar */}
        <div className="space-y-3 mb-5">
          {comments.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">
              Belum ada komentar.
            </p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 text-blue-700 text-xs font-bold uppercase">
                  {c.nama_user?.[0] ?? "?"}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-800">
                      {c.nama_user}
                    </span>
                    {(c.role === "admin" || c.role === "superadmin") && (
                      <span className="bg-blue-100 text-blue-600 text-xs px-1.5 py-0.5 rounded font-medium">
                        Admin
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      {formatDate(c.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                    {c.isi_komentar}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input komentar */}
        <div className="flex gap-2">
          <input
            type="text"
            value={komentar}
            onChange={(e) => setKomentar(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendComment()}
            placeholder="Tulis komentar..."
            className="flex-1 border border-gray-400 rounded-lg px-3 py-2 !text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSendComment}
            disabled={sending || !komentar.trim()}
            className="bg-blue-700 fill-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <Send size={14} className="text-white"/>
            Kirim
          </button>
        </div>
      </div>
    </div>
  );
}
