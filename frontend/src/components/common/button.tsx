import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
	"inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-md outline-(--border-color-focus) focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:text-disabled",
	{
		variants: {
			variant: {
				primary:
					"bg-action-primary text-on-brand enabled:hover:bg-action-primary-hover disabled:bg-action-disabled",
				secondary:
					"bg-action-secondary text-primary enabled:hover:bg-action-secondary-hover disabled:bg-action-disabled",
				ghost: "text-primary enabled:hover:bg-action-secondary",
				danger:
					"bg-status-danger text-on-brand enabled:hover:bg-status-danger/90 disabled:bg-action-disabled",
				primarySubtle:
					"bg-action-primary-subtle text-action-primary enabled:hover:text-action-primary-hover disabled:bg-action-disabled",
				outline:
					"border border-strong bg-surface text-primary enabled:hover:bg-surface-hover disabled:border-default disabled:bg-action-disabled",
				link: "text-link enabled:hover:underline",
			},
			size: {
				sm: "h-32 px-12 text-label-sm",
				md: "h-40 px-16 text-label-md",
				lg: "h-48 px-20 text-label-md",
			},
		},
		compoundVariants: [{ variant: "link", className: "px-4" }],
		defaultVariants: { variant: "primary", size: "md" },
	},
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ variant, size, type = "button", className, ...props }: ButtonProps) {
	return (
		<button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
	);
}
