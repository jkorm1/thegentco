"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PHOTOS, Photo, type PhotoData } from "./images";

interface Slide {
  photo: PhotoData;
  position?: string;
  label: string;
  title: string;
  cta: string;
}

const LEFT_SLIDES: Slide[] = [
  {
    photo: PHOTOS.loosen,
    label: "The boardroom edit",
    title: "Command the room",
    cta: "Shop work ties",
  },
  {
    photo: PHOTOS.blackWhite,
    label: "Black tie",
    title: "Sharp after dark",
    cta: "Shop formal ties",
  },
  {
    photo: PHOTOS.brownSuit,
    label: "New in",
    title: "Texture and depth",
    cta: "Shop new arrivals",
  },
];

const RIGHT_SLIDES: Slide[] = [
  {
    photo: PHOTOS.blueBow,
    label: "Wedding season",
    title: "Made for the aisle",
    cta: "Shop wedding ties",
  },
  {
    photo: PHOTOS.silkDisplay,
    label: "Silk collection",
    title: "Every weave, in silk",
    cta: "Shop silk ties",
  },
  {
    photo: PHOTOS.redSuit,
    label: "Statement pieces",
    title: "Wear the colour",
    cta: "Shop bold ties",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const DISPLAY = "'Bodoni Moda', Georgia, serif";

const scrollToShowcase = () =>
  document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" });

function Panel({ slides, interval }: { slides: Slide[]; interval: number }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setTimeout(
      () => setIndex((i) => (i + 1) % slides.length),
      interval,
    );
    return () => clearTimeout(t);
  }, [index, interval, slides.length]);

  const slide = slides[index];

  return (
    <div className="relative h-[75vh] min-h-[460px] overflow-hidden bg-[#0c1522] md:h-[92vh]">
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.title}
          initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: EASE }}
          className="absolute inset-0"
        >
          <Photo photo={slide.photo} position={slide.position} />
        </motion.div>
      </AnimatePresence>

      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 p-6 pb-14 sm:p-10 sm:pb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.title}
            initial={{ opacity: 0, y: reduce ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="mb-2 text-sm font-medium text-[#c9a45c]">
              {slide.label}
            </p>
            <h3
              style={{ fontFamily: DISPLAY }}
              className="max-w-md text-4xl font-medium leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              {slide.title}
            </h3>
            <button
              onClick={scrollToShowcase}
              className="mt-6 rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#c9a45c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {slide.cta}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute inset-x-6 bottom-6 flex gap-2 sm:inset-x-10">
        {slides.map((s, i) => (
          <button
            key={s.title}
            onClick={() => setIndex(i)}
            aria-label={`Show slide ${i + 1}: ${s.title}`}
            aria-current={i === index}
            className="flex-1 py-2"
          >
            <span className="relative block h-[3px] bg-white/30">
              <span
                className={`absolute inset-y-0 left-0 bg-[#c9a45c] transition-all duration-500 ${
                  i === index ? "w-full" : "w-0"
                }`}
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FeaturedCollection() {
  return (
    <section aria-labelledby="featured-heading" className="bg-black">
      <h2 id="featured-heading" className="sr-only">
        The Gent Co. featured tie collections
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2">
        <Panel slides={LEFT_SLIDES} interval={5000} />
        <Panel slides={RIGHT_SLIDES} interval={5800} />
      </div>
    </section>
  );
}
