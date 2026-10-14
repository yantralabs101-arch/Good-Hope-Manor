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
    <header className="relative z-30 bg-neutral-base shadow-sm">
      <div className="hidden border-b border-brand-accent/30 lg:block">
        <Container className="flex min-h-16 items-center justify-end gap-6">
          <a
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-secondary underline"
            href={`tel:${site.phone.tel}`}
          >
            <Icon name="phone" />
            {site.phone.display}
          </a>
          <ButtonLink href="/contact/">
            {pageCopy.common.scheduleTour}
          </ButtonLink>
        </Container>
      </div>
      <Container className="flex min-h-20 items-center justify-between gap-4 py-3 lg:min-h-24">
        <Link
          className="font-heading text-xl font-bold text-brand-primary sm:text-2xl"
          href="/"
        >
          {site.name}
        </Link>
        <MainNav />
        <MobileMenu />
      </Container>
    </header>
  );
}
