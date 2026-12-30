import {
	type MouseEvent,
	type PointerEvent,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useRef,
	type WheelEvent,
} from "react";
import { cn } from "@/utils/cn";

/** 사진 폭의 이 비율보다 적게 끌면 제자리로 돌아갑니다. */
const DRAG_THRESHOLD = 0.25;
/** 마우스가 이보다 적게 움직이면 끌기가 아니라 클릭으로 봅니다. */
const CLICK_TOLERANCE_PX = 5;
const ARRIVAL_TOLERANCE = 0.002;

export interface PostImage {
	url: string;
	alt: string;
}

interface PostImagesProps {
	/** 한 장 이상이어야 합니다. */
	images: readonly PostImage[];
	currentIndex: number;
	/** 사진을 밀거나 넘김 점을 눌렀을 때 호출됩니다. 점은 사진이 2장 이상일 때만 나타납니다. */
	onIndexChange: (index: number) => void;
	/** 지금 보이는 사진을 눌렀을 때 호출됩니다. */
	onImageClick: (index: number) => void;
	className?: string;
}

export function PostImages({
	images,
	currentIndex,
	onIndexChange,
	onImageClick,
	className,
}: PostImagesProps) {
	const { trackRef, trackHandlers, goTo } = useImageSlider({
		count: images.length,
		currentIndex,
		onIndexChange,
	});

	return (
		<div className={cn("relative h-340 w-full bg-subtle", className)}>
			<div
				ref={trackRef}
				{...trackHandlers}
				// will-change가 없으면 Chrome에서 휠을 조금씩 굴릴 때마다 제자리로 돌아갑니다.
				className="flex size-full select-none snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain will-change-scroll [scrollbar-width:none]">
				{images.map((image, index) => (
					<button
						// biome-ignore lint/suspicious/noArrayIndexKey: 같은 사진이 두 번 올 수 있어 순서로 구분합니다.
						key={index}
						type="button"
						inert={index !== currentIndex}
						onClick={() => onImageClick(index)}
						className="relative h-full w-full shrink-0 cursor-pointer snap-center snap-always outline-(--border-color-focus) -outline-offset-2 focus-visible:outline-2">
						<img
							// 양옆 사진만 미리 받아 두고 나머지는 가까워졌을 때 받습니다.
							loading={Math.abs(index - currentIndex) <= 1 ? "eager" : "lazy"}
							src={image.url}
							alt={image.alt}
							draggable={false}
							className="size-full object-cover"
						/>
						<span className="sr-only">{index + 1}번째 사진 크게 보기</span>
					</button>
				))}
			</div>
			{images.length > 1 && (
				// 사진 위에서는 화면 테마와 관계없이 항상 어두운 배경이므로 다크 토큰을 씁니다.
				<div data-theme="dark" className="text-primary">
					<span className="pointer-events-none absolute top-14 right-14 inline-flex h-23 items-center rounded-full bg-surface px-10 text-label-sm">
						{currentIndex + 1} / {images.length}
					</span>
					<ImagePager count={images.length} currentIndex={currentIndex} onSelect={goTo} />
				</div>
			)}
		</div>
	);
}

interface ImageSliderOptions {
	count: number;
	currentIndex: number;
	onIndexChange: (index: number) => void;
}

/**
 * 터치와 트랙패드는 브라우저의 가로 스크롤과 scroll-snap에 맡기고, 마우스 끌기만 더합니다.
 * 위치는 "몇 번째 사진인지"로 셉니다. 1.5면 두 번째와 세 번째 사진의 중간입니다.
 */
