"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Shield, Zap } from "lucide-react";
import logoImg from "../../image/logo rb.png";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login gagal");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect berdasarkan role
      const role = data.user?.role;
      if (role === "superadmin") {
        router.push("/superadmin");
      } else if (role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError("Terjadi kesalahan. Coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-gray-50 to-gray-100 p-10 flex-col justify-between">
        <div>
          <Image src={logoImg} alt="Logo" width={400} height={40} />
        </div>

        <div className="max-w-md">
          <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">
            Transparansi & Pelayanan
            <br />
            <span className="text-blue-600">Digital RT/RW</span>
          </h1>
          <p className="text-gray-600 mb-8">
            Sistem informasi pengaduan terpadu untuk menciptakan lingkungan yang lebih responsif, aman, dan teratur bagi seluruh warga.
          </p>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Shield className="text-blue-600 mt-1" size={20} />
              <div>
                <p className="font-semibold text-gray-800">Data Terenkripsi & Aman</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Zap className="text-blue-600 mt-1" size={20} />
              <div>
                <p className="font-semibold text-gray-800">Respon Cepat Pengurus</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-sm text-gray-500">
          © 2025 RT/RW Digital. All rights reserved.
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Selamat Datang</h2>
            <p className="text-gray-500 text-sm mb-6">Masuk untuk mengelola laporan Anda</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Masukan Email anda"
                    required
                    className="w-full px-4 py-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder-gray-400 text-gray-900"
                  />
                </div>
                <div className="text-right mt-2">
                  <a href="#" className="text-sm text-blue-600 hover:underline">
                    Lupa Password?
                  </a>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {loading ? "Memproses..." : "Login →"}
              </button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-6">
              Belum punya akun?{" "}
              <a href="/register" className="text-blue-600 font-semibold hover:underline">
                Daftar Sekarang
              </a>
            </p>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8 text-xs text-gray-500">
            <a href="#" className="hover:text-gray-700">Pusat Bantuan</a>
            <span>•</span>
            <a href="#" className="hover:text-gray-700">Kebijakan Privasi</a>
          </div>
        </div>
      </div>
    </div>
  );
}
