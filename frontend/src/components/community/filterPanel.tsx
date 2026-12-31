import { useId } from "react";
import { Checkbox } from "@/components/common/checkbox";
import { Radio } from "@/components/common/radio";
import { sidebarCardClass } from "@/components/common/sidebarCardClass";
import { cn } from "@/utils/cn";

const sectionTitleClass = "mb-10 text-label-sm text-tertiary";

interface BoardOption {
	value: string;
	label: string;
	count: number;
}

interface PeriodOption<T extends string> {
	value: T;
	label: string;
}

interface FilterPanelProps<T extends string> {
	boards: readonly BoardOption[];
	/** 「전체」 옆에 보일 개수입니다. */
	totalCount: number;
	/** 비어 있으면 「전체」가 선택된 상태입니다. */
	selectedBoards: readonly string[];
	onSelectedBoardsChange: (selectedBoards: string[]) => void;
	periods: readonly PeriodOption<T>[];
	period: T;
	onPeriodChange: (period: T) => void;
	/** `#` 없이 넘깁니다. */
	relatedKeywords: readonly string[];
	onKeywordClick: (keyword: string) => void;
	onReset: () => void;
	className?: string;
}

export function FilterPanel<T extends string>({
	boards,
	totalCount,
	selectedBoards,
	onSelectedBoardsChange,
	periods,
	period,
	onPeriodChange,
	relatedKeywords,
	onKeywordClick,
	onReset,
	className,
}: FilterPanelProps<T>) {
	const periodName = useId();

	const toggleBoard = (board: string) => {
		const isSelected = selectedBoards.includes(board);
		onSelectedBoardsChange(
			isSelected
				? selectedBoards.filter((selectedBoard) => selectedBoard !== board)
				: [...selectedBoards, board],
		);
	};

	return (
		<section aria-label="검색 필터" className={cn(sidebarCardClass, "w-302 gap-24", className)}>
			<div className="flex items-center justify-between">
				<h2 className="font-bold text-body-md text-primary">필터</h2>
				<button
					type="button"
					onClick={onReset}
					className="cursor-pointer rounded-sm text-caption text-tertiary outline-(--border-color-focus) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2">
					초기화
				</button>
			</div>
			<fieldset className="flex flex-col gap-8">
				<legend className={sectionTitleClass}>게시판</legend>
				<BoardCheckbox
					label="전체"
					count={totalCount}
					isChecked={selectedBoards.length === 0}
					onChange={() => onSelectedBoardsChange([])}
				/>
				{boards.map(({ value, label, count }) => (
					<BoardCheckbox
						key={value}
						label={label}
						count={count}
						isChecked={selectedBoards.includes(value)}
						onChange={() => toggleBoard(value)}
					/>
				))}
			</fieldset>
			<fieldset className="flex flex-col items-start gap-6">
				<legend className={sectionTitleClass}>기간</legend>
				{periods.map(({ value, label }) => (
					<Radio
						key={value}
						name={periodName}
						label={label}
						checked={value === period}
						onChange={() => onPeriodChange(value)}
						className="text-secondary has-checked:font-medium has-checked:text-primary"
					/>
				))}
			</fieldset>
			{relatedKeywords.length > 0 && (
				<div>
					<h3 className={sectionTitleClass}>관련 검색어</h3>
					<ul className="flex flex-wrap gap-x-8 gap-y-4">
						{relatedKeywords.map((keyword) => (
							<li key={keyword}>
								<button
									type="button"
									onClick={() => onKeywordClick(keyword)}
									className="cursor-pointer rounded-sm text-body-sm text-link outline-(--border-color-focus) hover:underline focus-visible:outline-2">
									#{keyword}
								</button>
							</li>
						))}
					</ul>
				</div>
			)}
		</section>
	);
}

interface BoardCheckboxProps {
	label: string;
	count: number;
	isChecked: boolean;
	onChange: () => void;
}

function BoardCheckbox({ label, count, isChecked, onChange }: BoardCheckboxProps) {
	return (
		<div className="flex items-center justify-between">
			<Checkbox
				label={label}
				checked={isChecked}
				onChange={onChange}
				className="has-checked:font-medium has-checked:text-primary"
			/>
			<span className="text-body-sm text-tertiary">{count.toLocaleString("ko-KR")}</span>
		</div>
	);
}
