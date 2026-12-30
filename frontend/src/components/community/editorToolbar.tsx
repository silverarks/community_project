import { Fragment } from "react";
import { cn } from "@/utils/cn";

const TOOL_GROUPS = [
	[
		{ action: "bold", icon: "B", label: "굵게", isToggle: true },
		{ action: "italic", icon: "I", label: "기울임", isToggle: true },
		{ action: "underline", icon: "U", label: "밑줄", isToggle: true },
		{ action: "strikethrough", icon: "S", label: "취소선", isToggle: true },
	],
	[
		{ action: "heading1", icon: "H1", label: "제목 1", isToggle: true },
		{ action: "heading2", icon: "H2", label: "제목 2", isToggle: true },
	],
	[
		{ action: "bulletList", icon: "•≡", label: "목록", isToggle: true },
		{ action: "orderedList", icon: "1≡", label: "번호 목록", isToggle: true },
		{ action: "quote", icon: "❝", label: "인용", isToggle: true },
		{ action: "code", icon: "</>", label: "코드", isToggle: true },
	],
	[
		{ action: "link", icon: "🔗", label: "링크", isToggle: true },
		{ action: "image", icon: "🖼️", label: "이미지", isToggle: false },
		{ action: "emoji", icon: "😀", label: "이모지", isToggle: false },
	],
] as const;

export type EditorAction = (typeof TOOL_GROUPS)[number][number]["action"];

interface EditorToolbarProps {
	/** 지금 커서 위치에 적용된 서식입니다. */
	activeActions: readonly EditorAction[];
	onAction: (action: EditorAction) => void;
	disabled?: boolean;
	className?: string;
}

export function EditorToolbar({
	activeActions,
	onAction,
	disabled,
	className,
}: EditorToolbarProps) {
	return (
		<fieldset
			aria-label="서식 도구"
			disabled={disabled}
			className={cn(
				"flex w-fit items-center gap-4 rounded-md border border-default bg-canvas px-8 py-5",
				className,
			)}>
			{TOOL_GROUPS.map((tools, groupIndex) => (
				<Fragment key={tools[0].action}>
					{groupIndex > 0 && (
						<span aria-hidden="true" className="h-20 w-1 bg-(--border-color-strong)" />
					)}
					{tools.map(({ action, icon, label, isToggle }) => (
						<button
							key={action}
							type="button"
							aria-label={label}
							aria-pressed={isToggle ? activeActions.includes(action) : undefined}
							// 버튼을 눌러도 본문의 초점과 선택 영역이 풀리지 않게 합니다.
							onMouseDown={(event) => event.preventDefault()}
							onClick={() => onAction(action)}
							className="flex size-32 cursor-pointer items-center justify-center rounded-sm text-label-md text-secondary outline-(--border-color-focus) focus-visible:outline-2 enabled:hover:bg-action-secondary-hover enabled:hover:text-primary disabled:cursor-not-allowed disabled:text-disabled enabled:aria-pressed:bg-action-primary-subtle enabled:aria-pressed:text-action-primary">
							<span aria-hidden="true">{icon}</span>
						</button>
					))}
				</Fragment>
			))}
		</fieldset>
	);
}
