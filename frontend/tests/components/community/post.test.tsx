import { expect, mock, test } from "bun:test";
import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, useState } from "react";
import { FeedPost } from "@/components/community/feedPost";
import { PostCard } from "@/components/community/postCard";
import { PostImages } from "@/components/community/postImages";
import { Vote } from "@/components/community/vote";

const IMAGES = [
	{ url: "/1.png", alt: "첫 사진" },
	{ url: "/2.png", alt: "둘째 사진" },
	{ url: "/3.png", alt: "셋째 사진" },
];

function feedPost(props: Partial<ComponentProps<typeof FeedPost>> = {}) {
	return (
		<FeedPost
			authorName="하늘"
			category="후기"
			createdAt="2시간 전"
			viewCount={1284}
			title="배운 것들"
			body="본문"
			onOpen={() => {}}
			upvoteCount={128}
			downvoteCount={3}
			myVote={null}
			onVote={() => {}}
			commentCount={24}
			isCommentsOpen={false}
			onCommentsToggle={() => {}}
			shareCount={5}
			onShare={() => {}}
			isSaved={false}
			onSaveToggle={() => {}}
			{...props}
		/>
	);
}

test("Vote는 누른 쪽만 눌림으로 표시하고 방향을 알린다", async () => {
	const handleVote = mock();
	render(<Vote upvoteCount={1284} downvoteCount={3} myVote="up" onVote={handleVote} />);

	expect(screen.getByRole("button", { name: "추천 1,284" })).toHaveAttribute(
		"aria-pressed",
		"true",
	);
	const downvoteButton = screen.getByRole("button", { name: "비추천 3" });
	expect(downvoteButton).toHaveAttribute("aria-pressed", "false");

	await userEvent.click(downvoteButton);
	expect(handleVote).toHaveBeenCalledWith("down");
});

test("FeedPost는 넘김 점으로 사진만 바꾸고 사진을 눌렀을 때만 알린다", async () => {
	const handleImageClick = mock();
	render(feedPost({ images: IMAGES, onImageClick: handleImageClick }));
	expect(screen.getByText("1 / 3")).toBeInTheDocument();

	const thirdDot = screen.getByRole("button", { name: "3번째 사진 보기" });
	await userEvent.click(thirdDot);

	expect(thirdDot).toHaveAttribute("aria-current", "true");
	expect(screen.getByText("3 / 3")).toBeInTheDocument();
	expect(screen.getByAltText("셋째 사진").closest("[inert]")).toBeNull();
	expect(handleImageClick).not.toHaveBeenCalled();

	await userEvent.click(screen.getByRole("button", { name: "셋째 사진 3번째 사진 크게 보기" }));
	expect(handleImageClick).toHaveBeenCalledWith(2);
});

test("FeedPost는 지금 보이는 사진만 초점과 읽기 프로그램에 전달한다", async () => {
	render(feedPost({ images: IMAGES }));
	const getReachableImages = () =>
		IMAGES.filter(({ alt }) => !screen.getByAltText(alt).closest("[inert]")).map(({ alt }) => alt);
	expect(getReachableImages()).toEqual(["첫 사진"]);

	await userEvent.click(screen.getByRole("button", { name: "2번째 사진 보기" }));

	expect(getReachableImages()).toEqual(["둘째 사진"]);
});

test("FeedPost는 이웃한 사진만 미리 내려받는다", () => {
	render(feedPost({ images: IMAGES }));

	expect(screen.getByAltText("둘째 사진")).toHaveAttribute("loading", "eager");
	expect(screen.getByAltText("셋째 사진")).toHaveAttribute("loading", "lazy");
});

test("FeedPost는 사진이 줄어들면 남은 마지막 사진을 보여준다", async () => {
	const { rerender } = render(feedPost({ images: IMAGES }));
	await userEvent.click(screen.getByRole("button", { name: "3번째 사진 보기" }));

	rerender(feedPost({ images: IMAGES.slice(0, 2) }));

	expect(screen.getByText("2 / 2")).toBeInTheDocument();
});

test("FeedPost는 사진이 한 장이면 넘김 점과 순서를, 없으면 사진까지 숨긴다", () => {
	const { unmount } = render(feedPost({ images: IMAGES.slice(0, 1) }));
	expect(screen.getByAltText("첫 사진")).toBeInTheDocument();
	expect(screen.queryByText("1 / 1")).not.toBeInTheDocument();
	expect(screen.queryByRole("button", { name: "1번째 사진 보기" })).not.toBeInTheDocument();
	unmount();

	render(feedPost());
	expect(screen.queryByRole("button", { name: /크게 보기/ })).not.toBeInTheDocument();
	expect(screen.getByText("[후기] · 2시간 전 · 조회 1,284")).toBeInTheDocument();
});

