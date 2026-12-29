import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

interface ToggleProps extends Omit<ComponentProps<"input">, "type" | "role" | "aria-label"> {
	/** 화면에는 보이지 않고 읽기 프로그램에만 전달됩니다. */
	label: string;
}

export function Toggle({ label, className, ...props }: ToggleProps) {
	return (
		<span className={cn("relative inline-flex shrink-0", className)}>
			<input
				type="checkbox"
				// biome-ignore lint/a11y/useAriaPropsForRole: 네이티브 체크박스가 선택 상태를 직접 전달합니다.
				role="switch"
				aria-label={label}
				className="peer h-22 w-40 cursor-pointer appearance-none rounded-full bg-(--border-color-strong) outline-(--border-color-focus) transition-colors checked:bg-action-primary focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-action-secondary-hover disabled:checked:bg-action-primary/33"
				{...props}
			/>
			<span
				aria-hidden="true"
				className="pointer-events-none absolute top-2 left-2 size-18 rounded-full bg-surface transition-transform peer-checked:translate-x-18"
			/>
		</span>
	);
}
