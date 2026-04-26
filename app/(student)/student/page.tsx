"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/app/_context/AuthContext";
import Link from "next/link";
import { Exam, ExamResult } from "@/lib/types";

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [pendingExams, setPendingExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    async function load() {
      const [examsSnap, resultsSnap] = await Promise.all([
        getDocs(query(collection(db, "exams"), where("studentIds", "array-contains", profile!.uid))),
        getDocs(query(collection(db, "results"), where("studentId", "==", profile!.uid))),
      ]);

      const allExams = examsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Exam);
      const myResults = resultsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as ExamResult);
      const doneExamIds = new Set(myResults.map((r) => r.examId));

      setPendingExams(allExams.filter((e) => !doneExamIds.has(e.id)));
      setResults(myResults);
      setLoading(false);
    }

    load();
  }, [profile]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Merhaba, {profile?.name} 👋</h2>
      <p className="text-gray-500 mb-8 text-sm">Bekleyen sınavlarınız ve sonuçlarınız aşağıda.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
        <Link href="/student/exams">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition">
            <div className="bg-indigo-500 text-white text-2xl w-12 h-12 rounded-xl flex items-center justify-center">📝</div>
            <div>
              <p className="text-3xl font-bold text-gray-800">{loading ? "-" : pendingExams.length}</p>
              <p className="text-sm text-gray-500">Bekleyen Sınav</p>
            </div>
          </div>
        </Link>
        <Link href="/student/results">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition">
            <div className="bg-green-500 text-white text-2xl w-12 h-12 rounded-xl flex items-center justify-center">📊</div>
            <div>
              <p className="text-3xl font-bold text-gray-800">{loading ? "-" : results.length}</p>
              <p className="text-sm text-gray-500">Tamamlanan Sınav</p>
            </div>
          </div>
        </Link>
      </div>

      {!loading && pendingExams.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Bekleyen Sınavlar</h3>
          <ul className="space-y-3">
            {pendingExams.slice(0, 5).map((ex) => (
              <li key={ex.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800">{ex.title}</p>
                  <p className="text-xs text-gray-400">{ex.durationMinutes} dakika · {ex.questions.length} soru</p>
                </div>
                <Link
                  href={`/student/exams/${ex.id}`}
                  className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition"
                >
                  Gir
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
