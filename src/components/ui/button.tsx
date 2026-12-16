import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-cta text-cta-foreground hover:bg-cta-hover active:bg-cta-pressed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none",
        // The main call to action on a page. One blue for everything clickable
        // (#005691), the deep blue only on hover, darker when pressed, and a
        // grey surface when disabled (colour brief, 2026-12-09).
        cta: "bg-cta font-semibold text-cta-foreground shadow-xs hover:bg-cta-hover active:bg-cta-pressed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline:
          "border border-border-control bg-card text-brand shadow-xs hover:bg-muted disabled:text-muted-foreground disabled:opacity-100 dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-brand hover:bg-muted",
        ghost:
          "text-brand hover:bg-muted dark:hover:bg-accent/50",
        link: "text-brand underline underline-offset-4 hover:text-cta-hover",
      },
      size: {
        // Heights 32, 40 and 48, with the sides twice the top and bottom
        // padding; next to an icon the icon side is a step smaller, so the
        // button looks centred (layout rules, 2026-12-16).
        default:
          "h-10 px-4 has-[>svg:last-child]:pr-3 has-[>svg:first-child]:pl-3",
        xs: "h-6 gap-1 rounded-full px-2 text-xs has-[>svg]:px-1 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-2 rounded-full px-3 has-[>svg:last-child]:pr-2 has-[>svg:first-child]:pl-2",
        lg: "h-12 rounded-full px-6 text-base has-[>svg:last-child]:pr-4 has-[>svg:first-child]:pl-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-full [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
