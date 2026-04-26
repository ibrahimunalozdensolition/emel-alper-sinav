"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/app/_context/AuthContext";
import { Question, UserProfile } from "@/lib/types";
import { useRouter } from "next/navigation";

const emptyQuestion = (): Question => ({
  id: crypto.randomUUID(),
  text: "",
  options: ["", "", "", ""],
  correctIndex: 0,
});

export default function CreateExamPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(30);
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!profile) return;
    getDocs(
      query(collection(db, "users"), where("teacherId", "==", profile.uid), where("role", "==", "student"))
    ).then((snap) => setStudents(snap.docs.map((d) => d.data() as UserProfile)));
  }, [profile]);

  function setQuestion(index: number, partial: Partial<Question>) {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...partial } : q)));
  }

  function setOption(qIndex: number, oIndex: number, value: string) {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const options = [...q.options];
        options[oIndex] = value;
        return { ...q, options };
      })
    );
  }

  function toggleStudent(uid: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(uid) ? next.delete(uid) : next.add(uid);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (questions.some((q) => !q.text.trim() || q.options.some((o) => !o.trim()))) {
      setError("Lütfen tüm soruları ve seçenekleri doldurun.");
      return;
    }
    if (selectedIds.size === 0) {
      setError("En az bir öğrenci seçin.");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "exams"), {
        title,
        teacherId: profile!.uid,
        studentIds: Array.from(selectedIds),
        questions,
        createdAt: Date.now(),
        durationMinutes: duration,
      });
      router.push("/teacher/exams/results");
    } catch {
      setError("Sınav kaydedilemedi. Tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Sınav Oluştur</h2>
      <p className="text-gray-500 text-sm mb-8">Soruları ekleyin ve öğrencileri seçin.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h3 className="font-semibold text-gray-800">Sınav Bilgileri</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sınav Başlığı</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="Örn: Matematik Konu Testi"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Süre (dakika)</label>
            <input
              type="number"
              min={5}
              max={180}
              required
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-48 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Sorular</h3>
          <div className="space-y-6">
            {questions.map((q, qi) => (
              <div key={q.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                    Soru {qi + 1}
                  </span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qi))}
                      className="text-xs text-red-500 hover:text-red-700"
                    >
                      Sil
                    </button>
                  )}
                </div>
                <input
                  required
                  value={q.text}
                  onChange={(e) => setQuestion(qi, { text: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Soru metni..."
                />
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={q.correctIndex === oi}
                        onChange={() => setQuestion(qi, { correctIndex: oi })}
                        className="accent-indigo-600"
                      />
                      <input
                        required
                        value={opt}
                        onChange={(e) => setOption(qi, oi, e.target.value)}
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        placeholder={`Seçenek ${String.fromCharCode(65 + oi)}`}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">Doğru cevap için soldaki radyo butonunu işaretleyin.</p>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}
            className="mt-4 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            + Soru Ekle
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Öğrenci Seç ({selectedIds.size} seçili)</h3>
          {students.length === 0 ? (
            <p className="text-sm text-gray-400">Sisteminizde kayıtlı öğrenci yok. Önce öğrenci ekleyin.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {students.map((s) => (
                <label key={s.uid} className="flex items-center gap-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(s.uid)}
                    onChange={() => toggleStudent(s.uid)}
                    className="accent-indigo-600 w-4 h-4"
                  />
                  <span className="text-sm text-gray-800">{s.name}</span>
                  <span className="text-xs text-gray-400">{s.email}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-xl transition disabled:opacity-60"
        >
          {saving ? "Kaydediliyor..." : "Sınavı Kaydet"}
        </button>
      </form>
    </div>
  );
}
