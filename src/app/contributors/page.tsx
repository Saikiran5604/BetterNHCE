"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { Trophy, Upload, Award } from "lucide-react";
import Link from "next/link";

interface Contributor {
  id: string;
  displayName: string;
  photoURL: string;
  totalContributions: number;
  contributions: Record<string, number>;
}

const RANK_STYLES = [
  { bg: "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "#fff" },
  { bg: "linear-gradient(135deg, #d1d5db, #9ca3af)", color: "#fff" },
  { bg: "linear-gradient(135deg, #d97706, #92400e)", color: "#fff" },
];

export default function ContributorsPage() {
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContributors() {
      try {
        const q = query(collection(getFirebaseDb(), "contributors"), orderBy("totalContributions", "desc"));
        const snapshot = await getDocs(q);
        setContributors(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Contributor[]);
      } catch (err) {
        console.error("Error fetching contributors:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchContributors();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 sm:px-8">
      <div className="text-center mb-12">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Top Contributors</h1>
        <p className="text-sm mt-2 max-w-md mx-auto leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          A shoutout to everyone who&apos;s contributed to BetterNHCE!
        </p>
        <Link
          href="/contribute"
          className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 text-sm font-bold rounded-lg btn-primary"
          style={{ background: "var(--cta)", color: "var(--cta-text)" }}
        >
          <Upload size={14} />
          Become a contributor
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-24">
          <div className="inline-block w-7 h-7 border-2 rounded-full animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--accent)" }} />
          <p className="mt-4 text-sm" style={{ color: "var(--text-muted)" }}>Loading contributors...</p>
        </div>
      ) : contributors.length === 0 ? (
        <div className="text-center py-24 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
          <Trophy size={40} className="mx-auto mb-4" style={{ color: "var(--text-muted)" }} />
          <h3 className="text-base font-bold mb-1" style={{ color: "var(--text-primary)" }}>No contributors yet</h3>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Be the first to upload study materials!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {contributors.map((c, i) => (
            <div
              key={c.id}
              className="flex items-center gap-4 p-4 rounded-xl card-hover"
              style={{
                background: i < 3 ? "var(--accent-light)" : "var(--bg-card)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div className="w-8 flex items-center justify-center shrink-0">
                {i < 3 ? (
                  <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: RANK_STYLES[i].bg }}>
                    <Award size={13} style={{ color: RANK_STYLES[i].color }} />
                  </div>
                ) : (
                  <span className="text-sm font-bold" style={{ color: "var(--text-muted)" }}>#{i + 1}</span>
                )}
              </div>

              <img
                src={c.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.displayName)}&background=6366F1&color=fff&size=32`}
                alt={c.displayName}
                className="w-9 h-9 rounded-full shrink-0"
                referrerPolicy="no-referrer"
              />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>{c.displayName}</p>
                {c.contributions && (
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {Object.entries(c.contributions).map(([type, count]) => (
                      <span key={type} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--bg-secondary)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                        {type}: {count}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-right shrink-0">
                <span className="text-lg font-bold" style={{ color: "var(--accent)" }}>{c.totalContributions}</span>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>uploads</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
