import type { ReactNode } from "react";
import { Avatar } from "@/components/common/avatar";
import { cn } from "@/utils/cn";

export const sidebarCardClass =
	"flex w-300 flex-col gap-10 rounded-lg border border-default bg-surface p-20";

interface AuthorCardProps {
	name: string;
	imageUrl?: string | null;
	level: number;
	bio?: string;
	/** 두 값은 "2.1k"처럼 화면에 보일 문자열입니다. */
	postCount: string;
	receivedUpvoteCount: string;
	isFollowing?: boolean;
	/** 넘기지 않으면 팔로우 버튼이 나타나지 않습니다. 내 글의 작성자 카드에 씁니다. */
	onFollowToggle?: () => void;
	className?: string;
}

export function AuthorCard({
	name,
	imageUrl,
	level,
	bio,
	postCount,
	receivedUpvoteCount,
	isFollowing = false,
	onFollowToggle,
	className,
}: AuthorCardProps) {
	return (
		<section aria-label="작성자" className={cn(sidebarCardClass, className)}>
			<h2 className="text-label-sm text-tertiary">작성자</h2>
			<div className="flex items-center gap-10">
				<Avatar name={name} imageUrl={imageUrl} />
				<p className="min-w-0 truncate font-bold text-body-md text-primary">
					{name} · Lv.{level}
				</p>
			</div>
			<div className="break-words text-body-sm text-tertiary">
				{bio && <p>{bio}</p>}
				<p>
					작성글 {postCount} · 받은 추천 {receivedUpvoteCount}
				</p>
			</div>
			{onFollowToggle && (
				<CardToggleButton isActive={isFollowing} onClick={onFollowToggle}>
					{isFollowing ? "팔로잉" : "팔로우"}
				</CardToggleButton>
			)}
		</section>
	);
}

interface BoardInfoCardProps {
	icon: string;
	name: string;
	/** 세 값은 "1.2k"처럼 화면에 보일 문자열입니다. */
	postCount: string;
	subscriberCount: string;
	todayPostCount: string;
	/** 글을 쓸 수 있는 가장 낮은 레벨입니다. */
	minWriteLevel: number;
	isSubscribed: boolean;
	onSubscribeToggle: () => void;
	className?: string;
}

export function BoardInfoCard({
	icon,
	name,
	postCount,
	subscriberCount,
	todayPostCount,
	minWriteLevel,
	isSubscribed,
	onSubscribeToggle,
	className,
}: BoardInfoCardProps) {
	return (
		<section aria-label={`${name} 정보`} className={cn(sidebarCardClass, className)}>
			<h2 className="font-bold text-body-md text-primary">
				<span aria-hidden="true">{icon} </span>
				{name}
			</h2>
			<div className="text-body-sm text-tertiary">
				<p>
					글 {postCount} · 구독 {subscriberCount} · 오늘 +{todayPostCount}
				</p>
				<p>글쓰기 Lv.{minWriteLevel} 이상</p>
			</div>
			<CardToggleButton isActive={isSubscribed} onClick={onSubscribeToggle}>
				{isSubscribed ? "구독 중" : "게시판 구독하기"}
			</CardToggleButton>
		</section>
	);
}

interface CardToggleButtonProps {
	isActive: boolean;
	onClick: () => void;
	children: ReactNode;
}

/** 상태가 글자로 드러나므로 aria-pressed를 함께 쓰지 않습니다. */
function CardToggleButton({ isActive, onClick, children }: CardToggleButtonProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(
				"cursor-pointer self-start rounded-sm font-bold text-action-primary text-label-md outline-(--border-color-focus) hover:text-action-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2",
				isActive && "text-secondary hover:text-primary",
			)}>
			<span aria-hidden="true">{isActive ? "✓ " : "＋ "}</span>
			{children}
		</button>
	);
}
