import { useId } from "react";
import { cn } from "@/utils/cn";

interface BoardNavItem {
	id: string;
	icon: string;
	label: string;
}

interface BoardNavSection {
	title?: string;
	items: readonly BoardNavItem[];
}

interface BoardNavProps {
	sections: readonly BoardNavSection[];
	activeId: string | null;
	onSelect: (id: string) => void;
	className?: string;
}

export function BoardNav({ sections, activeId, onSelect, className }: BoardNavProps) {
	const navId = useId();

	return (
		<nav aria-label="게시판 메뉴" className={cn("flex w-220 flex-col gap-8", className)}>
			{sections.map(({ title, items }, index) => {
				const titleId = `${navId}-${index}`;
				return (
					<div key={title ?? titleId} className="flex flex-col gap-8">
						{title && (
							<h2 id={titleId} className="px-8 text-label-sm text-tertiary">
								{title}
							</h2>
						)}
						<ul aria-labelledby={title ? titleId : undefined} className="flex flex-col gap-8">
							{items.map(({ id, icon, label }) => (
								<li key={id}>
									<button
										type="button"
										aria-current={id === activeId ? "page" : undefined}
										onClick={() => onSelect(id)}
										className="flex h-36 w-full cursor-pointer items-center gap-10 rounded-md px-14 text-left text-body-sm text-secondary outline-(--border-color-focus) hover:bg-subtle focus-visible:outline-2 aria-[current=page]:bg-action-primary-subtle aria-[current=page]:font-medium aria-[current=page]:text-action-primary">
										<span aria-hidden="true">{icon}</span>
										<span className="truncate">{label}</span>
									</button>
								</li>
							))}
						</ul>
					</div>
				);
			})}
		</nav>
	);
}
