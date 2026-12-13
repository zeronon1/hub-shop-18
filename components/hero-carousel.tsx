"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FeatureBar } from "@/components/feature-bar";

type Slide = { id: string; image: string; alt: string };
type Feature = { image: string; title: string; text: string };

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {dir === "left" ? (
        <path d="M14.5 5.5 8 12l6.5 6.5" />
      ) : (
        <path d="M9.5 5.5 16 12l-6.5 6.5" />
      )}
    </svg>
  );
}

export function HeroCarousel({ slides, features }: { slides: Slide[]; features: Feature[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef(0);
  const tracking = useRef(false);
  const count = slides.length;

  const go = (next: number) => {
    if (count === 0) return;
    setIndex((next + count) % count);
  };

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches || paused || count === 0) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) {
    return features.length > 0 ? (
      <div className="px-3 pt-6 sm:px-5">
        <FeatureBar features={features} />
      </div>
    ) : null;
  }

  const current = slides[index] ?? slides[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="แบนเนอร์หน้าแรก"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        }
      }}
      onPointerDown={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("button, a, input")) return;
        tracking.current = true;
        startX.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (!tracking.current) return;
        tracking.current = false;
        const delta = event.clientX - startX.current;
        if (delta > 48) go(index - 1);
        if (delta < -48) go(index + 1);
      }}
    >
      <div className="relative aspect-[2171/724] w-full overflow-hidden">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-500 ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              aria-hidden={!active}
            >
              <Image
                src={slide.image}
                alt={active ? slide.alt : ""}
                fill
                priority={slideIndex === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          );
        })}

        <h1 className="sr-only">{slides[0]?.alt}</h1>
        <p className="sr-only" aria-live="polite">
          สไลด์ {index + 1} จาก {count}: {current.alt}
        </p>

        <button
          type="button"
          aria-label="สไลด์ก่อนหน้า"
          onClick={() => go(index - 1)}
          className="absolute left-1.5 top-1/2 z-40 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/70 text-white backdrop-blur-sm sm:left-4 sm:h-11 sm:w-11"
        >
          <Chevron dir="left" />
        </button>
        <button
          type="button"
          aria-label="สไลด์ถัดไป"
          onClick={() => go(index + 1)}
          className="absolute right-1.5 top-1/2 z-40 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/70 text-white backdrop-blur-sm sm:right-4 sm:h-11 sm:w-11"
        >
          <Chevron dir="right" />
        </button>

        {count > 1 ? (
          <div className="absolute bottom-8 left-0 right-0 z-30 flex items-center justify-center gap-2 sm:bottom-14 lg:bottom-20">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`ไปสไลด์ ${slideIndex + 1}`}
                aria-current={slideIndex === index ? "true" : undefined}
                onClick={() => setIndex(slideIndex)}
                className={`h-2 rounded-full transition-all ${
                  slideIndex === index ? "w-6 bg-ember" : "w-2 bg-white/45"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative z-20 -mt-5 px-3 sm:-mt-8 sm:px-5 lg:-mt-11">
        <FeatureBar features={features} />
      </div>
    </section>
  );
}