const IMAGE_WIDTH = 600;

interface SlidingImagesProps {
	onIndexChange: (index: number) => void;
	onImageClick?: (index: number) => void;
}

function SlidingImages({ onIndexChange, onImageClick = () => {} }: SlidingImagesProps) {
	const [index, setIndex] = useState(0);
	return (
		<PostImages
			images={IMAGES}
			currentIndex={index}
			onIndexChange={(nextIndex) => {
				onIndexChange(nextIndex);
				setIndex(nextIndex);
			}}
			onImageClick={onImageClick}
		/>
	);
}

/** 테스트 DOM은 배치와 스크롤을 계산하지 않으므로 사진 영역의 크기와 스크롤을 흉내 냅니다. */
function mockTrack() {
	const track = screen.getByAltText("첫 사진").closest("button")?.parentElement;
	if (!track) throw new Error("사진 영역을 찾지 못했습니다.");
	const maxLeft = IMAGE_WIDTH * (IMAGES.length - 1);
	let left = 0;
	// 부드러운 이동은 시작만 기록하고, 이동 중의 위치는 테스트가 scrollTrack으로 정합니다.
	const scrollTo = mock((_options: ScrollToOptions) => {});
	Object.defineProperties(track, {
		clientWidth: { value: IMAGE_WIDTH },
		scrollWidth: { value: IMAGE_WIDTH * IMAGES.length },
		scrollLeft: {
			get: () => left,
			set: (nextLeft: number) => {
				left = Math.max(0, Math.min(nextLeft, maxLeft));
			},
		},
		scrollTo: { value: scrollTo },
		setPointerCapture: { value: () => {} },
	});
	return { track, scrollTo };
}

function scrollTrack(track: HTMLElement, position: number) {
	track.scrollLeft = position * IMAGE_WIDTH;
	fireEvent.scroll(track);
}

function dragLeft(track: HTMLElement, distance: number) {
	const mouse = { pointerId: 1, pointerType: "mouse", button: 0 };
	fireEvent.pointerDown(track, { ...mouse, buttons: 1, clientX: 500 });
	fireEvent.pointerMove(track, { ...mouse, buttons: 1, clientX: 500 - distance });
	fireEvent.pointerUp(track, { ...mouse, buttons: 0, clientX: 500 - distance });
}

test("PostImages는 사진 폭의 25% 이상 끌면 다음 사진으로 넘어간다", () => {
	const handleIndexChange = mock();
	render(<SlidingImages onIndexChange={handleIndexChange} />);
	const { track, scrollTo } = mockTrack();

	dragLeft(track, IMAGE_WIDTH * 0.25);

	expect(handleIndexChange.mock.calls).toEqual([[1]]);
	expect(scrollTo).toHaveBeenLastCalledWith({ left: IMAGE_WIDTH, behavior: "smooth" });
});

test("PostImages는 사진 폭의 25%보다 적게 끌면 제자리로 돌아간다", () => {
	const handleIndexChange = mock();
	render(<SlidingImages onIndexChange={handleIndexChange} />);
	const { track, scrollTo } = mockTrack();

	dragLeft(track, IMAGE_WIDTH * 0.25 - 1);

	expect(handleIndexChange).not.toHaveBeenCalled();
	expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: "smooth" });
});

test("PostImages는 끌고 난 뒤의 클릭은 무시하고 움직이지 않은 클릭은 알린다", () => {
	const handleImageClick = mock();
	render(<SlidingImages onIndexChange={() => {}} onImageClick={handleImageClick} />);
	const { track } = mockTrack();
	const image = screen.getByAltText("첫 사진");

	dragLeft(track, 100);
	fireEvent.click(image, { detail: 1 });
	expect(handleImageClick).not.toHaveBeenCalled();

	dragLeft(track, 0);
	fireEvent.click(image, { detail: 1 });
	expect(handleImageClick.mock.calls).toEqual([[0]]);
});

