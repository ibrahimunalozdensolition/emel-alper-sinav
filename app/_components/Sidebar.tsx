"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/app/_context/AuthContext";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const teacherNav: NavItem[] = [
  { href: "/teacher", label: "Dashboard", icon: "⊞" },
  { href: "/teacher/students", label: "Öğrenciler", icon: "👥" },
  { href: "/teacher/exams/create", label: "Sınav Oluştur", icon: "✏️" },
  { href: "/teacher/exams/results", label: "Sonuçlar", icon: "📊" },
];

const studentNav: NavItem[] = [
  { href: "/student", label: "Dashboard", icon: "⊞" },
  { href: "/student/exams", label: "Sınavlarım", icon: "📝" },
  { href: "/student/results", label: "Sonuçlarım", icon: "📊" },
];

export default function Sidebar() {
  const { profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = profile?.role === "teacher" ? teacherNav : studentNav;

  async function handleLogout() {
    await signOut(auth);
    document.cookie = "firebase-token=; path=/; max-age=0";
    router.push("/login");
  }

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-100 flex flex-col shadow-sm">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="font-bold text-indigo-700 text-lg">SınavSistemi</h1>
        <p className="text-xs text-gray-400 mt-0.5">
          {profile?.role === "teacher" ? "Öğretmen Paneli" : "Öğrenci Paneli"}
        </p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active =
            item.href === "/teacher" || item.href === "/student"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-gray-100">
        <div className="px-3 py-2 mb-2">
          <p className="text-xs font-medium text-gray-800 truncate">{profile?.name}</p>
          <p className="text-xs text-gray-400 truncate">{profile?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition"
        >
          <span>⬅</span> Çıkış Yap
        </button>
      </div>
    </aside>
  );
}
