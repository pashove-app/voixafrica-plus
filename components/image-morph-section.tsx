"use client";
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useRef } from 'react';
import GlassCard from './glass-card';

interface SectionProps {
  image: string;
  title: string;
  subtitle: string;
  description: string
  href?: string;
  cta?: string;
  reverse?: boolean;
}

export default function ImmersiveSection({ image, title, subtitle, description, href, cta = "En savoir plus", reverse = false }: SectionProps) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // Parallaxe pour l'image (Desktop)
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  return (
    <section ref={ref} className="relative min-h-screen w-full flex items-center justify-center py-20 overflow-hidden">
      
      {/* Image de fond avec Parallaxe */}
      <motion.div style={{ y: backgroundY }} className="absolute inset-0 z-0 h-[120%] -top-[10%]">
        <img src={image} alt={title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/60" /> {/* Filtre sombre */}
      </motion.div>

      {/* Conteneur du contenu */}
      <div className={`relative z-10 w-full max-w-7xl px-6 flex flex-col md:flex-row ${reverse ? 'md:justify-end' : 'md:justify-start'}`}>
        
        {/* Carte en verre (Glassmorphism) avec animation d'apparition */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }} // Animation d'apparition sur MOBILE et DESKTOP
          viewport={{ once: true, amount: 0.3 }} // Déclenche quand 30% de la carte est visible
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full md:w-[450px]"
        >
          <GlassCard className="p-8 md:p-10">
            <p className="text-[#F2A007] font-bold uppercase tracking-widest text-sm mb-3">
              {subtitle}
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
              {title}
            </h2>
            <p className="text-gray-300 text-base md:text-lg leading-relaxed">
              {description}
            </p>
            {href ? (
              <Link
                href={href}
                className="mt-6 inline-block bg-[#E84818] hover:bg-[#C93B12] text-white px-6 py-3 rounded-full font-bold transition-all"
              >
                {cta}
              </Link>
            ) : (
              <button className="mt-6 bg-[#E84818] hover:bg-[#C93B12] text-white px-6 py-3 rounded-full font-bold transition-all">
                {cta}
              </button>
            )}
          </GlassCard>
        </motion.div>

      </div>
    </section>
  );
}