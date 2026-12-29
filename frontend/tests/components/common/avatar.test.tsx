import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Avatar } from "@/components/common/avatar";

test("이미지가 없으면 이름의 첫 글자를 보여준다", () => {
	render(<Avatar name="하늘" />);

	expect(screen.getByRole("img", { name: "하늘" })).toHaveTextContent(/^하$/);
});

test("이미지가 있으면 첫 글자 대신 이미지를 보여준다", () => {
	render(<Avatar name="하늘" imageUrl="/profile.png" />);

	const avatar = screen.getByRole("img", { name: "하늘" });
	expect(avatar.querySelector("img")).toHaveAttribute("src", "/profile.png");
	expect(avatar).not.toHaveTextContent("하");
});
