import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	SettingsDangerRow,
	SettingsInfoRow,
	SettingsToggleRow,
} from "@/components/user/settingsRow";
import { ThemeOption } from "@/components/user/themeOption";

test("SettingsInfoRow는 무엇을 변경하는지 전달하고 핸들러가 없으면 버튼을 숨긴다", async () => {
	const handleEdit = mock();
	const { rerender } = render(
		<SettingsInfoRow label="이메일" value="sky@example.com" onEdit={handleEdit} />,
	);

	await userEvent.click(screen.getByRole("button", { name: "이메일 변경" }));
	expect(handleEdit).toHaveBeenCalledTimes(1);

	rerender(<SettingsInfoRow label="이메일" value="sky@example.com" />);
	expect(screen.getByText("sky@example.com")).toBeInTheDocument();
	expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("SettingsToggleRow는 글자를 눌러도 바뀔 값을 한 번만 알린다", async () => {
	const handleChange = mock();
	const { rerender } = render(
		<SettingsToggleRow label="댓글 알림" isOn={false} onChange={handleChange} />,
	);

	expect(screen.getByRole("switch", { name: "댓글 알림" })).not.toBeChecked();
	await userEvent.click(screen.getByText("댓글 알림"));
	expect(handleChange.mock.calls).toEqual([[true]]);

	rerender(<SettingsToggleRow label="댓글 알림" isOn disabled onChange={handleChange} />);
	await userEvent.click(screen.getByText("댓글 알림"));
	expect(handleChange).toHaveBeenCalledTimes(1);
});

test("SettingsDangerRow는 안내 문구를 버튼 설명으로 전달한다", async () => {
	const handleClick = mock();
	render(
		<SettingsDangerRow
			label="회원 탈퇴"
			description="탈퇴하면 되돌릴 수 없어요"
			onClick={handleClick}
		/>,
	);

	const button = screen.getByRole("button", { name: "회원 탈퇴" });
	expect(button).toHaveAccessibleDescription("탈퇴하면 되돌릴 수 없어요");
	await userEvent.click(button);
	expect(handleClick).toHaveBeenCalledTimes(1);
});

test("ThemeOption은 현재 테마를 선택 상태로 보여주고 고른 테마를 알린다", async () => {
	const handleChange = mock();
	render(<ThemeOption value="light" onChange={handleChange} />);

	expect(screen.getByRole("group", { name: "테마" })).toBeInTheDocument();
	expect(screen.getByRole("radio", { name: "라이트" })).toBeChecked();
	const darkOption = screen.getByRole("radio", { name: "다크" });
	expect(darkOption).not.toBeChecked();

	await userEvent.click(darkOption);
	expect(handleChange.mock.calls).toEqual([["dark"]]);
});
