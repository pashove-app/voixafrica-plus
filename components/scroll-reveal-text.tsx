"use client";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

function RevealWord({
  children,
  progress,
  start,
  end,
}: {
  children: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(progress, [start, end], [0.1, 1]);
  const y = useTransform(progress, [start, end], [20, 0]);

  return (
    <motion.span style={{ opacity, y }} className="inline-block">
      {children}
    </motion.span>
  );
}

export default function ScrollRevealText({ text }: { text: string }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "start 0.3"],
  });

  const words = text.split(" ");

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-20">
      <p
        ref={ref}
        className="text-3xl md:text-5xl lg:text-6xl font-bold text-white flex flex-wrap justify-center text-center gap-x-3 gap-y-2 leading-tight"
      >
        {words.map((word, i) => {
          const start = i / words.length;
          const end = start + 1 / words.length;

          return (
            <RevealWord
              key={`${word}-${i}`}
              progress={scrollYProgress}
              start={start}
              end={end}
            >
              {word}
            </RevealWord>
          );
        })}
      </p>
    </div>
  );
}
