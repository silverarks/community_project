import { expect, mock, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BoardNav } from "@/components/community/boardNav";
import { Composer, NoticeBar } from "@/components/community/feedControls";
import { PopularList } from "@/components/community/popularList";
import { AuthorCard, BoardInfoCard } from "@/components/community/sidebarCard";

test("Composer와 NoticeBar는 누르면 알리고 다른 공지가 있을 때만 개수를 보여준다", async () => {
	const handleCompose = mock();
	const handleNoticeClick = mock();
	const { rerender } = render(
		<>
			<Composer userName="하늘" boardName="개발게시판" onClick={handleCompose} />
			<NoticeBar title="이용 규칙" otherCount={1} onClick={handleNoticeClick} />
		</>,
	);

	await userEvent.click(
		screen.getByRole("button", { name: "개발게시판에 어떤 이야기를 나누고 싶나요?" }),
	);
	await userEvent.click(screen.getByRole("button", { name: /이용 규칙.*외 1건/ }));
	expect(handleCompose).toHaveBeenCalledTimes(1);
	expect(handleNoticeClick).toHaveBeenCalledTimes(1);

	rerender(<NoticeBar title="이용 규칙" onClick={handleNoticeClick} />);
	expect(screen.queryByText(/외 \d+건/)).not.toBeInTheDocument();
});

test("BoardNav는 현재 게시판을 표시하고 고른 게시판을 알린다", async () => {
	const handleSelect = mock();
	render(
		<BoardNav
			sections={[
				{ items: [{ id: "home", icon: "🏠", label: "홈" }] },
				{
					title: "게시판",
					items: [
						{ id: "free", icon: "💬", label: "자유게시판" },
						{ id: "dev", icon: "💻", label: "개발게시판" },
					],
				},
			]}
			activeId="dev"
			onSelect={handleSelect}
		/>,
	);
	const boardList = screen.getByRole("list", { name: "게시판" });

	expect(within(boardList).getByRole("button", { name: "개발게시판" })).toHaveAttribute(
		"aria-current",
		"page",
	);
	const freeBoard = within(boardList).getByRole("button", { name: "자유게시판" });
	expect(freeBoard).not.toHaveAttribute("aria-current");

	await userEvent.click(freeBoard);
	expect(handleSelect).toHaveBeenCalledWith("free");
});

test("AuthorCard는 콜백이 있을 때만 팔로우 버튼을 보여준다", async () => {
	const handleFollowToggle = mock();
	const author = { name: "하늘", level: 7, postCount: "42", receivedUpvoteCount: "2.1k" };
	const { rerender } = render(<AuthorCard {...author} />);
	expect(screen.queryByRole("button")).not.toBeInTheDocument();

	rerender(<AuthorCard {...author} isFollowing={false} onFollowToggle={handleFollowToggle} />);
	await userEvent.click(screen.getByRole("button", { name: "팔로우" }));
	expect(handleFollowToggle).toHaveBeenCalledTimes(1);

	rerender(<AuthorCard {...author} isFollowing onFollowToggle={handleFollowToggle} />);
	expect(screen.getByRole("button", { name: "팔로잉" })).toBeInTheDocument();
});

test("BoardInfoCard는 구독 상태에 따라 버튼 글자를 바꾸고 누르면 알린다", async () => {
	const handleSubscribeToggle = mock();
	render(
		<BoardInfoCard
			icon="💻"
			name="개발게시판"
			postCount="3,950"
			subscriberCount="1.2k"
			todayPostCount="24"
			minWriteLevel={2}
			isSubscribed
			onSubscribeToggle={handleSubscribeToggle}
		/>,
	);

	expect(screen.getByText("글 3,950 · 구독 1.2k · 오늘 +24")).toBeInTheDocument();
	await userEvent.click(screen.getByRole("button", { name: "구독 중" }));
	expect(handleSubscribeToggle).toHaveBeenCalledTimes(1);
});

test("PopularList는 3위까지만 강조하고 고른 글을 알린다", async () => {
	const handleSelect = mock();
	const posts = ["가", "나", "다", "라"].map((title) => ({ id: `post-${title}`, title }));
	render(<PopularList title="개발게시판 인기글" posts={posts} onSelect={handleSelect} />);

	expect(screen.getByText("3")).toHaveClass("text-action-primary");
	expect(screen.getByText("4")).not.toHaveClass("text-action-primary");

	await userEvent.click(screen.getByRole("button", { name: /라/ }));
	expect(handleSelect).toHaveBeenCalledWith("post-라");
});