test("PostImages는 스크롤이 다음 사진에 가까워지면 순서를 바꾼다", () => {
	const handleIndexChange = mock();
	render(<SlidingImages onIndexChange={handleIndexChange} />);
	const { track } = mockTrack();

	scrollTrack(track, 0.4);
	expect(handleIndexChange).not.toHaveBeenCalled();
	scrollTrack(track, 0.6);
	scrollTrack(track, 1);

	expect(handleIndexChange.mock.calls).toEqual([[1]]);
	expect(screen.getByText("2 / 3")).toBeInTheDocument();
});

test("PostImages는 이동 중에 세로로 휠을 굴려도 순서가 튀지 않는다", async () => {
	const handleIndexChange = mock();
	render(<SlidingImages onIndexChange={handleIndexChange} />);
	const { track } = mockTrack();
	await userEvent.click(screen.getByRole("button", { name: "2번째 사진 보기" }));

	fireEvent.wheel(track, { deltaY: 100 });
	scrollTrack(track, 0.2);
	scrollTrack(track, 1);

	expect(handleIndexChange.mock.calls).toEqual([[1]]);
});

test.each([
	{ deltaX: 100, deltaY: 0, shiftKey: false },
	{ deltaX: 0, deltaY: 100, shiftKey: true },
])(
	"PostImages는 이동 중에 가로로 휠을 굴리면 스크롤을 따른다 (%o)",
	async ({ shiftKey, ...delta }) => {
		const handleIndexChange = mock();
		render(<SlidingImages onIndexChange={handleIndexChange} />);
		const { track } = mockTrack();
		await userEvent.click(screen.getByRole("button", { name: "2번째 사진 보기" }));

		// 테스트 DOM의 WheelEvent에는 shiftKey가 없어 직접 넣습니다.
		fireEvent(track, Object.assign(createEvent.wheel(track, delta), { shiftKey }));
		scrollTrack(track, 0.2);

		expect(handleIndexChange.mock.calls).toEqual([[1], [0]]);
	},
);

test("FeedPost는 본문이 잘렸을 때만 더 보기를 보여준다", async () => {
	const { unmount } = render(feedPost());
	expect(screen.queryByRole("button", { name: "더 보기" })).not.toBeInTheDocument();
	unmount();

	// 테스트 환경은 배치를 계산하지 않아 높이가 항상 0이므로 잘린 상태를 직접 만듭니다.
	Object.defineProperty(HTMLParagraphElement.prototype, "scrollHeight", {
		configurable: true,
		value: 100,
	});
	const handleOpen = mock();
	render(feedPost({ onOpen: handleOpen }));
	Reflect.deleteProperty(HTMLParagraphElement.prototype, "scrollHeight");

	await userEvent.click(screen.getByRole("button", { name: "더 보기" }));
	expect(handleOpen).toHaveBeenCalledTimes(1);
});

test("FeedPost는 글꼴이 늦게 적용되거나 폭이 바뀌면 본문이 잘렸는지 다시 잰다", () => {
	const originalResizeObserver = globalThis.ResizeObserver;
	const fonts = new EventTarget();
	let notifyResize = () => {};
	let scrollHeight = 0;
	globalThis.ResizeObserver = class {
		constructor(callback: () => void) {
			notifyResize = callback;
		}
		observe() {}
		unobserve() {}
		disconnect() {
			notifyResize = () => {};
		}
	};
	Object.defineProperty(document, "fonts", { configurable: true, value: fonts });
	Object.defineProperty(HTMLParagraphElement.prototype, "scrollHeight", {
		configurable: true,
		get: () => scrollHeight,
	});

	try {
		const { unmount } = render(feedPost());
		expect(screen.queryByRole("button", { name: "더 보기" })).not.toBeInTheDocument();

		scrollHeight = 100;
		act(() => {
			fonts.dispatchEvent(new Event("loadingdone"));
		});
		expect(screen.getByRole("button", { name: "더 보기" })).toBeInTheDocument();

		scrollHeight = 0;
		act(() => notifyResize());
		expect(screen.queryByRole("button", { name: "더 보기" })).not.toBeInTheDocument();
		unmount();
	} finally {
		globalThis.ResizeObserver = originalResizeObserver;
		Reflect.deleteProperty(document, "fonts");
		Reflect.deleteProperty(HTMLParagraphElement.prototype, "scrollHeight");
	}
});

