"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Barlow_Condensed } from "next/font/google";
import { Product } from "@/types";

// Closest open match to Nike's Futura Condensed Extra Bold headline
const headline = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["800"],
  display: "swap",
});

// Swap for your own full-bleed photo (landscape works best)
const HERO_IMAGE = "https://unsplash.com/photos/WdJkXFQ4VHY/download?w=1600";

const pill =
  "inline-flex h-10 items-center rounded-full px-6 text-base font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

export function VideoShowcase() {
  const [blazers, setBlazers] = useState<string[]>([]);

  useEffect(() => {
    async function loadBlazers() {
      try {
        const response = await fetch("/api/products");
        const data = await response.json();
        if (data.success) {
          // Extract all matching blazers from all products into a single flat array
          const allBlazers = data.data.flatMap(
            (product: Product) => product.Matching_Blazers || [],
          );
          setBlazers(allBlazers);
        }
      } catch (err) {
        console.error("Failed to load blazers:", err);
      }
    }

    loadBlazers();
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const rail = document.getElementById("blazers-rail-track");
    if (rail) {
      rail.scrollBy({
        left: dir * rail.clientWidth * 0.8,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      className="bg-white font-sans text-black"
      aria-labelledby="vs-heading"
    >
      {/* Hero */}
      <div className="relative flex min-h-[90vh] items-end overflow-hidden bg-neutral-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* keeps the white headline legible on any photo */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <div className="relative z-10 w-full px-4 pb-12 text-white sm:px-12">
          <h2
            id="vs-heading"
            className={`${headline.className} text-[clamp(4rem,15vw,13rem)] font-extrabold uppercase leading-[0.85] tracking-tight`}
          >
            Experience
            <br />
            Supreme
            <br />
            Collections
          </h2>
          <p className="mt-6 max-w-md text-base">
            Watch how our products change the way people walk, celebrate and
            express themselves.
          </p>
          <div className="mt-6 flex gap-2">
            <a
              href="#blazers-rail"
              className={`${pill} bg-white text-black hover:bg-neutral-300 focus-visible:outline-white`}
            >
              View Matches
            </a>
            <a
              href="/products"
              className={`${pill} bg-black text-white hover:bg-neutral-700 focus-visible:outline-white`}
            >
              Shop
            </a>
          </div>
        </div>
      </div>

      {/* Blazers Rail */}
      <div id="blazers-rail" className="py-12">
        <div className="mb-4 flex items-center justify-between px-4 sm:px-12">
          <h3 className="text-2xl font-medium">Matching Blazers</h3>
          {/* Arrows show on all sizes: swiping on an iframe scrolls the embed, not the rail */}
          <div className="flex gap-2">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                onClick={() => scrollBy(dir)}
                aria-label={dir === -1 ? "Previous blazers" : "Next blazers"}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 transition-colors hover:bg-neutral-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                {dir === -1 ? (
                  <ChevronLeft className="h-6 w-6" />
                ) : (
                  <ChevronRight className="h-6 w-6" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div
          id="blazers-rail-track"
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] motion-reduce:scroll-auto sm:px-12 [&::-webkit-scrollbar]:hidden"
        >
          {blazers.length > 0 ? (
            // Duplicate the array to create a seamless loop effect
            [...blazers, ...blazers].map((url, index) => (
              <motion.div
                key={index}
                className="relative h-[400px] w-[300px] shrink-0 snap-start overflow-hidden bg-neutral-200"
                animate={{ x: ["0%", "-50%"] }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Matching blazer ${(index % blazers.length) + 1}`}
                  className="h-full w-full object-cover"
                />
              </motion.div>
            ))
          ) : (
            <div className="w-full py-16 text-center text-neutral-500">
              No matching blazers found.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
