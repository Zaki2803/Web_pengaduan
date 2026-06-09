"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, AlertTriangle, Bell, Users } from "lucide-react";
import logoImg from "../../image/logo rb.png";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nama: "",
    email: "",
    no_hp: "",
    rt_rw: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok");
      return;
    }
    if (!agree) {
      setError("Anda harus menyetujui Syarat & Ketentuan");
      return;
    }

    // Parse RT/RW: "RT 04 / RW 02" → rt="04", rw="02"
    const rtRwMatch = form.rt_rw.match(/(\d+)[^\d]+(\d+)/);
    const rt = rtRwMatch ? rtRwMatch[1] : form.rt_rw;
    const rw = rtRwMatch ? rtRwMatch[2] : "";

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: form.nama,
          email: form.email,
          password: form.password,
          no_hp: form.no_hp,
          alamat: form.rt_rw,
          rt,
          rw,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registrasi gagal");
        setLoading(false);
        return;
      }

      router.push("/login");
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Side */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12">
        <div>
          <Image src={logoImg} alt="Logo" width={180} height={50} />
        </div>

        <div className="max-w-md">
          <h1 className="text-4xl font-bold text-blue-900 mb-4 leading-tight">
            Bergabung dengan<br />Lapor Warga
          </h1>
          <p className="text-gray-600 mb-10">
            Ciptakan lingkungan yang lebih baik, aman, dan transparan bersama seluruh warga di lingkungan RT/RW Anda.
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="text-blue-600" size={18} />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Lapor Cepat & Mudah</p>
                <p className="text-sm text-gray-500">Sampaikan keluhan atau saran langsung dari ponsel Anda kapan saja.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Bell className="text-blue-600" size={18} />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Update Real-time</p>
                <p className="text-sm text-gray-500">Pantau status laporan Anda dan dapatkan notifikasi langsung saat ditindaklanjuti.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Users className="text-blue-600" size={18} />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Kolaborasi Warga</p>
                <p className="text-sm text-gray-500">Gotong royong digital untuk membangun lingkungan yang lebih harmonis.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl px-6 py-4 border border-gray-200 text-sm text-gray-500 italic">
          &ldquo;Suara Warga, Solusi Bersama&rdquo;
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Buat Akun Baru</h2>
          <p className="text-gray-500 text-sm mb-6">Lengkapi data diri Anda untuk memulai.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Row 1 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input
                  name="nama"
                  type="text"
                  value={form.nama}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="contoh@email.com"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon</label>
                <input
                  name="no_hp"
                  type="tel"
                  value={form.no_hp}
                  onChange={handleChange}
                  placeholder="0812xxxx"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Detail RT/RW</label>
                <input
                  name="rt_rw"
                  type="text"
                  value={form.rt_rw}
                  onChange={handleChange}
                  placeholder="Contoh: RT 04 / RW 02"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                />
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <input
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Checkbox */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="agree"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-1 w-4 h-4 accent-blue-600"
              />
              <label htmlFor="agree" className="text-sm text-gray-600">
                Saya menyetujui{" "}
                <a href="#" className="text-blue-600 hover:underline font-medium">Syarat & Ketentuan</a>
                {" "}serta{" "}
                <a href="#" className="text-blue-600 hover:underline font-medium">Kebijakan Privasi</a>
                {" "}yang berlaku.
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 text-white font-semibold py-3 rounded-lg hover:bg-blue-800 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {loading ? "Memproses..." : "Daftar Sekarang →"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Sudah punya akun?{" "}
            <a href="/login" className="text-blue-600 font-semibold hover:underline">
              Login di sini
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
