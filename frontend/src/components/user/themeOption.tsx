import { useId } from "react";
import { cn } from "@/utils/cn";

const THEME_OPTIONS = [
	{
		value: "light",
		icon: "☀",
		label: "라이트",
		cardClass:
			"bg-theme-preview-light-bg text-theme-preview-light-text has-checked:text-theme-preview-light-brand",
		previewClass: "border-theme-preview-light-border bg-theme-preview-light-surface",
	},
	{
		value: "dark",
		icon: "☾",
		label: "다크",
		cardClass:
			"bg-theme-preview-dark-bg text-theme-preview-dark-text has-checked:text-theme-preview-dark-brand",
		previewClass: "border-theme-preview-dark-border bg-theme-preview-dark-surface",
	},
] as const;

export type Theme = (typeof THEME_OPTIONS)[number]["value"];

interface ThemeOptionProps {
	value: Theme;
	onChange: (theme: Theme) => void;
	className?: string;
}

/** 라이트와 다크 선택지를 함께 그립니다. 카드 색은 현재 화면 테마와 무관하게 고정입니다. */
export function ThemeOption({ value, onChange, className }: ThemeOptionProps) {
	const name = useId();

	return (
		<fieldset aria-label="테마" className={cn("flex min-w-0 gap-12", className)}>
			{THEME_OPTIONS.map((option) => (
				<label
					key={option.value}
					className={cn(
						"relative flex h-84 w-124 shrink-0 cursor-pointer flex-col items-center justify-center gap-8 rounded-lg border border-default text-label-md outline-(--border-color-focus) has-checked:border-2 has-checked:border-action-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
						option.cardClass,
					)}>
					<input
						type="radio"
						name={name}
						checked={option.value === value}
						onChange={() => onChange(option.value)}
						className="sr-only"
					/>
					<span
						aria-hidden="true"
						className={cn("h-30 w-92 rounded-sm border", option.previewClass)}
					/>
					<span>
						<span aria-hidden="true">{option.icon} </span>
						{option.label}
					</span>
				</label>
			))}
		</fieldset>
	);
}
