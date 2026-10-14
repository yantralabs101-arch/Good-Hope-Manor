import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { pageCopy } from "@/content/pages";

export function PillarGrid() {
  return (
    <Section>
      <SectionHeading>{pageCopy.home.whyChooseHeading}</SectionHeading>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pageCopy.home.pillars.map((pillar) => (
          <Card key={pillar.title}>
            <h3 className="font-heading text-2xl text-brand-primary">
              {pillar.title}
            </h3>
            <p className="mt-4">{pillar.description}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}
