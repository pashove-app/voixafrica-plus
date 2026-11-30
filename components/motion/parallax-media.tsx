"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";

interface ParallaxMediaProps {
  children: ReactNode;
  className?: string;
  /** Déplacement vertical en pixels sur toute la traversée de l'écran. */
  distance?: number;
}

/** Conteneur d'image avec parallaxe et léger zoom au défilement. */
export default function ParallaxMedia({
  children,
  className = "",
  distance = 60,
}: ParallaxMediaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, distance]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const reduceMotion = useReducedMotion();

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={reduceMotion ? undefined : { y, scale }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
