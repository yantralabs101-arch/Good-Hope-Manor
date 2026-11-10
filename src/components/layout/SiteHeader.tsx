import Link from "next/link";
import { site } from "@/content/site";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { MainNav } from "@/components/layout/MainNav";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { pageCopy } from "@/content/pages";

export function SiteHeader() {
  return (
    <header className="relative z-50">
      <div className="on-dark hidden bg-brand-primary text-neutral-surface lg:block">
        <Container className="flex min-h-11 items-center justify-between gap-6">
          <p className="text-base">
            {site.address.city}, {site.address.state}
          </p>
          <div className="flex items-center gap-5">
            <a
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-neutral-surface underline underline-offset-4"
              href={`tel:${site.phone.tel}`}
            >
              <Icon name="phone" />
              {site.phone.display}
            </a>
            <ButtonLink arrow href="/contact/">
              {pageCopy.common.scheduleTour}
            </ButtonLink>
          </div>
        </Container>
      </div>
      <div className="bg-neutral-surface shadow-sm">
        <Container className="flex min-h-20 items-center justify-between gap-3 py-3 lg:min-h-24">
          <Link
            className="shrink-0 font-heading text-xl font-bold text-brand-primary sm:text-2xl"
            href="/"
          >
            {site.name}
          </Link>
          <MainNav />
          <MobileMenu />
        </Container>
      </div>
    </header>
  );
}
