import Link from "next/link";
import { navigation } from "@/content/navigation";

type NavLinkListProps = {
  currentPath: string;
  className?: string;
  linkClassName?: string;
};

export function NavLinkList({
  currentPath,
  className = "",
  linkClassName = "",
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
              className={`inline-flex min-h-11 items-center rounded-sm px-3 text-lg font-medium text-typography-primary hover:text-brand-primary ${
                isCurrent
                  ? "border-b-[3px] border-brand-primary font-bold"
                  : ""
              } ${linkClassName}`}
              href={item.href}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
