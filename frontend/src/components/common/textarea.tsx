import { type ComponentProps, useId } from "react";
import {
	type FieldStatus,
	FormField,
	fieldBoxVariants,
	fieldControlClass,
} from "@/components/common/formField";
import { cn } from "@/utils/cn";

interface TextareaProps extends Omit<ComponentProps<"textarea">, "maxLength"> {
	value: string;
	label?: string;
	helperText?: string;
	status?: FieldStatus;
	/** 넘겨도 입력을 막지 않고 에러로 표시합니다. */
	countLimit?: number;
}

export function Textarea({
	value,
	label,
	helperText,
	status = "default",
	countLimit,
	id,
	rows = 2,
	disabled,
	className,
	...props
}: TextareaProps) {
	const generatedId = useId();
	const controlId = id ?? generatedId;
	const helperId = `${controlId}-helper`;
	const characterCount = [...value].length;
	const isOverLimit = countLimit !== undefined && characterCount > countLimit;
	const currentStatus = isOverLimit ? "error" : status;

	return (
		<FormField
			controlId={controlId}
			helperId={helperId}
			label={label}
			helperText={helperText}
			status={currentStatus}
			disabled={disabled}
			className={className}>
			<div
				className={cn(
					fieldBoxVariants({ status: currentStatus, disabled }),
					"flex flex-col gap-8 px-14 py-12",
				)}>
				<textarea
					id={controlId}
					value={value}
					rows={rows}
					disabled={disabled}
					aria-invalid={currentStatus === "error"}
					aria-describedby={helperText ? helperId : undefined}
					className={cn(fieldControlClass, "resize-none")}
					{...props}
				/>
				{countLimit !== undefined && (
					<span
						className={cn(
							"self-end text-caption text-tertiary",
							isOverLimit && "text-status-danger",
							disabled && "text-disabled",
						)}>
						{characterCount} / {countLimit}
					</span>
				)}
			</div>
		</FormField>
	);
}
