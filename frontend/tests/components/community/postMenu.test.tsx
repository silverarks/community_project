import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PostMenu } from "@/components/community/postMenu";

async function selectMenuItem(name: string) {
	await userEvent.click(screen.getByRole("button", { name: "글 메뉴" }));
	await userEvent.click(screen.getByRole("button", { name }));
}

async function getMenuItemNames() {
	const trigger = screen.getByRole("button", { name: "글 메뉴" });
	await userEvent.click(trigger);
	const names = screen
		.getAllByRole("button")
		.filter((button) => button !== trigger)
		.map((button) => button.lastChild?.textContent);
	await userEvent.click(trigger);
	return names;
}

test("PostMenu는 내 글에 수정, 링크 복사, 삭제만 보여주고 각각 알린다", async () => {
	const handleEdit = mock();
	const handleCopyLink = mock();
	const handleDelete = mock();
	render(
		<PostMenu isMine onEdit={handleEdit} onCopyLink={handleCopyLink} onDelete={handleDelete} />,
	);
	expect(await getMenuItemNames()).toEqual(["수정하기", "링크 복사", "삭제하기"]);

	await selectMenuItem("수정하기");
	expect(handleEdit).toHaveBeenCalledTimes(1);
	await selectMenuItem("링크 복사");
	expect(handleCopyLink).toHaveBeenCalledTimes(1);
	expect(handleDelete).not.toHaveBeenCalled();
	await selectMenuItem("삭제하기");
	expect(handleDelete).toHaveBeenCalledTimes(1);
});

test("PostMenu는 남의 글에 링크 복사와 신고만 보여주고 각각 알린다", async () => {
	const handleCopyLink = mock();
	const handleReport = mock();
	render(<PostMenu isMine={false} onCopyLink={handleCopyLink} onReport={handleReport} />);
	expect(await getMenuItemNames()).toEqual(["링크 복사", "신고하기"]);

	await selectMenuItem("링크 복사");
	expect(handleCopyLink).toHaveBeenCalledTimes(1);
	expect(handleReport).not.toHaveBeenCalled();
	await selectMenuItem("신고하기");
	expect(handleReport).toHaveBeenCalledTimes(1);
});
