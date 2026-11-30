import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  DEFAULT_SITE_SETTINGS,
  getSiteSettings,
  saveLiveBanner,
  saveSiteSettings,
  type SiteSettings,
} from "@/lib/settings";
import {
  deleteUploadedImage,
  uploadPwaIcon,
  UploadError,
} from "@/lib/storage";

function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url), { status: 303 });
}

const URL_PATTERN = /^https?:\/\/\S+$/i;

function pickUrl(raw: FormDataEntryValue | null, fallback: string): string | null {
  const value = String(raw ?? "").trim();
  if (value.length === 0) return fallback;
  return URL_PATTERN.test(value) ? value : null;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return redirectTo(request, "/admin/login");
  }

  const form = await request.formData();
  const formType = String(form.get("formType") ?? "live");

  if (formType === "site") {
    const youtube = pickUrl(form.get("youtube"), DEFAULT_SITE_SETTINGS.socials.youtube);
    const tiktok = pickUrl(form.get("tiktok"), DEFAULT_SITE_SETTINGS.socials.tiktok);
    const instagram = pickUrl(
      form.get("instagram"),
      DEFAULT_SITE_SETTINGS.socials.instagram,
    );
    const facebook = pickUrl(
      form.get("facebook"),
      DEFAULT_SITE_SETTINGS.socials.facebook,
    );
    const whatsapp = pickUrl(
      form.get("whatsapp"),
      DEFAULT_SITE_SETTINGS.socials.whatsapp,
    );

    if (
      youtube === null ||
      tiktok === null ||
      instagram === null ||
      facebook === null ||
      whatsapp === null
    ) {
      return redirectTo(request, "/admin/settings?error=liens");
    }

    const aiRaw = String(form.get("aiWhatsapp") ?? "").trim();
    const aiWhatsapp =
      aiRaw.length === 0
        ? ""
        : URL_PATTERN.test(aiRaw)
          ? aiRaw
          : null;

    if (aiWhatsapp === null) {
      return redirectTo(request, "/admin/settings?error=liens");
    }

    const current = await getSiteSettings();
    const title =
      String(form.get("pwaTitle") ?? "").trim().slice(0, 80) ||
      DEFAULT_SITE_SETTINGS.pwa.title;
    const text =
      String(form.get("pwaText") ?? "").trim().slice(0, 160) ||
      DEFAULT_SITE_SETTINGS.pwa.text;

    let iconUrl = current.pwa.iconUrl;
    const icon = form.get("pwaIcon");
    if (icon instanceof File && icon.size > 0) {
      try {
        iconUrl = await uploadPwaIcon(icon);
      } catch (error) {
        if (error instanceof UploadError) {
          return redirectTo(request, "/admin/settings?error=icone");
        }
        throw error;
      }
      if (current.pwa.iconUrl) {
        await deleteUploadedImage(current.pwa.iconUrl).catch(() => {});
      }
    }

    const settings: SiteSettings = {
      socials: { youtube, tiktok, instagram, facebook, whatsapp },
      pwa: { title, text, iconUrl },
      aiWhatsapp,
    };

    await saveSiteSettings(settings);
    return redirectTo(request, "/admin/settings?saved=site");
  }

  const enabled = form.get("enabled") === "on";
  const message = String(form.get("message") ?? "").trim().slice(0, 200);
  const url = String(form.get("url") ?? "").trim();

  if (url.length > 0 && !URL_PATTERN.test(url)) {
    return redirectTo(request, "/admin/settings?error=url");
  }

  await saveLiveBanner({ enabled, message, url });

  return redirectTo(request, "/admin/settings?saved=live");
}
