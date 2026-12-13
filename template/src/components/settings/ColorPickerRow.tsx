import { Pipette } from "@lucide/solid";
import {
	ColorPicker,
	ColorPickerArea,
	ColorPickerAreaThumb,
	ColorPickerEyeDropper,
	ColorPickerInput,
	ColorPickerSlider,
	ColorPickerSliderThumb,
	ColorPickerSwatch,
} from "@ui-sdk/solid/color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/solid/popover";
import type { Component } from "solid-js";
import { CHECKERBOARD_BG } from "@/components/settings/ColorSwatch";
import { formatThemeColor } from "@/functions/colors";

type ColorPickerRowProps = {
	label: string;
	value: string;
	onChange: (value: string) => void;
};

const THUMB_FILL = `linear-gradient(var(--color-picker-color), var(--color-picker-color)), ${CHECKERBOARD_BG}`;
// Keeps the hue bar legible even when starting from white, black, or gray (0% saturation).
const HUE_TRACK_BG =
	"linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)";

export const ColorPickerRow: Component<ColorPickerRowProps> = (props) => {
	return (
		<ColorPicker
			aria-label={props.label}
			value={props.value}
			onValueChange={(_next, details) => {
				props.onChange(formatThemeColor(details.color));
			}}
			class="flex items-center gap-2.5 py-2 pr-4 pl-3"
		>
			<Popover>
				<PopoverTrigger
					aria-label={`Pick ${props.label} color`}
					class="size-4 shrink-0 cursor-pointer border border-border p-0 outline-none transition-colors hover:border-primary focus-visible:border-primary"
					style={{ background: CHECKERBOARD_BG }}
				>
					<ColorPickerSwatch
						class="block size-full"
						style={{ background: "var(--color-picker-color)" }}
					/>
				</PopoverTrigger>
				<PopoverContent
					side="left"
					align="start"
					sideOffset={10}
					aria-label={`${props.label} color picker`}
					class="z-50 flex w-56 flex-col gap-3 border border-input bg-popover p-3 text-popover-foreground shadow-lg outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95"
				>
					<ColorPickerArea
						class="relative h-36 w-full cursor-crosshair touch-none border border-border"
						style={{ background: "var(--color-area-background)" }}
					>
						<ColorPickerAreaThumb
							class="size-3.5 -translate-x-1/2 -translate-y-1/2 cursor-grab border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing"
							style={{ background: THUMB_FILL }}
						/>
					</ColorPickerArea>

					<div class="flex items-center gap-2.5">
						<ColorPickerEyeDropper
							aria-label="Pick color from screen"
							class="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center border border-border text-muted-foreground outline-none transition-colors hover:border-input hover:text-foreground focus-visible:border-primary data-[unsupported]:hidden"
						>
							<Pipette class="size-3.5" />
						</ColorPickerEyeDropper>

						<div class="flex min-w-0 flex-1 flex-col gap-2">
							<ColorPickerSlider
								channel="hue"
								class="relative h-3 w-full cursor-pointer touch-none border border-border"
								style={{ background: HUE_TRACK_BG }}
							>
								<ColorPickerSliderThumb
									class="top-1/2 size-3.5 cursor-grab border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing"
									style={{
										background: THUMB_FILL,
										translate:
											"calc(var(--color-slider-thumb-position) * -1) -50%",
									}}
								/>
							</ColorPickerSlider>

							<ColorPickerSlider
								channel="alpha"
								class="relative h-3 w-full cursor-pointer touch-none border border-border"
								style={{
									background: `var(--color-slider-background), ${CHECKERBOARD_BG}`,
								}}
							>
								<ColorPickerSliderThumb
									class="top-1/2 size-3.5 cursor-grab border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing"
									style={{
										background: THUMB_FILL,
										translate:
											"calc(var(--color-slider-thumb-position) * -1) -50%",
									}}
								/>
							</ColorPickerSlider>
						</div>
					</div>
				</PopoverContent>
			</Popover>

			<span class="min-w-0 flex-1 truncate text-[13px] text-foreground">
				{props.label}
			</span>

			<ColorPickerInput
				aria-label={`${props.label} value`}
				class="h-[22px] w-28 shrink-0 border border-input bg-transparent px-2 text-right font-mono text-[11px] text-foreground outline-none transition-colors focus:border-primary"
			/>
		</ColorPicker>
	);
};
