import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

const badgeVariants = cva(
	"inline-flex h-20 shrink-0 items-center whitespace-nowrap rounded-sm px-8 text-label-sm",
	{
		variants: {
			variant: {
				new: "bg-community-badge-new-bg text-community-badge-new-text",
				hot: "bg-community-badge-hot-bg text-community-badge-hot-text",
				notice: "bg-community-badge-notice-bg text-community-badge-notice-text",
				admin: "bg-status-danger-subtle text-community-role-admin",
				level: "bg-action-primary-subtle text-community-badge-new-text",
			},
		},
	},
);

interface BadgeProps {
	variant: NonNullable<VariantProps<typeof badgeVariants>["variant"]>;
	className?: string;
	children: ReactNode;
}

export function Badge({ variant, className, children }: BadgeProps) {
	return <span className={cn(badgeVariants({ variant }), className)}>{children}</span>;
}
