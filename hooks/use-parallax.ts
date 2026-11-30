import { useScroll, useTransform, useSpring } from 'framer-motion';
import { useRef } from 'react';

export function useParallax(distance: number = 100) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // useSpring rend le mouvement fluide (pas saccadé)
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [distance, -distance]), {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return { ref, y };
}