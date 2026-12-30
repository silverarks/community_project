import { type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/common/avatar";
import { PostActions, type PostActionsProps } from "@/components/community/postActions";
import { type PostImage, PostImages } from "@/components/community/postImages";
import { cn } from "@/utils/cn";

interface FeedPostProps extends Omit<PostActionsProps, "commentsId"> {
	authorName: string;
	authorImageUrl?: string | null;
	isHot?: boolean;
	category?: string;
	/** "2시간 전"처럼 화면에 보일 문자열입니다. */
	createdAt: string;
	viewCount: number;
	title: string;
	body: string;
	images?: readonly PostImage[];
	onOpen: () => void;
	onImageClick?: (index: number) => void;
	/** 작성자 줄 오른쪽 끝의 더보기 메뉴입니다. */
	menu?: ReactNode;
	/** 댓글 목록과 입력창입니다. isCommentsOpen일 때만 그립니다. */
	children?: ReactNode;
}

export function FeedPost({
	authorName,
	authorImageUrl,
	isHot,
	category,
	createdAt,
	viewCount,
	title,
	body,
	images = [],
	onOpen,
	onImageClick = onOpen,
	menu,
	className,
	children,
	...actions
}: FeedPostProps) {
	const [selectedIndex, setSelectedIndex] = useState(0);
	const imageIndex = Math.max(0, Math.min(selectedIndex, images.length - 1));
	const commentsId = useId();
	const meta = [category && `[${category}]`, createdAt, `조회 ${viewCount.toLocaleString("ko-KR")}`]
		.filter(Boolean)
		.join(" · ");

	return (
		<article
			className={cn(
				"flex w-648 flex-col gap-12 rounded-lg border border-default bg-surface py-16",
				className,
			)}>
			<div className="flex items-center justify-between gap-16 px-16">
				<div className="flex min-w-0 items-center gap-10">
					<Avatar name={authorName} imageUrl={authorImageUrl} size="author" />
					<div className="min-w-0">
						<p className="truncate font-bold text-label-md text-primary">{authorName}</p>
						<p className="truncate text-caption text-tertiary">
							{isHot && (
								<>
									<span aria-hidden="true">🔥 </span>
									HOT ·{" "}
								</>
							)}
							{meta}
						</p>
					</div>
				</div>
				{menu}
			</div>
			<div className="flex flex-col gap-6 px-16">
				<h2 className="text-heading-sm text-primary">
					<button
						type="button"
						onClick={onOpen}
						className="cursor-pointer rounded-sm text-left outline-(--border-color-focus) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
						{title}
					</button>
				</h2>
				<ClampedBody body={body} onReadMore={onOpen} />
			</div>
			{images.length > 0 && (
				<PostImages
					images={images}
					currentIndex={imageIndex}
					onIndexChange={setSelectedIndex}
					onImageClick={onImageClick}
				/>
			)}
			<PostActions {...actions} commentsId={commentsId} className="px-16" />
			{actions.isCommentsOpen && (
				<section
					id={commentsId}
					aria-label="댓글"
					className="flex flex-col gap-12 border-default border-t px-16 pt-12">
					{children}
				</section>
			)}
		</article>
	);
}

interface ClampedBodyProps {
	body: string;
	onReadMore: () => void;
}

/** 본문을 2줄까지만 보여주고, 실제로 잘렸을 때만 「더 보기」를 붙입니다. */
function ClampedBody({ body, onReadMore }: ClampedBodyProps) {
	const bodyRef = useRef<HTMLParagraphElement>(null);
	const [isClamped, setIsClamped] = useState(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: 본문이 바뀌면 잘렸는지 다시 잽니다.
	useLayoutEffect(() => {
		const element = bodyRef.current;
		if (!element) return;

		const measure = () => setIsClamped(element.scrollHeight > element.clientHeight);
		measure();
		const resizeObserver = new ResizeObserver(measure);
		resizeObserver.observe(element);
		// 글꼴이 늦게 적용되면 줄 수만 바뀌고 요소 크기는 그대로라 ResizeObserver가 알지 못합니다.
		// 테스트 DOM에는 document.fonts가 없습니다.
		document.fonts?.addEventListener("loadingdone", measure);
		return () => {
			resizeObserver.disconnect();
			document.fonts?.removeEventListener("loadingdone", measure);
		};
	}, [body]);

	return (
		<div className="relative text-body-sm text-secondary">
			<p ref={bodyRef} className="line-clamp-2 whitespace-pre-line break-words">
				{body}
			</p>
			{isClamped && (
				<button
					type="button"
					onClick={onReadMore}
					className="absolute right-0 bottom-0 cursor-pointer rounded-sm bg-surface pl-4 outline-(--border-color-focus) hover:text-primary focus-visible:outline-2">
					<span aria-hidden="true">... </span>더 보기
				</button>
			)}
		</div>
	);
}
