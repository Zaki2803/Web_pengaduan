"use client";

import { useEffect, useState } from "react";
import {
  Users, Search, CheckCircle, XCircle, MapPin, Phone, Calendar,
  Plus, Pencil, Trash2, X, Check, Eye, EyeOff,
} from "lucide-react";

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

const emptyForm = { nama: "", email: "", password: "", no_hp: "", alamat: "", rt: "", rw: "" };

export default function SuperadminWargaPage() {
  const [warga,      setWarga]      = useState<Warga[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [filter,     setFilter]     = useState("Semua");
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Modal tambah/edit
  const [showModal,  setShowModal]  = useState(false);
  const [editTarget, setEditTarget] = useState<Warga | null>(null);
  const [form,       setForm]       = useState(emptyForm);
  const [showPw,     setShowPw]     = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500";

  const fetchData = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/warga`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { setWarga(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  // Toggle aktif/nonaktif
  const handleToggle = async (id: number) => {
    setTogglingId(id);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/warga/${id}/toggle-aktif`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } finally { setTogglingId(null); }
  };

  // Hapus warga
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus akun warga ini? Data tidak bisa dikembalikan.")) return;
    setDeletingId(id);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } finally { setDeletingId(null); }
  };

  // Buka modal tambah
  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setError("");
    setShowPw(false);
    setShowModal(true);
  };

  // Buka modal edit
  const openEdit = (w: Warga) => {
    setEditTarget(w);
    setForm({ nama: w.nama, email: w.email, password: "", no_hp: w.no_hp ?? "", alamat: w.alamat ?? "", rt: w.rt ?? "", rw: w.rw ?? "" });
    setError("");
    setShowPw(false);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setError(""); };

  // Simpan tambah/edit
  const handleSave = async () => {
    if (!form.nama || !form.email) { setError("Nama dan email wajib diisi"); return; }
    if (!editTarget && !form.password) { setError("Password wajib diisi untuk warga baru"); return; }
    setSaving(true); setError("");
    try {
      const url    = editTarget
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/users/${editTarget.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/users`;
      const method = editTarget ? "PUT" : "POST";
      const body   = editTarget
        ? { nama: form.nama, no_hp: form.no_hp, alamat: form.alamat, rt: form.rt, rw: form.rw, role: "user", is_active: editTarget.is_active }
        : { ...form, role: "user" };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Gagal menyimpan"); return; }
      closeModal();
      fetchData();
    } finally { setSaving(false); }
  };

  const filtered = warga
    .filter((w) => {
      if (filter === "Aktif")    return w.is_active === 1;
      if (filter === "Nonaktif") return w.is_active === 0;
      return true;
    })
    .filter((w) =>
      w.nama.toLowerCase().includes(search.toLowerCase()) ||
      w.email.toLowerCase().includes(search.toLowerCase()) ||
      `rt ${w.rt} rw ${w.rw}`.includes(search.toLowerCase())
    );

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Warga</h1>
          <p className="text-gray-500 text-sm">Kelola akun warga terdaftar.</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors">
          <Plus size={16} /> Tambah Warga
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Warga",   value: warga.length,                             icon: <Users       size={20} className="text-blue-500"  />, bg: "bg-blue-50"  },
          { label: "Akun Aktif",    value: warga.filter((w) => w.is_active).length,  icon: <CheckCircle size={20} className="text-green-500" />, bg: "bg-green-50" },
          { label: "Akun Nonaktif", value: warga.filter((w) => !w.is_active).length, icon: <XCircle    size={20} className="text-red-400"   />, bg: "bg-red-50"   },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>{s.icon}</div>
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
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? "bg-blue-700 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input type="text" placeholder="Cari nama, email, RT/RW..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-1.5 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 w-64 text-gray-900" />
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
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs"><Phone size={12} />{w.no_hp || "-"}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs"><MapPin size={12} />RT {w.rt} / RW {w.rw}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs"><Calendar size={12} />{formatDate(w.created_at)}</div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${w.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {w.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      {/* Edit */}
                      <button onClick={() => openEdit(w)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Edit">
                        <Pencil size={15} />
                      </button>
                      {/* Toggle aktif */}
                      <button onClick={() => handleToggle(w.id)} disabled={togglingId === w.id}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${w.is_active ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-600 hover:bg-green-100"}`}>
                        {togglingId === w.id ? "..." : w.is_active ? "Suspend" : "Aktifkan"}
                      </button>
                      {/* Hapus */}
                      <button onClick={() => handleDelete(w.id)} disabled={deletingId === w.id}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50" title="Hapus">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Tambah / Edit Warga */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <p className="font-semibold text-gray-800">{editTarget ? "Edit Data Warga" : "Tambah Warga Baru"}</p>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>

            {error && <div className="mb-4 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nama Lengkap *</label>
                <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className={inputCls} placeholder="Nama lengkap warga" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  disabled={!!editTarget}
                  className={editTarget ? inputCls + " bg-gray-50 cursor-not-allowed" : inputCls}
                  placeholder="email@example.com" />
              </div>
              {!editTarget && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Password *</label>
                  <div className="relative">
                    <input type={showPw ? "text" : "password"} value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className={inputCls + " pr-10"} placeholder="Minimal 6 karakter" />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">No. HP</label>
                <input value={form.no_hp} onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                  className={inputCls} placeholder="08xx" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">RT</label>
                  <input value={form.rt} onChange={(e) => setForm({ ...form, rt: e.target.value })}
                    className={inputCls} placeholder="01" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">RW</label>
                  <input value={form.rw} onChange={(e) => setForm({ ...form, rw: e.target.value })}
                    className={inputCls} placeholder="02" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Alamat Lengkap</label>
                <input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className={inputCls} placeholder="Alamat lengkap" />
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={closeModal}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2">
                {saving
                  ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Menyimpan...</>
                  : <><Check size={15} />{editTarget ? "Simpan Perubahan" : "Tambah Warga"}</>
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
