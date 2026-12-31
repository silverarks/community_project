import { cn } from "@/utils/cn";

/**
 * 아이콘 배경은 읽지 않은 항목의 배경색 위에서도 구분되도록, 연한 배경 토큰 대신
 * 진한 색에 투명도를 줍니다.
 */
const NOTIFICATION_TYPES = {
	comment: { icon: "💬", iconClass: "bg-action-primary/10" },
	mention: { icon: "@", iconClass: "bg-status-warning/20 font-bold text-status-warning" },
	upvote: { icon: "▲", iconClass: "bg-status-success/10 text-status-success" },
	notice: { icon: "📌", iconClass: "bg-status-info/10" },
	reply: { icon: "↩️", iconClass: "bg-(--border-color-strong)/40" },
} as const;

export type NotificationType = keyof typeof NOTIFICATION_TYPES;

const itemClass =
	"group flex w-full cursor-pointer items-center text-left outline-(--border-color-focus) focus-visible:outline-2 focus-visible:-outline-offset-2";

export interface NotificationItemProps {
	type: NotificationType;
	/** sm은 알림 팝오버용으로, 미리보기와 게시판 이름을 보여주지 않습니다. */
	size?: "sm" | "md";
	title: string;
	/** 따옴표를 포함해 화면에 보일 문자열입니다. */
	preview?: string;
	boardName?: string;
	/** "5분 전"처럼 화면에 보일 문자열입니다. */
	createdAt: string;
	isUnread: boolean;
	onOpen: () => void;
	className?: string;
}

export function NotificationItem({ size = "md", ...props }: NotificationItemProps) {
	return size === "sm" ? <CompactItem {...props} /> : <DefaultItem {...props} />;
}

type ItemProps = Omit<NotificationItemProps, "size">;

function DefaultItem({
	type,
	title,
	preview,
	boardName,
	createdAt,
	isUnread,
	onOpen,
	className,
}: ItemProps) {
	const description = [preview, boardName].filter(Boolean).join(" · ");

	return (
		<button
			type="button"
			onClick={onOpen}
			className={cn(
				itemClass,
				"h-80 gap-16 border border-subtle bg-surface px-24 text-body-sm text-secondary",
				isUnread && "border-transparent bg-action-primary-subtle/50 text-primary",
				isUnread && type === "mention" && "bg-community-highlight-mention",
				className,
			)}>
			<NotificationIcon type={type} className="size-40" />
			<span className="min-w-0 flex-1">
				<NotificationTitle title={title} isUnread={isUnread} />
				{description && <span className="block truncate">{description}</span>}
			</span>
			<span className="shrink-0 text-caption text-tertiary">{createdAt}</span>
			<span
				aria-hidden="true"
				className={cn("size-8 shrink-0 rounded-full", isUnread && "bg-community-unread-dot")}
			/>
		</button>
	);
}

function CompactItem({ type, title, createdAt, isUnread, onOpen, className }: ItemProps) {
	return (
		<button
			type="button"
			onClick={onOpen}
			className={cn(
				itemClass,
				"h-72 gap-12 bg-surface px-20 text-body-sm text-tertiary",
				isUnread && "bg-action-primary-subtle/50 text-primary",
				className,
			)}>
			<NotificationIcon type={type} className="size-36" />
			<span className="min-w-0 flex-1">
				<NotificationTitle title={title} isUnread={isUnread} />
				<span className="block truncate text-caption text-tertiary">{createdAt}</span>
			</span>
		</button>
	);
}

interface NotificationIconProps {
	type: NotificationType;
	className: string;
}

function NotificationIcon({ type, className }: NotificationIconProps) {
	const { icon, iconClass } = NOTIFICATION_TYPES[type];

	return (
		<span
			aria-hidden="true"
			className={cn(
				"flex shrink-0 items-center justify-center rounded-full text-body-md",
				iconClass,
				className,
			)}>
			{icon}
		</span>
	);
}

interface NotificationTitleProps {
	title: string;
	isUnread: boolean;
}

function NotificationTitle({ title, isUnread }: NotificationTitleProps) {
	return (
		<span className="block truncate group-hover:underline">
			{isUnread && <span className="sr-only">읽지 않음 </span>}
			{title}
		</span>
	);
}
