"use client";

import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  query,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { isAdmin } from "@/lib/admin";
import { SEMESTERS, SUBJECTS } from "@/lib/data";
import { LogIn, Plus, Trash2, HelpCircle, ChevronDown, ChevronRight, X } from "lucide-react";

interface Question {
  id: string;
  question: string;
  subject: string;
  subjectCode: string;
  uid: string;
  createdAt: Timestamp | null;
}

function parseQuestionLines(text: string): string[] {
  const numbered = text.split(/\d+\.\s+/).filter((s) => s.trim());
  if (numbered.length > 1) return numbered.map((s) => s.trim().replace(/\s+/g, " "));
  const byNewline = text.split(/\n+/).filter((s) => s.trim());
  if (byNewline.length > 1) return byNewline.map((s) => s.trim().replace(/^\d+\.\s*/, ""));
  return [text.trim()];
}

function countTotalQuestions(items: Question[]): number {
  return items.reduce((sum, q) => sum + parseQuestionLines(q.question).length, 0);
}

export default function QuestionsPage() {
  const { user, signInWithGoogle } = useAuth();
  const admin = isAdmin(user?.email);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);

  const [newQuestion, setNewQuestion] = useState("");
  const [formSemester, setFormSemester] = useState<number>(1);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const formSubjects = SUBJECTS.filter((s) => s.semester === formSemester);

  async function fetchQuestions() {
    try {
      const q = query(
        collection(getFirebaseDb(), "questions"),
        orderBy("createdAt", "desc")
      );
      const snap = await getDocs(q);
      setQuestions(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Question)
      );
    } catch (err) {
      console.error("Error fetching questions:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchQuestions();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !newQuestion.trim() || !selectedSubjectCode) return;
    setSubmitting(true);
    try {
      const subject = SUBJECTS.find((s) => s.code === selectedSubjectCode);
      await addDoc(collection(getFirebaseDb(), "questions"), {
        question: newQuestion.trim(),
        subject: subject?.name ?? selectedSubjectCode,
        subjectCode: selectedSubjectCode,
        uid: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewQuestion("");
      setSelectedSubjectCode("");
      setShowForm(false);
      await fetchQuestions();
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDoc(doc(getFirebaseDb(), "questions", id));
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  }

  const grouped = questions.reduce<Record<string, Question[]>>((acc, q) => {
    const key = q.subject;
    if (!acc[key]) acc[key] = [];
    acc[key].push(q);
    return acc;
  }, {});

  const subjectNames = Object.keys(grouped).sort();

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 sm:px-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            Important Questions
          </h1>
          <p
            className="text-sm mt-2 leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Community-curated important questions grouped by subject.
          </p>
        </div>
        {user && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg btn-primary shrink-0"
            style={{ background: "var(--cta)", color: "var(--cta-text)" }}
          >
            <Plus size={14} />
            Add Question
          </button>
        )}
      </div>

      {/* Add form */}
      {showForm && user && (
        <div
          className="mb-8 p-5 rounded-xl"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3
              className="text-sm font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Add an Important Question
            </h3>
            <button
              onClick={() => setShowForm(false)}
              style={{ color: "var(--text-muted)" }}
            >
              <X size={16} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  className="block text-xs font-bold mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Semester
                </label>
                <select
                  value={formSemester}
                  onChange={(e) => { setFormSemester(Number(e.target.value)); setSelectedSubjectCode(""); }}
                  className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                  }}
                >
                  {SEMESTERS.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  className="block text-xs font-bold mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Subject
                </label>
                <select
                  required
                  value={selectedSubjectCode}
                  onChange={(e) => setSelectedSubjectCode(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                  }}
                >
                  <option value="">Select subject</option>
                  {formSubjects.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label
                className="block text-xs font-bold mb-2"
                style={{ color: "var(--text-secondary)" }}
              >
                Question
              </label>
              <textarea
                required
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Type the important question here..."
                rows={3}
                className="w-full px-4 py-2.5 rounded-lg text-sm outline-none resize-none"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }}
                maxLength={1000}
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !newQuestion.trim() || !selectedSubjectCode}
              className="px-5 py-2.5 text-sm font-bold rounded-lg btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "var(--cta)", color: "var(--cta-text)" }}
            >
              {submitting ? "Adding..." : "Add Question"}
            </button>
          </form>
        </div>
      )}

      {/* Sign in prompt */}
      {!user && (
        <div
          className="mb-8 flex items-center gap-3 p-4 rounded-xl"
          style={{
            background: "var(--accent-light)",
            border: "1px solid var(--accent-muted)",
          }}
        >
          <LogIn size={16} style={{ color: "var(--accent)" }} />
          <p className="text-sm" style={{ color: "var(--accent)" }}>
            <button
              onClick={signInWithGoogle}
              className="font-bold underline"
            >
              Sign in
            </button>{" "}
            to add important questions.
          </p>
        </div>
      )}

      {/* Questions list */}
      {loading ? (
        <div className="text-center py-24">
          <div
            className="inline-block w-7 h-7 border-2 rounded-full animate-spin"
            style={{
              borderColor: "var(--border)",
              borderTopColor: "var(--accent)",
            }}
          />
          <p
            className="mt-4 text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            Loading questions...
          </p>
        </div>
      ) : subjectNames.length === 0 ? (
        <div
          className="text-center py-24 rounded-xl"
          style={{ background: "var(--bg-secondary)" }}
        >
          <HelpCircle
            size={40}
            className="mx-auto mb-4"
            style={{ color: "var(--text-muted)" }}
          />
          <h3
            className="text-base font-bold mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            No questions yet
          </h3>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Be the first to add an important question!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {subjectNames.map((subject) => {
            const items = grouped[subject];
            const isExpanded = expandedSubject === subject;
            return (
              <div
                key={subject}
                className="rounded-xl overflow-hidden"
                style={{
                  border: "1px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <button
                  onClick={() =>
                    setExpandedSubject(isExpanded ? null : subject)
                  }
                  className="w-full flex items-center justify-between px-5 py-4 transition-colors"
                  style={{ background: "var(--bg-card)" }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ background: "var(--accent-light)" }}
                    >
                      <HelpCircle
                        size={16}
                        style={{ color: "var(--accent)" }}
                      />
                    </div>
                    <div className="text-left">
                      <span
                        className="text-sm font-bold block"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {subject}
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {countTotalQuestions(items)} question{countTotalQuestions(items) !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronDown
                      size={18}
                      style={{ color: "var(--text-muted)" }}
                    />
                  ) : (
                    <ChevronRight
                      size={18}
                      style={{ color: "var(--text-muted)" }}
                    />
                  )}
                </button>

                {isExpanded && (
                  <div
                    className="px-5 pb-4 space-y-3 pt-3"
                    style={{
                      borderTop: "1px solid var(--border)",
                      background: "var(--bg-secondary)",
                    }}
                  >
                    {items.map((q) => {
                      const lines = parseQuestionLines(q.question);
                      return (
                        <div
                          key={q.id}
                          className="p-4 rounded-lg group"
                          style={{ background: "var(--bg-card)" }}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <span
                              className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                              style={{
                                background: "var(--accent-light)",
                                color: "var(--accent)",
                              }}
                            >
                              {lines.length} question{lines.length !== 1 ? "s" : ""}
                            </span>
                            {(user?.uid === q.uid || admin) && (
                              <button
                                onClick={() => handleDelete(q.id)}
                                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                style={{ color: "var(--danger)" }}
                                title="Delete entry"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                          <ol className="space-y-2">
                            {lines.map((line, li) => (
                              <li
                                key={li}
                                className="flex items-start gap-2.5 text-sm leading-relaxed"
                                style={{ color: "var(--text-primary)" }}
                              >
                                <span
                                  className="text-xs font-bold mt-0.5 shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                                  style={{
                                    background: "var(--accent-light)",
                                    color: "var(--accent)",
                                  }}
                                >
                                  {li + 1}
                                </span>
                                <span className="flex-1">{line}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
