import { Monitor, Moon, Palette, Sun } from "@lucide/solid";
import type { Component } from "solid-js";
import type { AppTheme } from "@/types/themes";

const BASE_THEME_ICONS: Partial<
	Record<AppTheme, Component<{ class?: string }>>
> = {
	system: Monitor,
	light: Sun,
	dark: Moon,
};

export const getThemeIcon = (theme: AppTheme): Component<{ class?: string }> =>
	BASE_THEME_ICONS[theme] ?? Palette;

export const isPaletteIcon = (theme: AppTheme): boolean =>
	!(theme in BASE_THEME_ICONS);
