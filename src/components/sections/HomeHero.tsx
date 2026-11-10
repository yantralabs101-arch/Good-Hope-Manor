import { site } from "@/content/site";
import { homeHeroPhoto } from "@/content/images";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BreezeBlockPattern } from "@/components/ui/BreezeBlockPattern";
import { CommunityPhotoImage } from "@/components/ui/CommunityPhotoImage";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { pageCopy } from "@/content/pages";

export function HomeHero() {
  return (
    <section className="bg-neutral-surface py-6 md:py-10 lg:py-12">
      <Container className="grid overflow-hidden rounded-xl bg-brand-primary p-0 shadow-sm lg:grid-cols-12">
        <div className="on-dark relative flex flex-col justify-center px-6 pb-32 pt-8 text-neutral-surface sm:px-8 sm:pt-10 lg:col-span-5 lg:px-10 lg:pb-14 lg:pt-14">
          <p className="text-base font-semibold">
            {pageCopy.home.eyebrow}
          </p>
          <h1 className="mt-3 font-heading text-4xl font-medium leading-tight text-neutral-surface lg:text-5xl">
            A Place to Call Home.
          </h1>
          <p className="mt-5 max-w-prose text-xl leading-relaxed text-neutral-surface">
            {pageCopy.home.introduction}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink arrow href="/contact/" size="large">
              {pageCopy.common.scheduleTour}
            </ButtonLink>
            <a
              className="button-control button-outline inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-5 py-3 text-lg font-semibold underline underline-offset-4"
              href={`tel:${site.phone.tel}`}
            >
              <Icon name="phone" className="h-5 w-5" />
              <span>Call {site.phone.display}</span>
            </a>
          </div>
          <BreezeBlockPattern
            className="absolute bottom-5 right-5 h-20 w-20 text-neutral-surface/80 lg:hidden"
            id="breeze-block-panel"
          />
        </div>
        <div className="relative min-h-64 sm:min-h-80 lg:col-span-7 lg:min-h-[32rem]">
          <CommunityPhotoImage
            eager
            photo={homeHeroPhoto}
            sizes="(max-width: 1023px) 100vw, 58vw"
          />
          <BreezeBlockPattern
            className="absolute right-5 top-5 hidden h-28 w-28 text-neutral-surface/80 sm:right-8 sm:top-8 sm:h-40 sm:w-40 lg:block"
            id="breeze-block-image"
          />
        </div>
      </Container>
    </section>
  );
}
