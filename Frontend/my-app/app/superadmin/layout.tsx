"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SuperadminSidebar from "../components/superadmin/SuperadminSidebar";
import SuperadminTopbar from "../components/superadmin/SuperadminTopbar";

export default function SuperadminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const user  = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!token || !user) {
      router.replace("/login");
      return;
    }

    try {
      const parsed = JSON.parse(user);
      if (parsed.role === "superadmin") {
        setAuthorized(true);
      } else if (parsed.role === "admin") {
        router.replace("/admin");
      } else {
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
      <SuperadminSidebar />
      <SuperadminTopbar />
      <main className="ml-[180px] pt-14 min-h-screen bg-gray-50">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
