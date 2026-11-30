"use client";

import { useState } from "react";
import { useMessages } from "@/components/locale-provider";

export default function VoteButton({ submissionId }: { submissionId: string }) {
  const messages = useMessages();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function vote() {
    setStatus("sending");
    setMessage(null);

    try {
      const response = await fetch("/api/honors/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        setStatus("error");
        setMessage(payload?.error ?? "Vote impossible.");
        return;
      }

      setStatus("done");
      setMessage("Vote enregistré, merci !");
    } catch {
      setStatus("error");
      setMessage("Vote impossible, réessayez.");
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={status === "sending" || status === "done"}
        onClick={vote}
        className="rounded-full bg-[#E84818] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#C93B12] disabled:opacity-60"
      >
        {status === "done"
          ? messages.honors.voted
          : status === "sending"
            ? messages.honors.voting
            : messages.honors.voteButton}
      </button>
      {message && (
        <p
          className={`mt-2 text-xs ${
            status === "error" ? "text-[#E84818]" : "text-emerald-400"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
