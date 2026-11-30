"use client";

import { useState } from "react";
import { HONORS_CATEGORIES } from "@/lib/site-content";

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]";

export default function HonorsForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError(null);

    try {
      const response = await fetch("/api/honors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomineeName: data.get("nomineeName"),
          country: data.get("country"),
          category: data.get("category"),
          justification: data.get("justification"),
          email: data.get("email"),
          website: data.get("website"),
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) throw new Error(payload?.error ?? "Envoi impossible.");
      form.reset();
      setStatus("sent");
    } catch (submitError) {
      setStatus("error");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Envoi impossible, réessayez.",
      );
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="honors-name" className="mb-1 block text-sm font-medium text-gray-300">
            Nom officiel du nommé <span className="text-[#E84818]">*</span>
          </label>
          <input id="honors-name" name="nomineeName" required minLength={2} maxLength={160} className={INPUT} />
        </div>
        <div>
          <label htmlFor="honors-country" className="mb-1 block text-sm font-medium text-gray-300">
            Pays
          </label>
          <input id="honors-country" name="country" maxLength={80} className={INPUT} />
        </div>
      </div>

      <div>
        <label htmlFor="honors-category" className="mb-1 block text-sm font-medium text-gray-300">
          Catégorie <span className="text-[#E84818]">*</span>
        </label>
        <select id="honors-category" name="category" required className={INPUT}>
          {HONORS_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="honors-justification" className="mb-1 block text-sm font-medium text-gray-300">
          Justification (600 caractères max) <span className="text-[#E84818]">*</span>
        </label>
        <textarea id="honors-justification" name="justification" required minLength={20} maxLength={600} rows={4} className={INPUT} />
      </div>

      <div>
        <label htmlFor="honors-email" className="mb-1 block text-sm font-medium text-gray-300">
          Votre email <span className="text-gray-500">(facultatif)</span>
        </label>
        <input id="honors-email" name="email" type="email" maxLength={160} className={INPUT} />
      </div>

      <label className="flex items-start gap-3 text-sm text-gray-300">
        <input type="checkbox" required className="mt-1 h-4 w-4 accent-[#E84818]" />
        Je certifie l&apos;exactitude des informations fournies.
      </label>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="honors-website">Site web</label>
        <input id="honors-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12] disabled:opacity-60"
      >
        {status === "sending" ? "Envoi…" : "Proposer cette personnalité"}
      </button>

      {status === "sent" && (
        <p className="rounded-xl border border-[#F2A007]/40 bg-[#F2A007]/10 px-4 py-3 text-sm text-[#F2A007]">
          Merci ! Votre proposition sera vérifiée par la rédaction avant d&apos;être
          soumise au vote.
        </p>
      )}
      {status === "error" && error && (
        <p className="rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {error}
        </p>
      )}
    </form>
  );
}
