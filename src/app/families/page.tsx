import { CtaBand } from "@/components/sections/CtaBand";
import { faqs } from "@/content/faqs";
import { PageHero } from "@/components/sections/PageHero";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { pageMetadata } from "@/content/metadata";
import { pageCopy } from "@/content/pages";

export const metadata = createPageMetadata(
  pageMetadata.families.title,
  pageMetadata.families.description,
  "/families/",
);

export default function FamiliesPage() {
  return (
    <>
      <PageHero
        intro={pageCopy.families.introduction}
        title={pageCopy.families.title}
      />
      <Section>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pageCopy.families.topics.map((topic) => (
            <Card key={topic.title}>
              <h2 className="font-heading text-2xl text-brand-primary">
                {topic.title}
              </h2>
              <p className="mt-4">{topic.copy}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section className="bg-brand-secondary-tint">
        <h2 className="mb-6 font-heading text-3xl text-typography-primary lg:text-4xl">
          {pageCopy.families.faqHeading}
        </h2>
        <div className="grid gap-4">
          {faqs.map((faq) => (
            <details
              className="rounded-xl bg-neutral-surface p-5"
              key={faq.question}
            >
              <summary className="cursor-pointer text-lg font-semibold">
                {faq.question}
              </summary>
              <p className="mt-4">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
