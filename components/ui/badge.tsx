import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-bold tracking-[-0.01em]",
  {
    variants: {
      variant: {
        default: "border-[#0f1113] bg-[#dbeafe] text-[#0f2459]",
        secondary: "border-[#0f1113] bg-[#fef3c7] text-[#3c2b10]",
        outline: "border-[#0f1113] bg-white text-[#0f1113]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
