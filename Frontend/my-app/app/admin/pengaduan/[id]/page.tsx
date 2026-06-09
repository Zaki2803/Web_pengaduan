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
  CheckCircle,
  XCircle,
  Clock,
  StickyNote,
  Save,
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
  catatan_admin: string | null;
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
  menunggu: "bg-yellow-100 text-yellow-700",
  ditolak: "bg-red-100 text-red-700",
};

const prioritasStyle: Record<string, string> = {
  tinggi: "bg-red-100 text-red-700",
  sedang: "bg-yellow-100 text-yellow-700",
  rendah: "bg-green-100 text-green-700",
};

const statusOptions = [
  { value: "menunggu", label: "Menunggu", icon: <Clock size={14} />, color: "text-yellow-600" },
  { value: "diproses", label: "Diproses", icon: <Clock size={14} />, color: "text-blue-600" },
  { value: "selesai", label: "Selesai", icon: <CheckCircle size={14} />, color: "text-green-600" },
  { value: "ditolak", label: "Ditolak", icon: <XCircle size={14} />, color: "text-red-600" },
];

export default function AdminDetailLaporanPage() {
  const { id } = useParams();
  const router = useRouter();

  const [laporan, setLaporan] = useState<Laporan | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [komentar, setKomentar] = useState("");
  const [sending, setSending] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedPrioritas, setSelectedPrioritas] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [catatan, setCatatan] = useState("");
  const [savingCatatan, setSavingCatatan] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchLaporan = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setLaporan(data);
        setSelectedStatus(data.status);
        setSelectedPrioritas(data.prioritas);
        setCatatan(data.catatan_admin ?? "");
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const fetchComments = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/comments/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setComments(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    if (!id) return;
    fetchLaporan();
    fetchComments();
  }, [id]);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleSaveStatus = async () => {
    setSavingStatus(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/laporan/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: selectedStatus, prioritas: selectedPrioritas }),
        }
      );
      if (res.ok) {
        fetchLaporan();
        showSuccess("Status berhasil diperbarui");
      }
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSaveCatatan = async () => {
    setSavingCatatan(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/laporan/${id}/catatan`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ catatan }),
        }
      );
      if (res.ok) showSuccess("Catatan berhasil disimpan");
    } finally {
      setSavingCatatan(false);
    }
  };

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
        fetchComments();
        showSuccess("Tanggapan terkirim");
      }
    } finally {
      setSending(false);
    }
  };

  const handleTolak = async () => {
    if (!confirm("Yakin ingin menolak laporan ini?")) return;
    setSavingStatus(true);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "ditolak", prioritas: selectedPrioritas }),
      });
      setSelectedStatus("ditolak");
      fetchLaporan();
      showSuccess("Laporan ditolak");
    } finally {
      setSavingStatus(false);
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
        <button onClick={() => router.back()} className="text-blue-600 text-sm hover:underline">
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Detail Laporan</h1>
            <p className="text-gray-400 text-xs">ID #{laporan.id}</p>
          </div>
        </div>

        {/* Aksi cepat */}
        <div className="flex gap-2">
          {laporan.status !== "ditolak" && (
            <button
              onClick={handleTolak}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            >
              <XCircle size={15} />
              Tolak Laporan
            </button>
          )}
        </div>
      </div>

      {/* Success toast */}
      {successMsg && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-2.5 rounded-lg flex items-center gap-2">
          <CheckCircle size={16} />
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-3 gap-5">
        {/* Kolom kiri: detail laporan */}
        <div className="col-span-2 space-y-5">
          {/* Card laporan */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {laporan.foto && (
              <img
                src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${laporan.foto}`}
                alt={laporan.judul}
                className="w-full max-h-64 object-cover"
              />
            )}
            <div className="p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="text-lg font-bold text-gray-900">{laporan.judul}</h2>
                <div className="flex gap-2 flex-shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle[laporan.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {laporan.status}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${prioritasStyle[laporan.prioritas] ?? "bg-gray-100 text-gray-600"}`}>
                    {laporan.prioritas}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Tag size={14} className="text-gray-400" />
                  <span>{laporan.nama_kategori}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-gray-400" />
                  <span>RT {laporan.rt} / RW {laporan.rw}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-gray-400" />
                  <span>{formatDate(laporan.created_at)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText size={14} className="text-gray-400" />
                  <span>{laporan.nama_user}</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Deskripsi</p>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{laporan.deskripsi}</p>
              </div>
            </div>
          </div>

          {/* Komentar / Tanggapan */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare size={17} className="text-blue-600" />
              <h3 className="font-semibold text-gray-800 text-sm">Tanggapan ({comments.length})</h3>
            </div>

            <div className="space-y-3 mb-4">
              {comments.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">Belum ada tanggapan.</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold uppercase ${c.role === "admin" || c.role === "superadmin" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                      {c.nama_user?.[0] ?? "?"}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-800">{c.nama_user}</span>
                        {(c.role === "admin" || c.role === "superadmin") && (
                          <span className="bg-blue-100 text-blue-600 text-xs px-1.5 py-0.5 rounded font-medium">Admin</span>
                        )}
                        <span className="text-xs text-gray-400">{formatDate(c.created_at)}</span>
                      </div>
                      <p className={`text-sm rounded-lg px-3 py-2 ${c.role === "admin" || c.role === "superadmin" ? "bg-blue-50 text-blue-800" : "bg-gray-50 text-gray-600"}`}>
                        {c.isi_komentar}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={komentar}
                onChange={(e) => setKomentar(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendComment()}
                placeholder="Tulis tanggapan ke warga..."
                className="flex-1 border border-gray-400 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendComment}
                disabled={sending || !komentar.trim()}
                className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                <Send size={14} />
                Kirim
              </button>
            </div>
          </div>
        </div>

        {/* Kolom kanan: panel aksi admin */}
        <div className="space-y-4">
          {/* Ubah Status */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Ubah Status</h3>
            <div className="space-y-2 mb-3">
              {statusOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer border transition-colors text-sm ${
                    selectedStatus === opt.value
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value={opt.value}
                    checked={selectedStatus === opt.value}
                    onChange={() => setSelectedStatus(opt.value)}
                    className="accent-blue-600"
                  />
                  <span className={`flex items-center gap-1.5 font-medium ${opt.color}`}>
                    {opt.icon}
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>

            <div className="mb-3">
              <label className="text-xs text-gray-900 mb-1 block">Prioritas</label>
              <select
                value={selectedPrioritas}
                onChange={(e) => setSelectedPrioritas(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="rendah" className="text-gray-600">Rendah</option>
                <option value="sedang" className="text-gray-600">Sedang</option>
                <option value="tinggi" className="text-gray-600">Tinggi</option>
              </select>
            </div>

            <button
              onClick={handleSaveStatus}
              disabled={savingStatus}
              className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Save size={14} />
              {savingStatus ? "Menyimpan..." : "Simpan Status"}
            </button>
          </div>

          {/* Catatan Admin */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <StickyNote size={16} className="text-orange-500" />
              <h3 className="font-semibold text-gray-800 text-sm">Catatan Admin</h3>
            </div>
            <textarea
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Tambahkan catatan internal untuk laporan ini..."
              rows={4}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <button
              onClick={handleSaveCatatan}
              disabled={savingCatatan}
              className="w-full mt-2 bg-orange-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Save size={14} />
              {savingCatatan ? "Menyimpan..." : "Simpan Catatan"}
            </button>
          </div>

          {/* Info pelapor */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Info Pelapor</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold uppercase">
                  {laporan.nama_user?.[0] ?? "?"}
                </div>
                <span className="font-medium text-gray-800">{laporan.nama_user}</span>
              </div>
              <p className="text-gray-500 text-xs">RT {laporan.rt} / RW {laporan.rw}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
