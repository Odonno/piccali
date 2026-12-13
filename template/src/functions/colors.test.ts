// @vitest-environment jsdom
import { convertColor, parseColor } from "@ui-sdk/core/color";
import { afterEach, describe, expect, test, vi } from "vitest";
import { formatThemeColor, getSystemLabel, isHexColor } from "./colors";

describe("isHexColor", () => {
	test("accepts 3-digit hex", () => {
		expect(isHexColor("#abc")).toBe(true);
	});

	test("accepts 6-digit hex", () => {
		expect(isHexColor("#1a2b3c")).toBe(true);
	});

	test("accepts 8-digit hex (with alpha)", () => {
		expect(isHexColor("#1a2b3cff")).toBe(true);
	});

	test("accepts uppercase hex", () => {
		expect(isHexColor("#AABBCC")).toBe(true);
	});

	test("accepts mixed case hex", () => {
		expect(isHexColor("#aAbBcC")).toBe(true);
	});

	test("accepts value with surrounding whitespace", () => {
		expect(isHexColor("  #abc  ")).toBe(true);
	});

	test("rejects missing hash prefix", () => {
		expect(isHexColor("abc")).toBe(false);
	});

	test("rejects empty string", () => {
		expect(isHexColor("")).toBe(false);
	});

	test("rejects too short (2-digit)", () => {
		expect(isHexColor("#ab")).toBe(false);
	});

	test("rejects too long (9-digit)", () => {
		expect(isHexColor("#abcdef123")).toBe(false);
	});

	test("rejects invalid characters", () => {
		expect(isHexColor("#xyz")).toBe(false);
	});

	test("rejects hash only", () => {
		expect(isHexColor("#")).toBe(false);
	});
});

describe("getSystemLabel", () => {
	const mockMatchMedia = (matches: boolean) => {
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: vi.fn().mockReturnValue({ matches } as MediaQueryList),
		});
	};

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("returns dark label when system prefers dark", () => {
		mockMatchMedia(true);

		expect(getSystemLabel()).toBe("System (dark)");
	});

	test("returns light label when system prefers light", () => {
		mockMatchMedia(false);

		expect(getSystemLabel()).toBe("System (light)");
	});
});

describe("formatThemeColor", () => {
	const mustParse = (input: string) => {
		const color = parseColor(input);
		if (!color) throw new Error(`Expected valid color: ${input}`);
		return color;
	};

	test("formats opaque colors as uppercase 6-digit hex", () => {
		expect(formatThemeColor(mustParse("#4fd8e8"))).toBe("#4FD8E8");
	});

	test("formats opaque hsv colors as uppercase 6-digit hex", () => {
		const color = convertColor(mustParse("#0a0c10"), "hsv");
		expect(formatThemeColor(color)).toBe("#0A0C10");
	});

	test("formats translucent colors as rgb(r g b / a)", () => {
		expect(formatThemeColor(mustParse("rgba(255, 255, 255, 0.09)"))).toBe(
			"rgb(255 255 255 / 0.09)",
		);
	});

	test("formats zero alpha as rgb(r g b / 0)", () => {
		expect(formatThemeColor(mustParse("rgba(0, 0, 0, 0)"))).toBe(
			"rgb(0 0 0 / 0)",
		);
	});

	test("normalizes near-opaque alpha to hex instead of rgb(... / 1)", () => {
		const color = {
			space: "srgb" as const,
			coords: [79 / 255, 216 / 255, 232 / 255] as [number, number, number],
			alpha: 0.999,
		};
		expect(formatThemeColor(color)).toBe("#4FD8E8");
	});

	test("keeps 99% alpha translucent", () => {
		const color = {
			space: "srgb" as const,
			coords: [79 / 255, 216 / 255, 232 / 255] as [number, number, number],
			alpha: 0.99,
		};
		expect(formatThemeColor(color)).toBe("rgb(79 216 232 / 0.99)");
	});
});
