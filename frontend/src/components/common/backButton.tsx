import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

type BackButtonProps = Omit<ComponentProps<"button">, "type" | "children" | "aria-label">;

export function BackButton({ className, ...props }: BackButtonProps) {
	return (
		<button
			type="button"
			aria-label="이전 화면"
			className={cn(
				"inline-flex size-32 shrink-0 cursor-pointer items-center justify-center rounded-full bg-action-secondary font-medium text-body-md text-secondary outline-(--border-color-focus) hover:bg-action-secondary-hover hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2",
				className,
			)}
			{...props}>
			<span aria-hidden="true">←</span>
		</button>
	);
}
