import { Tooltip } from "@/components/common/tooltip";
import { Vote, type VoteDirection } from "@/components/community/vote";
import { cn } from "@/utils/cn";

const actionClass =
	"inline-flex cursor-pointer items-center gap-8 rounded-sm outline-(--border-color-focus) hover:text-action-primary focus-visible:outline-2 focus-visible:outline-offset-2";

export interface PostActionsProps {
	upvoteCount: number;
	downvoteCount: number;
	myVote: VoteDirection | null;
	onVote: (direction: VoteDirection) => void;
	commentCount: number;
	isCommentsOpen: boolean;
	/** 펼친 댓글 영역의 id입니다. */
	commentsId: string;
	/** 댓글을 펼치거나 접으려고 할 때 호출됩니다. */
	onCommentsToggle: () => void;
	shareCount: number;
	onShare: () => void;
	isSaved: boolean;
	onSaveToggle: () => void;
	className?: string;
}

export function PostActions({
	upvoteCount,
	downvoteCount,
	myVote,
	onVote,
	commentCount,
	isCommentsOpen,
	commentsId,
	onCommentsToggle,
	shareCount,
	onShare,
	isSaved,
	onSaveToggle,
	className,
}: PostActionsProps) {
	const formattedCommentCount = commentCount.toLocaleString("ko-KR");
	const formattedShareCount = shareCount.toLocaleString("ko-KR");

	return (
		<div
			className={cn(
				"flex items-center justify-between font-medium text-body-md text-primary",
				className,
			)}>
			<div className="flex items-center gap-24">
				<Vote
					size="md"
					upvoteCount={upvoteCount}
					downvoteCount={downvoteCount}
					myVote={myVote}
					onVote={onVote}
				/>
				<button
					type="button"
					aria-label={`댓글 ${formattedCommentCount}`}
					aria-expanded={isCommentsOpen}
					aria-controls={isCommentsOpen ? commentsId : undefined}
					onClick={onCommentsToggle}
					className={cn(actionClass, "aria-expanded:text-action-primary")}>
					<span aria-hidden="true">💬</span>
					{formattedCommentCount}
				</button>
				<button
					type="button"
					aria-label={`공유 ${formattedShareCount}`}
					onClick={onShare}
					className={actionClass}>
					<span aria-hidden="true">↗</span>
					{formattedShareCount}
				</button>
			</div>
			{/* 누르는 영역은 넓히되 아이콘 끝과 줄 높이는 그대로 맞춥니다. */}
			<Tooltip text="저장" className="-my-3 -mr-9">
				<SaveButton isSaved={isSaved} onClick={onSaveToggle} />
			</Tooltip>
		</div>
	);
}

interface SaveButtonProps {
	isSaved: boolean;
	onClick: () => void;
}

/**
 * Tooltip이 넘기는 aria-describedby는 받지 않습니다.
 * 툴팁 글자가 버튼 이름과 같아 읽기 프로그램이 「저장」을 두 번 읽기 때문입니다.
 */
function SaveButton({ isSaved, onClick }: SaveButtonProps) {
	return (
		<button
			type="button"
			aria-label="저장"
			aria-pressed={isSaved}
			onClick={onClick}
			className="inline-flex size-32 cursor-pointer items-center justify-center rounded-sm outline-(--border-color-focus) hover:text-action-primary focus-visible:outline-2 aria-pressed:text-action-primary">
			<svg
				aria-hidden="true"
				viewBox="5 2 14 20"
				fill={isSaved ? "currentColor" : "none"}
				stroke="currentColor"
				strokeWidth="2"
				strokeLinejoin="round"
				className="h-20 w-14">
				<path d="M6 3h12v18l-6-4.5L6 21z" />
			</svg>
		</button>
	);
}
