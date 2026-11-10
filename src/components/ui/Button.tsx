import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "inverted"
  | "ghost";
export type ButtonSize = "default" | "large";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "button-primary",
  secondary: "button-secondary",
  outline: "button-outline",
  inverted: "button-inverted",
  ghost: "button-ghost",
};

const sizeClasses: Record<ButtonSize, string> = {
  default: "min-h-12 px-6 py-3 text-lg",
  large: "min-h-14 px-7 py-3 text-xl",
};

export function buttonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className: string,
) {
  return `button-control inline-flex items-center justify-center gap-3 whitespace-nowrap rounded-full border-2 font-semibold ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
}

export function Button({
  children,
  className = "",
  size = "default",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClassName(variant, size, className)}
      {...props}
    >
      {children}
    </button>
  );
}
