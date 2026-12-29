import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BackButton } from "@/components/common/backButton";
import { Button } from "@/components/common/button";

test("누르면 onClick을 호출하고 기본 type은 button이다", async () => {
	const handleClick = mock();
	render(<Button onClick={handleClick}>글쓰기</Button>);

	const button = screen.getByRole("button", { name: "글쓰기" });
	await userEvent.click(button);

	expect(button).toHaveAttribute("type", "button");
	expect(handleClick).toHaveBeenCalledTimes(1);
});

test("비활성 버튼은 onClick을 호출하지 않는다", async () => {
	const handleClick = mock();
	render(
		<Button disabled onClick={handleClick}>
			글쓰기
		</Button>,
	);

	await userEvent.click(screen.getByRole("button"));

	expect(handleClick).not.toHaveBeenCalled();
});

test("링크 버튼은 크기와 관계없이 좁은 여백을 쓴다", () => {
	render(
		<Button variant="link" size="lg">
			전체 보기
		</Button>,
	);

	expect(screen.getByRole("button")).toHaveClass("px-4");
	expect(screen.getByRole("button")).not.toHaveClass("px-20");
});

test("뒤로 가기 버튼은 읽기 프로그램용 이름을 가진다", () => {
	render(<BackButton />);

	expect(screen.getByRole("button", { name: "이전 화면" })).toBeInTheDocument();
});
