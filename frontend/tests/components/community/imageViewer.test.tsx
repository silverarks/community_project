import { expect, mock, spyOn, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { ImageViewer } from "@/components/community/imageViewer";

const IMAGES = [
	{ url: "/1.png", alt: "해변" },
	{ url: "/2.png", alt: "오름" },
	{ url: "/3.png", alt: "숲" },
];

function Viewer({ onClose = () => {} }: { onClose?: () => void }) {
	const [index, setIndex] = useState(1);
	return (
		<ImageViewer
			isOpen
			onClose={onClose}
			title="제주"
			images={IMAGES}
			currentIndex={index}
			onIndexChange={setIndex}
		/>
	);
}

test("ImageViewer는 버튼과 방향키로 사진을 넘기고 끝에서 처음으로 돌아간다", async () => {
	render(<Viewer />);
	expect(screen.getByText("2 / 3 · 제주")).toBeInTheDocument();

	await userEvent.click(screen.getByRole("button", { name: "다음 사진" }));
	expect(screen.getByAltText("숲")).toBeInTheDocument();

	await userEvent.keyboard("{ArrowRight}");
	expect(screen.getByText("1 / 3 · 제주")).toBeInTheDocument();

	await userEvent.keyboard("{ArrowLeft}");
	expect(screen.getByText("3 / 3 · 제주")).toBeInTheDocument();

	await userEvent.click(screen.getByRole("button", { name: "이전 사진" }));
	expect(screen.getByText("2 / 3 · 제주")).toBeInTheDocument();
});

test("ImageViewer는 썸네일로 사진을 고르고 닫기를 알린다", async () => {
	const handleClose = mock();
	render(<Viewer onClose={handleClose} />);
	const firstThumbnail = screen.getByRole("button", { name: "1번째 사진 보기" });

	await userEvent.click(firstThumbnail);
	expect(firstThumbnail).toHaveAttribute("aria-current", "true");
	expect(screen.getByAltText("해변")).toBeInTheDocument();

	await userEvent.click(screen.getByRole("button", { name: "닫기" }));
	expect(handleClose).toHaveBeenCalledTimes(1);
});

test("ImageViewer는 닫혀 있으면 방향키에 반응하지 않고 한 장이면 넘김 버튼을 숨긴다", async () => {
	const handleIndexChange = mock();
	const viewer = (isOpen: boolean) => (
		<ImageViewer
			isOpen={isOpen}
			onClose={() => {}}
			title="제주"
			images={isOpen ? IMAGES.slice(0, 1) : IMAGES}
			currentIndex={0}
			onIndexChange={handleIndexChange}
		/>
	);
	const { rerender } = render(viewer(false));
	await userEvent.keyboard("{ArrowRight}");

	rerender(viewer(true));
	await userEvent.keyboard("{ArrowRight}");

	expect(handleIndexChange).not.toHaveBeenCalled();
	expect(screen.queryByRole("button", { name: "다음 사진" })).not.toBeInTheDocument();
});

test("ImageViewer는 Alt, Ctrl, Meta와 함께 누른 방향키를 무시한다", () => {
	render(<Viewer />);

	fireEvent.keyDown(document, { key: "ArrowLeft", altKey: true });
	fireEvent.keyDown(document, { key: "ArrowRight", ctrlKey: true });
	fireEvent.keyDown(document, { key: "ArrowRight", metaKey: true });

	expect(screen.getByText("2 / 3 · 제주")).toBeInTheDocument();
});

test("ImageViewer는 범위를 벗어난 순서를 보정하고 사진이 없으면 순서를 숨긴다", () => {
	const viewer = (images: typeof IMAGES) => (
		<ImageViewer
			isOpen
			onClose={() => {}}
			title="제주"
			images={images}
			currentIndex={7}
			onIndexChange={() => {}}
		/>
	);
	const { rerender } = render(viewer(IMAGES));
	expect(screen.getByText("3 / 3 · 제주")).toBeInTheDocument();
	expect(screen.getByAltText("숲")).toBeInTheDocument();

	rerender(viewer([]));
	expect(screen.getByText("제주")).toBeInTheDocument();
	expect(screen.queryByText(/\d+ \/ \d+/)).not.toBeInTheDocument();
});

test("ImageViewer는 같은 사진이 두 번 있어도 각각 보여준다", () => {
	const consoleError = spyOn(console, "error").mockImplementation(() => {});
	const [image] = IMAGES;
	render(
		<ImageViewer
			isOpen
			onClose={() => {}}
			title="제주"
			images={[image, image]}
			currentIndex={0}
			onIndexChange={() => {}}
		/>,
	);

	expect(screen.getAllByRole("button", { name: /번째 사진 보기/ })).toHaveLength(2);
	expect(consoleError).not.toHaveBeenCalled();
	consoleError.mockRestore();
});
