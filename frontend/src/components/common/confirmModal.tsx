import { useId } from "react";
import { Button } from "@/components/common/button";
import { ModalShell } from "@/components/common/modalShell";

interface ConfirmModalProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	title: string;
	/** 줄바꿈 문자(\n)를 그대로 표시합니다. */
	description: string;
	confirmLabel?: string;
	cancelLabel?: string;
	confirmVariant?: "primary" | "danger";
}

export function ConfirmModal({
	isOpen,
	onClose,
	onConfirm,
	title,
	description,
	confirmLabel = "확인",
	cancelLabel = "취소",
	confirmVariant = "primary",
}: ConfirmModalProps) {
	const titleId = useId();
	const descriptionId = useId();

	return (
		<ModalShell
			isOpen={isOpen}
			onClose={onClose}
			role="alertdialog"
			aria-labelledby={titleId}
			aria-describedby={descriptionId}
			className="flex min-h-220 w-380 flex-col p-24">
			<h2 id={titleId} className="text-heading-sm">
				{title}
			</h2>
			<p id={descriptionId} className="mt-12 mb-24 whitespace-pre-line text-body-sm text-secondary">
				{description}
			</p>
			<div className="mt-auto flex justify-end gap-8">
				<Button variant="secondary" onClick={onClose}>
					{cancelLabel}
				</Button>
				<Button variant={confirmVariant} onClick={onConfirm}>
					{confirmLabel}
				</Button>
			</div>
		</ModalShell>
	);
}
