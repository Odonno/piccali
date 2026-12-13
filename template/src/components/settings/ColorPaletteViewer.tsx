import { Check, Copy } from "@lucide/solid";
import {
	type Component,
	createMemo,
	createSignal,
	For,
	onCleanup,
	Show,
} from "solid-js";
import { ColorPickerRow } from "@/components/settings/ColorPickerRow";
import { ColorSwatch } from "@/components/settings/ColorSwatch";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	COLOR_KEY_LABELS,
	COLOR_KEYS_ORDER,
	useTheme,
} from "@/context/ThemeProvider";
import type { ThemeColorKey, ThemeColors } from "@/types/themes";

export const ColorPaletteViewer: Component = () => {
	const { theme, resolvedTheme, customTheme, setCustomTheme, getThemeColors } =
		useTheme();
	const [copied, setCopied] = createSignal<ThemeColorKey | null>(null);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	onCleanup(() => clearTimeout(copyTimer));

	const activeColors = createMemo<ThemeColors>(() =>
		getThemeColors(resolvedTheme()),
	);
	const isCustom = createMemo(() => theme() === "custom");

	const handleCopy = (key: ThemeColorKey, value: string) => {
		navigator.clipboard?.writeText(value).catch(() => {});
		setCopied(key);
		clearTimeout(copyTimer);
		copyTimer = setTimeout(() => setCopied(null), 1200);
	};

	const handleCustomColorChange = (key: ThemeColorKey, value: string) => {
		setCustomTheme({
			...customTheme(),
			colors: { ...customTheme().colors, [key]: value },
		});
	};

	return (
		<ScrollArea class="h-80 w-full border border-border">
			<div class="divide-y divide-border">
				<For each={COLOR_KEYS_ORDER}>
					{(key) => {
						const value = () => activeColors()[key];
						const label = COLOR_KEY_LABELS[key];

						return (
							<Show
								when={isCustom()}
								fallback={
									<div class="flex items-center gap-2.5 py-2.5 pr-4 pl-3">
										<ColorSwatch color={value()} />
										<span class="min-w-0 flex-1 truncate text-[13px] text-foreground">
											{label}
										</span>
										<span
											class="max-w-28 truncate font-mono text-xs text-muted-foreground/60"
											title={value()}
										>
											{value()}
										</span>
										<button
											type="button"
											onClick={() => handleCopy(key, value())}
											class="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
											title="Copy value"
											aria-label={`Copy ${label} color`}
										>
											<Show
												when={copied() === key}
												fallback={<Copy class="size-3" />}
											>
												<Check class="size-3 text-type-number" />
											</Show>
										</button>
									</div>
								}
							>
								<ColorPickerRow
									label={label}
									value={value()}
									onChange={(next) => handleCustomColorChange(key, next)}
								/>
							</Show>
						);
					}}
				</For>
			</div>
		</ScrollArea>
	);
};
