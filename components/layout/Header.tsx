"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandWordmark } from "@/components/ui/BrandWordmark";
import { testLoginEnabled } from "@/lib/api/environment";
import { useTestViewer } from "@/lib/test-viewer";
import { Modal } from "@/components/ui/Modal";

const links = [
  ["Home", "/"],
  ["Explore", "/explore"],
  ["Movies", "/movies"],
  ["Series", "/series"],
  ["Coming soon", "/premieres"],
];
export function Brand() {
  return (
    <span className="brand"><BrandWordmark/></span>
  );
}
export function Header({ onSignIn, showSkipLink = true }: { onSignIn?: () => void; showSkipLink?: boolean }) {
  const viewer = useTestViewer();
  const showLogin = testLoginEnabled || Boolean(process.env.NEXT_PUBLIC_API_URL || onSignIn) || process.env.NEXT_PUBLIC_USE_MOCKS === "1";
  const signedIn = viewer === "watching" || viewer === "choosing";
  const accountHref = viewer === "watching" ? "/browse" : signedIn ? "/profiles" : "/login";
  const accountLabel = viewer === "watching" ? "Open app" : signedIn ? "My profile" : "Sign in";
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <>
      {showSkipLink && <a className="skip-link" href="#main">Skip to content</a>}
      <header className={`header ${scrolled ? "is-scrolled" : ""}`}>
        <Link href="/" aria-label="Flurzi Cinema home">
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <Link
              key={label}
              href={href}
              aria-current={(href === "/" ? pathname === "/" : pathname.startsWith(href)) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className={showLogin ? "header-watchlist" : "button button-small"} href={viewer === "watching" ? "/browse/my-cinema" : "/explore?saved=1#catalog"}>My watchlist</Link>
          {showLogin && (onSignIn ? <button className="button button-small" onClick={onSignIn}>Sign in</button>
            : <Link className="button button-small" href={accountHref}>{accountLabel}</Link>)}
          <button
            className="menu-toggle"
            onClick={() => setMenu(true)}
            aria-expanded={menu}
            aria-label="Open navigation"
          >
            <span />
            <span />
          </button>
        </div>
      </header>
      {menu && (
        <Modal title="Navigation" onClose={() => setMenu(false)}>
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {links.map(([label, href]) => (
              <Link key={label} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setMenu(false)}>
                {label}
              </Link>
            ))}
            <Link href="/catalogue" onClick={() => setMenu(false)}>Movie guide</Link>
            <Link href="/cinema-reel" onClick={() => setMenu(false)}>Cinema Reel</Link>
            <Link href={viewer === "watching" ? "/browse/my-cinema" : "/explore?saved=1#catalog"} onClick={() => setMenu(false)}>My watchlist</Link>
            {showLogin && (onSignIn ? <button onClick={() => { setMenu(false); onSignIn(); }}>Sign in</button>
              : <Link href={accountHref} onClick={() => setMenu(false)}>{accountLabel}</Link>)}
            {showLogin && !testLoginEnabled && <Link href="/signup" onClick={() => setMenu(false)}>Create account</Link>}
          </nav>
        </Modal>
      )}
    </>
  );
}
