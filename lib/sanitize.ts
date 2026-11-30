import sanitizeHtml from "sanitize-html";

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "h2",
    "h3",
    "h4",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "ul",
    "ol",
    "li",
    "blockquote",
    "a",
    "img",
    "figure",
    "figcaption",
    "hr",
    "code",
    "pre",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height", "loading"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["http", "https"] },
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      rel: "noopener noreferrer",
      target: "_blank",
    }),
  },
};

/**
 * Nettoie le HTML produit par l'éditeur avant stockage et avant rendu.
 * Supprime scripts, styles, attributs d'événements et URL dangereuses.
 */
export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}

/** Texte brut (pour l'extrait SEO, le temps de lecture et les validations). */
export function stripHtml(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Détecte si un contenu est du HTML riche (nouvel éditeur) ou du texte brut (ancien). */
export function looksLikeHtml(value: string): boolean {
  return /<\/?(p|h[1-6]|ul|ol|li|strong|em|a|img|blockquote|br|figure)\b/i.test(
    value,
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Convertit un champ « description » (HTML riche ou texte brut historique)
 * en HTML sûr prêt à afficher.
 */
export function richTextToHtml(value: string): string {
  if (!value) return "";

  if (looksLikeHtml(value)) return sanitizeArticleHtml(value);

  const html = value
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p>${escapeHtml(paragraph).replace(/\n/g, "<br/>")}</p>`,
    )
    .join("");

  return sanitizeHtml(html, OPTIONS);
}
