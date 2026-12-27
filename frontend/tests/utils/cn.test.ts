import { expect, test } from "bun:test";
import { cn } from "@/utils/cn";

test("글자 크기와 글자 색상 클래스를 함께 유지한다", () => {
	expect(cn("text-body-md text-primary")).toBe("text-body-md text-primary");
});

test("같은 속성의 클래스는 마지막 값만 남긴다", () => {
	expect(cn("text-body-md", "text-heading-lg")).toBe("text-heading-lg");
	expect(cn("text-primary", "text-status-danger")).toBe("text-status-danger");
	expect(cn("p-16", "p-8")).toBe("p-8");
});

test("조건이 거짓인 클래스는 제외한다", () => {
	expect(cn("text-label-sm", false, undefined, "text-on-brand")).toBe(
		"text-label-sm text-on-brand",
	);
});
