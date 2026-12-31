import { expect, mock, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NotificationItem } from "@/components/user/notificationItem";
import { NotificationPanel } from "@/components/user/notificationPanel";

const itemProps = {
	type: "mention",
	title: "하늘님이 나를 언급했어요",
	preview: '"좋은 정리…"',
	boardName: "개발게시판",
	createdAt: "5분 전",
} as const;

test("NotificationItem은 항목 전체가 버튼이고 읽지 않음을 읽기 프로그램에 전달한다", async () => {
	const handleOpen = mock();
	const { rerender } = render(<NotificationItem {...itemProps} isUnread onOpen={handleOpen} />);

	const unreadItem = screen.getByRole("button", { name: /^읽지 않음 하늘님이 나를 언급했어요/ });
	expect(unreadItem).toHaveTextContent('"좋은 정리…" · 개발게시판');
	expect(unreadItem).toHaveClass("bg-community-highlight-mention");
	await userEvent.click(unreadItem);
	expect(handleOpen).toHaveBeenCalledTimes(1);

	rerender(<NotificationItem {...itemProps} isUnread={false} onOpen={handleOpen} />);
	expect(screen.getByRole("button", { name: /^하늘님이 나를 언급했어요/ })).toHaveClass(
		"bg-surface",
	);
});

test("작은 NotificationItem은 멘션도 같은 배경을 쓰고 미리보기를 보여주지 않는다", () => {
	render(<NotificationItem {...itemProps} size="sm" isUnread onOpen={mock()} />);

	const item = screen.getByRole("button");
	expect(item).toHaveClass("bg-action-primary-subtle/50");
	expect(item).not.toHaveClass("bg-community-highlight-mention");
	expect(item).not.toHaveTextContent("개발게시판");
	expect(item).toHaveTextContent("5분 전");
});

test("NotificationPanel은 고른 알림과 모두 읽음, 전체 보기를 알린다", async () => {
	const handleSelect = mock();
	const handleReadAll = mock();
	const handleViewAll = mock();
	render(
		<NotificationPanel
			notifications={[
				{ id: "1", type: "comment", title: "새 댓글", createdAt: "5분 전", isUnread: true },
				{ id: "2", type: "notice", title: "점검 안내", createdAt: "어제", isUnread: false },
			]}
			unreadCount={2}
			onSelect={handleSelect}
			onReadAll={handleReadAll}
			onViewAll={handleViewAll}
		/>,
	);

	expect(screen.getByRole("heading", { name: "알림 · 새 알림 2" })).toBeInTheDocument();
	const list = screen.getByRole("list");
	expect(within(list).getAllByRole("listitem")).toHaveLength(2);

	await userEvent.click(within(list).getByRole("button", { name: /점검 안내/ }));
	await userEvent.click(screen.getByRole("button", { name: "모두 읽음" }));
	await userEvent.click(screen.getByRole("button", { name: "알림 전체 보기" }));
	expect(handleSelect.mock.calls).toEqual([["2"]]);
	expect(handleReadAll).toHaveBeenCalledTimes(1);
	expect(handleViewAll).toHaveBeenCalledTimes(1);
});

test("NotificationPanel은 알림이 없으면 빈 문구를 보여주고 모두 읽음을 막는다", () => {
	render(
		<NotificationPanel
			notifications={[]}
			unreadCount={0}
			onSelect={mock()}
			onReadAll={mock()}
			onViewAll={mock()}
		/>,
	);

	expect(screen.getByRole("heading", { name: "알림" })).toBeInTheDocument();
	expect(screen.getByText("아직 알림이 없어요")).toBeInTheDocument();
	expect(screen.queryByRole("list")).not.toBeInTheDocument();
	expect(screen.getByRole("button", { name: "모두 읽음" })).toBeDisabled();
});
