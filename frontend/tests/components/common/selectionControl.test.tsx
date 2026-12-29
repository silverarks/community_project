import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "@/components/common/checkbox";
import { Radio } from "@/components/common/radio";
import { Toggle } from "@/components/common/toggle";

test("Checkbox는 라벨을 눌러도 선택된다", async () => {
	render(<Checkbox label="로그인 상태 유지" />);

	await userEvent.click(screen.getByText("로그인 상태 유지"));

	expect(screen.getByRole("checkbox")).toBeChecked();
});

test("Toggle은 스위치로 인식되고 키보드로 켤 수 있다", async () => {
	render(<Toggle label="댓글 알림" />);

	await userEvent.tab();
	await userEvent.keyboard(" ");

	expect(screen.getByRole("switch", { name: "댓글 알림" })).toBeChecked();
});

test("비활성 Toggle은 바뀌지 않는다", async () => {
	render(<Toggle label="댓글 알림" disabled />);

	await userEvent.click(screen.getByRole("switch"));

	expect(screen.getByRole("switch")).not.toBeChecked();
});

test("name이 같은 Radio는 하나만 선택된다", async () => {
	render(
		<>
			<Radio name="reason" value="spam" label="스팸" variant="box" />
			<Radio name="reason" value="abuse" label="욕설" variant="box" />
		</>,
	);

	await userEvent.click(screen.getByLabelText("스팸"));
	await userEvent.click(screen.getByLabelText("욕설"));

	expect(screen.getByLabelText("스팸")).not.toBeChecked();
	expect(screen.getByLabelText("욕설")).toBeChecked();
});
