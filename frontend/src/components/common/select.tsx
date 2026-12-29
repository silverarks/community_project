import { type KeyboardEvent, type MouseEvent, useEffect, useId, useState } from "react";
import { type FieldStatus, FormField, fieldBoxVariants } from "@/components/common/formField";
import { usePopover } from "@/hooks/usePopover";
import { cn } from "@/utils/cn";

interface SelectOption<T extends string> {
	value: T;
	label: string;
}

interface SelectProps<T extends string> {
	label: string;
	options: readonly SelectOption<T>[];
	value: T | null;
	onChange: (value: T) => void;
	placeholder?: string;
	helperText?: string;
	status?: FieldStatus;
	disabled?: boolean;
	className?: string;
}

export function Select<T extends string>({
	label,
	options,
	value,
	onChange,
	placeholder = "선택해 주세요",
	helperText,
	status = "default",
	disabled,
	className,
}: SelectProps<T>) {
	const { isOpen, setIsOpen, containerRef, triggerRef } = usePopover();
	const [activeIndex, setActiveIndex] = useState(0);
	const controlId = useId();
	const helperId = `${controlId}-helper`;
	const listId = `${controlId}-list`;
	const activeOptionId = `${controlId}-option-${activeIndex}`;
	const selectedIndex = options.findIndex((option) => option.value === value);
	const selectedOption = options[selectedIndex];

	useEffect(() => {
		if (isOpen) document.getElementById(activeOptionId)?.scrollIntoView({ block: "nearest" });
	}, [isOpen, activeOptionId]);

	const openList = () => {
		setActiveIndex(Math.max(selectedIndex, 0));
		setIsOpen(true);
	};

	const selectOption = (option: SelectOption<T> | undefined) => {
		if (option) onChange(option.value);
		setIsOpen(false);
	};

	const handleTriggerClick = (event: MouseEvent) => {
		if (!isOpen) {
			openList();
			return;
		}
		// Enter와 Space로 누르면 detail이 0입니다. 이때는 닫기가 아니라 선택으로 처리합니다.
		const isKeyboardClick = event.detail === 0;
		if (isKeyboardClick) selectOption(options[activeIndex]);
		else setIsOpen(false);
	};

	const handleKeyDown = (event: KeyboardEvent) => {
		const lastIndex = options.length - 1;
		const nextIndexes: Record<string, number> = {
			ArrowDown: Math.min(activeIndex + 1, lastIndex),
			ArrowUp: Math.max(activeIndex - 1, 0),
			Home: 0,
			End: lastIndex,
		};
		const nextIndex = nextIndexes[event.key];
		if (nextIndex === undefined) return;

		event.preventDefault();
		if (isOpen) setActiveIndex(nextIndex);
		else openList();
	};

	return (
		<FormField
			controlId={controlId}
			helperId={helperId}
			label={label}
			helperText={helperText}
			status={status}
			disabled={disabled}
			className={className}>
			<div ref={containerRef} className="relative">
				<button
					ref={triggerRef}
					type="button"
					id={controlId}
					role="combobox"
					aria-haspopup="listbox"
					aria-expanded={isOpen}
					aria-controls={listId}
					aria-activedescendant={isOpen ? activeOptionId : undefined}
					aria-invalid={status === "error"}
					aria-describedby={helperText ? helperId : undefined}
					disabled={disabled}
					onClick={handleTriggerClick}
					onKeyDown={handleKeyDown}
					className={cn(
						fieldBoxVariants({ status, disabled }),
						"flex h-44 w-full cursor-pointer items-center justify-between gap-8 px-14 text-left outline-none disabled:cursor-not-allowed",
					)}>
					<span className={cn("truncate", !selectedOption && !disabled && "text-tertiary")}>
						{selectedOption?.label ?? placeholder}
					</span>
					<span
						aria-hidden="true"
						className={cn(
							"text-tertiary",
							isOpen && "text-action-primary",
							disabled && "text-disabled",
						)}>
						{isOpen ? "▴" : "▾"}
					</span>
				</button>
				{isOpen && (
					<div
						id={listId}
						role="listbox"
						aria-label={label}
						className="absolute inset-x-0 top-full z-10 mt-8 flex max-h-240 flex-col gap-2 overflow-y-auto rounded-md border border-strong bg-surface p-6">
						{options.map((option, index) => {
							const isSelected = index === selectedIndex;
							return (
								// biome-ignore lint/a11y/useKeyWithClickEvents: 초점이 버튼에 머물러 키 입력은 버튼이 처리합니다.
								<div
									key={option.value}
									id={`${controlId}-option-${index}`}
									role="option"
									tabIndex={-1}
									aria-selected={isSelected}
									onMouseDown={(event) => event.preventDefault()}
									onMouseEnter={() => setActiveIndex(index)}
									onClick={() => selectOption(option)}
									className={cn(
										"flex h-36 shrink-0 cursor-pointer items-center justify-between rounded-sm px-10 text-body-sm text-primary",
										index === activeIndex && "bg-subtle",
										isSelected && "bg-action-primary-subtle font-medium text-action-primary",
									)}>
									{option.label}
									{isSelected && (
										<span aria-hidden="true" className="font-bold">
											✓
										</span>
									)}
								</div>
							);
						})}
					</div>
				)}
			</div>
		</FormField>
	);
}
