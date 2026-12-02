import type { CSSProperties, ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
}

/**
 * Apparition douce au chargement, en CSS pur : le contenu reste visible même
 * si l'hydratation JavaScript est retardée (mobile, réseau lent).
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: RevealProps) {
  const style = {
    animationDelay: `${delay}s`,
    "--va-reveal-y": `${y}px`,
  } as CSSProperties;

  return (
    <div className={`${className ?? ""} va-fade-up`} style={style}>
      {children}
    </div>
  );
}
