"use client";

import Link from "next/link";
import Logo from "@/components/logo";
import NewsletterForm from "@/components/forms/newsletter-form";
import FooterSocials from "@/components/footer-socials";
import InstallGuideButton from "@/components/install-guide-button";
import { useMessages } from "@/components/locale-provider";

export default function Footer() {
  const messages = useMessages();
  const COLUMNS = messages.footerColumns;
  const LEGAL = messages.legal;

  return (
    <footer className="relative z-10 mt-20 border-t border-gray-800 bg-[#0B0B0C] pb-28 pt-12 md:pb-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo size={40} />
            <p className="mt-3 max-w-xs text-sm text-gray-400">
              {messages.footer.tagline}
            </p>
            <FooterSocials />
            <div className="mt-4">
              <InstallGuideButton
                label={messages.bottomNav.install}
                className="inline-flex items-center justify-center rounded-full border border-gray-700 px-4 py-2 text-xs font-bold text-gray-300 transition-colors hover:border-[#F2A007] hover:text-white"
              />
            </div>
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
                {messages.footer.newsletter}
              </p>
              <div className="mt-3">
                <NewsletterForm />
              </div>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F2A007]">
                {column.title}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-400">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-gray-800 pt-6 text-sm text-gray-600 md:flex-row md:items-center md:justify-between">
          <p>{messages.footer.copyright}</p>
          <ul className="flex flex-wrap gap-4">
            {LEGAL.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-gray-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
