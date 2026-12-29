import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { SegmentedControl } from "@/components/common/segmentedControl";
import { Select } from "@/components/common/select";
import { Tabs } from "@/components/common/tabs";
import { TagInput } from "@/components/common/tagInput";

const REASONS = [
	{ value: "spam", label: "스팸" },
	{ value: "abuse", label: "욕설" },
	{ value: "illegal", label: "불법 정보" },
] as const;

type Reason = (typeof REASONS)[number]["value"];

function ReasonSelect() {
	const [reason, setReason] = useState<Reason | null>(null);
	return <Select label="사유" options={REASONS} value={reason} onChange={setReason} />;
}

function ReasonTabs() {
	const [reason, setReason] = useState<Reason>("spam");
	return <Tabs label="사유" items={REASONS} value={reason} onChange={setReason} />;
}

function ReasonSegments() {
	const [reason, setReason] = useState<Reason>("spam");
	return <SegmentedControl label="사유" options={REASONS} value={reason} onChange={setReason} />;
}

function TagField({ initialTags = [] }: { initialTags?: string[] }) {
	const [tags, setTags] = useState(initialTags);
	return <TagInput label="태그" tags={tags} onChange={setTags} maxCount={3} />;
}

test("Select는 누른 항목을 선택하고 목록을 닫는다", async () => {
	render(<ReasonSelect />);
	const trigger = screen.getByRole("combobox", { name: "사유" });
	expect(trigger).toHaveTextContent("선택해 주세요");

	await userEvent.click(trigger);
	await userEvent.click(screen.getByRole("option", { name: "욕설" }));

	expect(trigger).toHaveTextContent("욕설");
	expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

test("Select는 키보드만으로 선택할 수 있다", async () => {
	render(<ReasonSelect />);
	const trigger = screen.getByRole("combobox", { name: "사유" });

	await userEvent.tab();
	await userEvent.keyboard("{Enter}{ArrowDown}{ArrowDown}{Enter}");

	expect(trigger).toHaveTextContent("불법 정보");
	expect(trigger).toHaveFocus();
});

test("Select는 Esc나 바깥 누르기로 선택 없이 닫힌다", async () => {
	render(<ReasonSelect />);
	const trigger = screen.getByRole("combobox", { name: "사유" });

	await userEvent.click(trigger);
	await userEvent.keyboard("{Escape}");
	expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

	await userEvent.click(trigger);
	await userEvent.click(document.body);
	expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	expect(trigger).toHaveTextContent("선택해 주세요");
});

test("Tabs는 클릭과 방향키로 탭을 옮기고 끝에서 처음으로 돌아간다", async () => {
	render(<ReasonTabs />);

	await userEvent.click(screen.getByRole("tab", { name: "욕설" }));
	expect(screen.getByRole("tab", { name: "욕설" })).toHaveAttribute("aria-selected", "true");

	await userEvent.keyboard("{ArrowRight}{ArrowRight}");
	expect(screen.getByRole("tab", { name: "스팸" })).toHaveAttribute("aria-selected", "true");
	expect(screen.getByRole("tab", { name: "스팸" })).toHaveFocus();
});

test("SegmentedControl은 하나만 선택된다", async () => {
	render(<ReasonSegments />);

	await userEvent.click(screen.getByRole("radio", { name: "욕설" }));

	expect(screen.getByRole("radio", { name: "욕설" })).toBeChecked();
	expect(screen.getByRole("radio", { name: "스팸" })).not.toBeChecked();
});

test("TagInput은 Enter와 쉼표로 태그를 추가하고 중복과 #을 정리한다", async () => {
	render(<TagField />);

	await userEvent.type(screen.getByLabelText("태그"), "#회고{Enter}회고{Enter}디자인,");

	expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual([
		"회고 삭제",
		"디자인 삭제",
	]);
});

test("TagInput은 최대 개수를 넘겨 추가하지 않는다", async () => {
	render(<TagField initialTags={["a", "b"]} />);

	await userEvent.type(screen.getByLabelText("태그"), "c{Enter}d{Enter}");

	expect(screen.getAllByRole("button")).toHaveLength(3);
	expect(screen.queryByRole("button", { name: "d 삭제" })).not.toBeInTheDocument();
});

test("TagInput은 삭제 버튼과 Backspace로 태그를 지운다", async () => {
	render(<TagField initialTags={["a", "b", "c"]} />);

	await userEvent.click(screen.getByRole("button", { name: "a 삭제" }));
	await userEvent.keyboard("{Backspace}");

	expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual([
		"b 삭제",
	]);
});
