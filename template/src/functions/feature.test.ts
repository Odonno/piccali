import { describe, expect, test } from "vitest";
import type { Feature, FolderNode, Step } from "@/schemas/data";
import {
	buildCrumbs,
	buildFeatureUrl,
	buildFolderUrl,
	buildRuleUrl,
	resolveBackground,
	resolveFeatureBySlug,
	resolveFolderBySlug,
	resolveRuleBySlug,
} from "./feature";

const feature = (name: string, id: string): Feature => ({
	id,
	keyword: "Feature",
	name,
});

const folder = (name: string, id: string, features: Feature[]): FolderNode => ({
	id,
	name,
	features,
});

describe("url slug disambiguation", () => {
	// Mirrors features/RegexPatterns: two files, identical Feature name
	const folders = [
		folder("RegexPatterns", "f1111111", [
			feature("Input validation with regex patterns", "aaaa1111"),
			feature("Input validation with regex patterns", "bbbb2222"),
			feature("Search by dealer", "cccc3333"),
		]),
	];

	test("duplicate feature names get id-suffixed, distinct URLs", () => {
		const urlA = buildFeatureUrl(folders, { folderPath: [0], featureIndex: 0 });
		const urlB = buildFeatureUrl(folders, { folderPath: [0], featureIndex: 1 });

		expect(urlA).toBe(
			"/features/regexpatterns/input-validation-with-regex-patterns-aaaa1111",
		);
		expect(urlB).toBe(
			"/features/regexpatterns/input-validation-with-regex-patterns-bbbb2222",
		);
	});

	test("unique feature name keeps a clean slug", () => {
		expect(buildFeatureUrl(folders, { folderPath: [0], featureIndex: 2 })).toBe(
			"/features/regexpatterns/search-by-dealer",
		);
	});

	test("both duplicate URLs resolve to their own feature", () => {
		expect(
			resolveFeatureBySlug(folders, [
				"regexpatterns",
				"input-validation-with-regex-patterns-aaaa1111",
			])?.path.featureIndex,
		).toBe(0);

		expect(
			resolveFeatureBySlug(folders, [
				"regexpatterns",
				"input-validation-with-regex-patterns-bbbb2222",
			])?.path.featureIndex,
		).toBe(1);
	});

	test("duplicate rule names within a feature disambiguate", () => {
		const feature: Feature = {
			id: "aaaa1111",
			keyword: "Feature",
			name: "Input validation",
			rules: [
				{ id: "r1aaaaa1", keyword: "Rule", name: "Validation" },
				{ id: "r2bbbb2b", keyword: "Rule", name: "Validation" },
			],
		};
		const tree = [folder("X", "f2222222", [feature])];
		const path = { folderPath: [0], featureIndex: 0 };
		const rules = feature.rules ?? [];

		expect(buildRuleUrl(tree, path, feature, rules[0])).toBe(
			"/features/x/input-validation/rules/validation-r1aaaaa1",
		);
		expect(buildRuleUrl(tree, path, feature, rules[1])).toBe(
			"/features/x/input-validation/rules/validation-r2bbbb2b",
		);
		expect(resolveRuleBySlug(feature, "validation-r2bbbb2b")?.ruleIndex).toBe(
			1,
		);
	});

	test("folder names slugifying identically disambiguate", () => {
		const tree = [
			folder("Input Folder", "fa11aa11", [feature("Login", "l1l1l1l1")]),
			folder("input-folder", "fb22bb22", [feature("Logout", "l2l2l2l2")]),
		];
		expect(buildFeatureUrl(tree, { folderPath: [0], featureIndex: 0 })).toBe(
			"/features/input-folder-fa11aa11/login",
		);
		expect(
			resolveFeatureBySlug(tree, ["input-folder-fb22bb22", "logout"])?.path,
		).toEqual({ folderPath: [1], featureIndex: 0 });
	});

	test("missing ids fall back to bare slugs (older data)", () => {
		// Post-parse `id` is always a string; simulate raw pre-parse data
		const tree = [
			{
				name: "RegexPatterns",
				features: [
					{ keyword: "Feature", name: "Dup" },
					{ keyword: "Feature", name: "Dup" },
				] as Feature[],
			},
		];
		expect(buildFeatureUrl(tree, { folderPath: [0], featureIndex: 1 })).toBe(
			"/features/regexpatterns/dup",
		);
	});
});

