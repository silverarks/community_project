import { sidebarCardClass } from "@/components/common/sidebarCardClass";
import { cn } from "@/utils/cn";

const HIGHLIGHTED_RANK_COUNT = 3;

interface PopularListProps {
	title: string;
	/** 순위대로 정렬된 글입니다. 첫 번째가 1위입니다. */
	posts: readonly { id: string; title: string }[];
	onSelect: (id: string) => void;
	className?: string;
}

export function PopularList({ title, posts, onSelect, className }: PopularListProps) {
	return (
		<section aria-label={title} className={cn(sidebarCardClass, className)}>
			<h2 className="font-bold text-body-md text-primary">
				<span aria-hidden="true">🔥 </span>
				{title}
			</h2>
			<ol className="flex flex-col gap-4">
				{posts.map((post, index) => (
					<li key={post.id}>
						<button
							type="button"
							onClick={() => onSelect(post.id)}
							className="flex w-full cursor-pointer gap-10 rounded-sm text-left text-body-sm text-secondary outline-(--border-color-focus) hover:text-primary focus-visible:outline-2">
							<span
								className={cn(
									"min-w-9 shrink-0 font-medium text-tertiary",
									index < HIGHLIGHTED_RANK_COUNT && "font-bold text-action-primary",
								)}>
								{index + 1}
							</span>
							<span className="truncate">{post.title}</span>
						</button>
					</li>
				))}
			</ol>
		</section>
	);
}
