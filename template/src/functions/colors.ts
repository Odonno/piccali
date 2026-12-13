import { type Color, formatColor } from "@ui-sdk/core/color";

export const isHexColor = (value: string): boolean => {
	return /^#[0-9a-fA-F]{3,8}$/.test(value.trim());
};

export const getSystemTheme = (): "light" | "dark" => {
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
};

export const getSystemLabel = (): string => {
	return `System (${getSystemTheme()})`;
};

export const formatThemeColor = (color: Color): string =>
	Math.round(color.alpha * 100) >= 100
		? formatColor({ ...color, alpha: 1 }, "hex").toUpperCase()
		: formatColor(color, "srgb", { precision: 3 });