function useImageSlider({ count, currentIndex, onIndexChange }: ImageSliderOptions) {
	const trackRef = useRef<HTMLDivElement>(null);
	const dragRef = useRef<{ startX: number; startLeft: number; hasMoved: boolean } | null>(null);
	const hasDraggedRef = useRef(false);
	/** 코드로 이동하는 중인 목적지입니다. 이동 중의 스크롤은 순서로 알리지 않습니다. */
	const targetRef = useRef<number | null>(null);

	const measure = (track: HTMLElement) => {
		// 배치되기 전에는 폭이 0입니다.
		const imageWidth = track.scrollWidth / count || 1;
		return { imageWidth, position: track.scrollLeft / imageWidth };
	};

	const finishMove = () => {
		targetRef.current = null;
		// 끄는 동안 꺼 둔 scroll-snap을 되돌립니다.
		if (trackRef.current) trackRef.current.style.scrollSnapType = "";
	};

	const scrollToImage = (index: number, behavior: "instant" | "smooth") => {
		const track = trackRef.current;
		if (!track) return;
		const { imageWidth, position } = measure(track);
		if (Math.abs(position - index) < ARRIVAL_TOLERANCE) {
			finishMove();
			return;
		}
		targetRef.current = index;
		track.scrollTo({ left: index * imageWidth, behavior });
	};

	/** 이웃한 사진으로만 부드럽게 움직입니다. 멀리 갈 때 사이 사진을 모두 내려받지 않게 합니다. */
	const goTo = (index: number) => {
		const track = trackRef.current;
		if (!track) return;
		const isNear = Math.abs(measure(track).position - index) <= 1 + ARRIVAL_TOLERANCE;
		const isMotionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		scrollToImage(index, isNear && !isMotionReduced ? "smooth" : "instant");
		if (index !== currentIndex) onIndexChange(index);
	};

	const syncPosition = useEffectEvent(() => {
		const track = trackRef.current;
		if (!track || targetRef.current === currentIndex) return;
		// 사용자가 밀어서 순서가 바뀐 경우에는 스크롤이 이미 그 사진 근처에 있습니다.
		const isFollowingScroll =
			targetRef.current === null && Math.abs(measure(track).position - currentIndex) < 1;
		if (!isFollowingScroll) scrollToImage(currentIndex, "instant");
	});

	// 지나간 사진의 버튼은 inert가 되어 초점을 잃으므로 현재 사진으로 옮깁니다.
	const keepFocus = useEffectEvent(() => {
		const track = trackRef.current;
		if (!track?.contains(document.activeElement)) return;
		track.querySelector<HTMLElement>("button:not([inert])")?.focus({ preventScroll: true });
	});

	// biome-ignore lint/correctness/useExhaustiveDependencies: 순서가 바뀔 때마다 위치와 초점을 맞춥니다.
	useLayoutEffect(() => {
		syncPosition();
		keepFocus();
	}, [currentIndex]);

	const keepImageOnResize = useEffectEvent(() => scrollToImage(currentIndex, "instant"));

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return;
		const resizeObserver = new ResizeObserver(() => keepImageOnResize());
		resizeObserver.observe(track);
		return () => resizeObserver.disconnect();
	}, []);

	const handleScroll = () => {
		const track = trackRef.current;
		if (!track) return;
		const { position } = measure(track);
		if (targetRef.current !== null) {
			if (Math.abs(position - targetRef.current) < ARRIVAL_TOLERANCE) finishMove();
			return;
		}
		const index = Math.round(position);
		if (index !== currentIndex) onIndexChange(index);
	};

	/** 세로 휠은 페이지 스크롤이므로 이동을 끊지 않습니다. Shift를 누르면 세로 휠도 가로로 움직입니다. */
	const handleWheel = (event: WheelEvent) => {
		if (event.deltaX !== 0 || event.shiftKey) finishMove();
	};

	const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
		finishMove();
		hasDraggedRef.current = false;
		if (event.pointerType !== "mouse" || event.button !== 0 || count < 2) return;
		dragRef.current = {
			startX: event.clientX,
			startLeft: event.currentTarget.scrollLeft,
			hasMoved: false,
		};
	};

	const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		if (!drag) return;
		// 끌기로 보기 전에 사진 밖에서 버튼을 놓으면 pointerup이 오지 않습니다.
		if (event.buttons === 0) {
			dragRef.current = null;
			return;
		}
		const track = event.currentTarget;
		const distance = event.clientX - drag.startX;
		if (!drag.hasMoved) {
			if (Math.abs(distance) < CLICK_TOLERANCE_PX) return;
			drag.hasMoved = true;
			hasDraggedRef.current = true;
			track.setPointerCapture(event.pointerId);
			track.style.scrollSnapType = "none";
		}
		track.scrollLeft = drag.startLeft - distance;
	};

	const handlePointerEnd = () => {
		const track = trackRef.current;
		const drag = dragRef.current;
		dragRef.current = null;
		if (!track || !drag?.hasMoved) return;

		const { imageWidth, position } = measure(track);
		const startIndex = Math.round(drag.startLeft / imageWidth);
		const offset = position - startIndex;
		goTo(Math.abs(offset) < DRAG_THRESHOLD ? startIndex : startIndex + Math.sign(offset));
	};

	/** 끌고 나서 놓을 때 생기는 클릭은 막습니다. 키보드로 누른 클릭은 detail이 0입니다. */
	const handleClickCapture = (event: MouseEvent) => {
		if (hasDraggedRef.current && event.detail > 0) event.stopPropagation();
	};

	return {
		trackRef,
		goTo,
		trackHandlers: {
			onScroll: handleScroll,
			onWheel: handleWheel,
			onKeyDown: finishMove,
			onPointerDown: handlePointerDown,
			onPointerMove: handlePointerMove,
			onPointerUp: handlePointerEnd,
			onPointerCancel: handlePointerEnd,
			onClickCapture: handleClickCapture,
		},
	};
}

interface ImagePagerProps {
	count: number;
	currentIndex: number;
	onSelect: (index: number) => void;
}

/** 사진 색과 관계없이 보이도록 점마다 밝은 색과 어두운 색을 함께 씁니다. */
function ImagePager({ count, currentIndex, onSelect }: ImagePagerProps) {
	return (
		<div className="absolute bottom-14 left-1/2 flex -translate-x-1/2">
			{Array.from({ length: count }, (_, index) => index).map((index) => (
				<button
					key={index}
					type="button"
					aria-label={`${index + 1}번째 사진 보기`}
					aria-current={index === currentIndex}
					onClick={() => onSelect(index)}
					className="group flex size-24 cursor-pointer items-center justify-center rounded-full outline-(--border-color-focus) -outline-offset-2 focus-visible:outline-2 focus-visible:ring-2 focus-visible:ring-(--background-color-canvas)">
					<span className="size-8 rounded-full border border-(--text-color-primary) bg-(--background-color-canvas)/40 shadow-[0_0_3px_var(--background-color-canvas)] group-hover:bg-(--background-color-canvas)/70 group-aria-[current=true]:size-10 group-aria-[current=true]:bg-action-primary group-aria-[current=true]:ring-2 group-aria-[current=true]:ring-(--background-color-canvas)/70" />
				</button>
			))}
		</div>
	);
}
