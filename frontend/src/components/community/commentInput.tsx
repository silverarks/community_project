import { Avatar } from "@/components/common/avatar";
import { cn } from "@/utils/cn";

interface CommentInputProps {
	/** 입력창의 이름과 기본 안내 문구에 쓰입니다. 답글 입력창에는 "답글"을 넘깁니다. */
	label?: string;
	userName: string;
	userImageUrl?: string | null;
	value: string;
	onChange: (value: string) => void;
	/** 빈 댓글일 때는 호출되지 않습니다. */
	onSubmit: () => void;
	placeholder?: string;
	disabled?: boolean;
	className?: string;
}

export function CommentInput({
	label = "댓글",
	userName,
	userImageUrl,
	value,
	onChange,
	onSubmit,
	placeholder = `${label}을 입력하세요...`,
	disabled,
	className,
}: CommentInputProps) {
	const isBlank = value.trim() === "";

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				if (!isBlank && !disabled) onSubmit();
			}}
			className={cn("flex items-center gap-8", className)}>
			<Avatar name={userName} imageUrl={userImageUrl} />
			<div className="flex h-36 min-w-0 flex-1 items-center gap-8 rounded-full border border-transparent bg-subtle px-13 text-body-sm focus-within:border-action-primary focus-within:bg-surface">
				<input
					value={value}
					onChange={(event) => onChange(event.target.value)}
					placeholder={placeholder}
					disabled={disabled}
					aria-label={label}
					enterKeyHint="send"
					className="h-full min-w-0 flex-1 bg-transparent text-primary outline-none placeholder:text-tertiary disabled:cursor-not-allowed disabled:text-disabled"
				/>
				<button
					type="submit"
					aria-label={`${label} 등록`}
					disabled={disabled || isBlank}
					className="cursor-pointer rounded-sm text-action-primary outline-(--border-color-focus) focus-visible:outline-2 enabled:hover:text-action-primary-hover disabled:cursor-not-allowed disabled:text-disabled">
					<span aria-hidden="true">➤</span>
				</button>
			</div>
		</form>
	);
}
