import { type ChangeEvent, useRef } from "react";
import { cn } from "@/utils/cn";

const MAX_IMAGE_COUNT = 10;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

interface AttachedImage {
	id: string;
	name: string;
	/** 미리보기 주소입니다. 만들고 해제하는 일(createObjectURL, revokeObjectURL)은 호출하는 쪽이 맡습니다. */
	url: string;
}

export interface RejectedImage {
	file: File;
	/** type: 이미지가 아님, size: 10MB 초과, count: 10장 초과 */
	reason: "type" | "size" | "count";
}

interface ImageUploadProps {
	images: readonly AttachedImage[];
	/** 제한을 통과한 파일만 전달됩니다. */
	onAdd: (files: File[]) => void;
	/** 제한에 걸린 파일과 이유입니다. 사용자에게 알리는 일은 호출하는 쪽이 맡습니다. */
	onReject: (rejectedImages: RejectedImage[]) => void;
	onRemove: (id: string) => void;
	disabled?: boolean;
	className?: string;
}

function sortSelectedFiles(files: readonly File[], remainingCount: number) {
	const acceptedFiles: File[] = [];
	const rejectedImages: RejectedImage[] = [];

	for (const file of files) {
		if (!file.type.startsWith("image/")) rejectedImages.push({ file, reason: "type" });
		else if (file.size > MAX_IMAGE_BYTES) rejectedImages.push({ file, reason: "size" });
		else if (acceptedFiles.length >= remainingCount) rejectedImages.push({ file, reason: "count" });
		else acceptedFiles.push(file);
	}
	return { acceptedFiles, rejectedImages };
}

export function ImageUpload({
	images,
	onAdd,
	onReject,
	onRemove,
	disabled,
	className,
}: ImageUploadProps) {
	const titleRef = useRef<HTMLParagraphElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const remainingCount = MAX_IMAGE_COUNT - images.length;

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const { acceptedFiles, rejectedImages } = sortSelectedFiles(
			[...(event.target.files ?? [])],
			remainingCount,
		);
		// 비워 두지 않으면 지운 파일을 다시 골랐을 때 change가 일어나지 않습니다.
		event.target.value = "";

		// 10장이 차면 추가 버튼이 사라지므로 초점을 미리 옮깁니다.
		if (acceptedFiles.length === remainingCount) titleRef.current?.focus();
		if (acceptedFiles.length > 0) onAdd(acceptedFiles);
		if (rejectedImages.length > 0) onReject(rejectedImages);
	};

	const removeImage = (id: string) => {
		onRemove(id);
		// 10장이 차 있던 동안에는 추가 버튼이 없어 제목으로 초점을 옮깁니다.
		(inputRef.current ?? titleRef.current)?.focus();
	};

	return (
		<div className={cn("flex flex-col gap-8", className)}>
			<p
				ref={titleRef}
				tabIndex={-1}
				className="self-start rounded-sm text-body-sm text-secondary outline-(--border-color-focus) focus-visible:outline-2">
				첨부 이미지 ({images.length}/{MAX_IMAGE_COUNT})
			</p>
			<ul className="flex flex-wrap gap-12">
				{images.map((image) => (
					<li key={image.id} className="relative size-96 overflow-hidden rounded-md bg-subtle">
						<img src={image.url} alt={image.name} className="size-full object-cover" />
						<button
							type="button"
							aria-label={`${image.name} 삭제`}
							disabled={disabled}
							onClick={() => removeImage(image.id)}
							className="absolute top-4 right-4 flex size-24 cursor-pointer items-center justify-center rounded-sm bg-surface text-label-sm text-secondary outline-(--border-color-focus) focus-visible:outline-2 enabled:hover:text-primary disabled:cursor-not-allowed disabled:text-disabled">
							<span aria-hidden="true">✕</span>
						</button>
					</li>
				))}
				{remainingCount > 0 && (
					<li>
						<label className="relative flex size-96 cursor-pointer items-center justify-center rounded-md border border-strong bg-canvas font-normal text-heading-md text-tertiary outline-(--border-color-focus) hover:text-primary has-disabled:cursor-not-allowed has-disabled:text-disabled has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
							<input
								ref={inputRef}
								type="file"
								accept="image/*"
								multiple
								aria-label="이미지 추가"
								disabled={disabled}
								onChange={handleFileChange}
								className="sr-only"
							/>
							<span aria-hidden="true">+</span>
						</label>
					</li>
				)}
			</ul>
		</div>
	);
}
