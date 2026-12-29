import { cn } from "@/utils/cn";

export function Skeleton({ className }: { className?: string }) {
	return (
		<div
			aria-hidden="true"
			className={cn("rounded-full bg-subtle motion-safe:animate-pulse", className)}
		/>
	);
}

interface PostCardSkeletonProps {
	/** 사진 영역은 피드에서만 표시합니다. */
	isImageVisible?: boolean;
	className?: string;
}

export function PostCardSkeleton({ isImageVisible = false, className }: PostCardSkeletonProps) {
	return (
		<div
			aria-hidden="true"
			className={cn(
				"flex w-full flex-col gap-12 rounded-lg border border-default bg-surface p-24",
				className,
			)}>
			<div className="flex items-center gap-12">
				<Skeleton className="size-40" />
				<div className="flex flex-col gap-8">
					<Skeleton className="h-12 w-160" />
					<Skeleton className="h-10 w-100" />
				</div>
			</div>
			<Skeleton className="h-20 w-420 max-w-full rounded-sm bg-action-secondary-hover" />
			<Skeleton className="h-12 w-full" />
			<Skeleton className="h-12 w-480 max-w-full" />
			{isImageVisible && <Skeleton className="h-140 w-full rounded-md" />}
			<div className="flex justify-between">
				<Skeleton className="h-14 w-240" />
				<Skeleton className="h-14 w-54" />
			</div>
		</div>
	);
}
