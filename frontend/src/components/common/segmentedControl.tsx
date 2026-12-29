import { useId } from "react";
import { cn } from "@/utils/cn";

interface SegmentOption<T extends string> {
	value: T;
	label: string;
}

interface SegmentedControlProps<T extends string> {
	/** 화면에는 보이지 않고 읽기 프로그램에만 전달됩니다. */
	label: string;
	options: readonly SegmentOption<T>[];
	value: T;
	onChange: (value: T) => void;
	disabled?: boolean;
	className?: string;
}

export function SegmentedControl<T extends string>({
	label,
	options,
	value,
	onChange,
	disabled,
	className,
}: SegmentedControlProps<T>) {
	const name = useId();

	return (
		<fieldset
			aria-label={label}
			disabled={disabled}
			className={cn("flex h-40 min-w-0 rounded-md bg-subtle p-4", className)}>
			{options.map((option) => (
				<label
					key={option.value}
					className="relative flex h-32 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-sm px-12 text-label-md text-tertiary outline-(--border-color-focus) hover:text-primary has-disabled:cursor-not-allowed has-checked:bg-surface has-checked:text-action-primary has-disabled:text-disabled has-focus-visible:outline-2">
					<input
						type="radio"
						name={name}
						checked={option.value === value}
						onChange={() => onChange(option.value)}
						className="sr-only"
					/>
					{option.label}
				</label>
			))}
		</fieldset>
	);
}
