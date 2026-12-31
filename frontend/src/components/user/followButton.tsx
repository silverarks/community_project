import { Button } from "@/components/common/button";

interface FollowButtonProps {
	/** 읽기 프로그램에 누구를 팔로우하는 버튼인지 전달합니다. */
	name: string;
	isFollowing: boolean;
	onClick: () => void;
	size?: "sm" | "md";
	className?: string;
}

/** 상태가 글자로 드러나므로 aria-pressed를 함께 쓰지 않습니다. */
export function FollowButton({ name, isFollowing, onClick, size, className }: FollowButtonProps) {
	const label = isFollowing ? "팔로잉" : "팔로우";

	return (
		<Button
			variant={isFollowing ? "primarySubtle" : "primary"}
			size={size}
			aria-label={`${name} ${label}`}
			onClick={onClick}
			className={className}>
			{label}
		</Button>
	);
}
