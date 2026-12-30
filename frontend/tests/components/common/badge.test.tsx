import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Badge } from "@/components/common/badge";
import { Tag } from "@/components/common/tag";

test("Badge는 종류에 맞는 색으로 내용을 보여준다", () => {
	render(
		<>
			<Badge variant="hot">HOT</Badge>
			<Badge variant="level">Lv.5</Badge>
		</>,
	);

	expect(screen.getByText("HOT")).toHaveClass("bg-community-badge-hot-bg", "text-label-sm");
	expect(screen.getByText("Lv.5")).toHaveClass("bg-action-primary-subtle");
});

test("Tag는 선택 여부를 넘겼을 때만 눌림 상태를 알린다", async () => {
	const handleClick = mock();
	render(
		<>
			<Tag isSelected onClick={handleClick}>
				최신순
			</Tag>
			<Tag isSelected={false}>인기순</Tag>
			<Tag># 회고</Tag>
		</>,
	);

	expect(screen.getByRole("button", { name: "최신순" })).toHaveAttribute("aria-pressed", "true");
	expect(screen.getByRole("button", { name: "인기순" })).toHaveAttribute("aria-pressed", "false");
	expect(screen.getByRole("button", { name: "# 회고" })).not.toHaveAttribute("aria-pressed");

	await userEvent.click(screen.getByRole("button", { name: "최신순" }));
	expect(handleClick).toHaveBeenCalledTimes(1);
});
