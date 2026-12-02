"use client";

import { useInstalled } from "@/hooks/use-installed";

export default function InstallGuideButton({
  label = "Installer l'application",
  className = "",
  onClick,
}: {
  label?: string;
  className?: string;
  onClick?: () => void;
}) {
  const isInstalled = useInstalled();

  if (isInstalled) return null;

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        window.dispatchEvent(new Event("va:open-install-guide"));
      }}
      className={
        className ||
        "inline-flex items-center justify-center gap-2 rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.02] hover:bg-[#C93B12]"
      }
    >
      {label}
    </button>
  );
}
