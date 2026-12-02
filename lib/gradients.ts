export interface GradientPreset {
  key: string;
  label: string;
  overlay: string;
  accent: string;
  background: string;
}

/** dégradés statiques : les classes doivent rester littérales pour Tailwind. */
export const GRADIENTS: GradientPreset[] = [
  {
    key: "brand",
    label: "Rouge VoixAfrica",
    overlay: "from-[#E84818]/95 via-[#7A1F09]/55 to-transparent",
    accent: "bg-[#E84818] text-white",
    background:
      "from-[#E84818] via-[#7A1F09] to-[#0B0B0C]",
  },
  {
    key: "amber",
    label: "Ambre",
    overlay: "from-[#F2A007]/90 via-[#5C3A00]/55 to-transparent",
    accent: "bg-[#F2A007] text-black",
    background: "from-[#F2A007] via-[#7A4E00] to-[#0B0B0C]",
  },
  {
    key: "emerald",
    label: "Émeraude",
    overlay: "from-[#0E7A5F]/90 via-[#073B2E]/55 to-transparent",
    accent: "bg-emerald-400 text-black",
    background: "from-[#0E7A5F] via-[#073B2E] to-[#0B0B0C]",
  },
  {
    key: "ocean",
    label: "Océan",
    overlay: "from-[#0E4C7A]/95 via-[#062A44]/55 to-transparent",
    accent: "bg-sky-400 text-black",
    background: "from-[#0E4C7A] via-[#062A44] to-[#0B0B0C]",
  },
  {
    key: "violet",
    label: "Violet",
    overlay: "from-[#5B21B6]/90 via-[#2E1065]/55 to-transparent",
    accent: "bg-violet-400 text-black",
    background: "from-[#5B21B6] via-[#2E1065] to-[#0B0B0C]",
  },
  {
    key: "charcoal",
    label: "Charbon",
    overlay: "from-[#0B0B0C]/95 via-[#0B0B0C]/55 to-transparent",
    accent: "bg-white text-black",
    background: "from-[#1A1A1A] via-[#0B0B0C] to-[#0B0B0C]",
  },
];

export function gradientByKey(key: string | undefined): GradientPreset {
  return GRADIENTS.find((gradient) => gradient.key === key) ?? GRADIENTS[0];
}
