// @vitest-environment jsdom
import { cleanup, render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import {
	createMemoryHistory,
	createRootRoute,
	createRouter,
	RouterContextProvider,
} from "@tanstack/solid-router";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { setInlineBackground } from "@/atoms/rail";
import { INLINE_BACKGROUND_STORAGE_KEY } from "@/constants/storage/rail";
import type { Feature, Rule, Scenario, Step } from "@/schemas/data";
import { FeatureContent } from "./FeatureContent";

const withRouter = (ui: () => JSX.Element) => {
	const router = createRouter({
		routeTree: createRootRoute(),
		history: createMemoryHistory({ initialEntries: ["/"] }),
	});
	return render(() => (
		<RouterContextProvider router={router}>{ui}</RouterContextProvider>
	));
};

const step = (
	id: string,
	keyword: string,
	type: Step["type"],
	text: string,
): Step => ({ id, keyword, type, text });

const scenario = (id: string, name: string, steps: Step[]): Scenario => ({
	id,
	keyword: "Scenario",
	name,
	steps,
});

const renderFeature = (feature: Feature, rule?: Rule) =>
	withRouter(() => (
		<FeatureContent
			feature={feature}
			path={{ folderPath: [0], featureIndex: 0 }}
			rule={rule}
			activeScenario={() => undefined}
			onSelectScenario={() => {}}
			hrefForScenario={(i) => `#scenario-${i + 1}`}
			activeExample={() => undefined}
			onSelectExample={() => {}}
		/>
	));

beforeEach(() => {
	localStorage.clear();
	setInlineBackground(false);
});

afterEach(() => {
	cleanup();
	localStorage.clear();
	setInlineBackground(false);
});

describe("FeatureContent inline background", () => {
	const bgSteps = [
		step("b1", "Given ", "Given", "dealer contracts exist"),
		step("b2", "And ", "Given", "I am on the home page"),
	];
	const featureWithBg: Feature = {
		id: "f1",
		keyword: "Feature",
		name: "Pagination",
		background: { keyword: "Contexte", steps: bgSteps },
		scenarios: [
			scenario("sc1", "Default page size", [
				step("s1", "When ", "When", "I search"),
				step("s2", "Then ", "Then", "10 rows appear"),
			]),
			scenario("sc2", "Next page", [step("s3", "When ", "When", "I go next")]),
		],
	};

	test("toggling Inline background persists to localStorage, moves background into each card, and updates card step counts only", () => {
		const { container, getByRole } = renderFeature(featureWithBg);
		flush();

		const toggle = getByRole("switch", { name: /Inline background/i });
		expect(toggle.getAttribute("aria-checked")).toBe("false");

		// OFF: global Background visible, card #1 shows 2 steps, rail shows 2 steps.
		const hasGlobalBackground = () =>
			Array.from(container.querySelectorAll("h2")).some(
				(h) => h.textContent === "Background",
			);
		expect(hasGlobalBackground()).toBe(true);
		expect(container.querySelector("#scenario-1")?.textContent).not.toContain(
			"dealer contracts exist",
		);
		expect(container.querySelector("#scenario-1")?.textContent).toContain(
			"2 steps",
		);
		expect(container.querySelector("aside nav")?.textContent).toContain(
			"2 steps",
		);

		// Turn ON via switch click.
		toggle.click();
		flush();

		expect(toggle.getAttribute("aria-checked")).toBe("true");
		expect(localStorage.getItem(INLINE_BACKGROUND_STORAGE_KEY)).toBe("true");
		// Global Background section hidden.
		expect(hasGlobalBackground()).toBe(false);

		// Inlined in both scenarios with localized keyword; card counts include background, rail keeps own.
		const card1 = container.querySelector("#scenario-1")?.textContent ?? "";
		const card2 = container.querySelector("#scenario-2")?.textContent ?? "";
		expect(card1).toContain("Contexte");
		expect(card1).toContain("dealer contracts exist");
		expect(card1).toContain("4 steps");
		expect(card2).toContain("dealer contracts exist");
		expect(card2).toContain("3 steps");

		const railNav = container.querySelector("aside nav")?.textContent ?? "";
		expect(railNav).toContain("2 steps");
		expect(railNav).toContain("1 step");
		expect(railNav).not.toContain("4 steps");

		// Clicking the label toggles back OFF and persists "false".
		container.querySelector("label")?.click();
		flush();
		expect(toggle.getAttribute("aria-checked")).toBe("false");
		expect(localStorage.getItem(INLINE_BACKGROUND_STORAGE_KEY)).toBe("false");
		expect(hasGlobalBackground()).toBe(true);
	});

	test("rule page inherits feature background before rule background in both OFF and ON modes", () => {
		const rule: Rule = {
			id: "r1",
			keyword: "Rule",
			name: "Alerts",
			background: {
				keyword: "Background",
				steps: [step("rb1", "And ", "Given", "alerts are enabled")],
			},
			scenarios: [
				scenario("sc1", "Alert shown", [
					step("rs1", "Then ", "Then", "I see the alert"),
				]),
			],
		};
		const feature: Feature = {
			id: "f2",
			keyword: "Feature",
			name: "Contracts",
			background: {
				keyword: "Background",
				steps: [step("fb1", "Given ", "Given", "contracts exist")],
			},
			rules: [rule],
		};

		const { container } = renderFeature(feature, rule);
		flush();

		// OFF: global Background shows feature step before rule step.
		const offText = container.textContent ?? "";
		expect(offText.indexOf("contracts exist")).toBeGreaterThan(-1);
		expect(offText.indexOf("alerts are enabled")).toBeGreaterThan(
			offText.indexOf("contracts exist"),
		);

		// ON: both steps inlined in order, card shows 3 steps (2 bg + 1 own).
		setInlineBackground(true);
		flush();

		const cardText = container.querySelector("#scenario-1")?.textContent ?? "";
		expect(cardText.indexOf("contracts exist")).toBeGreaterThan(-1);
		expect(cardText.indexOf("alerts are enabled")).toBeGreaterThan(
			cardText.indexOf("contracts exist"),
		);
		expect(cardText).toContain("3 steps");
	});

	test("rules-only feature page hides global background when inline is ON and keeps rail hidden", () => {
		setInlineBackground(true);
		const rulesOnly: Feature = {
			id: "f3",
			keyword: "Feature",
			name: "Sub-contracts",
			background: {
				keyword: "Background",
				steps: [step("fb1", "Given ", "Given", "contracts exist")],
			},
			rules: [{ id: "r1", keyword: "Rule", name: "Single" }],
		};
		const { container } = renderFeature(rulesOnly);
		flush();

		expect(container.textContent).not.toContain("contracts exist");
		expect(container.querySelector("aside")).toBeNull();
	});

	test("rail Settings section stays visible and enabled on pages without a background", () => {
		const noBg: Feature = {
			id: "f4",
			keyword: "Feature",
			name: "Bare",
			scenarios: [
				scenario("sc1", "Only scenario", [
					step("s1", "When ", "When", "something happens"),
				]),
			],
		};
		const { getByRole } = renderFeature(noBg);
		flush();

		const toggle = getByRole("switch", { name: /Inline background/i });
		expect(toggle.hasAttribute("disabled")).toBe(false);
	});
});
