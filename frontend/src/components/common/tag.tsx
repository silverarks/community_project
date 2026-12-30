import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

interface TagProps extends Omit<ComponentProps<"button">, "type" | "aria-pressed"> {
	/** 선택할 수 있는 태그에만 넘깁니다. 넘기지 않으면 일반 버튼으로 읽힙니다. */
	isSelected?: boolean;
}

export function Tag({ isSelected, className, ...props }: TagProps) {
	return (
		<button
			type="button"
			aria-pressed={isSelected}
			className={cn(
				"inline-flex h-28 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border border-transparent bg-subtle px-11 text-label-md text-secondary outline-(--border-color-focus) focus-visible:outline-2 focus-visible:outline-offset-2 enabled:hover:text-primary disabled:cursor-not-allowed disabled:text-disabled",
				isSelected &&
					"border-focus bg-action-primary-subtle text-action-primary enabled:hover:text-action-primary-hover",
				className,
			)}
			{...props}
		/>
	);
}