describe("folder pages", () => {
	// Mirrors data.json: one root folder wrapping the top-level folders
	const tree: FolderNode[] = [
		{
			id: "f0000001",
			name: "features",
			folders: [
				folder("Administration", "f1111111", [
					feature("Agreement selection", "aaaa1111"),
				]),
				folder("Display Results", "f2222222", [
					feature("Agreements display", "bbbb2222"),
				]),
			],
		},
	];

	test("a folder URL is the feature URL without its last segment", () => {
		expect(buildFolderUrl(tree, [0])).toBe("/features/features");
		expect(buildFolderUrl(tree, [0, 1])).toBe(
			"/features/features/display-results",
		);
		expect(buildFeatureUrl(tree, { folderPath: [0, 1], featureIndex: 0 })).toBe(
			"/features/features/display-results/agreements-display",
		);
	});

	test("folder slugs resolve to the folder and its path", () => {
		expect(resolveFolderBySlug(tree, ["features", "administration"])).toEqual({
			folder: tree[0].folders?.[0],
			folderPath: [0, 0],
		});
	});

	test("a feature slug is not a folder and a folder slug is not a feature", () => {
		// The route relies on this: it tries features first, then folders.
		expect(
			resolveFolderBySlug(tree, [
				"features",
				"administration",
				"agreement-selection",
			]),
		).toBeUndefined();
		expect(
			resolveFeatureBySlug(tree, ["features", "administration"]),
		).toBeUndefined();
		expect(resolveFolderBySlug(tree, ["features", "nowhere"])).toBeUndefined();
		expect(resolveFolderBySlug(tree, [])).toBeUndefined();
	});
});

describe("breadcrumbs", () => {
	const tree: FolderNode[] = [
		{
			id: "f0000001",
			name: "features",
			folders: [
				folder("DisplayResults", "f2222222", [
					feature("Contract filtering by category", "bbbb2222"),
				]),
			],
		},
	];

	test("every ancestor is linked and the trail is appended as-is", () => {
		// Folder page: the folder itself is the current crumb, so it is not an ancestor.
		expect(buildCrumbs(tree, [0], { label: "DisplayResults" })).toEqual([
			{ label: "features", href: "/features/features" },
			{ label: "DisplayResults" },
		]);

		// Feature page.
		expect(
			buildCrumbs(tree, [0, 0], { label: "Contract filtering by category" }),
		).toEqual([
			{ label: "features", href: "/features/features" },
			{ label: "DisplayResults", href: "/features/features/displayresults" },
			{ label: "Contract filtering by category" },
		]);
	});
});

describe("resolveBackground", () => {
	const step = (id: string, text: string): Step => ({
		id,
		keyword: "Given ",
		type: "Given",
		text,
	});

	test("returns the feature background on a feature page, or undefined when empty", () => {
		const fStep = step("s1", "feature setup");
		const withBg: Feature = {
			...feature("Paging", "f1"),
			background: { keyword: "Contexte", steps: [fStep] },
		};
		expect(resolveBackground(withBg)).toEqual({
			keyword: "Contexte",
			steps: [fStep],
		});
		expect(resolveBackground(feature("Empty", "f2"))).toBeUndefined();
		expect(
			resolveBackground({
				...feature("NoSteps", "f3"),
				background: { keyword: "Background", steps: [] },
			}),
		).toBeUndefined();
	});

	test("rule pages inherit the feature background before their own background", () => {
		const fStep = step("s1", "feature setup");
		const rStep = step("s2", "rule setup");
		const ruleWithoutBg = { id: "r1", keyword: "Rule", name: "R1" };
		const ruleWithBg = {
			id: "r2",
			keyword: "Rule",
			name: "R2",
			background: { keyword: "Contexte", steps: [rStep] },
		};
		const feat: Feature = {
			...feature("Contracts", "f1"),
			background: { keyword: "Contexte", steps: [fStep] },
			rules: [ruleWithoutBg, ruleWithBg],
		};

		expect(resolveBackground(feat, ruleWithoutBg)).toEqual({
			keyword: "Contexte",
			steps: [fStep],
		});
		expect(resolveBackground(feat, ruleWithBg)).toEqual({
			keyword: "Contexte",
			steps: [fStep, rStep],
		});
		expect(resolveBackground(feature("Bare", "f2"), ruleWithBg)).toEqual({
			keyword: "Contexte",
			steps: [rStep],
		});
	});
});
