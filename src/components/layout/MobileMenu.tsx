"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { pageCopy } from "@/content/pages";
import { NavLinkList } from "@/components/layout/NavLinkList";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    focusable?.[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <div className="xl:hidden">
      <button
        aria-controls="mobile-navigation"
        aria-expanded={isOpen}
        className="button-control button-outline inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-lg font-semibold"
        onClick={() => setIsOpen((open) => !open)}
        ref={toggleRef}
        type="button"
      >
        <Icon name={isOpen ? "close" : "menu"} />
        <span>Menu</span>
      </button>
      {isOpen ? (
        <>
          <button
            aria-label="Close navigation menu"
            className="fixed inset-0 z-40 cursor-default bg-typography-primary/50"
            onClick={closeMenu}
            tabIndex={-1}
            type="button"
          />
          <div
            aria-labelledby="mobile-navigation-title"
            aria-modal="true"
            className="fixed inset-y-0 right-0 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-y-auto bg-neutral-surface p-5 shadow-lg"
            id="mobile-navigation"
            ref={panelRef}
            role="dialog"
          >
            <div className="flex items-center justify-between gap-4">
              <h2
                className="font-heading text-2xl font-semibold text-brand-primary"
                id="mobile-navigation-title"
              >
                {site.name}
              </h2>
              <button
                className="button-control button-ghost inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-lg font-semibold"
                onClick={closeMenu}
                type="button"
              >
                <Icon name="close" />
                <span>Close</span>
              </button>
            </div>
            <nav aria-label="Primary" className="mt-6">
              <NavLinkList
                className="flex flex-col gap-2"
                currentPath={pathname}
                linkClassName="w-full px-4"
                onNavigate={() => setIsOpen(false)}
              />
            </nav>
            <ButtonLink
              arrow
              className="mt-6 w-full"
              href="/contact/"
              onClick={() => setIsOpen(false)}
            >
              {pageCopy.common.scheduleTour}
            </ButtonLink>
          </div>
        </>
      ) : null}
    </div>
  );
}
