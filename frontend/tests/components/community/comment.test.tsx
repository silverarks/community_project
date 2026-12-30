import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Comment, DeletedComment } from "@/components/community/comment";
import { CommentInput } from "@/components/community/commentInput";

const COMMENT = {
	authorName: "하늘",
	content: "감사합니다",
	createdAt: "40분",
	upvoteCount: 8,
	isUpvoted: false,
	onUpvote: () => {},
};

test("Comment는 콜백을 넘긴 동작만 버튼으로 보여준다", async () => {
	const handleReply = mock();
	const { rerender } = render(<Comment {...COMMENT} />);
	expect(screen.getAllByRole("button")).toHaveLength(1);

	rerender(<Comment {...COMMENT} isAdmin onReply={handleReply} />);
	expect(screen.getByText("관리자")).toBeInTheDocument();
	expect(screen.queryByRole("button", { name: "수정" })).not.toBeInTheDocument();
	await userEvent.click(screen.getByRole("button", { name: "답글" }));
	expect(handleReply).toHaveBeenCalledTimes(1);
});

test("Comment는 내 댓글과 작성자를 표시하고 추천, 수정, 삭제를 알린다", async () => {
	const handleUpvote = mock();
	const handleEdit = mock();
	const handleDelete = mock();
	render(
		<Comment
			{...COMMENT}
			isMine
			isPostAuthor
			isReply
			isUpvoted
			onUpvote={handleUpvote}
			onEdit={handleEdit}
			onDelete={handleDelete}
		/>,
	);

	expect(screen.getByRole("article", { name: "하늘의 답글" })).toHaveTextContent(
		"하늘 (나) · 작성자",
	);
	expect(screen.getByRole("button", { name: "추천 8" })).toHaveAttribute("aria-pressed", "true");

	await userEvent.click(screen.getByRole("button", { name: "추천 8" }));
	expect(handleUpvote).toHaveBeenCalledTimes(1);
	await userEvent.click(screen.getByRole("button", { name: "수정" }));
	await userEvent.click(screen.getByRole("button", { name: "삭제" }));
	expect(handleEdit).toHaveBeenCalledTimes(1);
	expect(handleDelete).toHaveBeenCalledTimes(1);
});

test("DeletedComment는 작성자와 동작 없이 안내만 보여준다", () => {
	render(<DeletedComment />);

	expect(screen.getByText("삭제된 댓글입니다.")).toBeInTheDocument();
	expect(screen.queryByRole("button")).not.toBeInTheDocument();
	expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

function CommentField({ onSubmit }: { onSubmit: () => void }) {
	const [value, setValue] = useState("");
	return <CommentInput userName="하늘" value={value} onChange={setValue} onSubmit={onSubmit} />;
}

test("CommentInput은 빈 댓글을 막고 Enter와 버튼으로 등록한다", async () => {
	const handleSubmit = mock();
	render(<CommentField onSubmit={handleSubmit} />);
	const input = screen.getByRole("textbox", { name: "댓글" });
	expect(input).toHaveAttribute("placeholder", "댓글을 입력하세요...");

	await userEvent.type(input, "  {Enter}");
	expect(screen.getByRole("button", { name: "댓글 등록" })).toBeDisabled();
	expect(handleSubmit).not.toHaveBeenCalled();

	await userEvent.type(input, "좋아요{Enter}");
	await userEvent.click(screen.getByRole("button", { name: "댓글 등록" }));
	expect(handleSubmit).toHaveBeenCalledTimes(2);
});

test("CommentInput은 넘긴 이름을 답글 입력창의 이름과 안내 문구에 쓴다", () => {
	render(
		<CommentInput
			label="답글"
			userName="하늘"
			value="좋아요"
			onChange={() => {}}
			onSubmit={() => {}}
		/>,
	);

	expect(screen.getByRole("textbox", { name: "답글" })).toHaveAttribute(
		"placeholder",
		"답글을 입력하세요...",
	);
	expect(screen.getByRole("button", { name: "답글 등록" })).toBeEnabled();
});
