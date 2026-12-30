import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { FilterPanel } from "@/components/community/filterPanel";

const PERIODS = [
	{ value: "all", label: "전체 기간" },
	{ value: "month", label: "최근 1개월" },
] as const;

interface FilterFieldProps {
	onKeywordClick?: (keyword: string) => void;
	onReset?: () => void;
}

function FilterField({ onKeywordClick = () => {}, onReset = () => {} }: FilterFieldProps) {
	const [selectedBoards, setSelectedBoards] = useState<string[]>([]);
	const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("all");
	return (
		<FilterPanel
			boards={[
				{ value: "dev", label: "개발", count: 14 },
				{ value: "question", label: "질문", count: 6 },
			]}
			totalCount={20}
			selectedBoards={selectedBoards}
			onSelectedBoardsChange={setSelectedBoards}
			periods={PERIODS}
			period={period}
			onPeriodChange={setPeriod}
			relatedKeywords={["테마"]}
			onKeywordClick={onKeywordClick}
			onReset={onReset}
		/>
	);
}

test("FilterPanel은 게시판을 고르면 전체를 풀고 전체를 고르면 나머지를 푼다", async () => {
	render(<FilterField />);
	const allBoards = screen.getByRole("checkbox", { name: "전체" });
	const devBoard = screen.getByRole("checkbox", { name: "개발" });
	expect(allBoards).toBeChecked();

	await userEvent.click(devBoard);
	await userEvent.click(screen.getByRole("checkbox", { name: "질문" }));
	expect(devBoard).toBeChecked();
	expect(allBoards).not.toBeChecked();

	await userEvent.click(allBoards);
	expect(allBoards).toBeChecked();
	expect(devBoard).not.toBeChecked();
});

test("FilterPanel은 기간을 하나만 고르고 검색어와 초기화를 알린다", async () => {
	const handleKeywordClick = mock();
	const handleReset = mock();
	render(<FilterField onKeywordClick={handleKeywordClick} onReset={handleReset} />);

	await userEvent.click(screen.getByRole("radio", { name: "최근 1개월" }));
	expect(screen.getByRole("radio", { name: "최근 1개월" })).toBeChecked();
	expect(screen.getByRole("radio", { name: "전체 기간" })).not.toBeChecked();

	await userEvent.click(screen.getByRole("button", { name: "#테마" }));
	await userEvent.click(screen.getByRole("button", { name: "초기화" }));
	expect(handleKeywordClick).toHaveBeenCalledWith("테마");
	expect(handleReset).toHaveBeenCalledTimes(1);
});
