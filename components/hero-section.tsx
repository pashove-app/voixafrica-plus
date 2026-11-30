// components/hero-section.tsx
"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import GlassCard from "./glass-card";

export default function HeroSection() {
  const ref = useRef(null);
  // On lie la progression du scroll à cette section
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // L'image de fond se déplace plus lentement (parallaxe)
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden flex items-center justify-center">
      {/* Image de fond avec parallaxe */}
      <motion.div
        style={{ y: backgroundY }}
        className="absolute inset-0 z-0"
      >
        <img
          src="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=2000"
          alt="Paysage africain"
          className="w-full h-[120%] object-cover" // 120% pour compenser le mouvement
        />
        {/* Overlay sombre pour la lisibilité */}
        <div className="absolute inset-0 bg-black/60" />
      </motion.div>

      {/* Contenu (Carte en verre) */}
      <div className="relative z-10 w-full max-w-6xl px-6 flex justify-start">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        >
          <GlassCard className="max-w-lg">
            <p className="text-[#F2A007] font-bold uppercase tracking-widest text-sm mb-4">
              Le QG de l&apos;information panafricaine
            </p>
            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
              L&apos;Afrique en direct <span className="text-[#E84818]">24h/24</span>
            </h1>
            <p className="text-lg text-gray-300 mb-8">
              La voix qui vous informe, vous inspire et vous propulse. Plongez au cœur des récits du continent.
            </p>
            <div className="flex gap-4">
               <button className="bg-[#E84818] text-white px-6 py-3 rounded-full font-bold hover:bg-[#C93B12] transition-colors">
                 Lire les actualités
               </button>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  );
}