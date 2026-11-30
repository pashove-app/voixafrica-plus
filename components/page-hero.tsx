import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import BrandWatermark from "@/components/brand-watermark";
import Reveal from "@/components/motion/reveal";
import { getPageImage } from "@/lib/page-images";

interface PageHeroProps {
  kicker: string;
  title: string;
  description?: string;
  image?: string;
  /** Clé de l'image gérée depuis /admin/images (ex. "/tv"). */
  imageKey?: string;
  children?: ReactNode;
}

function HeroBackground({ image }: { image: string }) {
  return (
    <div className="absolute inset-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" className="h-full w-full object-cover" />
    </div>
  );
}

async function DynamicHeroBackground({
  imageKey,
  fallback,
}: {
  imageKey: string;
  fallback?: string;
}) {
  // Cache Components : lecture en base à la requête, jamais au prerendering.
  await connection();
  const image = await getPageImage(imageKey, fallback ?? "");
  if (!image) return null;
  return <HeroBackground image={image} />;
}

export default function PageHero({
  kicker,
  title,
  description,
  image,
  imageKey,
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-gray-800">
      {imageKey ? (
        <Suspense fallback={image ? <HeroBackground image={image} /> : null}>
          <DynamicHeroBackground imageKey={imageKey} fallback={image} />
        </Suspense>
      ) : image ? (
        <HeroBackground image={image} />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/80 to-[#0B0B0C]/40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(232,72,24,0.25),transparent_60%)]" />
      <BrandWatermark
        className="pointer-events-none absolute -right-8 top-6 h-56 w-56 rotate-6 md:h-96 md:w-96"
        opacity={0.13}
      />

      <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
            {kicker}
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
            {title}
          </h1>
          {description && (
            <p className="mt-5 max-w-2xl text-lg text-gray-300">{description}</p>
          )}
          {children}
        </Reveal>
      </div>
    </section>
  );
}
