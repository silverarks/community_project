import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { Toggle } from "@/components/common/toggle";
import { usePopover } from "@/hooks/usePopover";
import { cn } from "@/utils/cn";

const panelVariants = cva(
	"absolute top-full right-0 z-10 mt-8 flex flex-col rounded-lg border bg-surface",
	{
		variants: {
			variant: {
				default: "w-200 gap-2 border-strong p-6",
				profile: "w-260 gap-4 border-default p-8",
			},
		},
		defaultVariants: { variant: "default" },
	},
);

const menuRowClass = "flex h-36 shrink-0 items-center gap-12 rounded-sm px-12 text-body-sm";

interface MoreMenuProps extends VariantProps<typeof panelVariants> {
	/** 여는 버튼의 이름입니다. 읽기 프로그램에만 전달됩니다. */
	label: string;
	trigger?: ReactNode;
	className?: string;
	children: ReactNode;
}

export function MoreMenu({ label, trigger, variant, className, children }: MoreMenuProps) {
	const { isOpen, setIsOpen, containerRef, triggerRef } = usePopover();

	const closeAfterSelect = (event: MouseEvent) => {
		const isMenuItem = event.target instanceof Element && event.target.closest("button");
		if (!isMenuItem) return;
		// 메뉴에서 연 모달이 닫힐 때 초점이 돌아올 곳을 남깁니다.
		triggerRef.current?.focus();
		setIsOpen(false);
	};

	return (
		<div ref={containerRef} className={cn("relative inline-flex", className)}>
			<button
				ref={triggerRef}
				type="button"
				aria-label={label}
				aria-expanded={isOpen}
				onClick={() => setIsOpen(!isOpen)}
				className="inline-flex min-h-32 min-w-32 cursor-pointer items-center justify-center rounded-full text-body-md text-tertiary outline-(--border-color-focus) hover:bg-subtle hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2">
				{trigger ?? <span aria-hidden="true">⋯</span>}
			</button>
			{isOpen && (
				// biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: 안쪽 버튼에서 올라온 클릭만 처리합니다.
				<div onClick={closeAfterSelect} className={panelVariants({ variant })}>
					{children}
				</div>
			)}
		</div>
	);
}

interface MenuItemProps extends Omit<ComponentProps<"button">, "type"> {
	icon: string;
	isDanger?: boolean;
}

export function MenuItem({ icon, isDanger, className, children, ...props }: MenuItemProps) {
	return (
		<button
			type="button"
			className={cn(
				menuRowClass,
				"cursor-pointer text-left text-primary outline-(--border-color-focus) hover:bg-subtle focus-visible:outline-2",
				isDanger && "text-status-danger",
				className,
			)}
			{...props}>
			<span aria-hidden="true" className="w-16 text-center">
				{icon}
			</span>
			{children}
		</button>
	);
}

interface MenuToggleItemProps {
	icon: string;
	label: string;
	isChecked: boolean;
	onChange: (isChecked: boolean) => void;
}

export function MenuToggleItem({ icon, label, isChecked, onChange }: MenuToggleItemProps) {
	return (
		<div className={cn(menuRowClass, "text-primary")}>
			<span aria-hidden="true" className="w-16 text-center">
				{icon}
			</span>
			<span aria-hidden="true" className="flex-1">
				{label}
			</span>
			<Toggle
				label={label}
				checked={isChecked}
				onChange={(event) => onChange(event.target.checked)}
			/>
		</div>
	);
}

export function MenuDivider() {
	return <hr className="border-default border-t" />;
}
