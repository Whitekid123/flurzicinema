"use client";

import { useState } from "react";
import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { leadArtwork, useDemoArtwork, type ArtworkSurface } from "@/lib/demo-artwork";

type Slide = { id: string; title: string; src: string; href: string };

export function EntryCatalogArtwork({ artwork, candidates, demo, surface }: { artwork: Slide[]; candidates: Slide[]; demo: boolean; surface?: ArtworkSurface }) {
  const [selected, setSelected] = useState<string>();
  const preferences = useDemoArtwork();
  const slides = demo && surface ? leadArtwork(artwork, candidates, preferences[surface]) : artwork;
  const slide = slides.find(item => item.id === selected) ?? slides[0];
  return (
    <div className="auth-catalog-art">
      <div className="auth-catalog-frame" key={slide.id} aria-hidden="true">
        <Artwork
          src={slide.src}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 50vw"
          loading="eager"
        />
        <div className="auth-cinema-shade" />
      </div>
      <div className="auth-catalog-controls">
        <div aria-live="polite" className="auth-catalog-credit">
          {demo && <span className="auth-catalog-label">Demo artwork</span>}
          <Link href={slide.href}>{slide.title}</Link>
        </div>
        {slides.length > 1 && (
          <div className="auth-catalog-picker" aria-label="Choose featured artwork" role="group">
            {slides.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item.id)}
                aria-label={item.title}
                aria-pressed={slide.id === item.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
