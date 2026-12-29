import { cn } from "@/utils/cn";

const TOAST_STYLES = {
	success: { icon: "✓", color: "text-primary" },
	error: { icon: "!", color: "text-status-danger" },
	info: { icon: "ⓘ", color: "text-secondary" },
} as const;

interface ToastProps {
	status: keyof typeof TOAST_STYLES;
	message: string;
	action?: { label: string; onClick: () => void };
	className?: string;
}

export function Toast({ status, message, action, className }: ToastProps) {
	const { icon, color } = TOAST_STYLES[status];

	return (
		// 화면 테마와 관계없이 항상 어두운 배경이므로 다크 토큰을 씁니다.
		<div
			data-theme="dark"
			role={status === "error" ? "alert" : "status"}
			className={cn(
				"flex min-h-48 w-380 items-center gap-12 border border-default bg-surface px-16 text-body-sm",
				color,
				className,
			)}>
			<span aria-hidden="true">{icon}</span>
			<span className="flex-1">{message}</span>
			{action && (
				<button
					type="button"
					onClick={action.onClick}
					className="shrink-0 cursor-pointer rounded-sm outline-(--border-color-focus) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
					{action.label}
				</button>
			)}
		</div>
	);
}
