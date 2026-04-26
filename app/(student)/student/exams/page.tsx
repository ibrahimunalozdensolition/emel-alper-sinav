"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/app/_context/AuthContext";
import { Exam, ExamResult } from "@/lib/types";
import Link from "next/link";

export default function StudentExamsPage() {
  const { profile } = useAuth();
  const [pendingExams, setPendingExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    async function load() {
      const [examsSnap, resultsSnap] = await Promise.all([
        getDocs(query(collection(db, "exams"), where("studentIds", "array-contains", profile!.uid))),
        getDocs(query(collection(db, "results"), where("studentId", "==", profile!.uid))),
      ]);

      const allExams = examsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Exam);
      const doneIds = new Set(
        resultsSnap.docs.map((d) => (d.data() as ExamResult).examId)
      );

      setPendingExams(allExams.filter((e) => !doneIds.has(e.id)));
      setLoading(false);
    }

    load();
  }, [profile]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Sınavlarım</h2>
      <p className="text-gray-500 text-sm mb-8">Girebileceğiniz bekleyen sınavlar aşağıda listeleniyor.</p>

      {loading ? (
        <p className="text-sm text-gray-400">Yükleniyor...</p>
      ) : pendingExams.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
          <p className="text-gray-400 text-sm">Bekleyen sınavınız bulunmuyor.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pendingExams.map((ex) => (
            <div key={ex.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-semibold text-gray-800 mb-2">{ex.title}</h3>
              <div className="flex gap-4 text-xs text-gray-400 mb-5">
                <span>⏱ {ex.durationMinutes} dk</span>
                <span>❓ {ex.questions.length} soru</span>
              </div>
              <Link
                href={`/student/exams/${ex.id}`}
                className="block w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-xl transition"
              >
                Sınava Gir
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
