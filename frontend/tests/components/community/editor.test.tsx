import { expect, mock, test } from "bun:test";
import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { EditorToolbar } from "@/components/community/editorToolbar";
import { ImageUpload } from "@/components/community/imageUpload";

function createImageFile(name: string, byteSize = 1) {
	return new File([new Uint8Array(byteSize)], name, { type: "image/png" });
}

function createAttachedImages(count: number) {
	return Array.from({ length: count }, (_, index) => ({
		id: `${index}`,
		name: `${index}.png`,
		url: `/${index}.png`,
	}));
}

test("EditorToolbar는 적용된 서식을 표시하고 누른 도구를 알린다", async () => {
	const handleAction = mock();
	render(<EditorToolbar activeActions={["bold"]} onAction={handleAction} />);

	expect(screen.getByRole("button", { name: "굵게" })).toHaveAttribute("aria-pressed", "true");
	expect(screen.getByRole("button", { name: "제목 1" })).toHaveAttribute("aria-pressed", "false");
	expect(screen.getByRole("button", { name: "이모지" })).not.toHaveAttribute("aria-pressed");

	await userEvent.click(screen.getByRole("button", { name: "제목 1" }));
	expect(handleAction).toHaveBeenCalledWith("heading1");
});

test("EditorToolbar는 버튼을 눌러도 본문의 초점을 빼앗지 않는다", () => {
	render(<EditorToolbar activeActions={[]} onAction={() => {}} />);
	const button = screen.getByRole("button", { name: "굵게" });
	const mouseDown = createEvent.mouseDown(button);

	fireEvent(button, mouseDown);

	expect(mouseDown.defaultPrevented).toBe(true);
});

test("ImageUpload는 통과한 파일과 제한에 걸린 파일을 이유와 함께 나눠 알린다", async () => {
	const handleAdd = mock();
	const handleReject = mock();
	render(
		<ImageUpload
			images={createAttachedImages(9)}
			onAdd={handleAdd}
			onReject={handleReject}
			onRemove={() => {}}
		/>,
	);
	const okFile = createImageFile("ok.png", 10 * 1024 * 1024);
	const extraFile = createImageFile("extra.png");
	const largeFile = createImageFile("large.png", 10 * 1024 * 1024 + 1);
	const textFile = new File(["글"], "memo.txt", { type: "text/plain" });

	await userEvent
		.setup({ applyAccept: false })
		.upload(screen.getByLabelText("이미지 추가"), [textFile, largeFile, okFile, extraFile]);

	expect(handleAdd).toHaveBeenCalledWith([okFile]);
	expect(handleReject).toHaveBeenCalledWith([
		{ file: textFile, reason: "type" },
		{ file: largeFile, reason: "size" },
		{ file: extraFile, reason: "count" },
	]);
});

test("ImageUpload는 10장이 차면 추가 버튼을 숨기고 삭제할 이미지를 알린다", async () => {
	const handleRemove = mock();
	render(
		<ImageUpload
			images={createAttachedImages(10)}
			onAdd={() => {}}
			onReject={() => {}}
			onRemove={handleRemove}
		/>,
	);

	expect(screen.getByText("첨부 이미지 (10/10)")).toBeInTheDocument();
	expect(screen.queryByLabelText("이미지 추가")).not.toBeInTheDocument();

	await userEvent.click(screen.getByRole("button", { name: "3.png 삭제" }));
	expect(handleRemove).toHaveBeenCalledWith("3");
});

function ImageField({ initialCount }: { initialCount: number }) {
	const [images, setImages] = useState(createAttachedImages(initialCount));
	return (
		<ImageUpload
			images={images}
			onAdd={(files) =>
				setImages([
					...images,
					...files.map((file) => ({ id: file.name, name: file.name, url: `/${file.name}` })),
				])
			}
			onReject={() => {}}
			onRemove={(id) => setImages(images.filter((image) => image.id !== id))}
		/>
	);
}

test("ImageUpload는 고른 뒤 입력을 비워 같은 파일을 다시 고를 수 있게 한다", async () => {
	render(<ImageField initialCount={0} />);
	const input = screen.getByLabelText<HTMLInputElement>("이미지 추가");

	await userEvent.upload(input, createImageFile("new.png"));

	expect(screen.getByRole("img", { name: "new.png" })).toBeInTheDocument();
	expect(input.value).toBe("");
	expect(input.files).toHaveLength(0);
});

test("ImageUpload는 이미지를 지우면 추가 버튼으로 초점을 옮긴다", async () => {
	render(<ImageField initialCount={2} />);

	await userEvent.click(screen.getByRole("button", { name: "0.png 삭제" }));

	expect(screen.getByLabelText("이미지 추가")).toHaveFocus();
});

test("ImageUpload는 추가 버튼이 사라지거나 없을 때 제목으로 초점을 옮긴다", async () => {
	render(<ImageField initialCount={9} />);

	await userEvent.upload(screen.getByLabelText("이미지 추가"), createImageFile("last.png"));
	expect(screen.getByText("첨부 이미지 (10/10)")).toHaveFocus();

	await userEvent.click(screen.getByRole("button", { name: "last.png 삭제" }));
	expect(screen.getByText("첨부 이미지 (9/10)")).toHaveFocus();
});
