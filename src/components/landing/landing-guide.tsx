import { Link } from "@/i18n/navigation";
import type { LandingContent } from "@/lib/seo/landing-content";

const linkClass = "underline underline-offset-4";

export function LandingGuide({ content }: { content: LandingContent }) {
  if (content.guides.length === 0) {
    return null;
  }
  return (
    <div className="border-t border-border bg-muted/35">
      <div className="mx-auto grid w-full max-w-4xl gap-8 px-5 py-12 sm:px-8">
        {content.guides.map((guide) => (
          <section key={guide.id} aria-labelledby={`bank-${guide.id}`}>
            <h2 id={`bank-${guide.id}`} className="text-xl font-semibold">
              {guide.title}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{guide.text}</p>
            {guide.links && (
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {guide.links.map(({ href, label, download }) => (
                  <li key={href}>
                    {download
                      ? <a href={href} download className={linkClass}>{label}</a>
                      : <Link href={href} className={linkClass}>{label}</Link>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
