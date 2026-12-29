import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

const radioVariants = cva(
	"cursor-pointer items-center gap-8 text-body-sm text-primary has-disabled:cursor-not-allowed has-disabled:text-disabled",
	{
		variants: {
			variant: {
				default: "inline-flex",
				box: "flex h-40 rounded-md border border-default bg-surface px-16 has-checked:border-action-primary has-checked:bg-action-primary-subtle has-checked:font-medium has-checked:text-action-primary",
			},
		},
		defaultVariants: { variant: "default" },
	},
);

interface RadioProps
	extends Omit<ComponentProps<"input">, "type">,
		VariantProps<typeof radioVariants> {
	label: string;
	name: string;
}

export function Radio({ label, variant, className, ...props }: RadioProps) {
	return (
		<label className={cn(radioVariants({ variant }), className)}>
			<span className="relative flex shrink-0">
				<input
					type="radio"
					className="peer size-18 cursor-[inherit] appearance-none rounded-full border-2 border-strong bg-surface outline-(--border-color-focus) checked:border-action-primary focus-visible:outline-2 focus-visible:outline-offset-2 disabled:border-strong disabled:bg-action-disabled"
					{...props}
				/>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-5 hidden rounded-full bg-action-primary peer-checked:block peer-disabled:bg-(--border-color-strong)"
				/>
			</span>
			{label}
		</label>
	);
}
