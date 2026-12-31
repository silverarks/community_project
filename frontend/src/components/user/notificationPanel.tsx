import { Button } from "@/components/common/button";
import { NotificationItem, type NotificationItemProps } from "@/components/user/notificationItem";
import { cn } from "@/utils/cn";

interface PanelNotification
	extends Pick<NotificationItemProps, "type" | "title" | "createdAt" | "isUnread"> {
	id: string;
}

interface NotificationPanelProps {
	notifications: readonly PanelNotification[];
	/** 패널에 보이지 않는 알림까지 포함한 전체 새 알림 수입니다. */
	unreadCount: number;
	onSelect: (id: string) => void;
	onReadAll: () => void;
	onViewAll: () => void;
	className?: string;
}

export function NotificationPanel({
	notifications,
	unreadCount,
	onSelect,
	onReadAll,
	onViewAll,
	className,
}: NotificationPanelProps) {
	const hasUnread = unreadCount > 0;

	return (
		<section
			aria-label="알림"
			className={cn(
				"flex w-382 flex-col overflow-hidden rounded-lg border border-default bg-surface",
				className,
			)}>
			<div className="flex h-52 items-center justify-between px-20">
				<h2 className="font-bold text-body-md text-primary">
					알림{hasUnread && ` · 새 알림 ${unreadCount.toLocaleString("ko-KR")}`}
				</h2>
				<Button variant="link" disabled={!hasUnread} onClick={onReadAll} className="h-auto px-0">
					모두 읽음
				</Button>
			</div>
			{notifications.length > 0 ? (
				<ul>
					{notifications.map(({ id, ...notification }) => (
						<li key={id}>
							<NotificationItem {...notification} size="sm" onOpen={() => onSelect(id)} />
						</li>
					))}
				</ul>
			) : (
				<p className="px-20 py-40 text-center text-body-sm text-tertiary">아직 알림이 없어요</p>
			)}
			<button
				type="button"
				onClick={onViewAll}
				className="h-48 cursor-pointer bg-canvas text-label-md text-link outline-(--border-color-focus) hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2">
				알림 전체 보기
				<span aria-hidden="true"> →</span>
			</button>
		</section>
	);
}
