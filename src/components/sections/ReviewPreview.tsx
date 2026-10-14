import { googleMapsSearchUrl } from "@/content/site";
import { pageCopy } from "@/content/pages";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ReviewPreview() {
  return (
    <Section className="bg-neutral-surface">
      <SectionHeading>{pageCopy.home.reviewsHeading}</SectionHeading>
      <p className="max-w-prose">{pageCopy.home.reviewsIntroduction}</p>
      <a
        className="mt-5 inline-flex min-h-11 items-center text-lg text-brand-secondary underline underline-offset-4"
        href={googleMapsSearchUrl}
      >
        {pageCopy.home.reviewLink}
      </a>
    </Section>
  );
}
