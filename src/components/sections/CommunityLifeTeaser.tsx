import Link from "next/link";
import { communityPhotos } from "@/content/images";
import { site } from "@/content/site";
import { CommunityPhotoImage } from "@/components/ui/CommunityPhotoImage";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { pageCopy } from "@/content/pages";

export function CommunityLifeTeaser() {
  return (
    <Section>
      <SectionHeading>{pageCopy.home.communityLifeHeading}</SectionHeading>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {communityPhotos.map((photo) => (
          <figure key={photo.id}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
              <CommunityPhotoImage
                photo={photo}
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
              />
            </div>
            <figcaption className="mt-3 text-lg font-semibold">
              {photo.title}
            </figcaption>
          </figure>
        ))}
      </div>
      <Link
        className="mt-7 inline-flex min-h-11 items-center text-lg text-brand-secondary underline underline-offset-4"
        href="/life/"
      >
        Explore life at {site.name}
      </Link>
    </Section>
  );
}
