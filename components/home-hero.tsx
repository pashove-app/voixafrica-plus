"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

export interface HeroSlide {
  image: string;
  kicker: string;
  title: string;
  accent: string;
  subtitle: string;
  href: string;
  cta: string;
}

interface HomeHeroProps {
  slides: HeroSlide[];
}

/**
 * Hero « pinné » : la scène reste fixe pendant que le défilement fait
 * défiler 5 visuels et 5 messages, avec fondu, parallaxe et profondeur 3D.
 */
export default function HomeHero({ slides }: HomeHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const index = Math.min(
      slides.length - 1,
      Math.max(0, Math.floor(value * slides.length)),
    );
    setActive((previous) => (previous === index ? previous : index));
  });

  return (
    <div
      ref={ref}
      className={
        reduceMotion ? "relative h-screen" : "relative h-[420vh] md:h-[520vh]"
      }
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <h1 className="sr-only">
          VoixAfrica+ — L&apos;Afrique en direct 24h/24
        </h1>

        {slides.map((slide, index) => (
          <HeroSlide
            key={slide.image}
            slide={slide}
            index={index}
            total={slides.length}
            progress={scrollYProgress}
            active={active}
            reduceMotion={Boolean(reduceMotion)}
          />
        ))}

        {/* Voiles de lisibilité */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#0B0B0C]/60 via-transparent to-[#0B0B0C]" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(11,11,12,0.7)_100%)]" />

        {/* Progression */}
        <div className="absolute inset-x-0 bottom-8 z-20 flex items-center justify-center gap-3">
          {slides.map((slide, index) => (
            <span
              key={slide.image}
              className={`h-1 rounded-full transition-all duration-500 ${
                index === active ? "w-10 bg-[#E84818]" : "w-4 bg-white/25"
              }`}
            />
          ))}
        </div>

        <div className="absolute bottom-8 right-6 z-20 hidden text-xs font-bold tracking-[0.35em] text-white/60 md:block">
          0{active + 1} / 0{slides.length}
        </div>

        <div className="absolute bottom-8 left-6 z-20 hidden items-center gap-3 md:flex">
          <span className="h-px w-10 bg-white/30" />
          <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-white/50">
            Défiler
          </span>
        </div>
      </div>
    </div>
  );
}

interface HeroSlideProps {
  slide: HeroSlide;
  index: number;
  total: number;
  progress: MotionValue<number>;
  active: number;
  reduceMotion: boolean;
}

function HeroSlide({
  slide,
  index,
  total,
  progress,
  active,
  reduceMotion,
}: HeroSlideProps) {
  const segment = 1 / total;
  const start = index * segment;
  const end = start + segment;
  const fade = segment * 0.22;

  const isLast = index === total - 1;
  const input =
    index === 0 ? [0, end - fade, end] : [start - fade, start, end - fade, end];
  const output =
    index === 0 ? [1, 1, 0] : isLast ? [0, 1, 1, 1] : [0, 1, 1, 0];

  const opacity = useTransform(progress, input, output);
  const imageScale = useTransform(progress, [start, end], [1.14, 1]);
  const imageY = useTransform(progress, [start, end], ["-2%", "4%"]);
  const textY = useTransform(progress, input, index === 0 ? [0, 0, -50] : [60, 0, 0, -50]);
  const textTilt = useTransform(progress, input, index === 0 ? [0, 0, -6] : [9, 0, 0, -6]);
  const veil = useTransform(progress, [start, end], [0.55, 0.35]);

  return (
    <motion.div
      className="absolute inset-0"
      style={{
        ...(reduceMotion ? { opacity: index === 0 ? 1 : 0 } : { opacity }),
        pointerEvents: index === active ? "auto" : "none",
      }}
      aria-hidden={index !== active}
      inert={index !== active}
    >
      <motion.img
        src={slide.image}
        alt=""
        loading={index === 0 ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={
          reduceMotion
            ? undefined
            : { scale: imageScale, y: imageY, transformOrigin: "center" }
        }
      />
      <motion.div
        className="absolute inset-0 bg-[#0B0B0C]"
        style={reduceMotion ? { opacity: 0.45 } : { opacity: veil }}
      />

      <div className="relative z-10 flex h-full items-center justify-center px-6 pt-16">
        <motion.div
          className="w-full max-w-5xl text-center"
          style={
            reduceMotion
              ? undefined
              : {
                  y: textY,
                  rotateX: textTilt,
                  transformPerspective: 1200,
                  transformStyle: "preserve-3d",
                }
          }
        >
          <p className="mb-5 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#F2A007] backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E84818]" />
            {slide.kicker}
          </p>

          <h2 className="text-5xl font-extrabold leading-[0.98] tracking-tight text-white md:text-8xl">
            {slide.title}
            <br />
            <span className="text-[#E84818]">{slide.accent}</span>
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-gray-300 md:text-xl">
            {slide.subtitle}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={slide.href}
              className="rounded-full bg-[#E84818] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#E84818]/25 transition-transform hover:scale-[1.03] hover:bg-[#C93B12]"
            >
              {slide.cta}
            </Link>
            <Link
              href="/a-propos"
              className="rounded-full border border-white/20 px-8 py-4 text-sm font-medium text-white/90 transition-colors hover:border-[#F2A007] hover:text-white"
            >
              Découvrir VoixAfrica+
            </Link>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
