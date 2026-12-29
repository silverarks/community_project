import { useEffect, useRef, useState } from "react";

/** 바깥을 누르거나 초점이 나가거나 Esc를 누르면 닫히는 팝업의 열림 상태를 관리합니다. */
export function usePopover() {
	const [isOpen, setIsOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!isOpen) return;

		const closeFromOutside = (event: Event) => {
			const isInside = event.target instanceof Node && containerRef.current?.contains(event.target);
			if (!isInside) setIsOpen(false);
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			// 모달 안에서 열렸을 때 모달까지 함께 닫히지 않게 합니다.
			event.preventDefault();
			setIsOpen(false);
			triggerRef.current?.focus();
		};

		document.addEventListener("pointerdown", closeFromOutside);
		document.addEventListener("focusin", closeFromOutside);
		document.addEventListener("keydown", closeOnEscape);
		return () => {
			document.removeEventListener("pointerdown", closeFromOutside);
			document.removeEventListener("focusin", closeFromOutside);
			document.removeEventListener("keydown", closeOnEscape);
		};
	}, [isOpen]);

	return { isOpen, setIsOpen, containerRef, triggerRef };
}
