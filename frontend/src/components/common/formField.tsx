import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export type FieldStatus = "default" | "error" | "success";

export const fieldBoxVariants = cva("rounded-md border bg-surface text-body-sm text-primary", {
	variants: {
		status: {
			default:
				"border-default focus-within:border-focus focus-within:inset-ring-(--border-color-focus) focus-within:inset-ring-1",
			error: "border-status-danger inset-ring-1 inset-ring-status-danger",
			success: "border-status-success focus-within:inset-ring-1 inset-ring-status-success",
		},
		disabled: {
			true: "border-subtle bg-action-disabled text-disabled",
		},
	},
});

export const fieldControlClass =
	"min-w-0 bg-transparent outline-none placeholder:text-tertiary disabled:cursor-not-allowed disabled:placeholder:text-disabled";

const HELPER_COLORS = {
	default: "text-tertiary",
	error: "text-status-danger",
	success: "text-status-success",
} as const satisfies Record<FieldStatus, string>;

interface FormFieldProps {
	controlId: string;
	helperId: string;
	label?: string;
	helperText?: string;
	status: FieldStatus;
	disabled?: boolean;
	className?: string;
	children: ReactNode;
}

export function FormField({
	controlId,
	helperId,
	label,
	helperText,
	status,
	disabled,
	className,
	children,
}: FormFieldProps) {
	return (
		<div className={cn("flex flex-col gap-8", className)}>
			{label && (
				<label
					htmlFor={controlId}
					className={cn("text-label-md text-primary", disabled && "text-disabled")}>
					{label}
				</label>
			)}
			{children}
			{helperText && (
				<p
					id={helperId}
					className={cn("text-caption", HELPER_COLORS[status], disabled && "text-disabled")}>
					{helperText}
				</p>
			)}
		</div>
	);
}
