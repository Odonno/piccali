import { BookOpen, ChevronsLeft, ChevronsRight } from "@lucide/solid";
import { useSelector } from "@tanstack/solid-store";
import {
	type Component,
	createMemo,
	createSignal,
	createUniqueId,
	Show,
} from "solid-js";
import { inlineBackgroundAtom, setInlineBackground } from "@/atoms/rail";
import { ActiveExampleSection } from "@/components/cucumber/ActiveExampleSection";
import { OutlineNav } from "@/components/cucumber/OutlineNav";
import { SectionLabel } from "@/components/shared/SectionLabel";
import { EdgeResizer } from "@/components/sidebar/EdgeResizer";
import { Switch } from "@/components/ui/switch";
import { RAIL_WIDTH_STORAGE_KEY } from "@/constants/storage/rail";
import { type ExampleRowKey, resolveExampleVars } from "@/functions/examples";
import { isScenarioOutline } from "@/functions/scenario";
import {
	RAIL_DEFAULT_WIDTH,
	RAIL_MAX_WIDTH,
	RAIL_MIN_WIDTH,
	RAIL_RESIZE_STEP,
	resizeRailWidth,
} from "@/functions/sidebar";
import type { Scenario } from "@/schemas/data";

const RAIL_COOKIE = "rail:state";
const RAIL_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

// Open unless the cookie says otherwise, the convention of `ui/sidebar.tsx`.
const readOpen = () => !document.cookie.includes(`${RAIL_COOKIE}=false`);

const writeOpen = (open: boolean) => {
	// biome-ignore lint/suspicious/noDocumentCookie: rail state cookie, as the sidebar does
	document.cookie = `${RAIL_COOKIE}=${open}; path=/; max-age=${RAIL_COOKIE_MAX_AGE}`;
};

const readWidth = () => {
	const stored = Number(localStorage.getItem(RAIL_WIDTH_STORAGE_KEY));
	return stored > 0 ? resizeRailWidth(stored) : RAIL_DEFAULT_WIDTH;
};

type FeatureRailProps = {
	scenarios: Scenario[];
	activeScenario: () => number | undefined;
	activeExample: () => ExampleRowKey | undefined;
	onSelectExample: (key: ExampleRowKey | null) => void;
	/** Selects the scenario and brings its card into view. */
	onSelectScenario: (index: number) => void;
};

/**
 * Right rail of a feature page: the active outline's example row (values + row chips, both
 * synced with `?example=`), then an "On this page" outline synced with `?scenario=`.
 * Open/closed lives in a cookie, width in localStorage.
 */
export const FeatureRail: Component<FeatureRailProps> = (props) => {
	const inlineBackground = useSelector(inlineBackgroundAtom);
	const inlineBackgroundId = createUniqueId();
	const [open, setOpen] = createSignal(readOpen());
	const [width, setWidth] = createSignal(readWidth());

	const toggle = () => {
		const next = !open();
		setOpen(next);
		writeOpen(next);
	};

	const resize = (proposed: number) => {
		const next = resizeRailWidth(proposed);
		localStorage.setItem(RAIL_WIDTH_STORAGE_KEY, String(next));
		setWidth(next);
	};

	const active = createMemo((): Scenario | undefined => {
		const index = props.activeScenario();
		return index === undefined ? undefined : props.scenarios[index - 1];
	});
	/** The active scenario when it is an outline — the ACTIVE EXAMPLE section's subject. */
	const outline = createMemo(() => {
		const scenario = active();
		return scenario && isScenarioOutline(scenario) ? scenario : undefined;
	});
	const vars = createMemo(() => {
		const scenario = outline();
		return scenario
			? resolveExampleVars(scenario.examples, props.activeExample())
			: null;
	});

	return (
		<div
			class="sticky top-0 hidden h-[calc(100svh-4rem)] shrink-0 print:hidden lg:block"
			style={{ width: `${open() ? width() : 0}px` }}
		>
			<Show when={open()}>
				<aside
					aria-label="Outline"
					class="flex h-full flex-col border-l border-border bg-sidebar"
				>
					<div class="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pt-8 pb-4">
						<Show when={outline()}>
							{(scenario) => (
								<>
									<ActiveExampleSection
										outline={scenario()}
										vars={vars}
										activeExample={props.activeExample}
										onSelectExample={props.onSelectExample}
									/>
									<div class="h-px bg-border" />
								</>
							)}
						</Show>

						<OutlineNav
							scenarios={props.scenarios}
							activeScenario={props.activeScenario}
							vars={vars}
							onSelectScenario={props.onSelectScenario}
						/>
					</div>

					<section class="flex shrink-0 flex-col gap-2.5 border-t border-border bg-sidebar px-5 pt-3.5 pb-5">
						<SectionLabel>Settings</SectionLabel>
						<div class="flex items-center gap-2">
							<label
								for={inlineBackgroundId}
								class="flex flex-1 cursor-pointer items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground select-none"
							>
								<BookOpen class="size-3 shrink-0" />
								<span>Inline background</span>
							</label>
							<Switch
								id={inlineBackgroundId}
								checked={inlineBackground()}
								onCheckedChange={setInlineBackground}
								class="cursor-pointer"
							/>
						</div>
					</section>
				</aside>

				<EdgeResizer
					side="left"
					width={width()}
					min={RAIL_MIN_WIDTH}
					max={RAIL_MAX_WIDTH}
					step={RAIL_RESIZE_STEP}
					onResize={resize}
					onToggle={toggle}
					label="Resize outline rail"
				/>
			</Show>

			{/* Hangs off the rail's inner edge; flush against the content edge when the rail is closed. */}
			<button
				type="button"
				onClick={toggle}
				aria-label={open() ? "Hide outline rail" : "Show outline rail"}
				aria-expanded={open() ? "true" : "false"}
				class="absolute bottom-8 left-0 z-30 flex size-7 -translate-x-full items-center justify-center rounded-l-[8px] border border-r-0 bg-card text-muted-foreground hover:text-foreground cursor-pointer"
			>
				<Show when={open()} fallback={<ChevronsLeft class="size-3.5" />}>
					<ChevronsRight class="size-3.5" />
				</Show>
			</button>
		</div>
	);
};
