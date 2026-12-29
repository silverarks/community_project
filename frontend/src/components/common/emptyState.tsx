import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

const iconVariants = cva(
	"flex size-64 items-center justify-center rounded-full text-action-primary text-heading-md",
	{
		variants: {
			tone: {
				brand: "bg-action-primary-subtle",
				neutral: "bg-subtle",
				danger: "bg-status-danger-subtle",
			},
		},
		defaultVariants: { tone: "brand" },
	},
);

interface EmptyStateProps extends VariantProps<typeof iconVariants> {
	icon: ReactNode;
	title: string;
	description: string;
	action?: ReactNode;
	className?: string;
}

export function EmptyState({ icon, title, description, action, tone, className }: EmptyStateProps) {
	return (
		<div
			className={cn(
				"flex flex-col items-center gap-12 rounded-lg border border-default bg-surface px-24 py-40 text-center",
				className,
			)}>
			<span aria-hidden="true" className={iconVariants({ tone })}>
				{icon}
			</span>
			<h2 className="text-heading-sm text-primary">{title}</h2>
			<p className="text-body-sm text-tertiary">{description}</p>
			{action}
		</div>
	);
}
