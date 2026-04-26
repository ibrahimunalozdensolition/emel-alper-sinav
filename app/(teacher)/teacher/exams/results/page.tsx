"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/app/_context/AuthContext";
import { ExamResult, Exam } from "@/lib/types";

export default function TeacherResultsPage() {
  const { profile } = useAuth();
  const [results, setResults] = useState<ExamResult[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    async function load() {
      const [examsSnap, resultsSnap] = await Promise.all([
        getDocs(query(collection(db, "exams"), where("teacherId", "==", profile!.uid))),
        getDocs(
          query(collection(db, "results"), where("teacherId", "==", profile!.uid), orderBy("submittedAt", "desc"))
        ),
      ]);
      setExams(examsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Exam));
      setResults(resultsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as ExamResult));
      setLoading(false);
    }

    load();
  }, [profile]);

  const filtered =
    selectedExamId === "all" ? results : results.filter((r) => r.examId === selectedExamId);

  function formatDate(ts: number) {
    return new Date(ts).toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function scoreColor(score: number, total: number) {
    const pct = (score / total) * 100;
    if (pct >= 75) return "text-green-600 bg-green-50";
    if (pct >= 50) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Sınav Sonuçları</h2>
      <p className="text-gray-500 text-sm mb-8">Öğrencilerin sınav sonuçlarını buradan görüntüleyin.</p>

      <div className="mb-5">
        <select
          value={selectedExamId}
          onChange={(e) => setSelectedExamId(e.target.value)}
          className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="all">Tüm Sınavlar</option>
          {exams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.title}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-gray-400">Yükleniyor...</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-gray-400">Henüz sonuç bulunmuyor.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-600">Öğrenci</th>
                <th className="text-left px-6 py-3 font-medium text-gray-600">Sınav</th>
                <th className="text-left px-6 py-3 font-medium text-gray-600">Puan</th>
                <th className="text-left px-6 py-3 font-medium text-gray-600">Tarih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4 font-medium text-gray-800">{r.studentName}</td>
                  <td className="px-6 py-4 text-gray-600">{r.examTitle}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${scoreColor(r.score, r.totalQuestions)}`}>
                      {r.score}/{r.totalQuestions}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{formatDate(r.submittedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
