import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#14161c] text-white hover:bg-[#2a2e38] border border-[#14161c] shadow-none",
  secondary:
    "bg-muted text-ink hover:bg-stone-warm border border-border-strong",
  outline:
    "bg-white text-ink hover:bg-[#14161c] hover:text-white border border-[#14161c]/35 hover:border-[#14161c]",
  ghost:
    "bg-transparent text-ink hover:bg-muted border border-transparent",
  danger:
    "bg-[#b91c1c] text-white hover:bg-[#991b1b] border border-[#b91c1c]",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-9 px-4 text-[11px] rounded-[2px]",
  md: "h-10 px-5 text-xs rounded-[2px]",
  lg: "h-12 px-7 text-xs rounded-[2px]",
  icon: "h-10 w-10 rounded-[2px]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "btn-kinetic inline-flex items-center justify-center gap-2 font-semibold uppercase tracking-[0.14em] transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
