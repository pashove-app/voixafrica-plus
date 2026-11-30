import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { saveHonorsPhase, type HonorsPhase } from "@/lib/settings";

const ALLOWED = new Set<HonorsPhase>(["proposals", "voting", "results"]);

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return NextResponse.redirect(new URL("/admin/login", request.url), {
      status: 303,
    });
  }

  const form = await request.formData();
  const phase = String(form.get("phase") ?? "") as HonorsPhase;

  if (!ALLOWED.has(phase)) {
    return NextResponse.json({ error: "Phase inconnue" }, { status: 400 });
  }

  await saveHonorsPhase(phase);

  return NextResponse.redirect(new URL("/admin/honors?updated=1", request.url), {
    status: 303,
  });
}
