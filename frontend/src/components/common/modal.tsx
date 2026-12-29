import { type ReactNode, useId } from "react";
import { CloseButton } from "@/components/common/closeButton";
import { ModalShell } from "@/components/common/modalShell";
import { cn } from "@/utils/cn";

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	/** 아래쪽에 오른쪽 정렬로 놓이는 버튼들입니다. */
	actions?: ReactNode;
	className?: string;
	children: ReactNode;
}

export function Modal({ isOpen, onClose, title, actions, className, children }: ModalProps) {
	const titleId = useId();

	return (
		<ModalShell
			isOpen={isOpen}
			onClose={onClose}
			aria-labelledby={titleId}
			className={cn("flex flex-col gap-16 p-24", className)}>
			<div className="flex items-center justify-between gap-16">
				<h2 id={titleId} className="text-heading-sm">
					{title}
				</h2>
				<CloseButton onClick={onClose} />
			</div>
			{children}
			{actions && <div className="flex justify-end gap-8">{actions}</div>}
		</ModalShell>
	);
}
