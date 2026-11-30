"use client";

import { useState } from "react";

export default function CommentForm({ slug }: { slug: string }) {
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
      const response = await fetch(
        `/api/articles/${encodeURIComponent(slug)}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.get("name"),
            email: data.get("email"),
            content: data.get("content"),
            website: data.get("website"),
          }),
        },
      );

      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Envoi impossible");
      }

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
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="comment-name"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Nom <span className="text-[#E84818]">*</span>
          </label>
          <input
            id="comment-name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
          />
        </div>
        <div>
          <label
            htmlFor="comment-email"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Email <span className="text-gray-500">(facultatif, jamais affiché)</span>
          </label>
          <input
            id="comment-email"
            name="email"
            type="email"
            maxLength={160}
            autoComplete="email"
            className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="comment-content"
          className="mb-1 block text-sm font-medium text-gray-300"
        >
          Message <span className="text-[#E84818]">*</span>
        </label>
        <textarea
          id="comment-content"
          name="content"
          required
          minLength={5}
          maxLength={2000}
          rows={5}
          className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
        />
      </div>

      {/* Piège à robots : un humain ne remplit jamais ce champ masqué. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="comment-website">Site web</label>
        <input id="comment-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12] disabled:opacity-60"
        >
          {status === "sending" ? "Envoi…" : "Publier mon commentaire"}
        </button>
        <p className="text-xs text-gray-500">
          Les commentaires sont relus avant publication.
        </p>
      </div>

      {status === "sent" && (
        <p className="rounded-xl border border-[#F2A007]/40 bg-[#F2A007]/10 px-4 py-3 text-sm text-[#F2A007]">
          Merci ! Votre commentaire est en attente de modération.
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
