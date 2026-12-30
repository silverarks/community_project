import type { ReactNode } from "react";
import { Avatar } from "@/components/common/avatar";
import { Badge } from "@/components/common/badge";
import { cn } from "@/utils/cn";

const textButtonClass =
	"cursor-pointer rounded-sm outline-(--border-color-focus) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2";

const replyIndentClass = "pl-40";

interface CommentProps {
	authorName: string;
	authorImageUrl?: string | null;
	isAdmin?: boolean;
	isPostAuthor?: boolean;
	isMine?: boolean;
	/** 답글이면 들여쓰고 프로필 사진을 작게 그립니다. */
	isReply?: boolean;
	content: string;
	/** "1시간"처럼 화면에 보일 문자열입니다. */
	createdAt: string;
	upvoteCount: number;
	isUpvoted: boolean;
	onUpvote: () => void;
	/** 아래 세 가지는 넘긴 것만 버튼이 나타납니다. */
	onReply?: () => void;
	onEdit?: () => void;
	onDelete?: () => void;
	className?: string;
}

export function Comment({
	authorName,
	authorImageUrl,
	isAdmin,
	isPostAuthor,
	isMine,
	isReply,
	content,
	createdAt,
	upvoteCount,
	isUpvoted,
	onUpvote,
	onReply,
	onEdit,
	onDelete,
	className,
}: CommentProps) {
	const formattedUpvoteCount = upvoteCount.toLocaleString("ko-KR");
	const textActions = [
		{ label: "답글", onClick: onReply },
		{ label: "수정", onClick: onEdit },
		{ label: "삭제", onClick: onDelete },
	].filter(({ onClick }) => onClick);

	return (
		<article
			aria-label={`${authorName}의 ${isReply ? "답글" : "댓글"}`}
			className={cn("flex items-start gap-8", isReply && replyIndentClass, className)}>
			<Avatar
				name={authorName}
				imageUrl={authorImageUrl}
				className={isReply ? "size-28" : undefined}
			/>
			<div className="flex min-w-0 flex-col items-start gap-4">
				<div
					className={cn(
						"flex max-w-full flex-col gap-3 rounded-xl bg-subtle px-12 py-8",
						isMine && "bg-community-highlight-mine",
					)}>
					<div className="flex items-center gap-6">
						<span
							className={cn(
								"min-w-0 break-words font-bold text-label-md text-primary",
								isMine && "text-action-primary",
							)}>
							{authorName}
							{isMine && " (나)"}
							{isPostAuthor && " · 작성자"}
						</span>
						{isAdmin && <Badge variant="admin">관리자</Badge>}
					</div>
					<p className="whitespace-pre-line break-words text-body-sm text-primary">{content}</p>
				</div>
				<div className="flex items-center gap-6 font-semibold text-label-sm text-tertiary">
					<span>{createdAt}</span>
					<span aria-hidden="true">·</span>
					<button
						type="button"
						aria-label={`추천 ${formattedUpvoteCount}`}
						aria-pressed={isUpvoted}
						onClick={onUpvote}
						className={cn(textButtonClass, "aria-pressed:text-action-primary")}>
						<span aria-hidden="true">▲ </span>
						{formattedUpvoteCount}
					</button>
					{textActions.map(({ label, onClick }) => (
						<span key={label} className="flex gap-6">
							<span aria-hidden="true">·</span>
							<button type="button" onClick={onClick} className={textButtonClass}>
								{label}
							</button>
						</span>
					))}
				</div>
			</div>
		</article>
	);
}

interface DeletedCommentProps {
	isReply?: boolean;
	className?: string;
}

/** 답글이 남아 있어 자리를 지켜야 하는 삭제된 댓글입니다. */
export function DeletedComment({ isReply, className }: DeletedCommentProps) {
	return (
		<div className={cn("flex items-start gap-8", isReply && replyIndentClass, className)}>
			<span
				aria-hidden="true"
				className={cn(
					"size-32 shrink-0 rounded-full bg-(--border-color-strong)",
					isReply && "size-28",
				)}
			/>
			<p className="rounded-xl border border-default bg-surface px-12 py-8 text-body-sm text-tertiary">
				삭제된 댓글입니다.
			</p>
		</div>
	);
}

interface MoreCommentsButtonProps {
	onClick: () => void;
	children: ReactNode;
}

export function MoreCommentsButton({ onClick, children }: MoreCommentsButtonProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(textButtonClass, "font-semibold text-label-md text-tertiary")}>
			{children}
		</button>
	);
}
