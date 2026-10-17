import { CtaBand } from "@/components/sections/CtaBand";
import { ActivityIllustrations } from "@/components/sections/ActivityIllustrations";
import { LifeGallery } from "@/components/sections/LifeGallery";
import { PageHero } from "@/components/sections/PageHero";
import { createPageMetadata } from "@/lib/metadata";
import { pageMetadata } from "@/content/metadata";
import { pageCopy } from "@/content/pages";

export const metadata = createPageMetadata(
  pageMetadata.life.title,
  pageMetadata.life.description,
  "/life/",
);

export default function LifePage() {
  return (
    <>
      <PageHero
        intro={pageCopy.life.introduction}
        title={pageCopy.life.title}
      />
      <ActivityIllustrations />
      <LifeGallery />
      <CtaBand />
    </>
  );
}
