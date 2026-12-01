"use client";

import { BookOpen, FileText, LayoutDashboard, LogOut, Menu, PanelTop, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navigation = [
  { href: "/staff", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/staff/pages", label: "Pages", icon: FileText },
  { href: "/staff/blog", label: "Blog posts", icon: BookOpen },
  { href: "/staff/menus", label: "Navigation menus", icon: PanelTop },
];

export function StaffShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [name, setName] = useState("Domus staff");
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then(async (response) => {
        const data = await response.json();
        if (response.ok && data.user?.role === "CLIENT") {
          router.replace("/account");
          return;
        }
        if (response.ok && data.user?.role === "AGENT") {
          router.replace("/agent");
          return;
        }
        if (!response.ok || !["STAFF", "ADMIN"].includes(data.user?.role)) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }
        if (active) {
          const fullName = [data.user.first_name, data.user.last_name].filter(Boolean).join(" ");
          setName(fullName || "Domus staff");
          setAuthorized(true);
        }
      })
      .catch(() => { if (active) setError("We couldn't connect to your account. Please try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pathname, router]);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }

  if (loading) return <main className="account-loading"><span className="loading-indicator" />Loading staff workspace…</main>;
  if (error) return <main className="account-loading account-load-error"><p>{error}</p><button type="button" onClick={() => window.location.reload()}>Try again</button></main>;
  if (!authorized) return null;

  return (
    <div className="account-app staff-app">
      <a className="skip-link" href="#account-main">Skip to content</a>
      <header className="account-topbar">
        <Link href="/" className="brand account-brand" aria-label="Domus home"><span className="brand-mark" /><span>DOMUS</span></Link>
        <div className="account-topbar-actions">
          <Link href="/" className="browse-link">View website</Link>
          <div className="account-user"><span className="user-avatar">{name.slice(0, 1).toUpperCase()}</span><span className="account-user-name">{name}</span></div>
          <button ref={menuButtonRef} type="button" className="account-menu-toggle" aria-label={menuOpen ? "Close staff navigation" : "Open staff navigation"} aria-expanded={menuOpen} aria-controls="workspace-navigation" onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>
      <div className="account-layout">
        <aside
          id="workspace-navigation"
          className={`account-sidebar${menuOpen ? " account-sidebar-open" : ""}`}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setMenuOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
        >
          <div className="sidebar-intro"><span>CONTENT WORKSPACE</span><strong>Domus Studio</strong></div>
          <nav aria-label="Staff workspace navigation">
            {navigation.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              return <Link key={href} href={href} className={active ? "account-nav-link active" : "account-nav-link"} onClick={() => setMenuOpen(false)}><Icon size={18} /><span>{label}</span></Link>;
            })}
          </nav>
          <div className="sidebar-bottom">
            <button type="button" className="account-nav-link sidebar-logout" onClick={signOut}><LogOut size={18} /><span>Sign out</span></button>
            <p>DOMUS CONTENT STUDIO<br />Manage the words that shape Domus.</p>
          </div>
        </aside>
        <main id="account-main" tabIndex={-1} className="account-main"><div className="account-content">{children}</div></main>
      </div>
    </div>
  );
}
