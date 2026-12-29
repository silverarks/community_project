import { type KeyboardEvent, useId, useRef, useState } from "react";
import {
	type FieldStatus,
	FormField,
	fieldBoxVariants,
	fieldControlClass,
} from "@/components/common/formField";
import { cn } from "@/utils/cn";

interface TagInputProps {
	label: string;
	tags: readonly string[];
	onChange: (tags: string[]) => void;
	maxCount?: number;
	placeholder?: string;
	helperText?: string;
	status?: FieldStatus;
	disabled?: boolean;
	className?: string;
}

function parseTags(text: string) {
	return text
		.split(",")
		.map((tag) => tag.trim().replace(/^#+/, "").trim())
		.filter(Boolean);
}

export function TagInput({
	label,
	tags,
	onChange,
	maxCount = Number.POSITIVE_INFINITY,
	placeholder = "태그 입력",
	helperText,
	status = "default",
	disabled,
	className,
}: TagInputProps) {
	const [draft, setDraft] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);
	const controlId = useId();
	const helperId = `${controlId}-helper`;
	const isFull = tags.length >= maxCount;

	const commitDraft = () => {
		const nextTags = [...new Set([...tags, ...parseTags(draft)])].slice(0, maxCount);
		if (nextTags.length > tags.length) onChange(nextTags);
		setDraft("");
	};

	const removeTag = (removedTag: string) => {
		onChange(tags.filter((tag) => tag !== removedTag));
		inputRef.current?.focus();
	};

	const handleKeyDown = (event: KeyboardEvent) => {
		// 한글을 조합하는 중에 누른 Enter는 글자를 확정하는 키이므로 태그로 만들지 않습니다.
		if (event.nativeEvent.isComposing) return;

		if (event.key === "Enter" || event.key === ",") {
			event.preventDefault();
			commitDraft();
			return;
		}
		const lastTag = tags.at(-1);
		if (event.key === "Backspace" && draft === "" && lastTag !== undefined) removeTag(lastTag);
	};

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
					"flex min-h-44 flex-wrap items-center gap-8 px-14 py-9",
				)}>
				{tags.map((tag) => (
					<span
						key={tag}
						className={cn(
							"inline-flex h-24 items-center gap-6 rounded-sm bg-action-primary-subtle px-8 text-action-primary text-label-md",
							disabled && "bg-action-secondary-hover text-disabled",
						)}>
						#{tag}
						<button
							type="button"
							aria-label={`${tag} 삭제`}
							disabled={disabled}
							onClick={() => removeTag(tag)}
							className="cursor-pointer rounded-sm text-label-sm outline-(--border-color-focus) focus-visible:outline-2 enabled:hover:text-action-primary-hover disabled:cursor-not-allowed">
							<span aria-hidden="true">✕</span>
						</button>
					</span>
				))}
				<input
					ref={inputRef}
					id={controlId}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onKeyDown={handleKeyDown}
					onBlur={commitDraft}
					readOnly={isFull}
					placeholder={isFull ? undefined : placeholder}
					disabled={disabled}
					aria-invalid={status === "error"}
					aria-describedby={helperText ? helperId : undefined}
					className={cn(fieldControlClass, "h-24 min-w-80 flex-1")}
				/>
			</div>
		</FormField>
	);
}
