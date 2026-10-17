import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/ui/Section";
import { CommunityPhotoImage } from "@/components/ui/CommunityPhotoImage";
import { bedroomPhoto } from "@/content/images";
import { createPageMetadata } from "@/lib/metadata";
import { pageMetadata } from "@/content/metadata";
import { pageCopy } from "@/content/pages";

export const metadata = createPageMetadata(
  pageMetadata.about.title,
  pageMetadata.about.description,
  "/about/",
);

export default function AboutPage() {
  return (
    <>
      <PageHero
        intro={pageCopy.about.introduction}
        title={pageCopy.about.title}
      />
      <Section>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="font-heading text-3xl text-typography-primary lg:text-4xl">
              {pageCopy.about.commitmentHeading}
            </h2>
            <p className="mt-5 max-w-prose">{pageCopy.about.commitment}</p>
          </div>
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <CommunityPhotoImage
                photo={bedroomPhoto}
                sizes="(max-width: 1023px) 100vw, 50vw"
              />
            </div>
            <figcaption className="mt-3 text-base text-typography-muted">
              A bedroom with seating and bedside furniture.
            </figcaption>
          </figure>
        </div>
      </Section>
      <Section className="bg-brand-secondary-tint">
        <h2 className="font-heading text-3xl text-typography-primary lg:text-4xl">
          {pageCopy.about.leadershipHeading}
        </h2>
        <p className="mt-5 max-w-prose">{pageCopy.about.leadership}</p>
      </Section>
      <CtaBand />
    </>
  );
}
