"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminTopbar from "../components/admin/AdminTopbar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!token || !user) {
      router.replace("/login");
      return;
    }

    try {
      const parsed = JSON.parse(user);
      if (parsed.role === "admin" || parsed.role === "superadmin") {
        setAuthorized(true);
      } else {
        // User biasa tidak boleh akses admin
        router.replace("/dashboard");
      }
    } catch {
      router.replace("/login");
    }
  }, []);

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">Memeriksa akses...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />
      <AdminTopbar />
      <main className="ml-[180px] pt-14 min-h-screen bg-gray-50">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
