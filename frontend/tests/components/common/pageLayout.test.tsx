import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { EmptyState } from "@/components/common/emptyState";
import { EditorHeader, Header } from "@/components/common/header";

function SearchHeader({ onSearch }: { onSearch: (query: string) => void }) {
	const [query, setQuery] = useState("");
	return (
		<Header
			searchQuery={query}
			onSearchQueryChange={setQuery}
			onSearch={() => onSearch(query)}
			onLogoClick={() => {}}
		/>
	);
}

test("Header는 Enter로 검색하고 지우기 버튼으로 검색어를 비운다", async () => {
	const handleSearch = mock();
	render(<SearchHeader onSearch={handleSearch} />);
	const input = screen.getByRole("textbox", { name: "검색어" });

	await userEvent.type(input, "다크 모드{Enter}");
	expect(handleSearch).toHaveBeenCalledWith("다크 모드");

	await userEvent.click(screen.getByRole("button", { name: "검색어 지우기" }));
	expect(input).toHaveValue("");
	expect(input).toHaveFocus();
});

test("Header는 동작을 넘긴 버튼만 보여준다", () => {
	render(<SearchHeader onSearch={() => {}} />);

	expect(screen.queryByRole("button", { name: "알림" })).not.toBeInTheDocument();
	expect(screen.queryByRole("button", { name: "글쓰기" })).not.toBeInTheDocument();
});

test("EditorHeader는 제목과 저장 상태를 보여주고 나가기를 알린다", async () => {
	const handleExit = mock();
	render(<EditorHeader title="새 글 작성" saveStatus="임시저장됨" onExit={handleExit} />);

	expect(screen.getByRole("heading", { name: "새 글 작성" })).toBeInTheDocument();
	expect(screen.getByRole("status")).toHaveTextContent("임시저장됨");

	await userEvent.click(screen.getByRole("button", { name: "나가기" }));
	expect(handleExit).toHaveBeenCalledTimes(1);
});

test("EmptyState는 제목, 설명, 버튼을 보여준다", () => {
	render(
		<EmptyState
			icon="📝"
			title="아직 글이 없어요"
			description="첫 글을 남겨보세요."
			action={<button type="button">첫 글 쓰기</button>}
		/>,
	);

	expect(screen.getByRole("heading", { name: "아직 글이 없어요" })).toBeInTheDocument();
	expect(screen.getByText("첫 글을 남겨보세요.")).toBeInTheDocument();
	expect(screen.getByRole("button", { name: "첫 글 쓰기" })).toBeInTheDocument();
});
