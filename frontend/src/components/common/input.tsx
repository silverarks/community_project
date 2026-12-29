import { type ComponentProps, useId } from "react";
import {
	type FieldStatus,
	FormField,
	fieldBoxVariants,
	fieldControlClass,
} from "@/components/common/formField";
import { cn } from "@/utils/cn";

interface InputProps extends ComponentProps<"input"> {
	label?: string;
	helperText?: string;
	status?: FieldStatus;
}

export function Input({
	label,
	helperText,
	status = "default",
	id,
	disabled,
	className,
	...props
}: InputProps) {
	const generatedId = useId();
	const controlId = id ?? generatedId;
	const helperId = `${controlId}-helper`;

	return (
		<FormField
			controlId={controlId}
			helperId={helperId}
			label={label}
			helperText={helperText}
			status={status}
			disabled={disabled}
			className={className}>
			<div
				className={cn(
					fieldBoxVariants({ status, disabled }),
					"flex h-40 items-center gap-8 px-12",
				)}>
				<input
					id={controlId}
					disabled={disabled}
					aria-invalid={status === "error"}
					aria-describedby={helperText ? helperId : undefined}
					className={cn(fieldControlClass, "h-full flex-1")}
					{...props}
				/>
				{status === "success" && (
					<span aria-hidden="true" className="font-bold text-status-success">
						✓
					</span>
				)}
			</div>
		</FormField>
	);
}
