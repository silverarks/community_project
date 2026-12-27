import { cx } from "class-variance-authority";
import { extendTailwindMerge } from "tailwind-merge";

// globals.css의 --text-* 글자 크기와 같게 유지합니다.
// 등록하지 않으면 text-primary 같은 색상 클래스와 충돌해 글자 크기가 사라집니다.
const FONT_SIZES = [
	"display",
	"heading-lg",
	"heading-md",
	"heading-sm",
	"body-lg",
	"body-md",
	"body-sm",
	"label-md",
	"label-sm",
	"caption",
];

const mergeClasses = extendTailwindMerge({
	extend: { theme: { text: FONT_SIZES } },
});

export function cn(...inputs: Parameters<typeof cx>) {
	return mergeClasses(cx(...inputs));
}
