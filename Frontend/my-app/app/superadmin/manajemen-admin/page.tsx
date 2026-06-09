"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Plus, Pencil, Trash2, Search, X, Check, Eye, EyeOff } from "lucide-react";

interface Admin {
  id: number;
  nama: string;
  email: string;
  no_hp: string;
  alamat: string;
  rt: string;
  rw: string;
  role: string;
  is_active: number;
  created_at: string;
}

const emptyForm = { nama: "", email: "", password: "", no_hp: "", alamat: "", rt: "", rw: "" };

export default function ManajemenAdminPage() {
  const [admins,     setAdmins]     = useState<Admin[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [showModal,  setShowModal]  = useState(false);
  const [editTarget, setEditTarget] = useState<Admin | null>(null);
  const [form,       setForm]       = useState(emptyForm);
  const [showPw,     setShowPw]     = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Reset password modal
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTarget,    setResetTarget]    = useState<Admin | null>(null);
  const [newPassword,    setNewPassword]    = useState("");
  const [resetting,      setResetting]      = useState(false);
  const [resetError,     setResetError]     = useState("");
  const [resetSuccess,   setResetSuccess]   = useState(false);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchData = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        const adminList = Array.isArray(data) ? data.filter((u: Admin) => u.role === "admin") : [];
        setAdmins(adminList);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (admin: Admin) => {
    setEditTarget(admin);
    setForm({ nama: admin.nama, email: admin.email, password: "", no_hp: admin.no_hp ?? "", alamat: admin.alamat ?? "", rt: admin.rt ?? "", rw: admin.rw ?? "" });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setError(""); };

  const handleSave = async () => {
    if (!form.nama || !form.email) { setError("Nama dan email wajib diisi"); return; }
    if (!editTarget && !form.password) { setError("Password wajib diisi untuk admin baru"); return; }
    setSaving(true); setError("");
    try {
      const url    = editTarget ? `${process.env.NEXT_PUBLIC_API_URL}/api/users/${editTarget.id}` : `${process.env.NEXT_PUBLIC_API_URL}/api/users`;
      const method = editTarget ? "PUT" : "POST";
      const body   = editTarget
        ? { nama: form.nama, no_hp: form.no_hp, alamat: form.alamat, rt: form.rt, rw: form.rw, role: "admin", is_active: editTarget.is_active }
        : { ...form, role: "admin" };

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

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus akun admin ini?")) return;
    setDeletingId(id);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } finally { setDeletingId(null); }
  };

  const openReset = (admin: Admin) => {
    setResetTarget(admin);
    setNewPassword("");
    setResetError("");
    setResetSuccess(false);
    setShowResetModal(true);
  };

  const handleReset = async () => {
    if (!newPassword || newPassword.length < 6) { setResetError("Password minimal 6 karakter"); return; }
    setResetting(true); setResetError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${resetTarget?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nama: resetTarget?.nama, no_hp: resetTarget?.no_hp, alamat: resetTarget?.alamat, rt: resetTarget?.rt, rw: resetTarget?.rw, role: "admin", is_active: resetTarget?.is_active, password: newPassword }),
      });
      if (res.ok) { setResetSuccess(true); setTimeout(() => setShowResetModal(false), 1500); }
      else { const d = await res.json(); setResetError(d.message || "Gagal reset password"); }
    } finally { setResetting(false); }
  };

  const filtered = admins.filter((a) =>
    a.nama.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Admin</h1>
          <p className="text-gray-500 text-sm">Kelola akun admin yang mengelola sistem.</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors">
          <Plus size={16} /> Tambah Admin
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Admin",    value: admins.length,                              bg: "bg-blue-50",  color: "text-blue-500"  },
          { label: "Admin Aktif",    value: admins.filter((a) => a.is_active).length,   bg: "bg-green-50", color: "text-green-500" },
          { label: "Admin Nonaktif", value: admins.filter((a) => !a.is_active).length,  bg: "bg-red-50",   color: "text-red-400"   },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
              <ShieldCheck size={20} className={s.color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4 w-72">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
        <input type="text" placeholder="Cari nama atau email admin..." value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 pr-4 py-1.5 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 w-full text-gray-900" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Tidak ada admin ditemukan.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium">Kontak</th>
                <th className="px-4 py-3 font-medium">Wilayah</th>
                <th className="px-4 py-3 font-medium">Bergabung</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-sm font-bold uppercase flex-shrink-0">
                        {a.nama?.[0] ?? "A"}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{a.nama}</p>
                        <p className="text-xs text-gray-400">{a.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-500 text-xs">{a.no_hp || "-"}</td>
                  <td className="px-4 py-4 text-gray-500 text-xs">RT {a.rt || "-"} / RW {a.rw || "-"}</td>
                  <td className="px-4 py-4 text-gray-500 text-xs">{formatDate(a.created_at)}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${a.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                      {a.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => openReset(a)} className="p-1.5 rounded-lg text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors text-xs font-medium" title="Reset Password">
                        🔑
                      </button>
                      <button onClick={() => handleDelete(a.id)} disabled={deletingId === a.id}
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

      {/* Modal Tambah/Edit Admin */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <p className="font-semibold text-gray-800">{editTarget ? "Edit Admin" : "Tambah Admin Baru"}</p>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            {error && <div className="mb-4 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nama Lengkap *</label>
                <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className={inputCls} placeholder="Nama admin" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  disabled={!!editTarget} className={editTarget ? inputCls + " bg-gray-50 cursor-not-allowed" : inputCls} placeholder="email@example.com" />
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
                <input value={form.no_hp} onChange={(e) => setForm({ ...form, no_hp: e.target.value })} className={inputCls} placeholder="08xx" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">RT</label>
                  <input value={form.rt} onChange={(e) => setForm({ ...form, rt: e.target.value })} className={inputCls} placeholder="01" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">RW</label>
                  <input value={form.rw} onChange={(e) => setForm({ ...form, rw: e.target.value })} className={inputCls} placeholder="02" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Alamat</label>
                <input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} className={inputCls} placeholder="Alamat lengkap" />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={closeModal} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Menyimpan...</> : <><Check size={15} />{editTarget ? "Simpan" : "Tambah Admin"}</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Reset Password */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-semibold text-gray-800">Reset Password Admin</p>
              <button onClick={() => setShowResetModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Reset password untuk <span className="font-medium text-gray-800">{resetTarget?.nama}</span></p>
            {resetError   && <div className="mb-3 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{resetError}</div>}
            {resetSuccess  && <div className="mb-3 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg flex items-center gap-2"><Check size={14} /> Password berhasil direset</div>}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Password Baru</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowResetModal(false)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
              <button onClick={handleReset} disabled={resetting}
                className="flex-1 bg-orange-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-orange-600 disabled:opacity-50">
                {resetting ? "Menyimpan..." : "Reset Password"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
