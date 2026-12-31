import { sidebarCardClass } from "@/components/common/sidebarCardClass";
import { cn } from "@/utils/cn";

const MAX_PROGRESS = 100;

interface LevelProgressProps {
	level: number;
	/** "열정 기여자"처럼 레벨에 붙은 이름입니다. */
	levelName: string;
	/** 최고 레벨이라 다음 레벨이 없으면 null입니다. */
	nextLevel: {
		/** 0부터 100까지의 진행률입니다. */
		progress: number;
		remainingUpvoteCount: number;
	} | null;
	className?: string;
}

export function LevelProgress({ level, levelName, nextLevel, className }: LevelProgressProps) {
	const progress = Math.floor(
		Math.min(Math.max(nextLevel?.progress ?? MAX_PROGRESS, 0), MAX_PROGRESS),
	);

	return (
		<section aria-label="활동 레벨" className={cn(sidebarCardClass, className)}>
			<h2 className="font-bold text-label-md text-primary">활동 레벨</h2>
			<p className="break-words text-action-primary text-heading-md">
				Lv.{level} {levelName}
			</p>
			<div
				role="progressbar"
				aria-label="레벨 진행률"
				aria-valuemin={0}
				aria-valuemax={MAX_PROGRESS}
				aria-valuenow={progress}
				className="h-8 overflow-hidden rounded-full bg-action-primary-subtle">
				<div className="h-full rounded-full bg-action-primary" style={{ width: `${progress}%` }} />
			</div>
			<p className="text-caption text-tertiary">
				{nextLevel
					? `다음 레벨까지 추천 ${nextLevel.remainingUpvoteCount.toLocaleString("ko-KR")}개 남았어요`
					: "최고 레벨에 도달했어요"}
			</p>
		</section>
	);
}
