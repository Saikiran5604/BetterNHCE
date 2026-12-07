"use client";

import { X, ExternalLink, Maximize2, Minimize2, RotateCw } from "lucide-react";
import { useState } from "react";
import { getEmbedUrl, getOpenUrl } from "@/lib/urls";

interface PDFViewerProps {
  url: string;
  title: string;
  driveLink?: string;
  onClose: () => void;
}

export default function PDFViewer({ url, title, driveLink, onClose }: PDFViewerProps) {
  const [fullscreen, setFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  return (
    <div
      className={`fixed z-50 bg-black/60 flex items-center justify-center ${fullscreen ? "inset-0" : "inset-0 p-5 md:p-10"}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`flex flex-col overflow-hidden ${fullscreen ? "w-full h-full" : "w-full max-w-5xl h-[88vh] rounded-xl"}`}
        style={{ background: "var(--bg-card)", border: fullscreen ? "none" : "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}
      >
        <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
          <h3 className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{title}</h3>
          <div className="flex items-center gap-1">
            <button onClick={() => setIframeKey((k) => k + 1)} className="p-2 rounded-lg" style={{ color: "var(--text-muted)" }} title="Reload">
              <RotateCw size={15} />
            </button>
            <button onClick={() => setFullscreen(!fullscreen)} className="p-2 rounded-lg" style={{ color: "var(--text-muted)" }} title={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
              {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <a href={getOpenUrl(driveLink, url)} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg" style={{ color: "var(--text-muted)" }} title="Open in new tab">
              <ExternalLink size={15} />
            </a>
            <button onClick={onClose} className="p-2 rounded-lg" style={{ color: "var(--text-muted)" }} title="Close">
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="flex-1">
          <iframe
            key={iframeKey}
            src={getEmbedUrl(driveLink, url)}
            className="w-full h-full"
            title={title}
            allow="autoplay"
          />
        </div>
      </div>
    </div>
  );
}
