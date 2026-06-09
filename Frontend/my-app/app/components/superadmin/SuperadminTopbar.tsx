"use client";

import { useEffect, useState } from "react";
import { Bell, Settings, Search } from "lucide-react";

export default function SuperadminTopbar() {
  const [user, setUser] = useState<{ nama: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 fixed top-0 left-[180px] right-0 z-30">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input
          type="text"
          placeholder="Cari laporan, warga, admin..."
          className="pl-9 pr-4 py-1.5 text-sm bg-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 w-64 placeholder-gray-400"
        />
      </div>

      <div className="flex items-center gap-4">
        <a href="/superadmin/notifikasi" className="text-gray-500 hover:text-gray-700">
          <Bell size={20} />
        </a>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-bold">
            {user?.nama?.[0]?.toUpperCase() ?? "S"}
          </div>
          <div className="text-xs">
            <p className="font-medium text-gray-800">{user?.nama ?? "Super Admin"}</p>
            <p className="text-gray-400">Super Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
}
