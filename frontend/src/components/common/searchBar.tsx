import { useRef } from "react";

interface SearchBarProps {
	value: string;
	onChange: (value: string) => void;
	onSubmit: () => void;
	placeholder?: string;
	className?: string;
}

export function SearchBar({
	value,
	onChange,
	onSubmit,
	placeholder = "검색어를 입력하세요",
	className,
}: SearchBarProps) {
	const inputRef = useRef<HTMLInputElement>(null);

	const clearQuery = () => {
		onChange("");
		inputRef.current?.focus();
	};

	return (
		<search className={className}>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					onSubmit();
				}}
				className="flex h-full items-center gap-8 rounded-full border border-transparent bg-subtle px-16 text-body-sm focus-within:border-action-primary focus-within:bg-surface">
				<span aria-hidden="true">🔍</span>
				<input
					ref={inputRef}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					placeholder={placeholder}
					aria-label="검색어"
					enterKeyHint="search"
					className="h-full min-w-0 flex-1 bg-transparent text-primary outline-none placeholder:text-tertiary"
				/>
				{value && (
					<button
						type="button"
						aria-label="검색어 지우기"
						onClick={clearQuery}
						className="cursor-pointer rounded-sm px-4 text-tertiary outline-(--border-color-focus) hover:text-primary focus-visible:outline-2">
						<span aria-hidden="true">✕</span>
					</button>
				)}
			</form>
		</search>
	);
}
