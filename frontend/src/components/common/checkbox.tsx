import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
	label: string;
}

export function Checkbox({ label, className, ...props }: CheckboxProps) {
	return (
		<label
			className={cn(
				"inline-flex cursor-pointer items-center gap-8 text-body-sm text-secondary has-disabled:cursor-not-allowed has-disabled:text-disabled",
				className,
			)}>
			<span className="relative flex shrink-0">
				<input
					type="checkbox"
					className="peer size-20 cursor-[inherit] appearance-none rounded-sm border border-strong bg-surface outline-(--border-color-focus) checked:border-action-primary checked:bg-action-primary focus-visible:outline-2 focus-visible:outline-offset-2 disabled:border-strong disabled:bg-action-disabled"
					{...props}
				/>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 hidden items-center justify-center font-bold text-label-md text-on-brand peer-checked:flex peer-disabled:text-disabled">
					✓
				</span>
			</span>
			{label}
		</label>
	);
}
