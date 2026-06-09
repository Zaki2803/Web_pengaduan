"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, CheckCircle } from "lucide-react";

interface Category {
  id: number;
  nama_kategori: string;
}

export default function BuatLaporanPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    category_id: "",
    judul: "",
    deskripsi: "",
    lokasi: "",
    prioritas: "sedang",
    rt: "",
    rw: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("category_id", form.category_id);
    formData.append("judul", form.judul);
    formData.append("deskripsi", form.deskripsi);
    formData.append("prioritas", form.prioritas);
    formData.append("rt", form.rt);
    formData.append("rw", form.rw);
    if (file) formData.append("foto", file);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/laporan`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal mengirim laporan");
        setLoading(false);
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push("/dashboard/pengaduan"), 1500);
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Buat Laporan Baru</h1>
        <p className="text-gray-500 text-sm">Sampaikan keluhan atau masukan Anda untuk lingkungan yang lebih baik.</p>
      </div>

      <div className="flex gap-6">
        {/* Form */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori Laporan</label>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.nama_kategori}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lokasi Kejadian</label>
                  <input
                    name="lokasi"
                    type="text"
                    value={form.lokasi}
                    onChange={handleChange}
                    placeholder="Contoh: Depan Pos Kamling"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Laporan</label>
                <input
                  name="judul"
                  type="text"
                  value={form.judul}
                  onChange={handleChange}
                  placeholder="Masukkan judul laporan"
                  required
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Detail</label>
                <textarea
                  name="deskripsi"
                  value={form.deskripsi}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Ceritakan permasalahan secara mendalam agar kami dapat menindaklanjuti dengan cepat..."
                  required
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">RT</label>
                  <input
                    name="rt"
                    type="text"
                    value={form.rt}
                    onChange={handleChange}
                    placeholder="04"
                    required
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">RW</label>
                  <input
                    name="rw"
                    type="text"
                    value={form.rw}
                    onChange={handleChange}
                    placeholder="02"
                    required
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-900"
                  />
                </div>
              </div>

              {/* Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unggah Lampiran (Foto/Video)</label>
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
                >
                  <CloudUpload className="mx-auto text-gray-400 mb-2" size={32} />
                  {file ? (
                    <p className="text-sm text-blue-600 font-medium">{file.name}</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-500">Klik atau seret file ke sini</p>
                      <p className="text-xs text-gray-400 mt-1">Maksimal 10MB (JPG, PNG, MP4)</p>
                    </>
                  )}
                  <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
              )}
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                  <CheckCircle size={16} /> Laporan berhasil dikirim!
                </div>
              )}

              <button
                type="submit"
                disabled={loading || success}
                className="w-full bg-blue-700 text-white font-semibold py-3 rounded-lg hover:bg-blue-800 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {loading ? "Mengirim..." : "Kirim Laporan Sekarang →"}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="w-64 flex flex-col gap-4">
          <div className="bg-blue-700 rounded-xl p-5 text-white">
            <p className="font-semibold mb-3">Panduan Pelaporan</p>
            <ul className="space-y-2 text-sm text-blue-100">
              <li className="flex items-start gap-2"><CheckCircle size={14} className="mt-0.5 flex-shrink-0" />Sertakan bukti foto yang jelas untuk mempercepat proses verifikasi.</li>
              <li className="flex items-start gap-2"><CheckCircle size={14} className="mt-0.5 flex-shrink-0" />Berikan rincian lokasi seakurat mungkin.</li>
              <li className="flex items-start gap-2"><CheckCircle size={14} className="mt-0.5 flex-shrink-0" />Pantau status laporan Anda melalui menu &quot;Pengaduan Saya&quot;.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
