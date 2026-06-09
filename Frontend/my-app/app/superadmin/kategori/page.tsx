"use client";

import { useEffect, useState } from "react";
import { Tag, Plus, Pencil, Trash2, X, Check } from "lucide-react";

interface Kategori {
  id: number;
  nama_kategori: string;
  deskripsi: string;
  created_at: string;
}

const emptyForm = { nama_kategori: "", deskripsi: "" };

export default function SuperadminKategoriPage() {
  const [list,       setList]       = useState<Kategori[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [editTarget, setEditTarget] = useState<Kategori | null>(null);
  const [form,       setForm]       = useState(emptyForm);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchData = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setList(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm); setError(""); setShowModal(true); };
  const openEdit   = (k: Kategori) => { setEditTarget(k); setForm({ nama_kategori: k.nama_kategori, deskripsi: k.deskripsi ?? "" }); setError(""); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setError(""); };

  const handleSave = async () => {
    if (!form.nama_kategori.trim()) { setError("Nama kategori wajib diisi"); return; }
    setSaving(true); setError("");
    try {
      const url    = editTarget ? `${process.env.NEXT_PUBLIC_API_URL}/api/categories/${editTarget.id}` : `${process.env.NEXT_PUBLIC_API_URL}/api/categories`;
      const method = editTarget ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Gagal menyimpan"); return; }
      closeModal(); fetchData();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus kategori ini? Laporan yang menggunakan kategori ini mungkin terpengaruh.")) return;
    setDeletingId(id);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } finally { setDeletingId(null); }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Kategori</h1>
          <p className="text-gray-500 text-sm">Kelola kategori laporan pengaduan warga.</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors">
          <Plus size={16} /> Tambah Kategori
        </button>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm mb-6 flex items-center gap-4 w-fit">
        <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
          <Tag size={20} className="text-purple-500" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{list.length}</p>
          <p className="text-xs text-gray-500">Total Kategori</p>
        </div>
      </div>

      {/* Grid kategori */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400 text-sm">Memuat data...</div>
      ) : list.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <Tag size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Belum ada kategori.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {list.map((k) => (
            <div key={k.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                  <Tag size={18} className="text-purple-500" />
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => openEdit(k)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => handleDelete(k.id)} disabled={deletingId === k.id}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="font-semibold text-gray-800 mb-1">{k.nama_kategori}</p>
              <p className="text-xs text-gray-400 line-clamp-2">{k.deskripsi || "Tidak ada deskripsi"}</p>
              <p className="text-xs text-gray-300 mt-3">{formatDate(k.created_at)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <p className="font-semibold text-gray-800">{editTarget ? "Edit Kategori" : "Tambah Kategori"}</p>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            {error && <div className="mb-4 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nama Kategori *</label>
                <input value={form.nama_kategori} onChange={(e) => setForm({ ...form, nama_kategori: e.target.value })}
                  placeholder="Contoh: Kebersihan"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  placeholder="Deskripsi singkat kategori..." rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={closeModal} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Menyimpan...</> : <><Check size={15} />{editTarget ? "Simpan" : "Tambah"}</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
