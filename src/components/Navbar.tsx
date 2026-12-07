"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { isAdmin } from "@/lib/admin";
import { useState } from "react";
import { Menu, X, LogOut, Moon, Sun, Shield } from "lucide-react";

const NAV_LINKS = [
  { href: "/content", label: "Content" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/chat", label: "Chat" },
  { href: "/questions", label: "Questions" },
  { href: "/contributors", label: "Contributors" },
  { href: "/contribute", label: "Contribute" },
];

export default function Navbar() {
  const { user, loading, signInWithGoogle, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const admin = isAdmin(user?.email);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md" style={{ background: dark ? "rgba(15,23,42,0.85)" : "rgba(250,250,250,0.85)", borderBottom: "1px solid var(--border)" }}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-baseline gap-0.5 shrink-0">
            <span className="text-lg font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Better
            </span>
            <span className="text-lg font-bold tracking-tight" style={{ color: "var(--accent)" }}>
              NHCE
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3.5 py-1.5 rounded-lg text-[13px] font-medium hover-lift"
                  style={{
                    color: active ? "var(--accent)" : "var(--text-secondary)",
                    background: active ? "var(--accent-light)" : "transparent",
                  }}
                >
                  {link.label}
                </Link>
              );
            })}

            {admin && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors"
                style={{
                  color: pathname === "/admin" ? "var(--accent)" : "var(--text-secondary)",
                  background: pathname === "/admin" ? "var(--accent-light)" : "transparent",
                }}
              >
                <Shield size={12} />
                Admin
              </Link>
            )}
          </div>

          {/* Right controls */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={toggle}
              className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
              style={{ color: "var(--text-muted)" }}
              title={dark ? "Light mode" : "Dark mode"}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {loading ? (
              <div className="w-8 h-8 rounded-lg" style={{ background: "var(--bg-secondary)" }} />
            ) : user ? (
              <div className="flex items-center gap-2 ml-1">
                <img
                  src={user.photoURL || ""}
                  alt=""
                  className="w-7 h-7 rounded-full"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={logout}
                  className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
                  style={{ color: "var(--text-muted)" }}
                  title="Sign out"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="px-4 py-1.5 text-[13px] font-semibold rounded-lg btn-primary"
                style={{ background: "var(--cta)", color: "var(--cta-text)" }}
              >
                Sign in
              </button>
            )}
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-1">
            <button onClick={toggle} className="w-9 h-9 flex items-center justify-center rounded-lg" style={{ color: "var(--text-muted)" }}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="w-9 h-9 flex items-center justify-center rounded-lg" style={{ color: "var(--text-primary)" }} onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ background: "var(--bg-primary)", borderTop: "1px solid var(--border)" }} className="md:hidden">
          <div className="px-5 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium"
                style={{
                  color: pathname === link.href ? "var(--accent)" : "var(--text-secondary)",
                  background: pathname === link.href ? "var(--accent-light)" : "transparent",
                }}
              >
                {link.label}
              </Link>
            ))}
            {admin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium"
                style={{
                  color: pathname === "/admin" ? "var(--accent)" : "var(--text-secondary)",
                  background: pathname === "/admin" ? "var(--accent-light)" : "transparent",
                }}
              >
                <Shield size={13} />
                Admin
              </Link>
            )}
            <div className="pt-3 mt-2" style={{ borderTop: "1px solid var(--border)" }}>
              {user ? (
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg"
                  style={{ color: "var(--danger)" }}
                >
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => { signInWithGoogle(); setMenuOpen(false); }}
                  className="w-full px-3 py-2.5 text-sm font-semibold rounded-lg"
                  style={{ background: "var(--cta)", color: "var(--cta-text)" }}
                >
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
