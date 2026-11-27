"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PHOTOS, Photo } from "./images";

interface HeroProps {
  onOrderClick: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const DISPLAY = "'Bodoni Moda', 'Playfair Display', Georgia, serif";
const BODY = "'Instrument Sans', system-ui, sans-serif";

export function Hero({ onOrderClick }: HeroProps) {
  const reduce = useReducedMotion();

  const scrollToShowcase = () =>
    document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="hero"
      className="relative isolate overflow-hidden bg-[#0a121d] text-[#f4eee1]"
      style={{ fontFamily: BODY }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,700&family=Instrument+Sans:wght@400;500;600&display=swap');`}</style>

      {/* Photo: top on mobile, right ~58% on desktop */}
      <motion.div
        initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: EASE }}
        className="absolute inset-x-0 top-0 -z-10 h-[62svh] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[58%]"
      >
        <Photo photo={PHOTOS.loosen} position="50% 28%" priority />
      </motion.div>

      {/* Shadow from the photo: fades into navy on the left (desktop) and bottom (mobile) */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0a121d]/40 via-[#0a121d]/70 to-[#0a121d] lg:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, #0a121d 0%, #0a121d 38%, rgba(10,18,29,0.82) 52%, rgba(10,18,29,0.35) 70%, rgba(10,18,29,0.10) 100%), linear-gradient(0deg, rgba(10,18,29,0.55) 0%, transparent 35%)",
        }}
      />

      <div className="mx-auto flex min-h-[100svh] max-w-7xl items-end px-5 pb-14 pt-[44svh] sm:px-8 lg:items-center lg:px-10 lg:pb-0 lg:pt-24">
        <div className="max-w-xl">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-5 text-sm font-medium text-[#c9a45c]"
          >
            The Gent Co. silk ties
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.3 }}
            style={{ fontFamily: DISPLAY }}
            className="text-[2.75rem] font-medium leading-[1.02] tracking-tight sm:text-6xl xl:text-[5.25rem]"
          >
            The tie they
            <br />
            remember you by.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.6 }}
            className="mt-6 max-w-md text-lg leading-relaxed text-[#f4eee1]/80"
          >
            Rich silk, sharp weaves and colours that hold their own in the
            boardroom, at the altar and everywhere in between.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <button
              onClick={scrollToShowcase}
              className="h-12 rounded-full bg-[#c9a45c] px-8 text-base font-semibold text-[#0a121d] transition-colors hover:bg-[#dcb972] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4eee1]"
            >
              Shop ties
            </button>
            <button
              onClick={onOrderClick}
              className="h-12 rounded-full border border-[#f4eee1]/40 px-8 text-base font-medium text-[#f4eee1] transition-colors hover:bg-[#f4eee1]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4eee1]"
            >
              Place an order
            </button>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 1 }}
            className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#f4eee1]/65"
          >
            <li>Premium silk</li>
            <li>Hand finished</li>
            <li>Gift ready</li>
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
