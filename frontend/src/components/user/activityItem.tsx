import { cn } from "@/utils/cn";

interface ActivityItemProps {
	isHot?: boolean;
	boardName: string;
	/** "2시간 전"처럼 화면에 보일 문자열입니다. */
	createdAt: string;
	title: string;
	thumbnailUrl?: string | null;
	upvoteCount: number;
	commentCount: number;
	viewCount: number;
	onOpen: () => void;
	className?: string;
}

/** ul 바로 아래에 나란히 놓습니다. 구분선은 항목 사이에만 나타납니다. */
export function ActivityItem({
	isHot,
	boardName,
	createdAt,
	title,
	thumbnailUrl,
	upvoteCount,
	commentCount,
	viewCount,
	onOpen,
	className,
}: ActivityItemProps) {
	return (
		<li
			className={cn(
				"flex items-center justify-between gap-24 border-subtle py-20 not-last:border-b",
				className,
			)}>
			<div className="flex min-w-0 flex-1 flex-col gap-6">
				<p className="truncate text-caption text-tertiary">
					{isHot && (
						<>
							<span aria-hidden="true">🔥 </span>
							HOT ·{" "}
						</>
					)}
					{[boardName, createdAt].join(" · ")}
				</p>
				<h3 className="flex font-bold text-body-md text-primary">
					<button
						type="button"
						onClick={onOpen}
						className="cursor-pointer truncate rounded-sm text-left outline-(--border-color-focus) hover:underline focus-visible:outline-2">
						{title}
					</button>
				</h3>
				<div className="flex gap-16 text-label-sm text-tertiary">
					<span>
						<span aria-hidden="true">▲ </span>
						추천 {upvoteCount.toLocaleString("ko-KR")}
					</span>
					<span>
						<span aria-hidden="true">💬 </span>
						댓글 {commentCount.toLocaleString("ko-KR")}
					</span>
					<span>
						<span aria-hidden="true">👁 </span>
						<span className="sr-only">조회 </span>
						{viewCount.toLocaleString("ko-KR")}
					</span>
				</div>
			</div>
			{thumbnailUrl && (
				<img
					src={thumbnailUrl}
					alt=""
					className="size-64 shrink-0 rounded-md bg-subtle object-cover"
				/>
			)}
		</li>
	);
}
