import { MenuDivider, MenuItem, MoreMenu } from "@/components/common/moreMenu";

interface MyPostMenuProps {
	isMine: true;
	onEdit: () => void;
	onCopyLink: () => void;
	onDelete: () => void;
}

interface OtherPostMenuProps {
	isMine: false;
	onCopyLink: () => void;
	onReport: () => void;
}

type PostMenuProps = MyPostMenuProps | OtherPostMenuProps;

/** 항목을 숨길 뿐 권한을 막지는 않습니다. 수정과 삭제 권한은 서버가 확인해야 합니다. */
export function PostMenu(props: PostMenuProps) {
	return (
		<MoreMenu label="글 메뉴">
			{props.isMine && (
				<MenuItem icon="✎" onClick={props.onEdit}>
					수정하기
				</MenuItem>
			)}
			<MenuItem icon="🔗" onClick={props.onCopyLink}>
				링크 복사
			</MenuItem>
			<MenuDivider />
			{props.isMine ? (
				<MenuItem icon="🗑" isDanger onClick={props.onDelete}>
					삭제하기
				</MenuItem>
			) : (
				<MenuItem icon="🚨" isDanger onClick={props.onReport}>
					신고하기
				</MenuItem>
			)}
		</MoreMenu>
	);
}
