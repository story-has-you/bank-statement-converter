import type { MetadataRoute } from "next";

import { getLocalizedAlternates, getLocalizedPath } from "@/i18n/metadata";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/config/site";
import { getPublicContentCheckedOn, publicPaths, publicContentPages } from "@/config/public-pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.flatMap((pathname) => {
    const page = publicContentPages.find((item) => item.path === pathname);
    const { languages } = getLocalizedAlternates(pathname);
    return routing.locales.map((locale) => ({
      url: `${siteConfig.url}${getLocalizedPath(locale, pathname)}`,
      lastModified: page && getPublicContentCheckedOn(page, locale),
      alternates: { languages },
    }));
  });
}
