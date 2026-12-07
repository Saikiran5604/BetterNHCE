"use client";

import { useState } from "react";
import { getEmbedUrl, getOpenUrl } from "@/lib/urls";
import {
  FileText, PanelLeftClose, PanelLeftOpen,
  Maximize2, Minimize2, RotateCw, X, Trash2, ExternalLink, ArrowLeft,
} from "lucide-react";

export interface WorkspaceItem {
  id: string;
  title: string;
  type: string;
  fileUrl: string;
  driveLink?: string;
}

interface ContentViewerProps {
  workspace: WorkspaceItem[];
  activeItem: WorkspaceItem;
  onSelectItem: (item: WorkspaceItem) => void;
  onRemoveItem: (id: string) => void;
  onClearWorkspace: () => void;
  onClose: () => void;
}

export default function ContentViewer({
  workspace,
  activeItem,
  onSelectItem,
  onRemoveItem,
  onClearWorkspace,
  onClose,
}: ContentViewerProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  return (
    <div className={`flex ${fullscreen ? "fixed inset-0 z-50" : "h-[calc(100vh-3.5rem)]"}`} style={{ background: "var(--bg-primary)" }}>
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
                onClick={() => { onSelectItem(item); setIframeKey((k) => k + 1); setSidebarOpen(window.innerWidth >= 640); }}
              >
                <FileText size={13} className="shrink-0" />
                <span className="text-xs font-medium truncate flex-1">{item.title}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); onRemoveItem(item.id); }}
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
                onClick={onClearWorkspace}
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
              onClick={onClose}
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
