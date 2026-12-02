"use client";

import { useEffect, useState } from "react";
import SocialIcon, { type SocialKey } from "@/components/social-icon";
import { WHATSAPP_URL } from "@/lib/site-content";

interface SocialUrls {
  youtube: string;
  tiktok: string;
  instagram: string;
  facebook: string;
  whatsapp: string;
}

const DEFAULTS: SocialUrls = {
  youtube: "https://www.youtube.com/@voixafricaplus",
  tiktok: "https://www.tiktok.com/@voixafricaplus",
  instagram: "https://www.instagram.com/voixafricaplus",
  facebook: "https://www.facebook.com/voixafricaplus",
  whatsapp: WHATSAPP_URL,
};

const ITEMS: { key: SocialKey; label: string }[] = [
  { key: "facebook", label: "Facebook" },
  { key: "youtube", label: "YouTube" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
];

export default function FooterSocials() {
  const [socials, setSocials] = useState<SocialUrls>(DEFAULTS);

  useEffect(() => {
    let active = true;

    fetch("/api/settings/public")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { socials?: Partial<SocialUrls> } | null) => {
        if (!active || !payload?.socials) return;
        setSocials({ ...DEFAULTS, ...payload.socials });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {ITEMS.map((item) => (
        <a
          key={item.key}
          href={socials[item.key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-700 text-gray-400 transition-all hover:-translate-y-0.5 hover:border-[#F2A007] hover:text-white"
        >
          <SocialIcon network={item.key} size={16} />
        </a>
      ))}
    </div>
  );
}
