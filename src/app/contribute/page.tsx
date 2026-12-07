"use client";

import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { SEMESTERS, SUBJECTS, CONTENT_TYPES, type ContentType } from "@/lib/data";
import { Link as LinkIcon, CheckCircle, AlertCircle, LogIn, Info } from "lucide-react";

function isValidDriveLink(url: string): boolean {
  return /^https:\/\/(drive\.google\.com|docs\.google\.com)\//.test(url.trim());
}

function toDrivePreviewUrl(url: string): string {
  const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (fileIdMatch) return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
  return url;
}

export default function ContributePage() {
  const { user, signInWithGoogle } = useAuth();
  const [semester, setSemester] = useState<number>(1);
  const [subjectCode, setSubjectCode] = useState("");
  const [contentType, setContentType] = useState<ContentType>("Notes");
  const [title, setTitle] = useState("");
  const [driveLink, setDriveLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const filteredSubjects = SUBJECTS.filter((s) => s.semester === semester);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !driveLink || !subjectCode || !title) return;

    if (!isValidDriveLink(driveLink)) {
      setStatus("error");
      setErrorMsg("Please enter a valid Google Drive link.");
      return;
    }

    setSubmitting(true);
    setStatus("idle");
    setErrorMsg("");

    try {
      const subject = SUBJECTS.find((s) => s.code === subjectCode);

      await addDoc(collection(getFirebaseDb(), "content"), {
        title,
        subject: subject?.name ?? subjectCode,
        subjectCode,
        semester,
        type: contentType,
        fileUrl: toDrivePreviewUrl(driveLink.trim()),
        driveLink: driveLink.trim(),
        status: "pending",
        uploadedBy: user.displayName || "Anonymous",
        uploaderId: user.uid,
        uploaderPhoto: user.photoURL || "",
        uploadedAt: serverTimestamp(),
      });

      setStatus("success");
      setTitle("");
      setDriveLink("");
    } catch (err: unknown) {
      console.error("Submit error:", err);
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <div className="rounded-xl p-10" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}>
          <LogIn size={40} className="mx-auto mb-4" style={{ color: "var(--accent)" }} />
          <h1 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Sign in to contribute</h1>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Share notes, slides, question papers and more with fellow MTech CSE students.
          </p>
          <button
            onClick={signInWithGoogle}
            className="px-6 py-2.5 text-sm font-bold rounded-lg btn-primary"
            style={{ background: "var(--cta)", color: "var(--cta-text)" }}
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-10 sm:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Contribute</h1>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--text-secondary)" }}>Share study materials to help fellow students.</p>
      </div>

      <div className="mb-6 flex items-start gap-3 p-4 rounded-xl" style={{ background: "var(--accent-light)", border: "1px solid var(--accent-muted)" }}>
        <Info size={18} className="shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
        <div className="text-sm" style={{ color: "var(--accent)" }}>
          <p className="font-bold mb-1.5">How to share:</p>
          <ol className="list-decimal list-inside space-y-1 opacity-80 text-xs">
            <li>Upload your file to <a href="https://drive.google.com" target="_blank" rel="noopener noreferrer" className="underline">Google Drive</a></li>
            <li>Right-click &gt; Share &gt; &quot;Anyone with the link&quot;</li>
            <li>Paste the link below</li>
          </ol>
        </div>
      </div>

      {status === "success" && (
        <div className="mb-5 flex items-center gap-2.5 p-4 rounded-xl" style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
          <CheckCircle size={18} style={{ color: "var(--success)" }} />
          <p className="text-sm font-medium" style={{ color: "var(--success)" }}>Submitted! Your contribution will be visible after admin approval.</p>
        </div>
      )}

      {status === "error" && (
        <div className="mb-5 flex items-center gap-2.5 p-4 rounded-xl" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
          <AlertCircle size={18} style={{ color: "var(--danger)" }} />
          <p className="text-sm font-medium" style={{ color: "var(--danger)" }}>{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold mb-2" style={{ color: "var(--text-secondary)" }}>Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Machine Learning Unit 1 Notes"
            className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-2" style={{ color: "var(--text-secondary)" }}>Semester</label>
            <select
              value={semester}
              onChange={(e) => { setSemester(Number(e.target.value)); setSubjectCode(""); }}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
            >
              {SEMESTERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-2" style={{ color: "var(--text-secondary)" }}>Subject</label>
            <select
              required
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
            >
              <option value="">Select subject</option>
              {filteredSubjects.map((s) => <option key={s.code} value={s.code}>{s.code} — {s.name}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-2" style={{ color: "var(--text-secondary)" }}>Content Type</label>
          <div className="flex flex-wrap gap-2">
            {CONTENT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setContentType(type)}
                className="px-4 py-1.5 rounded-lg text-xs font-bold hover-lift"
                style={{
                  background: contentType === type ? "var(--accent)" : "var(--bg-secondary)",
                  color: contentType === type ? "#fff" : "var(--text-secondary)",
                  border: `1px solid ${contentType === type ? "var(--accent)" : "var(--border)"}`,
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-2" style={{ color: "var(--text-secondary)" }}>Google Drive Link</label>
          <div className="relative">
            <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
            <input
              type="url"
              required
              value={driveLink}
              onChange={(e) => setDriveLink(e.target.value)}
              placeholder="https://drive.google.com/file/d/..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
            />
          </div>
          <p className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            Make sure the file is shared as &quot;Anyone with the link can view&quot;
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting || !driveLink || !title || !subjectCode}
          className="w-full py-3 text-sm font-bold rounded-lg btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "var(--cta)", color: "var(--cta-text)" }}
        >
          {submitting ? "Submitting..." : "Share Material"}
        </button>
      </form>
    </div>
  );
}
