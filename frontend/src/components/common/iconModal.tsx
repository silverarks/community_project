import { type ReactNode, useId } from "react";
import { ModalShell } from "@/components/common/modalShell";

interface IconModalProps {
	isOpen: boolean;
	onClose: () => void;
	icon: ReactNode;
	title: string;
	/** 줄바꿈 문자(\n)를 그대로 표시합니다. */
	description: string;
	/** 세로로 쌓이는 버튼들입니다. */
	actions: ReactNode;
}

export function IconModal({ isOpen, onClose, icon, title, description, actions }: IconModalProps) {
	const titleId = useId();
	const descriptionId = useId();

	return (
		<ModalShell
			isOpen={isOpen}
			onClose={onClose}
			aria-labelledby={titleId}
			aria-describedby={descriptionId}
			className="flex w-400 flex-col items-center gap-12 px-24 pt-32 pb-24 text-center">
			<span
				aria-hidden="true"
				className="flex size-56 items-center justify-center rounded-full bg-action-primary-subtle text-heading-md">
				{icon}
			</span>
			<h2 id={titleId} className="text-heading-md">
				{title}
			</h2>
			<p id={descriptionId} className="whitespace-pre-line text-body-sm text-tertiary">
				{description}
			</p>
			<div className="flex flex-col gap-12 self-stretch">{actions}</div>
		</ModalShell>
	);
}