test("FeedPost는 댓글을 펼쳤을 때만 댓글 영역을 그리고 댓글 버튼과 연결한다", () => {
	const { rerender } = render(feedPost({ children: "첫 댓글" }));
	const commentButton = screen.getByRole("button", { name: "댓글 24" });
	expect(screen.getAllByRole("button", { name: /댓글/ })).toEqual([commentButton]);
	expect(screen.queryByText("첫 댓글")).not.toBeInTheDocument();
	expect(commentButton).toHaveAttribute("aria-expanded", "false");
	expect(commentButton).not.toHaveAttribute("aria-controls");

	rerender(feedPost({ isCommentsOpen: true, children: "첫 댓글" }));

	const comments = screen.getByRole("region", { name: "댓글" });
	expect(comments).toHaveTextContent("첫 댓글");
	expect(screen.getAllByRole("button", { name: /댓글/ })).toEqual([commentButton]);
	expect(commentButton).toHaveAttribute("aria-expanded", "true");
	expect(commentButton).toHaveAttribute("aria-controls", comments.id);
});

function ToggleablePost({ commentCount }: { commentCount: number }) {
	const [isOpen, setIsOpen] = useState(false);
	return feedPost({
		commentCount,
		isCommentsOpen: isOpen,
		onCommentsToggle: () => setIsOpen(!isOpen),
	});
}

test.each([24, 0])(
	"FeedPost는 댓글이 %i개일 때 댓글 버튼으로 펼치고 접는다",
	async (commentCount) => {
		render(<ToggleablePost commentCount={commentCount} />);
		const commentButton = screen.getByRole("button", { name: `댓글 ${commentCount}` });

		await userEvent.click(commentButton);
		expect(screen.getByRole("region", { name: "댓글" })).toBeInTheDocument();

		await userEvent.click(commentButton);
		expect(screen.queryByRole("region", { name: "댓글" })).not.toBeInTheDocument();
		expect(commentButton).toHaveFocus();
	},
);

test("FeedPost는 추천, 공유, 저장을 알린다", async () => {
	const handleVote = mock();
	const handleShare = mock();
	const handleSaveToggle = mock();
	render(feedPost({ onVote: handleVote, onShare: handleShare, onSaveToggle: handleSaveToggle }));

	await userEvent.click(screen.getByRole("button", { name: "추천 128" }));
	await userEvent.click(screen.getByRole("button", { name: "공유 5" }));
	await userEvent.click(screen.getByRole("button", { name: "저장" }));

	expect(handleVote).toHaveBeenCalledWith("up");
	expect(handleShare).toHaveBeenCalledTimes(1);
	expect(handleSaveToggle).toHaveBeenCalledTimes(1);
});

test("FeedPost는 저장을 아이콘과 툴팁으로 보여주고 이름을 한 번만 전달한다", () => {
	render(feedPost());
	const saveButton = screen.getByRole("button", { name: "저장" });

	expect(saveButton).toHaveTextContent("");
	expect(saveButton).not.toHaveAccessibleDescription();
	expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("저장");
});

test("FeedPost는 저장 상태를 전달한다", () => {
	render(feedPost({ isSaved: true }));

	expect(screen.getByRole("button", { name: "저장" })).toHaveAttribute("aria-pressed", "true");
});

test("PostCard는 썸네일이 있을 때만 그리고 글 열기, 공유, 저장을 알린다", async () => {
	const handleOpen = mock();
	const handleShare = mock();
	const handleSaveToggle = mock();
	const card = (thumbnailUrl?: string) => (
		<PostCard
			isHot
			boardName="개발게시판"
			authorName="바다"
			createdAt="3시간 전"
			title="다크 모드"
			excerpt="요약"
			thumbnailUrl={thumbnailUrl}
			upvoteCount={512}
			commentCount={41}
			isSaved={false}
			onOpen={handleOpen}
			onShare={handleShare}
			onSaveToggle={handleSaveToggle}
		/>
	);
	const { container, rerender } = render(card());
	expect(container.querySelector("img")).toBeNull();
	expect(screen.getByText(/개발게시판 · 바다 · 3시간 전/)).toHaveTextContent("HOT");

	rerender(card("/thumbnail.png"));
	expect(container.querySelector("img")).toHaveAttribute("src", "/thumbnail.png");

	await userEvent.click(screen.getByRole("button", { name: "다크 모드" }));
	expect(handleOpen).toHaveBeenCalledTimes(1);
	await userEvent.click(screen.getByRole("button", { name: "공유" }));
	await userEvent.click(screen.getByRole("button", { name: "저장" }));
	expect(handleShare).toHaveBeenCalledTimes(1);
	expect(handleSaveToggle).toHaveBeenCalledTimes(1);
});
