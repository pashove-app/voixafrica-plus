import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  AD_PLACEMENTS,
  getAdCampaigns,
  saveAdCampaigns,
  type AdCampaign,
  type AdPlacement,
} from "@/lib/ads";
import {
  deleteUploadedImage,
  uploadAdImage,
  UploadError,
} from "@/lib/storage";

const PLACEMENTS = new Set(AD_PLACEMENTS.map((item) => item.value));
const URL_PATTERN = /^https?:\/\/\S+$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url), { status: 303 });
}

function uploadedFile(form: FormData): File | null {
  const entry = form.get("image");
  return entry && typeof entry === "object" && "arrayBuffer" in entry
    ? (entry as File)
    : null;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return redirectTo(request, "/admin/login");
  }

  const form = await request.formData();
  const action = String(form.get("action") ?? "create");
  const campaigns = await getAdCampaigns();

  if (action === "delete") {
    const id = String(form.get("id") ?? "");
    const target = campaigns.find((campaign) => campaign.id === id);
    if (!target) return redirectTo(request, "/admin/publicites");

    await saveAdCampaigns(
      campaigns.filter((campaign) => campaign.id !== id),
    );
    await deleteUploadedImage(target.imageUrl).catch(() => {});
    return redirectTo(request, "/admin/publicites?deleted=1");
  }

  if (action === "toggle") {
    const id = String(form.get("id") ?? "");
    const target = campaigns.find((campaign) => campaign.id === id);
    if (!target) return redirectTo(request, "/admin/publicites");

    await saveAdCampaigns(
      campaigns.map((campaign) =>
        campaign.id === id
          ? { ...campaign, active: !campaign.active }
          : campaign,
      ),
    );
    return redirectTo(request, "/admin/publicites?updated=1");
  }

  const isUpdate = action === "update";
  const id = String(form.get("id") ?? "");
  const existing = isUpdate
    ? campaigns.find((campaign) => campaign.id === id)
    : undefined;

  if (isUpdate && !existing) {
    return redirectTo(request, "/admin/publicites");
  }

  const formPath = isUpdate
    ? `/admin/publicites/${id}/edit`
    : "/admin/publicites/new";

  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const placement = String(form.get("placement") ?? "") as AdPlacement;
  const targetUrl = String(form.get("targetUrl") ?? "").trim();
  const remoteImageUrl = String(form.get("imageUrl") ?? "").trim();
  const startsAtRaw = String(form.get("startsAt") ?? "").trim();
  const endsAtRaw = String(form.get("endsAt") ?? "").trim();
  const active = form.get("active") === "on";

  if (name.length < 2 || !PLACEMENTS.has(placement)) {
    return redirectTo(request, `${formPath}?error=champs`);
  }
  if (!URL_PATTERN.test(targetUrl)) {
    return redirectTo(request, `${formPath}?error=lien`);
  }
  if (
    (startsAtRaw && !DATE_PATTERN.test(startsAtRaw)) ||
    (endsAtRaw && !DATE_PATTERN.test(endsAtRaw))
  ) {
    return redirectTo(request, `${formPath}?error=dates`);
  }
  if (
    startsAtRaw &&
    endsAtRaw &&
    new Date(startsAtRaw) > new Date(endsAtRaw)
  ) {
    return redirectTo(request, `${formPath}?error=dates`);
  }
  if (remoteImageUrl.length > 0 && !URL_PATTERN.test(remoteImageUrl)) {
    return redirectTo(request, `${formPath}?error=image`);
  }

  let imageUrl = isUpdate ? existing!.imageUrl : "";
  let uploadedUrl: string | null = null;

  const file = uploadedFile(form);
  if (file && file.size > 0) {
    try {
      uploadedUrl = await uploadAdImage(file);
      imageUrl = uploadedUrl;
    } catch (error) {
      if (error instanceof UploadError) {
        return redirectTo(request, `${formPath}?error=image`);
      }
      throw error;
    }
  } else if (remoteImageUrl.length > 0) {
    imageUrl = remoteImageUrl;
  }

  if (!imageUrl) {
    return redirectTo(request, `${formPath}?error=image`);
  }

  const data: AdCampaign = {
    id: existing?.id ?? randomUUID(),
    name,
    placement,
    imageUrl,
    targetUrl,
    active,
    startsAt: startsAtRaw || null,
    endsAt: endsAtRaw || null,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };

  await saveAdCampaigns(
    isUpdate
      ? campaigns.map((campaign) =>
          campaign.id === data.id ? data : campaign,
        )
      : [data, ...campaigns],
  );

  if (existing && existing.imageUrl && existing.imageUrl !== imageUrl) {
    await deleteUploadedImage(existing.imageUrl).catch(() => {});
  }

  return redirectTo(
    request,
    isUpdate ? "/admin/publicites?updated=1" : "/admin/publicites?created=1",
  );
}
