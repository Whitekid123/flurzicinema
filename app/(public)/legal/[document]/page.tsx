import Link from "next/link";
import { notFound } from "next/navigation";
import { legalDocuments } from "@/data/legal";
import { Breadcrumbs, PageIntro } from "@/components/public/Primitives";
import { Attribution } from "@/components/tmdb/Attribution";

type DocumentProps = { params: Promise<{ document: string }> };

function getDocument(slug: string) {
  if (!Object.hasOwn(legalDocuments, slug)) notFound();
  return legalDocuments[slug as keyof typeof legalDocuments];
}

export function generateStaticParams() {
  return Object.keys(legalDocuments).map(document => ({ document }));
}

export async function generateMetadata({ params }: DocumentProps) {
  const content = getDocument((await params).document);
  return { title: `${content.title} · Flurzi Cinema` };
}

export default async function Page({ params }: DocumentProps) {
  const { document } = await params;
  const content = getDocument(document);
  return (
    <div className="wrap">
      <Breadcrumbs items={[{ label: content.title }]} />
      <PageIntro eyebrow="FLURZI CINEMA" title={content.title} description={content.intro} />
      <div className="public-legal-layout">
        <nav className="public-legal-nav" aria-label="Site information">
          {Object.entries(legalDocuments).map(([slug, entry]) => (
            <Link href={`/legal/${slug}`} aria-current={slug === document ? "page" : undefined} key={slug}>
              {entry.title}
            </Link>
          ))}
        </nav>
        <article className="public-prose">
          {content.sections.map(section => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
          {document === "copyright" && <Attribution />}
          <p><Link className="text-link" href="/help">Visit the help centre</Link></p>
        </article>
      </div>
    </div>
  );
}
