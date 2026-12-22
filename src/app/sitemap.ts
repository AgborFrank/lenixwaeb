import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getIndexableBasePaths, localizedUrl } from "@/lib/public-sitemap";

export const dynamic = "force-static";

const EN_ONLY_PATHS = new Set([
  "/wallet-decryption/forgot-bitcoin-wallet-password",
  "/wallet-decryption/metamask-password-recovery",
  "/wallet-decryption/recovery-scam-checks",
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return getIndexableBasePaths().flatMap((basePath) => {
    if (EN_ONLY_PATHS.has(basePath)) {
      const url = localizedUrl("en", basePath);
      return [
        {
          url,
          lastModified,
          alternates: { languages: { en: url, "x-default": url } },
        },
      ];
    }

    const languages: Record<string, string> = {};
    for (const locale of routing.locales) {
      languages[locale] = localizedUrl(locale, basePath);
    }
    languages["x-default"] = localizedUrl(routing.defaultLocale, basePath);

    return routing.locales.map((locale) => ({
      url: localizedUrl(locale, basePath),
      lastModified,
      alternates: { languages },
    }));
  });
}
