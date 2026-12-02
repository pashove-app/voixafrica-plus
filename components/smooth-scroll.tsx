"use client";

import { ReactLenis } from "lenis/react";
import { useSyncExternalStore } from "react";

const subscribeNoop = () => () => {};

function smoothEnabled(): boolean {
  if (typeof window === "undefined") return true;
  // Sur mobile/tactile, le scroll natif est plus fiable (notamment Android).
  return !window.matchMedia("(pointer: coarse)").matches;
}

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const enabled = useSyncExternalStore(
    subscribeNoop,
    smoothEnabled,
    () => true,
  );

  if (!enabled) return <>{children}</>;

  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.2, smoothWheel: true }}>
      {children}
    </ReactLenis>
  );
}
