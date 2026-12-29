import { type MouseEvent, type ReactNode, type SyntheticEvent, useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

interface ModalShellProps {
	isOpen: boolean;
	onClose: () => void;
	role?: "dialog" | "alertdialog";
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
	className?: string;
	children: ReactNode;
}

/** 배경, 초점 가두기, Esc와 바깥 누르기로 닫기를 맡는 모달의 바탕입니다. */
export function ModalShell({ isOpen, onClose, className, children, ...props }: ModalShellProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog || dialog.open === isOpen) return;
		if (isOpen) dialog.showModal();
		else dialog.close();
	}, [isOpen]);

	const handleCancel = (event: SyntheticEvent) => {
		event.preventDefault();
		onClose();
	};

	// 브라우저가 cancel 없이 강제로 닫은 경우에만 부모 상태를 맞춥니다.
	const handleNativeClose = () => {
		if (isOpen) onClose();
	};

	const handleMouseDown = (event: MouseEvent) => {
		if (event.target === event.currentTarget) onClose();
	};

	return (
		<dialog
			ref={dialogRef}
			onCancel={handleCancel}
			onClose={handleNativeClose}
			onMouseDown={handleMouseDown}
			className="size-full max-h-none max-w-none overflow-y-auto overscroll-contain bg-overlay p-24 text-primary backdrop:bg-transparent open:flex"
			{...props}>
			{isOpen && (
				<div
					className={cn(
						"m-auto w-440 max-w-full rounded-xl border border-default bg-surface",
						className,
					)}>
					{children}
				</div>
			)}
		</dialog>
	);
}
