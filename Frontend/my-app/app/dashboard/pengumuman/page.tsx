"use client";

import { useEffect, useState } from "react";
import { Megaphone, Calendar, User, ChevronDown, ChevronUp } from "lucide-react";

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

const tabs = ["Semua", "Umum", "Kerja Bakti", "Rapat Warga", "Info Keamanan"];

export default function PengumumanPage() {
  const [list, setList] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Semua");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pengumuman`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setList(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered =
    activeTab === "Semua"
      ? list
      : list.filter((p) => p.kategori.toLowerCase() === activeTab.toLowerCase());

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const toggleExpand = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pengumuman</h1>
        <p className="text-gray-500 text-sm">Informasi dan pengumuman terbaru dari pengurus RT/RW.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-blue-700 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400 text-sm">
          Memuat pengumuman...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <Megaphone size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Belum ada pengumuman.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const isExpanded = expandedId === p.id;
            return (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => toggleExpand(p.id)}
                  className="w-full text-left p-5 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                            kategoriStyle[p.kategori.toLowerCase()] ??
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {p.kategori}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm">{p.judul}</h3>
                      {!isExpanded && (
                        <p className="text-gray-500 text-sm mt-1 line-clamp-1">{p.isi}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <User size={11} />
                          {p.nama_admin}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={11} />
                          {formatDate(p.created_at)}
                        </span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-gray-400 mt-1">
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-gray-50">
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap pt-4">
                      {p.isi}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
