import { Avatar } from "@/components/common/avatar";
import { MenuDivider, MenuItem, MenuToggleItem, MoreMenu } from "@/components/common/moreMenu";

const PROFILE_LINKS = [
	{ action: "myPage", icon: "👤", label: "마이페이지" },
	{ action: "myPosts", icon: "📝", label: "내가 쓴 글" },
	{ action: "savedPosts", icon: "🔖", label: "저장한 글" },
	{ action: "settings", icon: "⚙️", label: "설정" },
] as const;

export type ProfileAction = (typeof PROFILE_LINKS)[number]["action"] | "logout";

interface ProfileMenuProps {
	name: string;
	level: number;
	email: string;
	imageUrl?: string | null;
	isDarkMode: boolean;
	onDarkModeChange: (isDarkMode: boolean) => void;
	onSelect: (action: ProfileAction) => void;
}

export function ProfileMenu({
	name,
	level,
	email,
	imageUrl,
	isDarkMode,
	onDarkModeChange,
	onSelect,
}: ProfileMenuProps) {
	return (
		<MoreMenu
			label="내 메뉴"
			variant="profile"
			trigger={<Avatar name={name} imageUrl={imageUrl} />}>
			<div className="px-12 py-8">
				<p className="truncate font-bold text-body-sm">
					{name} · Lv.{level}
				</p>
				<p className="truncate text-caption text-tertiary">{email}</p>
			</div>
			<MenuDivider />
			{PROFILE_LINKS.map(({ action, icon, label }) => (
				<MenuItem key={action} icon={icon} onClick={() => onSelect(action)}>
					{label}
				</MenuItem>
			))}
			<MenuDivider />
			<MenuToggleItem
				icon="🌙"
				label="다크 모드"
				isChecked={isDarkMode}
				onChange={onDarkModeChange}
			/>
			<MenuItem icon="↪" isDanger onClick={() => onSelect("logout")}>
				로그아웃
			</MenuItem>
		</MoreMenu>
	);
}
