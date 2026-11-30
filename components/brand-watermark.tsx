import {
  BRAND_MARK_HEIGHT,
  BRAND_MARK_PATHS,
  BRAND_MARK_STROKE,
  BRAND_MARK_WIDTH,
} from "@/lib/brand-mark";

interface BrandWatermarkProps {
  className?: string;
  opacity?: number;
}

/** Marque VoixAfrica+ en filigrane, comme illustration de fond. */
export default function BrandWatermark({
  className = "",
  opacity = 0.1,
}: BrandWatermarkProps) {
  return (
    <svg
      viewBox={`0 0 ${BRAND_MARK_WIDTH} ${BRAND_MARK_HEIGHT}`}
      aria-hidden="true"
      fill="none"
      className={className}
      style={{ opacity }}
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
  );
}
