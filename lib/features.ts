/**
 * Drapeaux produit. Le bambara et le wolof restent implémentés, mais masqués
 * tant que les voix auto-hébergées et la qualité des traductions ne sont pas
 * validées par des locuteurs natifs.
 */
export const LOCAL_LANGUAGES_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES === "true";
