import { TextLink } from "@/components/ui/TextLink";
import { Section } from "@/components/ui/Section";
import { pageCopy } from "@/content/pages";

export function CareApproach() {
  return (
    <Section className="bg-brand-secondary-tint">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-heading text-3xl text-typography-primary lg:text-4xl">
          {pageCopy.home.careApproachHeading}
        </h2>
        <p className="mt-5">
          {pageCopy.home.careApproach}
        </p>
        <TextLink className="mt-5 inline-flex min-h-11 items-center" href="/services/">
          Explore our services
        </TextLink>
      </div>
    </Section>
  );
}
