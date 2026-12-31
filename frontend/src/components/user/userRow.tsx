import { Avatar } from "@/components/common/avatar";
import { FollowButton } from "@/components/user/followButton";
import { cn } from "@/utils/cn";

interface UserRowProps {
	name: string;
	imageUrl?: string | null;
	level: number;
	bio?: string;
	isFollowing?: boolean;
	/** 넘기지 않으면 팔로우 버튼이 나타나지 않습니다. 목록에 내가 있을 때 씁니다. */
	onFollowToggle?: () => void;
	onOpen: () => void;
	className?: string;
}

export function UserRow({
	name,
	imageUrl,
	level,
	bio,
	isFollowing = false,
	onFollowToggle,
	onOpen,
	className,
}: UserRowProps) {
	return (
		<div className={cn("flex h-62 w-400 items-center gap-12 px-20", className)}>
			<Avatar name={name} imageUrl={imageUrl} />
			<div className="flex min-w-0 flex-1 flex-col items-start gap-2">
				<button
					type="button"
					onClick={onOpen}
					className="max-w-full cursor-pointer truncate rounded-sm text-label-md text-primary outline-(--border-color-focus) hover:underline focus-visible:outline-2">
					{name}
				</button>
				<p className="max-w-full truncate text-caption text-tertiary">
					{[`Lv.${level}`, bio].filter(Boolean).join(" · ")}
				</p>
			</div>
			{onFollowToggle && (
				<FollowButton name={name} isFollowing={isFollowing} onClick={onFollowToggle} size="sm" />
			)}
		</div>
	);
}
