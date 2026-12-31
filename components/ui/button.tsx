import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-bold transition-colors disabled:pointer-events-none disabled:opacity-50 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0_#0f1113]",
  {
    variants: {
      variant: {
        default:
          "border-2 border-[#0f1113] bg-primary text-primary-foreground shadow-[2px_2px_0_#0f1113] hover:bg-[#2781f6]",
        secondary:
          "border-2 border-[#0f1113] bg-[#f4f6fa] text-[#0f1113] shadow-[2px_2px_0_#0f1113] hover:bg-[#e8edf5]",
        outline:
          "border-2 border-[#0f1113] bg-white text-[#0f1113] shadow-[2px_2px_0_#0f1113] hover:bg-[#f4f6fa]",
        ghost: "hover:bg-[#f4f4f6] hover:text-foreground active:translate-x-0 active:translate-y-0 active:shadow-none",
        destructive:
          "border-2 border-[#0f1113] bg-destructive text-destructive-foreground shadow-[2px_2px_0_#0f1113] hover:bg-destructive/90",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3",
        lg: "h-11 rounded-lg px-6",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
