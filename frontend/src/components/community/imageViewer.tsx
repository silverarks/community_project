import { useEffect, useEffectEvent } from "react";
import { CloseButton } from "@/components/common/closeButton";
import { ModalShell } from "@/components/common/modalShell";
import type { PostImage } from "@/components/community/postImages";

const arrowClass =
	"flex size-40 shrink-0 cursor-pointer items-center justify-center rounded-sm font-normal text-heading-lg outline-(--border-color-focus) hover:bg-surface-hover focus-visible:outline-2";

interface ImageViewerProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	images: readonly PostImage[];
	currentIndex: number;
	onIndexChange: (index: number) => void;
}

export function ImageViewer({
	isOpen,
	onClose,
	title,
	images,
	currentIndex,
	onIndexChange,
}: ImageViewerProps) {
	const imageIndex = Math.max(0, Math.min(currentIndex, images.length - 1));
	const currentImage = images[imageIndex];
	const hasMultipleImages = images.length > 1;

	/** 마지막에서 다음으로 가면 처음으로, 처음에서 이전으로 가면 마지막으로 돌아갑니다. */
	const moveBy = (step: 1 | -1) => {
		if (hasMultipleImages) onIndexChange((imageIndex + step + images.length) % images.length);
	};

	const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
		// Alt+←(뒤로 가기) 같은 브라우저 단축키와 겹치지 않게 합니다.
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		if (event.key === "ArrowLeft") moveBy(-1);
		if (event.key === "ArrowRight") moveBy(1);
	});

	// 사진을 눌러 초점이 버튼 밖으로 나가도 방향키가 동작하도록 문서에서 듣습니다.
	useEffect(() => {
		if (!isOpen) return;
		const listener = (event: KeyboardEvent) => handleKeyDown(event);
		document.addEventListener("keydown", listener);
		return () => document.removeEventListener("keydown", listener);
	}, [isOpen]);

	return (
		<ModalShell
			isOpen={isOpen}
			onClose={onClose}
			aria-label={`${title} 사진 보기`}
			className="w-760 overflow-hidden rounded-lg border-0">
			{/* 화면 테마와 관계없이 항상 어두운 배경이므로 다크 토큰을 씁니다. */}
			<div
				data-theme="dark"
				className="flex h-500 flex-col items-center justify-between bg-canvas px-24 pt-20 pb-24 text-primary">
				<CloseButton onClick={onClose} className="self-end text-body-lg text-primary" />
				<div className="-mx-14 flex items-center justify-between self-stretch">
					{hasMultipleImages && (
						<button
							type="button"
							aria-label="이전 사진"
							onClick={() => moveBy(-1)}
							className={arrowClass}>
							<span aria-hidden="true">‹</span>
						</button>
					)}
					{currentImage && (
						<img
							src={currentImage.url}
							alt={currentImage.alt}
							className="mx-auto h-320 w-480 rounded-md object-contain"
						/>
					)}
					{hasMultipleImages && (
						<button
							type="button"
							aria-label="다음 사진"
							onClick={() => moveBy(1)}
							className={arrowClass}>
							<span aria-hidden="true">›</span>
						</button>
					)}
				</div>
				<p aria-live="polite" className="max-w-full truncate text-body-sm text-secondary">
					{currentImage && `${imageIndex + 1} / ${images.length} · `}
					{title}
				</p>
				{hasMultipleImages && (
					<ul className="flex gap-8">
						{images.map((image, index) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: 같은 사진이 두 번 올 수 있어 순서로 구분합니다.
							<li key={index}>
								<button
									type="button"
									aria-label={`${index + 1}번째 사진 보기`}
									aria-current={index === imageIndex}
									onClick={() => onIndexChange(index)}
									className="block h-40 w-54 cursor-pointer border-2 border-transparent opacity-50 outline-(--border-color-focus) hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=true]:border-(--text-color-primary) aria-[current=true]:opacity-100">
									<img src={image.url} alt="" className="size-full object-cover" />
								</button>
							</li>
						))}
					</ul>
				)}
			</div>
		</ModalShell>
	);
}
