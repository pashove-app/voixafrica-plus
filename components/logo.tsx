import {
  BRAND_MARK_HEIGHT,
  BRAND_MARK_PATHS,
  BRAND_MARK_STROKE,
  BRAND_MARK_WIDTH,
} from "@/lib/brand-mark";

interface LogoProps {
  /** Hauteur de la marque Afrique, en pixels. */
  size?: number;
  variant?: "dark" | "light";
  className?: string;
}

/**
 * Logo VoixAfrica+ codé : marque vectorielle (barres reconstruites depuis
 * le logo officiel) + wordmark typographique.
 */
export default function Logo({
  size = 32,
  variant = "dark",
  className = "",
}: LogoProps) {
  const wordColor = variant === "dark" ? "text-[#F5F1E8]" : "text-[#0B0B0C]";
  const width = Math.round((BRAND_MARK_WIDTH / BRAND_MARK_HEIGHT) * size);

  return (
    <span className={`inline-flex items-center ${className}`}>
      <svg
        viewBox={`0 0 ${BRAND_MARK_WIDTH} ${BRAND_MARK_HEIGHT}`}
        width={width}
        height={size}
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <g
          stroke="#E84818"
          strokeWidth={BRAND_MARK_STROKE}
          strokeLinecap="round"
        >
          {BRAND_MARK_PATHS.map((path, index) => (
            <path key={index} d={path} />
          ))}
        </g>
      </svg>

      <span
        className={`font-extrabold leading-none tracking-[-0.05em] ${wordColor}`}
        style={{ fontSize: size * 0.54, marginLeft: size * 0.12 }}
      >
        VoixAfrica<span className="text-[#E84818]">+</span>
      </span>
    </span>
  );
}
