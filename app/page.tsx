import SmoothScroll from "@/components/smooth-scroll";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ScrollRevealText from "@/components/scroll-reveal-text";
import ImmersiveSection from "@/components/image-morph-section";
import LatestArticles from "@/components/latest-articles";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import HomeHero from "@/components/home-hero";
import AdSlot from "@/components/ad-slot";
import StructuredData from "@/components/structured-data";
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getLocale } from "@/lib/locale.server";
import { getMessages } from "@/lib/i18n";
import { getHomeContent } from "@/lib/home-content";
import {
  SITE_DESCRIPTION,
  SITE_LOGO,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "VoixAfrica+ | Le QG de l'information panafricaine",
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: "VoixAfrica+ | Le QG de l'information panafricaine",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/brand/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "VoixAfrica+",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VoixAfrica+ | Le QG de l'information panafricaine",
    description: SITE_DESCRIPTION,
    images: ["/brand/og-default.jpg"],
  },
};

const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: SITE_LOGO },
  description: SITE_DESCRIPTION,
};

const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "fr-FR",
  publisher: { "@type": "Organization", name: SITE_NAME },
};

export const instant = false;

export default async function Home() {
  await connection();

  const locale = await getLocale();
  const messages = getMessages(locale);
  const content = await getHomeContent();

  const slides = content.hero.map((slide) =>
    locale === "en"
      ? {
          image: slide.image,
          href: slide.href,
          kicker: slide.kickerEn,
          title: slide.titleEn,
          accent: slide.accentEn,
          subtitle: slide.subtitleEn,
          cta: slide.ctaEn,
        }
      : {
          image: slide.image,
          href: slide.href,
          kicker: slide.kickerFr,
          title: slide.titleFr,
          accent: slide.accentFr,
          subtitle: slide.subtitleFr,
          cta: slide.ctaFr,
        },
  );

  const hall = {
    image: content.hall.image,
    href: content.hall.href,
    subtitle: locale === "en" ? content.hall.subtitleEn : content.hall.subtitleFr,
    title: locale === "en" ? content.hall.titleEn : content.hall.titleFr,
    description:
      locale === "en"
        ? content.hall.descriptionEn
        : content.hall.descriptionFr,
  };
  const pashove = {
    image: content.pashove.image,
    href: content.pashove.href,
    subtitle:
      locale === "en" ? content.pashove.subtitleEn : content.pashove.subtitleFr,
    title: locale === "en" ? content.pashove.titleEn : content.pashove.titleFr,
    description:
      locale === "en"
        ? content.pashove.descriptionEn
        : content.pashove.descriptionFr,
  };
  const learnMore = locale === "en" ? "Learn more" : "En savoir plus";

  return (
    <SmoothScroll>
      <div className="bg-[#0B0B0C] text-white">
        <ScrollProgress />
        <StructuredData data={ORGANIZATION_LD} />
        <StructuredData data={WEBSITE_LD} />
        <Header />

        {/* SCÈNE 1 : Hero pinné, 5 visuels et 5 messages au défilement */}
        <HomeHero slides={slides} />

        {/* Encart publicitaire (régie) */}
        <Suspense fallback={null}>
          <section className="mx-auto max-w-5xl px-6 py-6">
            <AdSlot placement="HOME_TOP" />
          </section>
        </Suspense>

        {/* SCÈNE 2 : Le texte animé (Scrollytelling) */}
        <section className="min-h-[50vh] flex items-center justify-center bg-[#0B0B0C] border-b border-gray-800">
          <ScrollRevealText text={messages.home.scrollText} />
        </section>

        {/* SCÈNE 3 : La grille d'articles (Connectée à Supabase) */}
        <section className="py-24 px-6 max-w-7xl mx-auto">
          <Reveal className="flex items-center gap-4 mb-12" y={20}>
            <div className="h-1 w-16 bg-[#E84818]"></div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white uppercase">
              {messages.home.featured}
            </h2>
          </Reveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Suspense
              fallback={[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-96 animate-pulse rounded-2xl border border-gray-800 bg-[#1A1A1A]"
                />
              ))}
            >
              <LatestArticles />
            </Suspense>
          </div>
        </section>

        {/* SCÈNE 4 : Hall of Fame (Immersion) */}
        <ImmersiveSection
          image={hall.image}
          subtitle={hall.subtitle}
          title={hall.title}
          description={hall.description}
          href={hall.href}
          cta={learnMore}
          reverse={false}
        />

        {/* SCÈNE 5 : Pashove (Immersion inversée) */}
        <ImmersiveSection
          image={pashove.image}
          subtitle={pashove.subtitle}
          title={pashove.title}
          description={pashove.description}
          href={pashove.href}
          cta={learnMore}
          reverse={true}
        />

        <Footer />
      </div>
    </SmoothScroll>
  );
}