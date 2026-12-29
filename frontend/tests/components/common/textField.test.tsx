import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Input } from "@/components/common/input";
import { Textarea } from "@/components/common/textarea";

function BioField() {
	const [bio, setBio] = useState("");
	return (
		<Textarea
			label="소개"
			value={bio}
			onChange={(event) => setBio(event.target.value)}
			countLimit={3}
		/>
	);
}

test("Input은 라벨과 도움말을 입력창에 연결한다", () => {
	render(<Input label="닉네임" helperText="이미 쓰는 닉네임이에요" status="error" />);

	const input = screen.getByLabelText("닉네임");
	expect(input).toHaveAccessibleDescription("이미 쓰는 닉네임이에요");
	expect(input).toBeInvalid();
});

test("비활성 Input에는 입력할 수 없다", async () => {
	render(<Input label="닉네임" disabled />);

	await userEvent.type(screen.getByLabelText("닉네임"), "하늘");

	expect(screen.getByLabelText("닉네임")).toHaveValue("");
});

test("Textarea는 글자 수를 세고 제한을 넘으면 에러로 표시한다", async () => {
	render(<BioField />);
	const textarea = screen.getByLabelText("소개");

	await userEvent.type(textarea, "abc");
	expect(screen.getByText("3 / 3")).toBeInTheDocument();
	expect(textarea).not.toBeInvalid();

	await userEvent.type(textarea, "d");
	expect(screen.getByText("4 / 3")).toBeInTheDocument();
	expect(textarea).toBeInvalid();
});
