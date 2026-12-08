import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { createFormatter, createTranslator } from "next-intl";

import sitemap from "@/app/sitemap";
import { brandConfig } from "@/config/brand";
import { conversionLimits } from "@/config/conversion";
import { editorialPages } from "@/config/editorial-pages";
import { freeQuotaConfig, subscriptionConfig } from "@/config/plans";
import { publicContentPages, publicPaths } from "@/config/public-pages";
import { getResourceGroups, getResourcePage } from "@/config/resources";
import { getLocalizedAlternates } from "@/i18n/metadata";
import { routing } from "@/i18n/routing";

test("public content resolves translated facts and links in every supported language", () => {
  const values = {
    ...conversionLimits,
    url: brandConfig.url,
    anonymousPages: freeQuotaConfig.anonymous.pages,
    authenticatedPages: freeQuotaConfig.authenticated.pages,
  };
  for (const locale of routing.locales) {
    const messages = JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"));
    const t = createTranslator({ locale, messages, onError(error) { throw error; } });
    const officialAnswer = t("HomeFaq.officialSite.answer", values);
    assert.ok(officialAnswer.includes(brandConfig.url), locale);
    assert.ok(t("Editorial.officialWebsite", values).includes(brandConfig.url), locale);
    for (const page of editorialPages) {
      const prefix = `Editorial.pages.${page.id}`;
      const content = messages.Editorial.pages[page.id];
      for (const key of ["title", "intro", "metaDescription"]) assert.ok(t(`${prefix}.${key}`), `${locale}: ${prefix}.${key}`);
      for (const [i, section] of content.sections.entries()) {
        const text = t(`${prefix}.sections.${i}.text`, values);
        assert.ok(text && !/\{\w+\}/.test(text), `${locale}: ${prefix}.sections.${i}`);
        if (!section.text.includes("{")) assert.equal(text, section.text);
        for (const link of section.links ?? []) {
          assert.ok(publicPaths.includes(link.href), `${locale}: broken link ${link.href}`);
          assert.ok(link.label);
        }
      }
      for (const [i] of content.faq.entries()) {
        assert.ok(t(`${prefix}.faq.${i}.question`));
        assert.ok(!/\{\w+\}/.test(t(`${prefix}.faq.${i}.answer`, values)), `${locale}: ${prefix}.faq.${i}`);
      }
      if (page.id === "about") {
        assert.ok(content.faq.some((item: { answer: string }) => item.answer === messages.HomeFaq.officialSite.answer));
      }
      if (page.kind === "comparison") {
        const competitors = page.id === "alternatives" ? ["docuclipper", "nanonets"] : [page.id];
        for (const id of ["statementxl", ...competitors]) {
          assert.ok(t(`Comparison.names.${id}`));
          for (const row of ["workflow", "processing", "review", "exports", "integration", "pricing"]) {
            assert.ok(t(`Comparison.${id}.${row}`, { price: "USD 9.90", pages: "500" }));
          }
        }
      }
    }
    const resources = getResourceGroups(locale).flatMap((group) => group.pageIds);
    for (const id of ["statementcheap", "flowparse", "capyparse"] as const) {
      const path = `/compare/statementxl-vs-${id}`;
      assert.ok(resources.includes(id), `${locale}: ${id} missing from resource/AI navigation`);
      assert.equal(getResourcePage(id).path, path);
      assert.ok(publicContentPages.some((page) => page.id === id && page.path === path));
      assert.ok(publicPaths.includes(path as (typeof publicPaths)[number]));
      assert.equal(Object.keys(getLocalizedAlternates(path, locale).languages).length, routing.locales.length + 1);
      assert.ok(t(`Resources.links.${id}`));
    }
    const format = createFormatter({ locale });
    const price = format.number(subscriptionConfig.standard.monthlyPrice, { style: "currency", currency: "USD", currencyDisplay: "code" });
    assert.ok(t("Comparison.statementxl.pricing", { price, pages: format.number(subscriptionConfig.standard.pages) }).includes(price));
  }
});

test("priority conversion pages keep localized sitemap dates and crawlable sample destinations", () => {
  const entries = new Map(sitemap().map((entry) => [entry.url, entry]));
  assert.equal(entries.size, publicPaths.length * routing.locales.length);

  for (const id of ["pdf", "csv", "scanned"] as const) {
    const page = publicContentPages.find((item) => item.id === id)!;
    const { languages } = getLocalizedAlternates(page.path);
    for (const locale of routing.locales) {
      const entry = entries.get(getLocalizedAlternates(page.path, locale).canonical);
      assert.deepEqual(entry?.alternates?.languages, languages);
      assert.equal(entry?.lastModified, locale === "en" ? "2026-12-08" : page.checkedOn);
    }
  }

  const { Landing } = JSON.parse(readFileSync(new URL("../messages/en.json", import.meta.url), "utf8"));
  for (const id of ["pdf", "csv"] as const) {
    const links: { href: string; download?: boolean }[] = Landing.pages[id].preparationLinks;
    assert.ok(links.some((link) => link.download), id);
    assert.ok(links.some((link) => !link.download), id);
    for (const { href, download } of links) {
      if (download) {
        assert.ok(existsSync(new URL(`../public${href}`, import.meta.url)), href);
      } else {
        assert.ok(publicPaths.includes(href as (typeof publicPaths)[number]), href);
      }
    }
  }
});
