"use client";

import { useState } from "react";

/**
 * Single source of truth for every photo on the site.
 * These are free-to-use Unsplash photos (men in sharp suits and ties, tie displays).
 * To use your own product shots later, change ONLY this file.
 * Any photo that fails to load falls back to a deep navy tone, never a broken icon.
 */
export const unsplash = (id: string, w = 1600) =>
  `https://unsplash.com/photos/${id}/download?w=${w}`;

export const PHOTOS = {
  silkDisplay: {
    src: unsplash("-6haRt0Ntyc"),
    alt: "A table displaying folded silk ties",
  },
  brownSuit: {
    src: unsplash("yEwsZOXmgFE"),
    alt: "Man in a brown suit with a black tie",
  },
  blueBow: {
    src: unsplash("hIrBFM1t-9c"),
    alt: "Man in a suit with a blue silk bow tie",
  },
  loosen: {
    src: unsplash("WdJkXFQ4VHY"),
    alt: "Man in a black suit adjusting his tie",
  },
  blackWhite: {
    src: "https://plus.unsplash.com/premium_photo-1672907030834-d04f7f990528?fm=jpg&q=60&w=1600&auto=format&fit=crop&ixlib=rb-4.1.0",
    alt: "Man in a sharp black tie and white shirt",
  },

  bowSuit: {
    src: unsplash("96VQupIXIlI"),
    alt: "Man wearing a tailored suit and bow tie",
  },
  redSuit: {
    src: unsplash("-SA-o6m4EAY"),
    alt: "Man in a red suit with a bow tie",
  },
  shopWindow: {
    src: unsplash("iWTL3jdt5KE"),
    alt: "Boutique window with ties on display",
  },
} as const;

export type PhotoData = { src: string; alt: string };

export function Photo({
  photo,
  position = "50% 40%",
  priority = false,
  className = "",
}: {
  photo: PhotoData;
  position?: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#1b2a44] to-[#0a1019]">
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          style={{ objectPosition: position }}
          className={`h-full w-full object-cover ${className}`}
        />
      )}
    </div>
  );
}
