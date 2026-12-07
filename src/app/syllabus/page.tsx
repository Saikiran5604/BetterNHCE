"use client";

import { useState } from "react";
import { SYLLABUS_LINKS } from "@/lib/data";
import { FileText, ExternalLink, ChevronDown, ChevronRight } from "lucide-react";
import PDFViewer from "@/components/PDFViewer";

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
        <PDFViewer url={viewingPdf.url} title={viewingPdf.title} onClose={() => setViewingPdf(null)} />
      )}
    </div>
  );
}
