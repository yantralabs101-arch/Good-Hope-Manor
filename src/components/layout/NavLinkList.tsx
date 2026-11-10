import Link from "next/link";
import { navigation } from "@/content/navigation";

type NavLinkListProps = {
  currentPath: string;
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
};

export function NavLinkList({
  currentPath,
  className = "",
  linkClassName = "",
  onNavigate,
}: NavLinkListProps) {
  const normalizedPath =
    currentPath === "/" ? "/" : `${currentPath.replace(/\/+$/, "")}/`;

  return (
    <ul className={className}>
      {navigation.map((item) => {
        const isCurrent = item.href === normalizedPath;

        return (
          <li key={item.href}>
            <Link
              aria-current={isCurrent ? "page" : undefined}
              className={`nav-pill inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2 text-base font-semibold text-typography-primary hover:bg-neutral-surface hover:text-brand-primary xl:px-3 ${
                isCurrent
                  ? "bg-brand-primary font-bold text-neutral-surface underline decoration-2 underline-offset-4 hover:bg-brand-primary hover:text-neutral-surface"
                  : ""
              } ${linkClassName}`}
              href={item.href}
              onClick={onNavigate}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
