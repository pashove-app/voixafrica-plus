// components/glass-card.tsx
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export default function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div className={`bg-black/40 backdrop-blur-md border border-white/10 p-8 rounded-3xl shadow-2xl ${className}`}>
      {children}
    </div>
  );
}