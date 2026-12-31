import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActivityItem } from "@/components/user/activityItem";
import { LevelProgress } from "@/components/user/levelProgress";
import { ProfileCard } from "@/components/user/profileCard";
import { UserRow } from "@/components/user/userRow";

const profileProps = {
	name: "하늘",
	bio: "백엔드 개발자",
	joinedAt: "2026.05.12",
	lastActiveAt: "5분 전",
	postCount: "128",
	commentCount: "1.2k",
	receivedUpvoteCount: "2.1k",
};

test("내 프로필은 편집 버튼을, 다른 사람 프로필은 팔로우 버튼을 보여준다", async () => {
	const handleEdit = mock();
	const handleFollowToggle = mock();
	const { rerender } = render(
		<ProfileCard {...profileProps} isAdmin action={{ type: "edit", onEdit: handleEdit }} />,
	);

	expect(screen.getByText("관리자")).toBeInTheDocument();
	expect(screen.queryByRole("button", { name: /팔로/ })).not.toBeInTheDocument();
	await userEvent.click(screen.getByRole("button", { name: "프로필 편집" }));
	expect(handleEdit).toHaveBeenCalledTimes(1);

	rerender(
		<ProfileCard
			{...profileProps}
			action={{ type: "follow", isFollowing: true, onFollowToggle: handleFollowToggle }}
		/>,
	);

	expect(screen.queryByText("관리자")).not.toBeInTheDocument();
	expect(screen.queryByRole("button", { name: "프로필 편집" })).not.toBeInTheDocument();
	await userEvent.click(screen.getByRole("button", { name: "하늘 팔로잉" }));
	expect(handleFollowToggle).toHaveBeenCalledTimes(1);
});

test.each([
	["작성글", "128"],
	["댓글", "1.2k"],
	["받은 추천", "2.1k"],
])("ProfileCard는 %s 통계에 %s을 보여준다", (label, count) => {
	render(<ProfileCard {...profileProps} action={{ type: "edit", onEdit: mock() }} />);

	expect(screen.getByText(label, { selector: "dt" }).nextElementSibling?.textContent).toBe(count);
});

test("UserRow는 이름을 누르면 프로필을 열고 팔로우 버튼에 누구인지 담는다", async () => {
	const handleOpen = mock();
	const handleFollowToggle = mock();
	render(
		<UserRow
			name="하늘"
			level={5}
			bio="백엔드 3년차"
			onOpen={handleOpen}
			onFollowToggle={handleFollowToggle}
		/>,
	);

	expect(screen.getByText("Lv.5 · 백엔드 3년차")).toBeInTheDocument();
	await userEvent.click(screen.getByRole("button", { name: "하늘" }));
	expect(handleOpen).toHaveBeenCalledTimes(1);
	expect(handleFollowToggle).not.toHaveBeenCalled();

	await userEvent.click(screen.getByRole("button", { name: "하늘 팔로우" }));
	expect(handleFollowToggle).toHaveBeenCalledTimes(1);
});

test("UserRow는 핸들러가 없으면 팔로우 버튼을, 소개가 없으면 구분점을 그리지 않는다", () => {
	render(<UserRow name="하늘" level={5} onOpen={mock()} />);

	expect(screen.queryByRole("button", { name: /팔로/ })).not.toBeInTheDocument();
	expect(screen.getByText("Lv.5")).toBeInTheDocument();
});

test("ActivityItem은 제목을 누르면 글을 열고 조회수를 읽을 수 있게 전달한다", async () => {
	const handleOpen = mock();
	const activityProps = {
		boardName: "개발게시판",
		createdAt: "2시간 전",
		title: "커넥션 풀 정리",
		upvoteCount: 128,
		commentCount: 24,
		viewCount: 1284,
		onOpen: handleOpen,
	};
	const { container, rerender } = render(
		<ul>
			<ActivityItem {...activityProps} isHot thumbnailUrl="/thumbnail.png" />
		</ul>,
	);

	expect(screen.getByRole("listitem")).toHaveTextContent("조회 1,284");
	expect(screen.getByText(/HOT/)).toBeInTheDocument();
	expect(container.querySelector("img")).toHaveAttribute("src", "/thumbnail.png");
	await userEvent.click(screen.getByRole("button", { name: "커넥션 풀 정리" }));
	expect(handleOpen).toHaveBeenCalledTimes(1);

	rerender(
		<ul>
			<ActivityItem {...activityProps} />
		</ul>,
	);
	expect(screen.queryByText(/HOT/)).not.toBeInTheDocument();
	expect(container.querySelector("img")).not.toBeInTheDocument();
});

test.each([
	[72, "72"],
	[99.6, "99"],
	[140, "100"],
	[-10, "0"],
])("LevelProgress는 진행률 %p을 %p으로 보여준다", (progress, expected) => {
	render(
		<LevelProgress
			level={7}
			levelName="열정 기여자"
			nextLevel={{ progress, remainingUpvoteCount: 1340 }}
		/>,
	);

	const progressbar = screen.getByRole("progressbar", { name: "레벨 진행률" });
	expect(progressbar).toHaveAttribute("aria-valuenow", expected);
	expect(progressbar.firstElementChild).toHaveStyle({ width: `${expected}%` });
	expect(screen.getByText("다음 레벨까지 추천 1,340개 남았어요")).toBeInTheDocument();
});

test("LevelProgress는 다음 레벨이 없으면 막대를 채우고 최고 레벨임을 알린다", () => {
	render(<LevelProgress level={10} levelName="전설" nextLevel={null} />);

	expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
	expect(screen.getByText("최고 레벨에 도달했어요")).toBeInTheDocument();
	expect(screen.queryByText(/남았어요/)).not.toBeInTheDocument();
});
