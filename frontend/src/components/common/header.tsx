import type { ReactNode } from "react";
import { Button } from "@/components/common/button";
import { SearchBar } from "@/components/common/searchBar";
import { cn } from "@/utils/cn";

const headerClass =
	"flex h-64 w-full items-center justify-between gap-24 border-default border-b bg-surface px-40";

interface HeaderProps {
	/** search는 검색 결과 화면용으로, 검색창이 좁고 글쓰기 버튼이 없습니다. */
	variant?: "default" | "search";
	searchQuery: string;
	onSearchQueryChange: (query: string) => void;
	onSearch: () => void;
	onLogoClick: () => void;
	/** 넘기지 않으면 알림 버튼이 나타나지 않습니다. */
	onNotificationClick?: () => void;
	/** 넘기지 않으면 글쓰기 버튼이 나타나지 않습니다. */
	onWriteClick?: () => void;
	/** 오른쪽 끝 영역입니다. 로그인 상태에 따라 프로필 메뉴나 로그인 버튼을 넣습니다. */
	children?: ReactNode;
}

export function Header({
	variant = "default",
	searchQuery,
	onSearchQueryChange,
	onSearch,
	onLogoClick,
	onNotificationClick,
	onWriteClick,
	children,
}: HeaderProps) {
	const isSearchPage = variant === "search";

	return (
		<header className={headerClass}>
			<button
				type="button"
				onClick={onLogoClick}
				className="cursor-pointer rounded-sm text-action-primary text-heading-sm outline-(--border-color-focus) focus-visible:outline-2 focus-visible:outline-offset-2">
				Community
			</button>
			<SearchBar
				value={searchQuery}
				onChange={onSearchQueryChange}
				onSubmit={onSearch}
				className={cn("h-36 min-w-0", isSearchPage ? "h-40 w-480" : "w-760")}
			/>
			<div className="flex shrink-0 items-center gap-16">
				{onNotificationClick && (
					<button
						type="button"
						aria-label="알림"
						onClick={onNotificationClick}
						className="cursor-pointer rounded-sm text-body-md outline-(--border-color-focus) focus-visible:outline-2 focus-visible:outline-offset-2">
						<span aria-hidden="true">🔔</span>
					</button>
				)}
				{onWriteClick && !isSearchPage && <Button onClick={onWriteClick}>글쓰기</Button>}
				{children}
			</div>
		</header>
	);
}

interface EditorHeaderProps {
	title: string;
	saveStatus?: string;
	onExit: () => void;
}

export function EditorHeader({ title, saveStatus, onExit }: EditorHeaderProps) {
	return (
		<header className={headerClass}>
			<div className="flex-1">
				<button
					type="button"
					onClick={onExit}
					className="cursor-pointer rounded-sm text-label-md text-secondary outline-(--border-color-focus) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2">
					<span aria-hidden="true">← </span>
					나가기
				</button>
			</div>
			<h1 className="font-bold text-body-md text-primary">{title}</h1>
			<p role="status" className="flex-1 text-right text-caption text-status-success">
				{saveStatus && (
					<>
						<span aria-hidden="true">✓ </span>
						{saveStatus}
					</>
				)}
			</p>
		</header>
	);
}
