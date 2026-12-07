"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs, getDoc, doc, updateDoc, deleteDoc, orderBy, increment, setDoc } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { isAdmin } from "@/lib/admin";
import { getEmbedUrl, getOpenUrl } from "@/lib/urls";
import { ShieldAlert, CheckCircle, XCircle, Eye, User, Loader2, ExternalLink, KeyRound, Trash2, AlertCircle } from "lucide-react";

interface PendingItem {
  id: string;
  title: string;
  subject: string;
  subjectCode: string;
  semester: number;
  type: string;
  fileUrl: string;
  driveLink?: string;
  uploadedBy: string;
  uploaderId: string;
  uploaderPhoto: string;
  uploadedAt: { seconds: number };
}

export default function AdminPage() {
  const { user, signInWithGoogle } = useAuth();
  const [pending, setPending] = useState<PendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewItem, setPreviewItem] = useState<PendingItem | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const [firestoreAdmin, setFirestoreAdmin] = useState<boolean | null>(null);
  const [cleaningDups, setCleaningDups] = useState(false);
  const [dupResult, setDupResult] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const envAdmin = isAdmin(user?.email);

  useEffect(() => {
    if (!user || !envAdmin) { setLoading(false); return; }
    checkAdminAndFetch();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, envAdmin]);

  async function checkAdminAndFetch() {
    setLoading(true);
    try {
      const db = getFirebaseDb();
      const adminDoc = await getDoc(doc(db, "admins", user!.uid));
      setFirestoreAdmin(adminDoc.exists());
      if (adminDoc.exists()) {
        await fetchPending();
      } else {
        setLoading(false);
      }
    } catch {
      setFirestoreAdmin(false);
      setLoading(false);
    }
  }


  const admin = envAdmin && firestoreAdmin;

  async function fetchPending() {
    setLoading(true);
    setFetchError(null);
    try {
      const db = getFirebaseDb();
      const q = query(collection(db, "content"), where("status", "==", "pending"), orderBy("uploadedAt", "desc"));
      const snapshot = await getDocs(q);
      setPending(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as PendingItem[]);
    } catch (err: unknown) {
      console.error("Error fetching pending:", err);
      const fbErr = err as { code?: string; message?: string };
      const msg = fbErr?.code === "failed-precondition"
        ? "Firestore index is still building. Please wait a few minutes and refresh."
        : fbErr?.message || "Failed to load pending submissions.";
      setFetchError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(item: PendingItem) {
    setProcessing(item.id);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, "content", item.id), { status: "approved" });

      const contributorRef = doc(db, "contributors", item.uploaderId);
      await setDoc(
        contributorRef,
        {
          displayName: item.uploadedBy,
          photoURL: item.uploaderPhoto || "",
          totalContributions: increment(1),
          [`contributions.${item.type}`]: increment(1),
        },
        { merge: true }
      );

      setPending((prev) => prev.filter((p) => p.id !== item.id));
      if (previewItem?.id === item.id) setPreviewItem(null);
    } catch (err) {
      console.error("Approve error:", err);
    } finally {
      setProcessing(null);
    }
  }

  async function handleReject(item: PendingItem) {
    setProcessing(item.id);
    try {
      const db = getFirebaseDb();
      await deleteDoc(doc(db, "content", item.id));
      setPending((prev) => prev.filter((p) => p.id !== item.id));
      if (previewItem?.id === item.id) setPreviewItem(null);
    } catch (err) {
      console.error("Reject error:", err);
    } finally {
      setProcessing(null);
    }
  }

  async function cleanDuplicates() {
    setCleaningDups(true);
    setDupResult(null);
    try {
      const db = getFirebaseDb();
      const snap = await getDocs(query(collection(db, "content"), orderBy("uploadedAt", "desc")));
      const seen = new Map<string, string>();
      let removed = 0;
      for (const d of snap.docs) {
        const data = d.data();
        const key = `${data.title}||${data.subjectCode}||${data.type}`;
        if (seen.has(key)) {
          await deleteDoc(doc(db, "content", d.id));
          removed++;
        } else {
          seen.set(key, d.id);
        }
      }
      setDupResult(removed > 0 ? `Removed ${removed} duplicate${removed > 1 ? "s" : ""}.` : "No duplicates found.");
    } catch (err) {
      console.error("Cleanup error:", err);
      setDupResult("Error cleaning duplicates.");
    } finally {
      setCleaningDups(false);
    }
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <div className="rounded-xl p-10" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
          <h1 className="text-xl font-bold mb-3" style={{ color: "var(--text-primary)" }}>Sign in to continue</h1>
          <button onClick={signInWithGoogle} className="px-6 py-2.5 text-sm font-bold rounded-lg text-white" style={{ background: "var(--accent)" }}>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!envAdmin) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <div className="rounded-xl p-10" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
          <ShieldAlert size={40} className="mx-auto mb-4" style={{ color: "var(--danger)" }} />
          <h1 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Admin Only</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            This page is restricted to administrators.
          </p>
        </div>
      </div>
    );
  }

  if (envAdmin && firestoreAdmin === false) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <div className="rounded-xl p-10" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
          <KeyRound size={40} className="mx-auto mb-4" style={{ color: "var(--accent)" }} />
          <h1 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Admin Setup Required</h1>
          <p className="text-sm mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Your email is authorized but your admin record is missing. Ask an existing admin to add you, or check the Firestore console.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-10 sm:px-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Admin Review</h1>
          <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Review and approve content submitted by contributors.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={cleanDuplicates}
            disabled={cleaningDups}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50"
            style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
          >
            {cleaningDups ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
            Clean Duplicates
          </button>
          {dupResult && <span className="text-xs" style={{ color: "var(--success)" }}>{dupResult}</span>}
        </div>
      </div>

      {fetchError && (
        <div className="mb-6 flex items-center gap-2.5 p-4 rounded-xl" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
          <AlertCircle size={18} style={{ color: "var(--danger)" }} />
          <p className="text-sm" style={{ color: "var(--danger)" }}>{fetchError}</p>
          <button onClick={fetchPending} className="ml-auto text-xs font-bold px-3 py-1 rounded-lg" style={{ background: "var(--accent)", color: "#fff" }}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-24">
          <div className="inline-block w-7 h-7 border-2 rounded-full animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--accent)" }} />
          <p className="mt-4 text-sm" style={{ color: "var(--text-muted)" }}>Loading pending submissions...</p>
        </div>
      ) : pending.length === 0 ? (
        <div className="text-center py-24 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
          <CheckCircle size={40} className="mx-auto mb-4" style={{ color: "var(--success)" }} />
          <h3 className="text-base font-bold mb-1" style={{ color: "var(--text-primary)" }}>All clear!</h3>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>No pending submissions to review.</p>
        </div>
      ) : (
        <div className="flex gap-6">
          {/* List */}
          <div className={previewItem ? "w-1/2" : "w-full"}>
            <div className="mb-4 px-1">
              <span className="text-sm font-bold" style={{ color: "var(--accent)" }}>{pending.length} pending</span>
            </div>
            <div className="space-y-3">
              {pending.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl transition-all"
                  style={{
                    background: previewItem?.id === item.id ? "var(--accent-light)" : "var(--bg-card)",
                    border: previewItem?.id === item.id ? "2px solid var(--accent)" : "1px solid var(--border)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                      {item.type}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>Sem {item.semester}</span>
                  </div>
                  <h3 className="text-sm font-bold mb-1 leading-snug" style={{ color: "var(--text-primary)" }}>{item.title}</h3>
                  <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{item.subjectCode} — {item.subject}</p>
                  <div className="flex items-center gap-1.5 text-xs mb-3" style={{ color: "var(--text-muted)" }}>
                    <User size={12} />
                    <span>{item.uploadedBy}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreviewItem(previewItem?.id === item.id ? null : item)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                      style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
                    >
                      <Eye size={12} /> Preview
                    </button>
                    <a
                      href={getOpenUrl(item.driveLink, item.fileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                      style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
                    >
                      <ExternalLink size={12} /> Open
                    </a>
                    <div className="ml-auto flex gap-2">
                      <button
                        onClick={() => handleApprove(item)}
                        disabled={processing === item.id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white disabled:opacity-50"
                        style={{ background: "var(--success)" }}
                      >
                        {processing === item.id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(item)}
                        disabled={processing === item.id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white disabled:opacity-50"
                        style={{ background: "var(--danger)" }}
                      >
                        <XCircle size={12} /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Preview panel */}
          {previewItem && (
            <div className="w-1/2 sticky top-20 h-[calc(100vh-8rem)]">
              <div className="rounded-xl overflow-hidden h-full flex flex-col" style={{ border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}>
                <div className="px-4 py-2.5 flex items-center justify-between" style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)" }}>
                  <span className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>{previewItem.title}</span>
                  <button onClick={() => setPreviewItem(null)} className="p-1 rounded-lg" style={{ color: "var(--text-muted)" }}>
                    <XCircle size={16} />
                  </button>
                </div>
                <div className="flex-1">
                  <iframe src={getEmbedUrl(previewItem.driveLink, previewItem.fileUrl)} className="w-full h-full" title={previewItem.title} allow="autoplay" />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
