"use client";

import { useState } from "react";
import { SYLLABUS_LINKS } from "@/lib/data";
import { FileText, ExternalLink, ChevronDown, ChevronRight, X, Maximize2, Minimize2, RotateCw } from "lucide-react";

export default function SyllabusPage() {
  const [expandedYear, setExpandedYear] = useState<string | null>(SYLLABUS_LINKS[0]?.year ?? null);
  const [viewingPdf, setViewingPdf] = useState<{ url: string; title: string } | null>(null);

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 sm:px-8">
      <div className="mb-10">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Syllabus</h1>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Official MTech CSE syllabus PDFs from the NHCE CSE Department.
        </p>
      </div>

      <div className="space-y-3">
        {SYLLABUS_LINKS.map((entry) => {
          const isExpanded = expandedYear === entry.year;
          return (
            <div key={entry.year} className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
              <button
                onClick={() => setExpandedYear(isExpanded ? null : entry.year)}
                className="w-full flex items-center justify-between px-5 py-4 transition-colors"
                style={{ background: "var(--bg-card)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-light)" }}>
                    <FileText size={16} style={{ color: "var(--accent)" }} />
                  </div>
                  <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                    Academic Year {entry.year}
                  </span>
                </div>
                {isExpanded
                  ? <ChevronDown size={18} style={{ color: "var(--text-muted)" }} />
                  : <ChevronRight size={18} style={{ color: "var(--text-muted)" }} />}
              </button>

              {isExpanded && (
                <div className="px-5 pb-4 space-y-2 pt-3" style={{ borderTop: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
                  {entry.links.map((link) => (
                    <div
                      key={link.url}
                      className="flex items-center justify-between p-3.5 rounded-lg"
                      style={{ background: "var(--bg-card)" }}
                    >
                      <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{link.label}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setViewingPdf({ url: link.url, title: `${entry.year} — ${link.label}` })}
                          className="px-3.5 py-1.5 text-xs font-bold rounded-lg btn-primary"
                          style={{ background: "var(--cta)", color: "var(--cta-text)" }}
                        >
                          View
                        </button>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold rounded-lg hover-lift"
                          style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
                        >
                          <ExternalLink size={11} />
                          Open
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 p-4 rounded-xl text-sm leading-relaxed" style={{ background: "var(--bg-secondary)", color: "var(--text-muted)" }}>
        Syllabus documents are hosted on the official{" "}
        <a
          href="https://department-of-computer-science-engineering.newhorizoncollegeofengineering.in/m-techcse/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-bold"
          style={{ color: "var(--accent)" }}
        >
          NHCE CSE Department
        </a>{" "}
        website.
      </div>

      {viewingPdf && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-5 md:p-10"
          onClick={(e) => { if (e.target === e.currentTarget) setViewingPdf(null); }}
        >
          <div
            className="flex flex-col overflow-hidden w-full max-w-5xl h-[88vh] rounded-xl"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}
          >
            <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
              <h3 className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{viewingPdf.title}</h3>
              <div className="flex items-center gap-1">
                <a href={viewingPdf.url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg" style={{ color: "var(--text-muted)" }} title="Open in new tab">
                  <ExternalLink size={15} />
                </a>
                <button onClick={() => setViewingPdf(null)} className="p-2 rounded-lg" style={{ color: "var(--text-muted)" }} title="Close">
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="flex-1">
              <iframe src={viewingPdf.url} className="w-full h-full" title={viewingPdf.title} allow="autoplay" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
