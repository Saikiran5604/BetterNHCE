import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto" style={{ borderTop: "1px solid var(--border)" }}>
      <div className="max-w-6xl mx-auto px-5 py-8 sm:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-baseline gap-0.5">
            <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Better</span>
            <span className="text-sm font-bold" style={{ color: "var(--accent)" }}>NHCE</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/content" className="text-xs font-medium link-hover" style={{ color: "var(--text-muted)" }}>Content</Link>
            <Link href="/chat" className="text-xs font-medium link-hover" style={{ color: "var(--text-muted)" }}>Chat</Link>
            <Link href="/questions" className="text-xs font-medium link-hover" style={{ color: "var(--text-muted)" }}>Questions</Link>
            <Link href="/contribute" className="text-xs font-medium link-hover" style={{ color: "var(--text-muted)" }}>Contribute</Link>
            <a
              href="https://department-of-computer-science-engineering.newhorizoncollegeofengineering.in/m-techcse/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium link-hover"
              style={{ color: "var(--text-muted)" }}
            >
              Official Page
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
