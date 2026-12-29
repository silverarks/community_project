import { cva, type VariantProps } from "class-variance-authority";
import { type KeyboardEvent, useRef } from "react";
import { CloseButton } from "@/components/common/closeButton";
import { cn } from "@/utils/cn";

const tabsVariants = cva("flex items-start justify-between border-default border-b", {
	variants: {
		variant: {
			default: "",
			modalHeader: "px-20 pt-16",
		},
	},
	defaultVariants: { variant: "default" },
});

const tabVariants = cva(
	"flex cursor-pointer items-start whitespace-nowrap border-transparent border-b-3 font-medium text-tertiary outline-(--border-color-focus) hover:text-primary focus-visible:outline-2 aria-selected:border-action-primary aria-selected:font-bold aria-selected:text-primary",
	{
		variants: {
			variant: {
				default: "h-30 text-label-md",
				modalHeader: "h-35 text-body-md",
			},
		},
		defaultVariants: { variant: "default" },
	},
);

interface TabItem<T extends string> {
	value: T;
	label: string;
	count?: number;
}

interface TabsProps<T extends string> extends VariantProps<typeof tabsVariants> {
	/** 화면에는 보이지 않고 읽기 프로그램에만 전달됩니다. */
	label: string;
	items: readonly TabItem<T>[];
	value: T;
	onChange: (value: T) => void;
	/** 넘기면 오른쪽에 닫기 버튼이 나타납니다. */
	onClose?: () => void;
	className?: string;
}

export function Tabs<T extends string>({
	label,
	items,
	value,
	onChange,
	onClose,
	variant,
	className,
}: TabsProps<T>) {
	const listRef = useRef<HTMLDivElement>(null);

	const handleKeyDown = (event: KeyboardEvent) => {
		const currentIndex = items.findIndex((item) => item.value === value);
		const nextIndexes: Record<string, number> = {
			ArrowRight: (currentIndex + 1) % items.length,
			ArrowLeft: (currentIndex - 1 + items.length) % items.length,
			Home: 0,
			End: items.length - 1,
		};
		const nextIndex = nextIndexes[event.key];
		if (nextIndex === undefined) return;
		const nextItem = items[nextIndex];
		if (!nextItem) return;

		event.preventDefault();
		onChange(nextItem.value);
		listRef.current?.querySelectorAll<HTMLElement>("[role=tab]")[nextIndex]?.focus();
	};

	return (
		<div className={cn(tabsVariants({ variant }), className)}>
			<div ref={listRef} role="tablist" aria-label={label} className="flex gap-28">
				{items.map((item) => {
					const isSelected = item.value === value;
					return (
						<button
							key={item.value}
							type="button"
							role="tab"
							aria-selected={isSelected}
							tabIndex={isSelected ? 0 : -1}
							onClick={() => onChange(item.value)}
							onKeyDown={handleKeyDown}
							className={tabVariants({ variant })}>
							{item.label}
							{item.count !== undefined && ` ${item.count}`}
						</button>
					);
				})}
			</div>
			{onClose && <CloseButton onClick={onClose} />}
		</div>
	);
}
