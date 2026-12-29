import { cloneElement, type ReactElement, useId } from "react";
import { cn } from "@/utils/cn";

interface TooltipProps {
	text: string;
	className?: string;
	/** 마우스를 올리거나 초점을 받을 요소 하나입니다. */
	children: ReactElement<{ "aria-describedby"?: string }>;
}

export function Tooltip({ text, className, children }: TooltipProps) {
	const tooltipId = useId();

	return (
		<span className={cn("group relative inline-flex", className)}>
			{cloneElement(children, { "aria-describedby": tooltipId })}
			{/* 화면 테마와 관계없이 항상 어두운 배경이므로 다크 토큰을 씁니다. */}
			<span
				id={tooltipId}
				role="tooltip"
				data-theme="dark"
				className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-8 -translate-x-1/2 whitespace-nowrap rounded-md border border-default bg-surface px-14 py-8 text-caption text-primary group-focus-within:visible group-hover:visible">
				{text}
			</span>
		</span>
	);
}
