"use client";

import { useState } from "react";
import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";

type Slide = { id: string; title: string; src: string; href: string };

export function EntryCatalogArtwork({ artwork, demo }: { artwork: Slide[]; demo: boolean }) {
  const [selected, setSelected] = useState(0);
  const slide = artwork[selected];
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
        {artwork.length > 1 && (
          <div className="auth-catalog-picker" aria-label="Choose featured artwork" role="group">
            {artwork.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(index)}
                aria-label={item.title}
                aria-pressed={selected === index}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
