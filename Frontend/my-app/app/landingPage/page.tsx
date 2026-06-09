import Image from "next/image";
import Link from "next/link";
import {
  FileText,
  Activity,
  Zap,
  Bell,
  Star,
  MapPin,
  CheckCircle,
} from "lucide-react";

// Static image imports (images live in /image/, not /public/)
import heroImg from "../../image/hero.png";
import logoImg from "../../image/logo.png";
import screenImg from "../../image/screen.png";

// ─── Navbar ────────────────────────────────────────────────────────────────
function Navbar() {
  return (
    <nav className="w-full bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 ml-8">
          <Image src={logoImg} alt="Logo" width={150} height={500} />
        </div>
        <ul className="hidden md:flex items-center gap-8 text-sm text-gray-600 font-medium">
          {["Home", "Tentang", "Fitur", "Cara Kerja", "Kontak"].map((item) => (
            <li key={item}>
              <a href={`#${item.toLowerCase().replace(" ", "-")}`} className="hover:text-blue-600 transition-colors">
                {item}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <Link href="/login" className="bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-blue-800 transition-colors">
            Login
          </Link>
          <Link href="/register" className="bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-blue-800 transition-colors">
            Register
          </Link>
        </div>
      </div>
    </nav>
  );
}

// ─── Hero ───────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section id="home" className="bg-gradient-to-br from-blue-50 to-white py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-4">
            Layanan Pengaduan RT/RW
            <br />
            <span className="text-blue-600">Digital Cepat dan Transparan</span>
          </h1>
          <p className="text-gray-500 text-base mb-8 max-w-md">
            Membangun lingkungan yang lebih responsif dengan platform pengaduan
            modern untuk setiap warga. Laporkan masalah secara real-time dan
            pantau progres penanganannya.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/register" className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
              Buat Pengaduan
            </Link>
            <Link href="/login" className="border border-blue-600 text-blue-600 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors">
              Pelajari Selengkapnya
            </Link>
          </div>
        </div>
        <div className="flex-1 flex justify-center">
          <Image
            src={heroImg}
            alt="Ilustrasi platform pengaduan digital"
            width={480}
            height={400}
            className="object-contain"
            priority
          />
        </div>
      </div>
    </section>
  );
}

// ─── Stats ──────────────────────────────────────────────────────────────────
function Stats() {
  const stats = [
    { icon: <FileText className="text-blue-500" size={28} />, value: "1,250+", label: "Total Laporan" },
    { icon: <CheckCircle className="text-green-500" size={28} />, value: "98%", label: "Laporan Selesai" },
    { icon: <MapPin className="text-orange-400" size={28} />, value: "3,500", label: "Total Warga" },
  ];
  return (
    <section id="tentang" className="bg-white py-10 border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((s, i) => (
          <div key={i} className="flex items-center gap-4 justify-center">
            {s.icon}
            <div>
              <p className="text-2xl font-bold text-gray-800">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Features ───────────────────────────────────────────────────────────────
function Features() {
  const features = [
    {
      icon: <FileText className="text-blue-500" size={32} />,
      title: "Pengaduan Online",
      desc: "Ajukan laporan kapan saja dan di mana saja melalui platform kami yang mudah digunakan.",
    },
    {
      icon: <Activity className="text-blue-500" size={32} />,
      title: "Tracking Laporan",
      desc: "Pantau status laporan Anda secara real-time dan ketahui progres terbaru.",
    },
    {
      icon: <Zap className="text-blue-500" size={32} />,
      title: "Respon Cepat",
      desc: "Tim pengurus siap merespons dan menindaklanjuti setiap pengaduan dengan cepat.",
    },
    {
      icon: <Bell className="text-blue-500" size={32} />,
      title: "Notifikasi Real-time",
      desc: "Dapatkan notifikasi langsung setiap ada pembaruan status laporan Anda.",
    },
  ];
  return (
    <section id="fitur" className="bg-gray-50 py-20">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Fitur Utama Platform</h2>
        <p className="text-gray-500 mb-12">
          Fitur yang dirancang untuk mempermudah komunikasi warga dan pengurus RT/RW
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow text-left"
            >
              <div className="mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-800 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ───────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      title: "Buat Laporan",
      desc: "Isi formulir pengaduan, tambahkan foto, dan tentukan lokasi kejadian.",
    },
    {
      title: "Admin Memproses",
      desc: "Admin RT/RW menerima dan menindaklanjuti kebijakan laporan warga.",
    },
    {
      title: "Proses Penanganan",
      desc: "Laporan diteruskan ke pihak terkait dan ditindaklanjuti perbaikan.",
    },
    {
      title: "Selesai",
      desc: "Warga mendapat konfirmasi dan penilaian setelah hasil pengaduan.",
    },
  ];
  return (
    <section id="cara-kerja" className="bg-white py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 flex justify-center">
          <Image
            src={screenImg}
            alt="Tampilan aplikasi"
            width={380}
            height={380}
            className="object-contain rounded-2xl"
          />
        </div>
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-gray-800 mb-8">
            Bagaimana Cara Kerjanya?
          </h2>
          <ol className="space-y-6">
            {steps.map((s, i) => (
              <li key={i} className="flex items-start gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-gray-800">{s.title}</p>
                  <p className="text-sm text-gray-500">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ───────────────────────────────────────────────────────────
function StarRating() {
  return (
    <div className="flex gap-1 mb-3" aria-label="5 bintang">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />
      ))}
    </div>
  );
}

function Testimonials() {
  const testimonials = [
    {
      text: "Layanan ini sangat membantu! Saya bisa melaporkan masalah di lingkungan dengan mudah dan cepat, sangat efisien.",
      name: "Budi Santoso",
      role: "Warga RT 04",
    },
    {
      text: "Sebagai pengurus, aplikasi ini sangat membantu mengelola semua laporan warga. Tidak ada yang terlewat sama sekali.",
      name: "Siti Aminah",
      role: "Pengurus RT 03",
    },
    {
      text: "Fitur tracking-nya keren! Saya bisa tahu status laporan saya kapan saja. Tidak ada yang terlewat sama sekali.",
      name: "Agus Priyono",
      role: "Warga RT 07",
    },
  ];
  return (
    <section className="bg-gray-50 py-20">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Apa Kata Warga?</h2>
        <p className="text-gray-500 mb-12">
          Suara mereka yang telah merasakan manfaat kemudahan digital.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm text-left">
              <StarRating />
              <p className="text-sm text-gray-600 mb-6">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm"
                  aria-hidden="true"
                >
                  {t.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Footer ─────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer id="kontak" className="bg-gray-900 text-gray-300 py-12">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="font-bold text-white">RT/RW Digital</span>
          </div>
          <p className="text-sm text-gray-400">
            Membangun lingkungan yang lebih responsif dengan platform pengaduan modern.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-4">Navigasi</h4>
          <ul className="space-y-2 text-sm">
            {["Home", "Tentang", "Fitur", "Cara Kerja"].map((item) => (
              <li key={item}>
                <a href={`#${item.toLowerCase().replace(" ", "-")}`} className="hover:text-white transition-colors">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-4">Bantuan</h4>
          <ul className="space-y-2 text-sm">
            {["Privacy Policy", "Terms of Service", "FAQ", "Hubungi Kami"].map((item) => (
              <li key={item}>
                <a href="#" className="hover:text-white transition-colors">{item}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-4">Ikuti Kami</h4>
          <div className="flex gap-3">
            {/* Facebook */}
            <a href="#" aria-label="Facebook" className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 transition-colors">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            {/* Twitter / X */}
            <a href="#" aria-label="Twitter" className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-400 transition-colors">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
              </svg>
            </a>
            {/* Instagram */}
            <a href="#" aria-label="Instagram" className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-pink-600 transition-colors">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm text-gray-500">
        © 2025 RT/RW Digital. All rights reserved.
      </div>
    </footer>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <Testimonials />
      <Footer />
    </main>
  );
}
