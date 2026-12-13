// @vitest-environment jsdom

import { cleanup, fireEvent, render, within } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
	CUSTOM_THEME_STORAGE_KEY,
	THEME_STORAGE_KEY,
} from "@/constants/storage/themes";
import { NIGHTFALL_CYAN_COLORS } from "@/constants/themes/palettes";
import { COLOR_KEYS_ORDER, ThemeProvider } from "@/context/ThemeProvider";
import { SettingsModal } from "./SettingsModal";

class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}

beforeEach(() => {
	localStorage.clear();
	if (!Element.prototype.getAnimations) {
		Element.prototype.getAnimations = () => [];
	}
	vi.stubGlobal("ResizeObserver", ResizeObserverStub);
	vi.stubGlobal("matchMedia", () => ({
		matches: true,
		addEventListener: () => {},
		removeEventListener: () => {},
	}));
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	document.documentElement.removeAttribute("style");
	document.documentElement.className = "";
});

const renderModal = (onOpenChange = vi.fn()) => {
	const result = render(() => (
		<ThemeProvider>
			<SettingsModal open={true} onOpenChange={onOpenChange} />
		</ThemeProvider>
	));
	return { ...result, onOpenChange };
};

describe("SettingsModal", () => {
	test("renders preset theme with all 26 palette tokens and Done button", async () => {
		localStorage.setItem(THEME_STORAGE_KEY, "nightfall-cyan");
		const { onOpenChange } = renderModal();
		flush();

		// jsdom does not implement native popover visibility used by UI SDK.
		const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
		expect(dialog).not.toBeNull();
		if (!dialog) return;

		expect(dialog.textContent).toContain("Settings");
		expect(dialog.textContent).toContain(
			"Customize the appearance of the viewer.",
		);
		expect(dialog.textContent).toContain("Nightfall — Cyan");
		expect(dialog.textContent).not.toContain("Language");

		const copyButtons = within(dialog).getAllByRole("button", {
			name: /^Copy .* color$/,
			hidden: true,
		});
		expect(copyButtons).toHaveLength(COLOR_KEYS_ORDER.length);

		within(dialog).getByRole("button", { name: "Done", hidden: true }).click();
		expect(onOpenChange).toHaveBeenCalledWith(false);
		await new Promise((resolve) => setTimeout(resolve, 50));
	});

	test("renders custom theme with full inherit label, swatch picker trigger, and live color input", async () => {
		localStorage.setItem(THEME_STORAGE_KEY, "custom");
		localStorage.setItem(
			CUSTOM_THEME_STORAGE_KEY,
			JSON.stringify({
				inheritFrom: "nightfall-cyan",
				colors: { ...NIGHTFALL_CYAN_COLORS },
			}),
		);
		renderModal();
		flush();

		const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
		expect(dialog).not.toBeNull();
		if (!dialog) return;

		expect(dialog.textContent).toContain("Inherit from");
		expect(dialog.textContent).toContain("Nightfall — Cyan");

		const primaryInput = within(dialog).getByLabelText(
			"Primary value",
		) as HTMLInputElement;
		expect(primaryInput.value).toBe("#4FD8E8");

		fireEvent.input(primaryInput, { target: { value: "#ff00aa" } });
		fireEvent.keyDown(primaryInput, { key: "Enter" });
		flush();

		expect(
			document.documentElement.style.getPropertyValue("--theme-primary"),
		).toBe("#FF00AA");

		const borderInput = within(dialog).getByLabelText(
			"Border value",
		) as HTMLInputElement;
		fireEvent.input(borderInput, {
			target: { value: "rgba(255, 255, 255, 0.25)" },
		});
		fireEvent.keyDown(borderInput, { key: "Enter" });
		flush();

		expect(
			document.documentElement.style.getPropertyValue("--theme-border"),
		).toBe("rgb(255 255 255 / 0.25)");

		const primaryTrigger = within(dialog).getByRole("button", {
			name: "Pick Primary color",
			hidden: true,
		});
		primaryTrigger.click();
		flush();

		expect(
			document.querySelector('[data-slot="color-picker-area"]'),
		).not.toBeNull();
		expect(
			document.querySelector(
				'[data-slot="color-picker-slider"][data-channel="hue"]',
			),
		).not.toBeNull();
		expect(
			document.querySelector(
				'[data-slot="color-picker-slider"][data-channel="alpha"]',
			),
		).not.toBeNull();
		expect(
			document.querySelector('[data-slot="color-picker-eye-dropper"]'),
		).not.toBeNull();
		await new Promise((resolve) => setTimeout(resolve, 50));
	});
});
