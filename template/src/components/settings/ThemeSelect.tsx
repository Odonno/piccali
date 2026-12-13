import { Dynamic } from "@solidjs/web";
import { type Component, For, Show } from "solid-js";
import { getThemeIcon, isPaletteIcon } from "@/components/settings/Icons";
import {
	THEME_GROUPS,
	themeItemLabel,
} from "@/components/settings/themeGroups";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { THEME_LABELS, useTheme } from "@/context/ThemeProvider";
import { getSystemLabel } from "@/functions/colors";
import { cn } from "@/lib/utils";
import type { AppTheme } from "@/types/themes";

export const ThemeSelect: Component = () => {
	const { theme, setTheme } = useTheme();
	const systemLabel = getSystemLabel();
	const itemLabel = (value: AppTheme) =>
		value === "system" ? systemLabel : themeItemLabel(value);
	const items = THEME_GROUPS.map((group) => ({
		type: "group" as const,
		label: group.label,
		items: group.options,
	}));

	return (
		<div class="flex flex-col gap-2">
			<label
				for="theme-select"
				class="font-mono text-[11px] font-semibold tracking-[0.5px] text-muted-foreground uppercase"
			>
				Theme
			</label>
			<Select<AppTheme>
				value={theme()}
				onValueChange={(value) => value && setTheme(value)}
				items={items}
				itemToLabel={itemLabel}
			>
				<SelectTrigger id="theme-select" class="w-full">
					<SelectValue>
						{(state) => {
							const current = () => state.value as AppTheme;
							return (
								<span class="flex items-center gap-2">
									<Dynamic
										component={getThemeIcon(current())}
										class={cn(
											"size-3.5 shrink-0",
											isPaletteIcon(current())
												? "text-primary"
												: "text-muted-foreground",
										)}
									/>
									{current() === "system"
										? systemLabel
										: THEME_LABELS[current()]}
								</span>
							);
						}}
					</SelectValue>
				</SelectTrigger>
				<SelectContent>
					<For each={THEME_GROUPS}>
						{(group) => (
							<SelectGroup>
								<Show when={group.label}>
									<SelectLabel>{group.label}</SelectLabel>
								</Show>
								<For each={group.options}>
									{(value) => (
										<SelectItem value={value}>
											<span class="flex items-center gap-2">
												<Dynamic
													component={getThemeIcon(value)}
													class={cn(
														"size-3.5 shrink-0",
														isPaletteIcon(value)
															? "text-primary"
															: "text-muted-foreground",
													)}
												/>
												{itemLabel(value)}
											</span>
										</SelectItem>
									)}
								</For>
							</SelectGroup>
						)}
					</For>
				</SelectContent>
			</Select>
		</div>
	);
};
