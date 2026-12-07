"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, where, getDocs } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { SEMESTERS, SUBJECTS, CONTENT_TYPES, type ContentType } from "@/lib/data";
import { getEmbedUrl, getOpenUrl } from "@/lib/urls";
import { useBookmarks } from "@/lib/useBookmarks";
import {
  FileText, Search, Plus, PanelLeftClose, PanelLeftOpen,
  Maximize2, Minimize2, RotateCw, X, Trash2, ExternalLink, ArrowLeft, Check, Bookmark, AlertCircle,
} from "lucide-react";

interface ContentItem {
  id: string;
  title: string;
  subject: string;
  subjectCode: string;
  semester: number;
  type: ContentType;
  fileUrl: string;
  driveLink?: string;
  status?: string;
  uploadedBy: string;
  uploaderPhoto: string;
  uploadedAt: { seconds: number };
}

export default function ContentPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<ContentType | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [showBookmarked, setShowBookmarked] = useState(false);
  const { toggle: toggleBookmark, isBookmarked, signedIn } = useBookmarks();

  const [workspace, setWorkspace] = useState<ContentItem[]>([]);
  const [activeItem, setActiveItem] = useState<ContentItem | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    fetchContent();
  }, []);

  async function fetchContent() {
    setLoading(true);
    setError(null);
    try {
      const db = getFirebaseDb();
      const q = query(collection(db, "content"), where("status", "==", "approved"), orderBy("uploadedAt", "desc"));
      const snapshot = await getDocs(q);
      setItems(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as ContentItem[]);
    } catch (err: any) {
      if (err?.code === "failed-precondition") {
        try {
          const fallback = query(collection(getFirebaseDb(), "content"), orderBy("uploadedAt", "desc"));
          const snapshot = await getDocs(fallback);
          const all = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as ContentItem[];
          setItems(all.filter((item) => item.status === "approved"));
        } catch {
          setError("Failed to load content. Please try again.");
        }
      } else {
        setError(err?.message || "Failed to load content.");
      }
    } finally {
      setLoading(false);
    }
  }

  const filtered = items.filter((item) => {
    if (showBookmarked && !isBookmarked(item.id)) return false;
    if (selectedSemester && item.semester !== selectedSemester) return false;
    if (selectedSubject && item.subject !== selectedSubject) return false;
    if (selectedType && item.type !== selectedType) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return item.title.toLowerCase().includes(q) || item.subject.toLowerCase().includes(q) || item.subjectCode.toLowerCase().includes(q);
    }
    return true;
  });

  const hasFilters = !!selectedSemester || !!selectedSubject || !!selectedType || !!searchQuery || showBookmarked;

  function clearFilters() {
    setSelectedSemester(null);
    setSelectedSubject(null);
    setSelectedType(null);
    setSearchQuery("");
    setShowBookmarked(false);
  }

  const subjectNamesFromData = selectedSemester
    ? SUBJECTS.filter((s) => s.semester === selectedSemester).map((s) => s.name)
    : SUBJECTS.map((s) => s.name);
  const subjectNamesFromItems = selectedSemester
    ? items.filter((i) => i.semester === selectedSemester).map((i) => i.subject)
    : items.map((i) => i.subject);
  const availableSubjects = Array.from(new Set([...subjectNamesFromData, ...subjectNamesFromItems])).sort();

  function addToWorkspace(item: ContentItem) {
    if (!workspace.find((w) => w.id === item.id)) {
      setWorkspace((prev) => [...prev, item]);
    }
  }

  function removeFromWorkspace(id: string) {
    setWorkspace((prev) => prev.filter((w) => w.id !== id));
    if (activeItem?.id === id) {
      const remaining = workspace.filter((w) => w.id !== id);
      setActiveItem(remaining[0] || null);
    }
  }

  function clearWorkspace() {
    setWorkspace([]);
    setActiveItem(null);
  }

  function openFileView() {
    if (workspace.length > 0) {
      setActiveItem(workspace[0]);
    }
  }

  function isInWorkspace(id: string) {
    return workspace.some((w) => w.id === id);
  }

  // ── File viewer mode ──
  if (activeItem) {
    return (
      <div className={`flex ${fullscreen ? "fixed inset-0 z-50" : "h-[calc(100vh-3.5rem)]"}`} style={{ background: "var(--bg-primary)" }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <div className="w-full sm:w-60 shrink-0 flex flex-col animate-slide-in absolute sm:relative z-10 h-full sm:h-auto" style={{ background: "var(--bg-sidebar)", borderRight: "1px solid var(--border)" }}>
            <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border)" }}>
              <span className="text-xs font-semibold tracking-wide uppercase" style={{ color: "var(--text-muted)" }}>
                Workspace
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                  {workspace.length}
                </span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="sm:hidden p-1 rounded-lg hover-lift"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-1.5 px-1.5 space-y-0.5">
              {workspace.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 px-2.5 py-2.5 rounded-lg cursor-pointer group hover-lift"
                  style={{
                    background: activeItem.id === item.id ? "var(--accent-light)" : "transparent",
                    color: activeItem.id === item.id ? "var(--accent)" : "var(--text-secondary)",
                  }}
                  onClick={() => { setActiveItem(item); setIframeKey((k) => k + 1); setSidebarOpen(window.innerWidth >= 640); }}
                >
                  <FileText size={13} className="shrink-0" />
                  <span className="text-xs font-medium truncate flex-1">{item.title}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFromWorkspace(item.id); }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded transition-opacity"
                    style={{ color: "var(--danger)" }}
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>

            {workspace.length > 0 && (
              <div className="px-3 py-2.5" style={{ borderTop: "1px solid var(--border)" }}>
                <button
                  onClick={clearWorkspace}
                  className="flex items-center gap-1.5 text-xs font-medium w-full px-2.5 py-1.5 rounded-lg hover-lift"
                  style={{ color: "var(--danger)" }}
                >
                  <Trash2 size={11} />
                  Clear all
                </button>
              </div>
            )}
          </div>
        )}

        {/* Viewer */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-3 sm:px-4 py-2 gap-2" style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)" }}>
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-1.5 rounded-lg hover-lift shrink-0"
                style={{ color: "var(--text-muted)" }}
                title="Toggle sidebar"
              >
                {sidebarOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
              </button>
              <span className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                {activeItem.title}
              </span>
              <span className="text-xs font-medium px-2 py-0.5 rounded shrink-0 hidden sm:inline" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                {activeItem.type}
              </span>
            </div>
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              <button onClick={() => setIframeKey((k) => k + 1)} className="p-1.5 rounded-lg hover-lift" style={{ color: "var(--text-muted)" }} title="Reload">
                <RotateCw size={14} />
              </button>
              <button onClick={() => setFullscreen(!fullscreen)} className="p-1.5 rounded-lg hover-lift" style={{ color: "var(--text-muted)" }} title="Fullscreen">
                {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
              <a href={getOpenUrl(activeItem.driveLink, activeItem.fileUrl)} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover-lift" style={{ color: "var(--text-muted)" }} title="Open externally">
                <ExternalLink size={14} />
              </a>
              <button
                onClick={() => setActiveItem(null)}
                className="flex items-center gap-1.5 ml-1 sm:ml-2 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold hover-lift"
                style={{ background: "var(--accent-light)", color: "var(--accent)" }}
              >
                <ArrowLeft size={12} />
                <span className="hidden sm:inline">Back</span>
              </button>
            </div>
          </div>
          <div className="flex-1">
            <iframe key={iframeKey} src={getEmbedUrl(activeItem.driveLink, activeItem.fileUrl)} className="w-full h-full" title={activeItem.title} allow="autoplay" />
          </div>
        </div>
      </div>
    );
  }

  // ── Content list mode ──
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Content</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Notes, slides, question papers and more for MTech CSE.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl p-3 mb-5" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
        <div className="relative mb-2.5">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Search by title, subject, or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none focus:ring-2"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", "--tw-ring-color": "var(--accent)" } as React.CSSProperties}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedSemester ?? ""}
            onChange={(e) => { setSelectedSemester(e.target.value ? Number(e.target.value) : null); setSelectedSubject(null); }}
            className="px-3 py-1.5 rounded-lg text-sm outline-none cursor-pointer"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
          >
            <option value="">All Semesters</option>
            {SEMESTERS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select
            value={selectedSubject ?? ""}
            onChange={(e) => setSelectedSubject(e.target.value || null)}
            className="px-3 py-1.5 rounded-lg text-sm outline-none cursor-pointer"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
          >
            <option value="">All Subjects</option>
            {availableSubjects.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            value={selectedType ?? ""}
            onChange={(e) => setSelectedType((e.target.value || null) as ContentType | null)}
            className="px-3 py-1.5 rounded-lg text-sm outline-none cursor-pointer"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
          >
            <option value="">All Types</option>
            {CONTENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {signedIn && (
            <button
              onClick={() => setShowBookmarked(!showBookmarked)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium hover-lift"
              style={{
                background: showBookmarked ? "var(--accent)" : "var(--bg-card)",
                color: showBookmarked ? "#fff" : "var(--text-secondary)",
                border: `1px solid ${showBookmarked ? "var(--accent)" : "var(--border)"}`,
              }}
            >
              <Bookmark size={12} fill={showBookmarked ? "currentColor" : "none"} />
              Bookmarked
            </button>
          )}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium hover-lift"
              style={{ color: "var(--accent)", background: "var(--accent-light)" }}
            >
              Clear
            </button>
          )}
          <span className="ml-auto text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 flex items-center gap-2.5 p-4 rounded-xl" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
          <AlertCircle size={18} style={{ color: "var(--danger)" }} />
          <p className="text-sm flex-1" style={{ color: "var(--danger)" }}>{error}</p>
          <button onClick={fetchContent} className="text-xs font-bold px-3 py-1 rounded-lg" style={{ background: "var(--accent)", color: "#fff" }}>Retry</button>
        </div>
      )}

      {/* Workspace indicator */}
      {workspace.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-xl" style={{ background: "var(--accent-light)", border: "1px solid var(--accent-muted)" }}>
          <FileText size={15} style={{ color: "var(--accent)" }} />
          <span className="text-sm font-medium" style={{ color: "var(--accent)" }}>
            {workspace.length} file{workspace.length > 1 ? "s" : ""} ready
          </span>
          <button
            onClick={openFileView}
            className="ml-auto text-xs font-semibold px-4 py-1.5 rounded-lg hover-lift"
            style={{ background: "var(--cta)", color: "var(--cta-text)" }}
          >
            Open File View
          </button>
        </div>
      )}

      {/* Content Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--accent)" }} />
          <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>Loading content...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 rounded-xl" style={{ background: "var(--bg-secondary)" }}>
          <FileText size={32} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
          <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
            {items.length === 0 ? "No content yet" : "No matching content"}
          </h3>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {items.length === 0 ? "Be the first to contribute!" : "Try adjusting your filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((item) => {
            const inWs = isInWorkspace(item.id);
            return (
              <div
                key={item.id}
                className="p-4 rounded-xl group card-hover"
                style={{
                  background: "var(--bg-card)",
                  border: inWs ? "1.5px solid var(--accent)" : "1px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div className="flex items-start justify-between mb-2.5">
                  <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                    {item.type}
                  </span>
                  <div className="flex items-center gap-2">
                    {signedIn && (
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleBookmark(item.id); }}
                        className="p-1 rounded-lg hover-lift"
                        style={{ color: isBookmarked(item.id) ? "var(--accent)" : "var(--text-muted)" }}
                        title={isBookmarked(item.id) ? "Remove bookmark" : "Bookmark"}
                      >
                        <Bookmark size={14} fill={isBookmarked(item.id) ? "currentColor" : "none"} />
                      </button>
                    )}
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>Sem {item.semester}</span>
                  </div>
                </div>
                <h3 className="text-sm font-semibold mb-1 line-clamp-2 leading-snug" style={{ color: "var(--text-primary)" }}>{item.title}</h3>
                <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{item.subjectCode} — {item.subject}</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{item.subjectCode}</p>
                  {inWs ? (
                    <button
                      onClick={() => removeFromWorkspace(item.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium hover-lift"
                      style={{ background: "var(--accent-light)", color: "var(--accent)" }}
                    >
                      <Check size={12} />
                      Added
                      <X size={11} className="ml-0.5 opacity-60" />
                    </button>
                  ) : (
                    <button
                      onClick={() => addToWorkspace(item)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium btn-primary"
                      style={{ background: "var(--cta)", color: "var(--cta-text)" }}
                    >
                      <Plus size={12} />
                      Add
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Subjects Reference */}
      <div className="mt-14">
        <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)" }}>Subjects</h2>
        <div className="flex gap-1.5 mb-4 flex-wrap">
          {[{ id: null, name: "All" }, ...SEMESTERS].map((s) => (
            <button
              key={s.id ?? "all"}
              onClick={() => setSelectedSemester(s.id)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium hover-lift"
              style={{
                background: selectedSemester === s.id ? "var(--accent)" : "var(--bg-secondary)",
                color: selectedSemester === s.id ? "#fff" : "var(--text-secondary)",
              }}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {(selectedSemester ? SUBJECTS.filter((s) => s.semester === selectedSemester) : SUBJECTS).map((subject) => (
            <div
              key={subject.code}
              className="flex items-center gap-2.5 p-3 rounded-lg card-hover"
              style={{ border: "1px solid var(--border)", background: "var(--bg-card)" }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--accent-light)" }}>
                <FileText size={13} style={{ color: "var(--accent)" }} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>{subject.name}</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {subject.code} · Sem {subject.semester}{subject.credits ? ` · ${subject.credits}cr` : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
