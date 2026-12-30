import { cn } from "@/utils/cn";

const actionClass =
	"cursor-pointer rounded-sm outline-(--border-color-focus) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2";

interface PostCardProps {
	isHot?: boolean;
	boardName: string;
	authorName: string;
	/** "3시간 전"처럼 화면에 보일 문자열입니다. */
	createdAt: string;
	title: string;
	excerpt: string;
	thumbnailUrl?: string | null;
	upvoteCount: number;
	commentCount: number;
	isSaved: boolean;
	onOpen: () => void;
	onShare: () => void;
	onSaveToggle: () => void;
	className?: string;
}

export function PostCard({
	isHot,
	boardName,
	authorName,
	createdAt,
	title,
	excerpt,
	thumbnailUrl,
	upvoteCount,
	commentCount,
	isSaved,
	onOpen,
	onShare,
	onSaveToggle,
	className,
}: PostCardProps) {
	return (
		<article
			className={cn(
				"flex w-648 items-center justify-between gap-24 rounded-lg border border-default bg-surface p-20",
				className,
			)}>
			<div className="flex min-w-0 flex-1 flex-col gap-8">
				<p className="truncate text-caption text-tertiary">
					{isHot && (
						<>
							<span aria-hidden="true">🔥 </span>
							HOT ·{" "}
						</>
					)}
					{[boardName, authorName, createdAt].join(" · ")}
				</p>
				<h2 className="flex text-heading-sm text-primary">
					<button
						type="button"
						onClick={onOpen}
						className="cursor-pointer truncate rounded-sm text-left outline-(--border-color-focus) hover:underline focus-visible:outline-2">
						{title}
					</button>
				</h2>
				<p className="line-clamp-2 break-words text-body-sm text-secondary">{excerpt}</p>
				<div className="flex gap-16 text-label-sm text-tertiary">
					<span>
						<span aria-hidden="true">▲ </span>
						추천 {upvoteCount.toLocaleString("ko-KR")}
					</span>
					<span>
						<span aria-hidden="true">💬 </span>
						댓글 {commentCount.toLocaleString("ko-KR")}
					</span>
					<button type="button" onClick={onShare} className={actionClass}>
						<span aria-hidden="true">↗ </span>
						공유
					</button>
					<button
						type="button"
						aria-pressed={isSaved}
						onClick={onSaveToggle}
						className={cn(actionClass, "aria-pressed:font-bold aria-pressed:text-action-primary")}>
						<span aria-hidden="true">🔖 </span>
						저장
					</button>
				</div>
			</div>
			{thumbnailUrl && (
				<img
					src={thumbnailUrl}
					alt=""
					className="h-90 w-120 shrink-0 rounded-md bg-subtle object-cover"
				/>
			)}
		</article>
	);
}
