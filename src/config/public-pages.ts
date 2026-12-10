import { conversionPages } from "@/config/conversion-pages";
import { editorialPages } from "@/config/editorial-pages";
import type { AppLocale } from "@/i18n/routing";

export const publicContentPages = [
  ...conversionPages.map((page) => ({ ...page, messageKey: `Landing.pages.${page.id}.label` as const })),
  ...editorialPages.map((page) => ({ ...page, messageKey: `Editorial.pages.${page.id}.title` as const })),
  { id: "resources", path: "/resources", checkedOn: "2026-10-28", messageKey: "Resources.title" } as const,
];

export const publicPaths = ["/", "/terms", "/privacy", ...publicContentPages.map((page) => page.path)];

type PublicContentPage = (typeof publicContentPages)[number];

const localizedReviewDates: Partial<Record<PublicContentPage["id"], Partial<Record<AppLocale, string>>>> = {
  pdf: { en: "2026-12-08" },
  csv: { en: "2026-12-08" },
  scanned: { en: "2026-12-08" },
  docuclipper: { en: "2026-12-10" },
};

export function getPublicContentCheckedOn(page: Pick<PublicContentPage, "id" | "checkedOn">, locale: AppLocale): string {
  return localizedReviewDates[page.id]?.[locale] ?? page.checkedOn;
}
