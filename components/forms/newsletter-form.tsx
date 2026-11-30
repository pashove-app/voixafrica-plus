"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          website: data.get("website"),
        }),
      });
      if (!response.ok) throw new Error();
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          name="email"
          type="email"
          required
          placeholder="votre@email.com"
          aria-label="Votre email"
          className="w-full rounded-full border border-gray-800 bg-[#0B0B0C] px-5 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
        />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={status === "sending"}
          className="shrink-0 rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12] disabled:opacity-60"
        >
          {status === "sending" ? "…" : "S'inscrire"}
        </button>
      </form>
      {status === "sent" && (
        <p className="mt-2 text-sm text-[#F2A007]">
          Inscription enregistrée. À bientôt dans votre boîte mail.
        </p>
      )}
      {status === "error" && (
        <p className="mt-2 text-sm text-[#E84818]">
          Inscription impossible. Vérifiez votre email et réessayez.
        </p>
      )}
    </div>
  );
}
