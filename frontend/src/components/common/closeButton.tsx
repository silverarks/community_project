import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

type CloseButtonProps = Omit<ComponentProps<"button">, "type" | "children" | "aria-label">;

export function CloseButton({ className, ...props }: CloseButtonProps) {
	return (
		<button
			type="button"
			aria-label="닫기"
			className={cn(
				"inline-flex size-24 shrink-0 cursor-pointer items-center justify-center rounded-sm text-body-md text-tertiary outline-(--border-color-focus) hover:text-primary focus-visible:outline-2",
				className,
			)}
			{...props}>
			<span aria-hidden="true">✕</span>
		</button>
	);
}
