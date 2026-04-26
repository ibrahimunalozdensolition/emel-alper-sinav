"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/app/_context/AuthContext";
import Link from "next/link";

export default function TeacherDashboard() {
  const { profile } = useAuth();
  const [studentCount, setStudentCount] = useState(0);
  const [examCount, setExamCount] = useState(0);
  const [resultCount, setResultCount] = useState(0);

  useEffect(() => {
    if (!profile) return;

    async function load() {
      const studentsSnap = await getDocs(
        query(collection(db, "users"), where("teacherId", "==", profile!.uid), where("role", "==", "student"))
      );
      setStudentCount(studentsSnap.size);

      const examsSnap = await getDocs(
        query(collection(db, "exams"), where("teacherId", "==", profile!.uid))
      );
      setExamCount(examsSnap.size);

      const resultsSnap = await getDocs(
        query(collection(db, "results"), where("teacherId", "==", profile!.uid))
      );
      setResultCount(resultsSnap.size);
    }

    load();
  }, [profile]);

  const stats = [
    { label: "Öğrenciler", value: studentCount, href: "/teacher/students", color: "bg-blue-500", icon: "👥" },
    { label: "Sınavlar", value: examCount, href: "/teacher/exams/create", color: "bg-indigo-500", icon: "📝" },
    { label: "Sonuçlar", value: resultCount, href: "/teacher/exams/results", color: "bg-green-500", icon: "📊" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Merhaba, {profile?.name} 👋</h2>
      <p className="text-gray-500 mb-8 text-sm">Genel durumunuzu buradan takip edebilirsiniz.</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition">
              <div className={`${s.color} text-white text-2xl w-12 h-12 rounded-xl flex items-center justify-center`}>
                {s.icon}
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-800">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <Link href="/teacher/students">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition">
            <h3 className="font-semibold text-gray-800 mb-1">Öğrenci Ekle</h3>
            <p className="text-sm text-gray-500">Sisteme öğrenci ekleyin ve yönetin.</p>
          </div>
        </Link>
        <Link href="/teacher/exams/create">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition">
            <h3 className="font-semibold text-gray-800 mb-1">Sınav Oluştur</h3>
            <p className="text-sm text-gray-500">Yeni sınav oluşturun ve öğrencilere atayın.</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
