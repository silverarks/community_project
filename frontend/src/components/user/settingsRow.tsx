import { useId } from "react";
import { Button } from "@/components/common/button";
import { Toggle } from "@/components/common/toggle";
import { cn } from "@/utils/cn";

interface SettingsInfoRowProps {
	label: string;
	value: string;
	/** 넘기지 않으면 변경 버튼이 나타나지 않습니다. */
	onEdit?: () => void;
	className?: string;
}

export function SettingsInfoRow({ label, value, onEdit, className }: SettingsInfoRowProps) {
	return (
		<div className={cn("flex h-36 items-center text-body-sm", className)}>
			<span className="w-96 shrink-0 text-tertiary">{label}</span>
			<span className="min-w-0 flex-1 truncate text-primary">{value}</span>
			{onEdit && (
				<Button
					variant="link"
					aria-label={`${label} 변경`}
					onClick={onEdit}
					className="ml-16 h-auto px-0">
					변경
				</Button>
			)}
		</div>
	);
}

interface SettingsToggleRowProps {
	label: string;
	isOn: boolean;
	onChange: (isOn: boolean) => void;
	disabled?: boolean;
	className?: string;
}

export function SettingsToggleRow({
	label,
	isOn,
	onChange,
	disabled,
	className,
}: SettingsToggleRowProps) {
	const toggleId = useId();

	return (
		<label
			htmlFor={toggleId}
			className={cn(
				"flex h-36 cursor-pointer items-center justify-between gap-16 text-body-sm text-primary has-disabled:cursor-not-allowed has-disabled:text-disabled",
				className,
			)}>
			<span className="min-w-0 truncate">{label}</span>
			<Toggle
				id={toggleId}
				label={label}
				checked={isOn}
				disabled={disabled}
				onChange={(event) => onChange(event.target.checked)}
			/>
		</label>
	);
}

interface SettingsDangerRowProps {
	label: string;
	description: string;
	onClick: () => void;
	className?: string;
}

export function SettingsDangerRow({
	label,
	description,
	onClick,
	className,
}: SettingsDangerRowProps) {
	const descriptionId = useId();

	return (
		<div className={cn("flex flex-col items-start", className)}>
			<button
				type="button"
				aria-describedby={descriptionId}
				onClick={onClick}
				className="cursor-pointer rounded-sm text-label-md text-status-danger outline-(--border-color-focus) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
				{label}
			</button>
			<p id={descriptionId} className="text-caption text-tertiary">
				{description}
			</p>
		</div>
	);
}
