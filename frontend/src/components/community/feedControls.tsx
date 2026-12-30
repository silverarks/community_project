import { Avatar } from "@/components/common/avatar";
import { cn } from "@/utils/cn";

interface ComposerProps {
	userName: string;
	userImageUrl?: string | null;
	boardName: string;
	onClick: () => void;
	className?: string;
}

/** 누르면 글쓰기로 이어지는 입력창 모양의 버튼입니다. */
export function Composer({ userName, userImageUrl, boardName, onClick, className }: ComposerProps) {
	return (
		<div
			className={cn(
				"flex h-76 w-648 items-center gap-12 rounded-lg border border-default bg-surface px-16",
				className,
			)}>
			<Avatar name={userName} imageUrl={userImageUrl} />
			<button
				type="button"
				onClick={onClick}
				className="h-40 min-w-0 flex-1 cursor-pointer truncate rounded-md bg-subtle px-16 text-left text-body-sm text-secondary outline-(--border-color-focus) hover:bg-action-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2">
				{boardName}에 어떤 이야기를 나누고 싶나요?
			</button>
		</div>
	);
}

interface NoticeBarProps {
	title: string;
	/** 보이는 공지를 뺀 나머지 개수입니다. */
	otherCount?: number;
	onClick: () => void;
	className?: string;
}

export function NoticeBar({ title, otherCount = 0, onClick, className }: NoticeBarProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(
				"flex h-40 w-648 cursor-pointer items-center gap-10 rounded-lg bg-action-primary-subtle px-16 text-left text-body-sm text-secondary outline-(--border-color-focus) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2",
				className,
			)}>
			<span className="shrink-0 font-bold text-action-primary">
				<span aria-hidden="true">📌 </span>
				공지
			</span>
			<span className="truncate">{title}</span>
			<span className="ml-14 shrink-0">
				{otherCount > 0 && `외 ${otherCount}건 `}
				<span aria-hidden="true">›</span>
			</span>
		</button>
	);
}
