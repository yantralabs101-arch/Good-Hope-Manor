import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { googleMapsSearchUrl } from "@/content/site";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { pageMetadata } from "@/content/metadata";
import { pageCopy } from "@/content/pages";

export const metadata = createPageMetadata(
  pageMetadata.reviews.title,
  pageMetadata.reviews.description,
  "/reviews/",
);

export default function ReviewsPage() {
  return (
    <>
      <PageHero
        intro={pageCopy.reviews.introduction}
        title={pageCopy.reviews.title}
      />
      <Section>
        <p className="max-w-prose">{pageCopy.reviews.introduction}</p>
        <a
          className="mt-5 inline-flex min-h-11 items-center text-lg text-brand-secondary underline underline-offset-4"
          href={googleMapsSearchUrl}
        >
          {pageCopy.reviews.googleLink}
        </a>
      </Section>
      <CtaBand />
    </>
  );
}
