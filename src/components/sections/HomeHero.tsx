import { site } from "@/content/site";
import { homeHeroPhoto } from "@/content/images";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CommunityPhotoImage } from "@/components/ui/CommunityPhotoImage";
import { Container } from "@/components/ui/Container";
import { pageCopy } from "@/content/pages";

export function HomeHero() {
  return (
    <section className="py-8 md:py-12 lg:py-16">
      <Container className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <h1 className="font-heading text-4xl leading-tight text-brand-primary lg:text-5xl">
            A Place to Call Home.
          </h1>
          <p className="mt-5 max-w-prose text-xl leading-relaxed">
            {pageCopy.home.introduction}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink className="min-h-14 px-8 text-xl" href="/contact/">
              {pageCopy.common.scheduleTour}
            </ButtonLink>
            <a
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg border-2 border-brand-secondary bg-neutral-surface px-6 py-3 text-lg font-semibold text-brand-secondary underline underline-offset-4"
              href={`tel:${site.phone.tel}`}
            >
              <span>Call {site.phone.display}</span>
            </a>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl lg:col-span-7">
          <CommunityPhotoImage
            eager
            photo={homeHeroPhoto}
            sizes="(max-width: 1023px) 100vw, 58vw"
          />
        </div>
      </Container>
    </section>
  );
}
