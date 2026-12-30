import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const voteVariants = cva("inline-flex shrink-0 items-center gap-24", {
	variants: {
		size: {
			sm: "h-28 px-12 text-label-md",
			md: "font-medium text-body-md",
		},
	},
	defaultVariants: { size: "sm" },
});

const VOTE_OPTIONS = [
	{ direction: "up", icon: "▲", label: "추천", color: "text-primary" },
	{ direction: "down", icon: "▼", label: "비추천", color: "text-tertiary" },
] as const;

export type VoteDirection = (typeof VOTE_OPTIONS)[number]["direction"];

interface VoteProps extends VariantProps<typeof voteVariants> {
	upvoteCount: number;
	downvoteCount: number;
	/** 내가 누른 쪽입니다. 누르지 않았으면 null입니다. */
	myVote: VoteDirection | null;
	/** 이미 누른 쪽을 다시 눌러도 호출됩니다. 취소할지는 호출하는 쪽에서 정합니다. */
	onVote: (direction: VoteDirection) => void;
	className?: string;
}

export function Vote({ upvoteCount, downvoteCount, myVote, onVote, size, className }: VoteProps) {
	const counts = { up: upvoteCount, down: downvoteCount };

	return (
		<div className={cn(voteVariants({ size }), className)}>
			{VOTE_OPTIONS.map(({ direction, icon, label, color }) => {
				const count = counts[direction].toLocaleString("ko-KR");
				return (
					<button
						key={direction}
						type="button"
						aria-label={`${label} ${count}`}
						aria-pressed={myVote === direction}
						onClick={() => onVote(direction)}
						className={cn(
							"inline-flex cursor-pointer items-center gap-8 rounded-sm outline-(--border-color-focus) hover:text-action-primary focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:text-action-primary",
							color,
							size === "md" && "aria-pressed:font-bold",
						)}>
						<span aria-hidden="true">{icon}</span>
						{count}
					</button>
				);
			})}
		</div>
	);
}
