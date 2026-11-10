import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { buttonClassName } from "@/components/ui/Button";
import type { ButtonSize, ButtonVariant } from "@/components/ui/Button";

type ButtonLinkProps = {
  children: ReactNode;
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  className?: string;
};

export function ButtonLink({
  children,
  href,
  variant = "primary",
  size = "default",
  arrow = false,
  onClick,
  className = "",
}: ButtonLinkProps) {
  return (
    <Link
      className={`${buttonClassName(variant, size, className)} text-center`}
      href={href}
      onClick={onClick}
    >
      <span>{children}</span>
      {arrow ? (
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-current/40"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            focusable="false"
            viewBox="0 0 24 24"
          >
            <path
              d="M5 12h14m-6-6 6 6-6 6"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
        </span>
      ) : null}
    </Link>
  );
}
