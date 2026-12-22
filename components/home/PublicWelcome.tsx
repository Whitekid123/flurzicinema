"use client";

import {useEffect, useRef} from "react";
import Image from "next/image";
import Link from "next/link";
import {Artwork} from "@/components/ui/Artwork";
import {titleHref} from "@/data/catalog";
import type {PublicTitle} from "@/types/public";

const introKey = "flurzi-welcome-intro";

export function PublicWelcome({title, showCatalog=false}: {title?: PublicTitle; showCatalog?: boolean}) {
  const welcome = useRef<HTMLElement>(null);
  const titleLabel = title?.format === "Series" ? "View series details" : "View film details";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    try {
      if (window.sessionStorage.getItem(introKey)) return;
      window.sessionStorage.setItem(introKey, "seen");
    } catch {
      // The welcome remains visible when session storage is unavailable.
      return;
    }

    welcome.current?.setAttribute("data-welcome-intro", "true");
  }, []);

  return (
    <section className="public-welcome" ref={welcome} aria-labelledby="public-welcome-title">
      <div className="public-welcome-panel">
        <Image
          className="public-welcome-lockup"
          src="/brand/flurzi-cinema-official.jpg"
          alt="Flurzi Cinema"
          width={192}
          height={192}
          unoptimized
        />
        <div className="public-welcome-copy">
          <h1 id="public-welcome-title">
            <span>Every story has</span>
            <strong>a front row.</strong>
          </h1>
          <p>Explore films and series, discover new stories, and find your next favourite.</p>
          <div className="public-welcome-actions">
            <Link className="public-handover-button is-primary" href="/signup">Get started</Link>
            <Link className="public-handover-button" href="/sign-in">Sign in</Link>
          </div>
        </div>
        <nav className="public-welcome-help" aria-label="Guest information">
          <Link href="/legal/terms">Terms of use</Link>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/help">Help</Link>
          <a href={showCatalog ? "#catalogue" : "/explore"}>Explore the collection <span aria-hidden="true">↓</span></a>
        </nav>
      </div>
      <div className="public-welcome-media" data-has-art={Boolean(title)}>
        {title && <Artwork
          src={title.backdrop || title.poster}
          alt=""
          fill
          priority
          sizes="(max-width: 767px) 100vw, 61vw"
          className="public-welcome-art"
        />}
        <Link className="public-handover-button public-welcome-top-signin" href="/sign-in">Sign in</Link>
        {title && <Link className="public-welcome-film" href={titleHref(title)} aria-label={titleLabel + ": " + title.title}>
          <span><span className="public-welcome-film-label">{titleLabel}</span><strong>{title.title}</strong></span>
          <span aria-hidden="true">→</span>
        </Link>}
      </div>
    </section>
  );
}
