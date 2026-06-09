"use client";

import Link from "next/link";
import Image from "next/image";
import logoIMG from "../../../image/logo rb.png"
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  User,
  Megaphone,
  HelpCircle,
  LogOut,
} from "lucide-react";
import LogoutModal from "../LogoutModal";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Pengaduan Saya", href: "/dashboard/pengaduan", icon: FileText },
  { label: "Buat Laporan", href: "/dashboard/buat-laporan", icon: PlusCircle },
  { label: "Pengumuman", href: "/dashboard/pengumuman", icon: Megaphone },
  { label: "Profil", href: "/dashboard/profil", icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogout, setShowLogout] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <>
    <aside className="w-[180px] h-screen bg-white border-r border-gray-200 flex flex-col justify-between py-4 fixed left-0 top-0 z-40 overflow-y-auto">
      {/* Logo / User Info */}
      <div>
        <div className="flex items-center justify-center mb-6">
          <Image src={logoIMG} alt="Logo" width={250} height={300} />
        </div>

        <nav className="flex flex-col gap-1 px-2">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active =
              href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-700 text-white"
                    : "text-black hover:bg-blue-800 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom */}
      <div className="px-2 flex flex-col gap-1">
        <Link
          href="/dashboard/bantuan"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-blue-800 text-black transition-colors"
        >
          <HelpCircle size={18} />
          Bantuan
        </Link>
        <button
          onClick={() => setShowLogout(true)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-blue-800 hover:text-red-300 transition-colors w-full text-left"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </aside>

    {showLogout && (
      <LogoutModal
        onConfirm={handleLogout}
        onCancel={() => setShowLogout(false)}
      />
    )}
    </>
  );
}
