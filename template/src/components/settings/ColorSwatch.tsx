import { type Component, createMemo } from "solid-js";
import { isHexColor } from "@/functions/colors";

export const CHECKERBOARD_BG =
	"repeating-conic-gradient(var(--muted) 0 25%, var(--background) 0 50%) 0 0 / 6px 6px";

export const ColorSwatch: Component<{ color: string }> = (props) => {
	const isReadable = createMemo(
		() =>
			isHexColor(props.color) ||
			/^rgb/.test(props.color) ||
			/^hsl/.test(props.color) ||
			/^oklch/.test(props.color),
	);

	return (
		<div
			class="size-4 shrink-0 border border-border overflow-hidden"
			style={{
				background: isReadable()
					? CHECKERBOARD_BG
					: "repeating-linear-gradient(45deg, #ccc 0, #ccc 2px, transparent 0, transparent 50%) 0 / 4px 4px",
			}}
			title={props.color}
		>
			<span
				class="block size-full"
				style={isReadable() ? { "background-color": props.color } : undefined}
			/>
		</div>
	);
};
