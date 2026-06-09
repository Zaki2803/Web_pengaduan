"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Lock, Pencil, Shield, User, X } from "lucide-react";

interface UserProfile {
  id: number;
  nama: string;
  email: string;
  no_hp: string;
  alamat: string;
  rt: string;
  rw: string;
}

export default function ProfilPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState({ nama: "", no_hp: "", alamat: "", rt: "", rw: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Modal ganti password
  const [showPwModal, setShowPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ password_lama: "", password_baru: "", konfirmasi: "" });
  const [showPw, setShowPw] = useState({ lama: false, baru: false, konfirmasi: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setProfile(data);
        setForm({ nama: data.nama, no_hp: data.no_hp ?? "", alamat: data.alamat ?? "", rt: data.rt ?? "", rw: data.rw ?? "" });
      });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEdit = () => {
    // Reset form ke data profil terkini sebelum edit
    if (profile) {
      setForm({ nama: profile.nama, no_hp: profile.no_hp ?? "", alamat: profile.alamat ?? "", rt: profile.rt ?? "", rw: profile.rw ?? "" });
    }
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError("");
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    const token = localStorage.getItem("token");
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.message || "Gagal menyimpan");
    } else {
      setProfile((prev) => prev ? { ...prev, ...form } : prev);
      setSaved(true);
      setIsEditing(false);
      setTimeout(() => setSaved(false), 3000);
    }
    setSaving(false);
  };

  // Ganti password
  const handlePwChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPwForm({ ...pwForm, [e.target.name]: e.target.value });
  };

  const handlePwSubmit = async () => {
    setPwError("");
    if (!pwForm.password_lama || !pwForm.password_baru || !pwForm.konfirmasi) {
      setPwError("Semua field wajib diisi");
      return;
    }
    if (pwForm.password_baru !== pwForm.konfirmasi) {
      setPwError("Konfirmasi password tidak cocok");
      return;
    }
    if (pwForm.password_baru.length < 6) {
      setPwError("Password baru minimal 6 karakter");
      return;
    }
    setPwSaving(true);
    const token = localStorage.getItem("token");
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/profile/change-password`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ password_lama: pwForm.password_lama, password_baru: pwForm.password_baru }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwError(data.message || "Gagal mengubah password");
    } else {
      setPwSuccess(true);
      setPwForm({ password_lama: "", password_baru: "", konfirmasi: "" });
      setTimeout(() => {
        setPwSuccess(false);
        setShowPwModal(false);
      }, 2000);
    }
    setPwSaving(false);
  };

  const closePwModal = () => {
    setShowPwModal(false);
    setPwForm({ password_lama: "", password_baru: "", konfirmasi: "" });
    setPwError("");
    setPwSuccess(false);
  };

  const inputBase = "w-full px-3 py-2 border rounded-lg text-sm outline-none text-gray-900";
  const inputActive = `${inputBase} border-gray-300 focus:ring-2 focus:ring-blue-500`;
  const inputDisabled = `${inputBase} border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed`;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Profil Pengguna</h1>
        <p className="text-gray-500 text-sm">Kelola informasi akun dan keamanan warga Anda di sini.</p>
      </div>

      <div className="flex gap-6">
        {/* Left Card */}
        <div className="w-64 flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3">
              <User size={36} className="text-blue-600" />
            </div>
            <p className="font-bold text-gray-800">{profile?.nama ?? "—"}</p>
            <p className="text-xs text-gray-500 mt-1">RT {profile?.rt} / RW {profile?.rw}</p>

            <div className="flex justify-around mt-4 pt-4 border-t border-gray-100 text-center">
              <div><p className="font-bold text-gray-800">—</p><p className="text-xs text-gray-400">Laporan</p></div>
              <div><p className="font-bold text-gray-800">—</p><p className="text-xs text-gray-400">Selesai</p></div>
              <div><p className="font-bold text-gray-800">—</p><p className="text-xs text-gray-400">Proses</p></div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <p className="text-sm font-semibold text-gray-700 mb-3">Status Akun</p>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-500">Verifikasi Identitas</span>
              <span className="text-xs text-green-600 font-semibold">TERVERIFIKASI</span>
            </div>
            <div className="w-full h-1.5 bg-blue-500 rounded-full" />
          </div>
        </div>

        {/* Right */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Info Pribadi */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-semibold text-gray-800">Informasi Pribadi</p>
              {!isEditing && (
                <button
                  onClick={handleEdit}
                  className="flex items-center gap-1.5 text-sm text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <Pencil size={14} />
                  Ubah Profil
                </button>
              )}
            </div>

            {error && <div className="mb-3 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}
            {saved && (
              <div className="mb-3 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg flex items-center gap-2">
                <Check size={14} /> Profil berhasil disimpan
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nama Lengkap</label>
                <input name="nama" value={isEditing ? form.nama : (profile?.nama ?? "")}
                  onChange={handleChange} disabled={!isEditing}
                  className={isEditing ? inputActive : inputDisabled} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                <input value={profile?.email ?? ""} disabled className={inputDisabled} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nomor Telepon</label>
                <input name="no_hp" value={isEditing ? form.no_hp : (profile?.no_hp ?? "")}
                  onChange={handleChange} disabled={!isEditing}
                  className={isEditing ? inputActive : inputDisabled} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">RT / RW</label>
                <div className="flex gap-2">
                  <input name="rt" value={isEditing ? form.rt : (profile?.rt ?? "")}
                    onChange={handleChange} placeholder="RT" disabled={!isEditing}
                    className={isEditing ? inputActive : inputDisabled} />
                  <input name="rw" value={isEditing ? form.rw : (profile?.rw ?? "")}
                    onChange={handleChange} placeholder="RW" disabled={!isEditing}
                    className={isEditing ? inputActive : inputDisabled} />
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Alamat Lengkap</label>
                <input name="alamat" value={isEditing ? form.alamat : (profile?.alamat ?? "")}
                  onChange={handleChange} disabled={!isEditing}
                  className={isEditing ? inputActive : inputDisabled} />
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end gap-2 mt-5">
                <button
                  onClick={handleCancel}
                  className="text-sm px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-blue-700 text-white text-sm px-6 py-2 rounded-lg hover:bg-blue-800 disabled:opacity-50 flex items-center gap-2 transition-colors"
                >
                  {saving ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    "Simpan Perubahan"
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Keamanan */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <p className="font-semibold text-gray-800 mb-4">Keamanan Akun</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div className="flex items-center gap-3">
                  <Lock size={20} className="text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Ganti Kata Sandi</p>
                    <p className="text-xs text-gray-400">Ubah password akun Anda</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPwModal(true)}
                  className="bg-blue-700 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-blue-800 transition-colors"
                >
                  Ubah
                </button>
              </div>
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div className="flex items-center gap-3">
                  <Shield size={20} className="text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Otentikasi Dua Faktor</p>
                    <p className="text-xs text-gray-400">Tingkatkan keamanan akun Anda</p>
                  </div>
                </div>
                <div className="w-10 h-5 bg-gray-200 rounded-full cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ganti Password */}
      {showPwModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Lock size={18} className="text-blue-600" />
                <p className="font-semibold text-gray-800">Ganti Kata Sandi</p>
              </div>
              <button onClick={closePwModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            {pwError && (
              <div className="mb-4 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{pwError}</div>
            )}
            {pwSuccess && (
              <div className="mb-4 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg flex items-center gap-2">
                <Check size={14} /> Password berhasil diubah
              </div>
            )}

            <div className="space-y-4">
              {/* Password Lama */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Password Lama</label>
                <div className="relative">
                  <input
                    name="password_lama"
                    type={showPw.lama ? "text" : "password"}
                    value={pwForm.password_lama}
                    onChange={handlePwChange}
                    placeholder="Masukkan password lama"
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => ({ ...s, lama: !s.lama }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPw.lama ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Password Baru */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Password Baru</label>
                <div className="relative">
                  <input
                    name="password_baru"
                    type={showPw.baru ? "text" : "password"}
                    value={pwForm.password_baru}
                    onChange={handlePwChange}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => ({ ...s, baru: !s.baru }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPw.baru ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Konfirmasi */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Konfirmasi Password Baru</label>
                <div className="relative">
                  <input
                    name="konfirmasi"
                    type={showPw.konfirmasi ? "text" : "password"}
                    value={pwForm.konfirmasi}
                    onChange={handlePwChange}
                    placeholder="Ulangi password baru"
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => ({ ...s, konfirmasi: !s.konfirmasi }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPw.konfirmasi ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={closePwModal}
                className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handlePwSubmit}
                disabled={pwSaving}
                className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
              >
                {pwSaving ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Password"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
