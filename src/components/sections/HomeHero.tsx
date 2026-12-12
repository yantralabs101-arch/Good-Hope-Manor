import Image from "next/image";
import { site } from "@/content/site";
import {
  homeHeroBackground,
  homeHeroBackgroundMobile,
} from "@/content/images";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BreezeBlockPattern } from "@/components/ui/BreezeBlockPattern";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { pageCopy } from "@/content/pages";

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-neutral-base py-8 md:py-12 lg:py-16">
      <picture className="absolute inset-0 -z-10">
        <source
          media="(max-width: 639px)"
          srcSet={homeHeroBackgroundMobile.src}
        />
        <Image
          alt={homeHeroBackground.alt}
          className="object-cover object-[50%_42%] sm:object-[50%_48%]"
          fetchPriority="high"
          fill
          loading="eager"
          sizes="100vw"
          src={homeHeroBackground.src}
        />
      </picture>
      <div aria-hidden="true" className="home-hero-wash absolute inset-0 -z-10" />
      <Container className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="relative isolate p-6 motion-safe:animate-[home-hero-reveal_200ms_ease-out_both] sm:p-8 lg:col-span-5 lg:p-9">
          <div
            aria-hidden="true"
            className="home-hero-backdrop pointer-events-none absolute inset-0 -z-10"
          />
          <h1 className="home-hero-heading font-heading text-4xl leading-tight text-brand-primary lg:text-5xl">
            {pageCopy.home.title}
          </h1>
          <p className="home-hero-introduction mt-4 max-w-prose font-heading text-2xl font-medium leading-relaxed tracking-[0.01em] text-white sm:mt-5">
            {pageCopy.home.subtitle}
          </p>
          <p className="mt-3 max-w-prose text-lg leading-relaxed text-white">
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
            className="absolute bottom-5 right-5 h-20 w-20 text-brand-primary xl:hidden"
            id="breeze-block-panel"
          />
        </div>
        <BreezeBlockPattern
          className="absolute right-8 top-8 hidden h-28 w-28 text-brand-primary xl:block"
          id="breeze-block-image"
        />
      </Container>
    </section>
  );
}
