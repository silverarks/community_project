import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmModal } from "@/components/common/confirmModal";
import { Modal } from "@/components/common/modal";
import { MenuItem, MoreMenu } from "@/components/common/moreMenu";
import { ProfileMenu } from "@/components/common/profileMenu";
import { Toast } from "@/components/common/toast";
import { Tooltip } from "@/components/common/tooltip";

test("Modal은 닫혀 있으면 내용을 그리지 않고 열리면 제목을 이름으로 쓴다", () => {
	const { rerender } = render(
		<Modal isOpen={false} onClose={() => {}} title="회원 제재">
			본문
		</Modal>,
	);
	expect(screen.queryByText("본문")).not.toBeInTheDocument();

	rerender(
		<Modal isOpen onClose={() => {}} title="회원 제재">
			본문
		</Modal>,
	);
	expect(screen.getByRole("dialog", { name: "회원 제재" })).toHaveAttribute("open");
});

test("Modal은 닫기 버튼, Esc, 바깥 누르기로 닫기를 요청하고 안쪽을 누르면 닫지 않는다", async () => {
	const handleClose = mock();
	render(
		<Modal isOpen onClose={handleClose} title="회원 제재">
			본문
		</Modal>,
	);
	const dialog = screen.getByRole("dialog");

	fireEvent.mouseDown(screen.getByText("본문"));
	expect(handleClose).not.toHaveBeenCalled();

	await userEvent.click(screen.getByRole("button", { name: "닫기" }));
	fireEvent(dialog, new Event("cancel", { cancelable: true }));
	fireEvent.mouseDown(dialog);
	expect(handleClose).toHaveBeenCalledTimes(3);
});

test("ConfirmModal은 확인과 취소를 구분해 알린다", async () => {
	const handleClose = mock();
	const handleConfirm = mock();
	render(
		<ConfirmModal
			isOpen
			onClose={handleClose}
			onConfirm={handleConfirm}
			title="이 글을 삭제할까요?"
			description="복구할 수 없어요."
			confirmLabel="삭제"
			confirmVariant="danger"
		/>,
	);
	expect(screen.getByRole("alertdialog")).toHaveAccessibleDescription("복구할 수 없어요.");

	await userEvent.click(screen.getByRole("button", { name: "취소" }));
	expect(handleClose).toHaveBeenCalledTimes(1);
	expect(handleConfirm).not.toHaveBeenCalled();

	await userEvent.click(screen.getByRole("button", { name: "삭제" }));
	expect(handleConfirm).toHaveBeenCalledTimes(1);
});

test("Toast는 에러만 즉시 알리고 동작 버튼을 실행한다", async () => {
	const handleRetry = mock();
	render(
		<>
			<Toast status="success" message="등록되었어요" />
			<Toast
				status="error"
				message="저장하지 못했어요"
				action={{ label: "다시 시도", onClick: handleRetry }}
			/>
		</>,
	);
	expect(screen.getByRole("status")).toHaveTextContent("등록되었어요");
	expect(screen.getByRole("alert")).toHaveTextContent("저장하지 못했어요");

	await userEvent.click(screen.getByRole("button", { name: "다시 시도" }));
	expect(handleRetry).toHaveBeenCalledTimes(1);
});

test("MoreMenu는 항목을 고르면 실행하고 닫힌 뒤 여는 버튼으로 초점을 돌린다", async () => {
	const handleEdit = mock();
	render(
		<MoreMenu label="글 메뉴">
			<MenuItem icon="✎" onClick={handleEdit}>
				수정하기
			</MenuItem>
		</MoreMenu>,
	);
	const trigger = screen.getByRole("button", { name: "글 메뉴" });

	await userEvent.click(trigger);
	await userEvent.click(screen.getByRole("button", { name: "수정하기" }));

	expect(handleEdit).toHaveBeenCalledTimes(1);
	expect(screen.queryByRole("button", { name: "수정하기" })).not.toBeInTheDocument();
	expect(trigger).toHaveFocus();
});

test("ProfileMenu는 다크 모드를 바꿔도 열려 있고 로그아웃을 알린다", async () => {
	const handleDarkModeChange = mock();
	const handleSelect = mock();
	render(
		<ProfileMenu
			name="하늘"
			level={7}
			email="sky@example.com"
			isDarkMode={false}
			onDarkModeChange={handleDarkModeChange}
			onSelect={handleSelect}
		/>,
	);

	await userEvent.click(screen.getByRole("button", { name: "내 메뉴" }));
	await userEvent.click(screen.getByRole("switch", { name: "다크 모드" }));
	expect(handleDarkModeChange).toHaveBeenCalledWith(true);

	await userEvent.click(screen.getByRole("button", { name: "로그아웃" }));
	expect(handleSelect).toHaveBeenCalledWith("logout");
});

test("Tooltip은 설명을 대상 요소에 연결한다", () => {
	render(
		<Tooltip text="추천 128 · 비추천 3">
			<button type="button">추천</button>
		</Tooltip>,
	);

	expect(screen.getByRole("button", { name: "추천" })).toHaveAccessibleDescription(
		"추천 128 · 비추천 3",
	);
});
