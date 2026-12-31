import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const avatarVariants = cva(
	"inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full border bg-action-primary-subtle text-action-primary-hover",
	{
		variants: {
			size: {
				xs: "size-20 border-subtle text-label-sm",
				sm: "size-24 border-subtle text-label-sm",
				md: "size-32 border-subtle text-label-md",
				lg: "size-48 border-subtle text-heading-sm",
				xl: "size-80 border-subtle text-heading-lg",
				"2xl": "size-88 border-subtle text-heading-lg",
				authorSm: "size-36 border-2 border-action-primary text-label-md",
				author: "size-40 border-2 border-action-primary text-label-md",
			},
		},
		defaultVariants: { size: "md" },
	},
);

interface AvatarProps extends VariantProps<typeof avatarVariants> {
	name: string;
	imageUrl?: string | null;
	className?: string;
}

export function Avatar({ name, imageUrl, size, className }: AvatarProps) {
	const [initial] = name;

	return (
		<span role="img" aria-label={name} className={cn(avatarVariants({ size }), className)}>
			{imageUrl ? <img src={imageUrl} alt="" className="size-full object-cover" /> : initial}
		</span>
	);
}
