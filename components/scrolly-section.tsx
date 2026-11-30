// components/scrolly-section.tsx
"use client";

import { motion } from "framer-motion";
import GlassCard from "./glass-card";

interface ScrollySectionProps {
  imageSrc: string;
  title: string;
  subtitle: string;
  description: string;
  reverse?: boolean; // Pour alterner la position de la carte
}

export default function ScrollySection({ imageSrc, title, subtitle, description, reverse = false }: ScrollySectionProps) {
  return (
    <section className="relative min-h-screen w-full flex items-center justify-center py-20 overflow-hidden">
      {/* Image de fond */}
      <div className="absolute inset-0 z-0">
        <img src={imageSrc} alt={title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/70" />
      </div>

      {/* Carte de contenu */}
      <div className={`relative z-10 w-full max-w-6xl px-6 flex ${reverse ? 'justify-end' : 'justify-start'}`}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <GlassCard>
            <p className="text-[#F2A007] font-bold uppercase tracking-widest text-sm mb-2">
              {subtitle}
            </p>
            <h2 className="text-4xl font-bold text-white mb-4">{title}</h2>
            <p className="text-gray-300 leading-relaxed">{description}</p>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  );
}