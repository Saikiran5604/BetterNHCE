"use client";

import Link from "next/link";
import { BookOpen, Upload, Eye, Users, FileText, Zap, ArrowRight } from "lucide-react";
import { SUBJECTS, SEMESTERS, CONTENT_TYPES } from "@/lib/data";

const FEATURES = [
  { icon: Eye, title: "No sign-up to view", desc: "Browse and view all materials without creating an account." },
  { icon: FileText, title: "Built-in reader", desc: "View PDFs and slides right in your browser — no downloads." },
  { icon: Upload, title: "Community-driven", desc: "Students share notes, slides, and question papers with everyone." },
  { icon: BookOpen, title: "Organized content", desc: "Find what you need by semester, subject, and content type." },
  { icon: Users, title: "Leaderboard", desc: "Get recognized for helping fellow students." },
  { icon: Zap, title: "Official syllabus", desc: "Quick access to official NHCE syllabus PDFs for every year." },
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-5 py-20 sm:py-28 sm:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-6 animate-fade-up"
              style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} />
              Open source &middot; Free forever
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight tracking-tight animate-fade-up" style={{ color: "var(--text-primary)" }}>
              Everything you need,{" "}
              <span style={{ color: "var(--accent)" }}>in one place.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed animate-fade-up-d1" style={{ color: "var(--text-secondary)" }}>
              A content hub for MTech CSE students at NHCE. Access notes, slides,
              question papers and more — shared by students, for students.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 animate-fade-up-d2">
              <Link
                href="/content"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg btn-primary"
                style={{ background: "var(--cta)", color: "var(--cta-text)" }}
              >
                Browse content
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/contribute"
                className="px-5 py-2.5 text-sm font-semibold rounded-lg hover-lift"
                style={{ border: "1px solid var(--border)", color: "var(--text-primary)" }}
              >
                Contribute
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ background: "var(--bg-secondary)" }}>
        <div className="max-w-5xl mx-auto px-5 py-16 sm:py-20 sm:px-8">
          <h2 className="text-xl font-bold mb-10" style={{ color: "var(--text-primary)" }}>
            Why BetterNHCE?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="p-5 rounded-xl card-hover"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: "var(--accent-light)" }}>
                  <f.icon size={18} style={{ color: "var(--accent)" }} />
                </div>
                <h3 className="text-sm font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section>
        <div className="max-w-5xl mx-auto px-5 py-16 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              [String(SEMESTERS.length), "Semesters"],
              [String(SUBJECTS.length), "Subjects"],
              [String(CONTENT_TYPES.length), "Content types"],
              ["Free", "Forever"],
            ].map(([val, label]) => (
              <div key={label} className="text-center p-5 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
                <div className="text-2xl font-bold" style={{ color: "var(--accent)" }}>{val}</div>
                <div className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: "var(--bg-secondary)" }}>
        <div className="max-w-5xl mx-auto px-5 py-16 sm:px-8 text-center">
          <h2 className="text-2xl font-bold mb-3" style={{ color: "var(--text-primary)" }}>Ready to get started?</h2>
          <p className="text-sm mb-8 max-w-md mx-auto leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Browse materials uploaded by fellow students, or sign in to contribute your own.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/content"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg btn-primary"
              style={{ background: "var(--cta)", color: "var(--cta-text)" }}
            >
              Browse Content
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/contribute"
              className="px-5 py-2.5 text-sm font-semibold rounded-lg hover-lift"
              style={{ border: "1px solid var(--border)", color: "var(--text-primary)", background: "var(--bg-card)" }}
            >
              Start Contributing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
