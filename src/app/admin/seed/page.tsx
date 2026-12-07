"use client";

import { useState } from "react";
import { collection, getDocs, deleteDoc, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { isAdmin } from "@/lib/admin";

interface ContentDoc {
  id: string;
  title: string;
  type: string;
  subject: string;
  subjectCode: string;
}

export default function SeedPage() {
  const { user } = useAuth();
  const admin = isAdmin(user?.email);
  const [log, setLog] = useState<string[]>([]);
  const [docs, setDocs] = useState<ContentDoc[]>([]);
  const [running, setRunning] = useState(false);

  function addLog(msg: string) {
    setLog((prev) => [...prev, msg]);
  }

  async function loadContent() {
    const db = getFirebaseDb();
    const snapshot = await getDocs(collection(db, "content"));
    const all = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as ContentDoc[];
    setDocs(all);
  }

  async function handleFix() {
    if (!user || !confirm("Fix Question Banks type?")) return;
    setRunning(true);
    setLog([]);

    try {
      const db = getFirebaseDb();
      addLog("Finding question bank entries...");
      const snapshot = await getDocs(collection(db, "content"));

      const toFix = snapshot.docs.filter((d) => {
        const data = d.data();
        return data.title?.toLowerCase().includes("question bank") && data.type !== "Question Banks";
      });

      addLog(`Found ${toFix.length} entries to fix.`);

      for (const d of toFix) {
        const data = d.data();
        addLog(`Fixing: "${data.title}" — type was "${data.type}", changing to "Question Banks"`);
        await deleteDoc(doc(db, "content", d.id));

        const ref = await addDoc(collection(db, "content"), {
          ...data,
          type: "Question Banks",
          status: "pending",
          uploaderId: user.uid,
        });
        await updateDoc(doc(db, "content", ref.id), { status: "approved" });
        addLog(`  Done: ${data.title}`);
      }

      addLog(`Fixed ${toFix.length} entries.`);
      await loadContent();
    } catch (err: any) {
      addLog(`Error: ${err.message}`);
    } finally {
      setRunning(false);
    }
  }

  if (!admin) {
    return <div className="p-10 text-center">Admin only.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="text-xl font-bold mb-4">Admin: Content Manager</h1>

      <div className="flex gap-3 mb-6">
        <button
          onClick={loadContent}
          className="px-4 py-2 text-sm font-bold rounded-lg text-white"
          style={{ background: "#2563eb" }}
        >
          Load All Content
        </button>
        <button
          onClick={handleFix}
          disabled={running}
          className="px-4 py-2 text-sm font-bold rounded-lg text-white disabled:opacity-50"
          style={{ background: running ? "#666" : "#f59e0b" }}
        >
          {running ? "Running..." : "Fix Question Banks Type"}
        </button>
      </div>

      {docs.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-bold mb-2">All Content ({docs.length} docs):</h2>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: "#333" }}>
                <th className="text-left py-2 px-2">Title</th>
                <th className="text-left py-2 px-2">Type</th>
                <th className="text-left py-2 px-2">Subject</th>
                <th className="text-left py-2 px-2">Code</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id} className="border-b" style={{ borderColor: "#222" }}>
                  <td className="py-1.5 px-2">{d.title}</td>
                  <td className="py-1.5 px-2" style={{ color: d.type === "Question Papers" && d.title?.toLowerCase().includes("bank") ? "#ef4444" : "inherit" }}>{d.type}</td>
                  <td className="py-1.5 px-2">{d.subject}</td>
                  <td className="py-1.5 px-2">{d.subjectCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {log.length > 0 && (
        <pre className="mt-4 p-4 rounded-lg text-xs whitespace-pre-wrap max-h-96 overflow-y-auto" style={{ background: "#111", color: "#0f0" }}>
          {log.join("\n")}
        </pre>
      )}
    </div>
  );
}
