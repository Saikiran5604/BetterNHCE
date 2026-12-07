function isLocalPath(url: string): boolean {
  return url.startsWith("/") && !url.startsWith("//");
}

export function isLocalFile(driveLink: string | undefined, fileUrl: string): boolean {
  const raw = driveLink || fileUrl;
  return !!raw && isLocalPath(raw);
}

function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return "";
    return parsed.href;
  } catch {
    return "";
  }
}

function getFullUrl(localPath: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}${localPath}`;
  }
  return localPath;
}

export function getEmbedUrl(driveLink: string | undefined, fileUrl: string): string {
  const raw = driveLink || fileUrl;
  if (!raw) return "about:blank";

  if (isLocalPath(raw)) {
    const lower = raw.toLowerCase();
    if (lower.endsWith(".pdf")) return raw;
    const fullUrl = getFullUrl(decodeURIComponent(raw));
    if (lower.endsWith(".pptx") || lower.endsWith(".ppt") || lower.endsWith(".docx") || lower.endsWith(".xlsx")) {
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fullUrl)}`;
    }
    return `https://docs.google.com/gview?url=${encodeURIComponent(fullUrl)}&embedded=true`;
  }

  const link = sanitizeUrl(raw);
  if (!link) return "about:blank";
  const match = link.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
  if (link.includes("drive.google.com") || link.includes("docs.google.com"))
    return link;
  return `https://docs.google.com/gview?url=${encodeURIComponent(link)}&embedded=true`;
}

export function getOpenUrl(driveLink: string | undefined, fileUrl: string): string {
  const raw = driveLink || fileUrl;
  if (!raw) return "#";

  if (isLocalPath(raw)) return decodeURIComponent(raw);

  const link = sanitizeUrl(raw);
  if (!link) return "#";
  return link.replace("/preview", "/view");
}
