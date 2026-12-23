import { CommunityUpdatesFeed } from "@/components/sections/CommunityUpdatesFeed";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/ui/Section";
import { pageMetadata } from "@/content/metadata";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  pageMetadata.updates.title,
  pageMetadata.updates.description,
  "/updates/",
);

export default function UpdatesPage() {
  return (
    <>
      <PageHero
        intro="Posts approved for public sharing appear here."
        title={pageMetadata.updates.title}
      />
      <Section>
        <CommunityUpdatesFeed />
      </Section>
    </>
  );
}
