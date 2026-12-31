import { Avatar } from "@/components/common/avatar";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { FollowButton } from "@/components/user/followButton";
import { cn } from "@/utils/cn";

/** 내 프로필이면 edit, 다른 사람의 프로필이면 follow입니다. */
type ProfileCardAction =
	| { type: "edit"; onEdit: () => void }
	| { type: "follow"; isFollowing: boolean; onFollowToggle: () => void };

interface ProfileCardProps {
	name: string;
	imageUrl?: string | null;
	isAdmin?: boolean;
	bio?: string;
	/** "2026.05.12"처럼 화면에 보일 문자열입니다. */
	joinedAt: string;
	/** "5분 전"처럼 화면에 보일 문자열입니다. */
	lastActiveAt: string;
	/** 세 값은 "2.1k"처럼 화면에 보일 문자열입니다. */
	postCount: string;
	commentCount: string;
	receivedUpvoteCount: string;
	action: ProfileCardAction;
	className?: string;
}

export function ProfileCard({
	name,
	imageUrl,
	isAdmin,
	bio,
	joinedAt,
	lastActiveAt,
	postCount,
	commentCount,
	receivedUpvoteCount,
	action,
	className,
}: ProfileCardProps) {
	return (
		<section
			aria-label={`${name} 프로필`}
			className={cn(
				"flex min-h-168 w-972 items-center justify-between gap-32 rounded-lg border border-default bg-surface px-32 py-24",
				className,
			)}>
			<div className="flex min-w-0 items-center gap-24">
				<Avatar name={name} imageUrl={imageUrl} size="2xl" />
				<div className="flex min-w-0 flex-col gap-8">
					<div className="flex items-center gap-8">
						<h2 className="truncate text-heading-md text-primary">{name}</h2>
						{isAdmin && <Badge variant="admin">관리자</Badge>}
					</div>
					{bio && <p className="line-clamp-2 break-words text-body-sm text-secondary">{bio}</p>}
					<p className="text-caption text-tertiary">
						가입 {joinedAt} · 최근 활동 {lastActiveAt}
					</p>
				</div>
			</div>
			<div className="flex shrink-0 flex-col items-end gap-16">
				<dl className="flex gap-32">
					<ProfileStat label="작성글" count={postCount} />
					<ProfileStat label="댓글" count={commentCount} />
					<ProfileStat
						label="받은 추천"
						count={receivedUpvoteCount}
						countClassName="text-action-primary"
					/>
				</dl>
				<ProfileActionButton name={name} action={action} />
			</div>
		</section>
	);
}

interface ProfileStatProps {
	label: string;
	count: string;
	countClassName?: string;
}

function ProfileStat({ label, count, countClassName }: ProfileStatProps) {
	return (
		<div className="flex flex-col-reverse items-start gap-4">
			<dt className="text-caption text-tertiary">{label}</dt>
			<dd className={cn("text-heading-md text-primary", countClassName)}>{count}</dd>
		</div>
	);
}

interface ProfileActionButtonProps {
	name: string;
	action: ProfileCardAction;
}

function ProfileActionButton({ name, action }: ProfileActionButtonProps) {
	const sizeClass = "h-36 px-20";

	if (action.type === "edit") {
		return (
			<Button variant="outline" onClick={action.onEdit} className={sizeClass}>
				프로필 편집
			</Button>
		);
	}

	return (
		<FollowButton
			name={name}
			isFollowing={action.isFollowing}
			onClick={action.onFollowToggle}
			className={sizeClass}
		/>
	);
}
