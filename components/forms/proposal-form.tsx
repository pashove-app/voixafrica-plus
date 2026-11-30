"use client";

import { useState } from "react";

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]";

export default function ProposalForm() {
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
      const response = await fetch("/api/proposer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.get("title"),
          country: data.get("country"),
          description: data.get("description"),
          sourceUrl: data.get("sourceUrl"),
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
      <div>
        <label htmlFor="proposal-title" className="mb-1 block text-sm font-medium text-gray-300">
          Titre du sujet <span className="text-[#E84818]">*</span>
        </label>
        <input id="proposal-title" name="title" required minLength={5} maxLength={160} className={INPUT} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="proposal-country" className="mb-1 block text-sm font-medium text-gray-300">
            Pays concerné
          </label>
          <input id="proposal-country" name="country" maxLength={80} className={INPUT} />
        </div>
        <div>
          <label htmlFor="proposal-email" className="mb-1 block text-sm font-medium text-gray-300">
            Votre email <span className="text-gray-500">(facultatif)</span>
          </label>
          <input id="proposal-email" name="email" type="email" maxLength={160} className={INPUT} />
        </div>
      </div>

      <div>
        <label htmlFor="proposal-description" className="mb-1 block text-sm font-medium text-gray-300">
          Votre idée de sujet <span className="text-[#E84818]">*</span>
        </label>
        <textarea id="proposal-description" name="description" required minLength={20} maxLength={2000} rows={5} className={INPUT} />
      </div>

      <div>
        <label htmlFor="proposal-source" className="mb-1 block text-sm font-medium text-gray-300">
          Lien source <span className="text-gray-500">(facultatif)</span>
        </label>
        <input id="proposal-source" name="sourceUrl" type="url" placeholder="https://…" className={INPUT} />
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="proposal-website">Site web</label>
        <input id="proposal-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12] disabled:opacity-60"
      >
        {status === "sending" ? "Envoi…" : "Envoyer ma proposition"}
      </button>

      {status === "sent" && (
        <p className="rounded-xl border border-[#F2A007]/40 bg-[#F2A007]/10 px-4 py-3 text-sm text-[#F2A007]">
          Merci ! Votre sujet est arrivé dans la boîte de réception de la
          rédaction.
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
