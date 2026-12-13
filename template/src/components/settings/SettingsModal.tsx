import { Palette, X } from "@lucide/solid";
import { Show } from "solid-js";
import { ColorPaletteViewer } from "@/components/settings/ColorPaletteViewer";
import { InheritSelect } from "@/components/settings/InheritSelect";
import { ThemeSelect } from "@/components/settings/ThemeSelect";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useTheme } from "@/context/ThemeProvider";

type SettingsModalProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function SettingsModal(props: SettingsModalProps) {
	const { theme } = useTheme();

	return (
		<Dialog open={props.open} onOpenChange={props.onOpenChange}>
			<DialogContent
				showCloseButton={false}
				class="flex w-full flex-col gap-5 p-7 sm:max-w-[400px]"
			>
				<DialogHeader class="flex-row items-center gap-2.5">
					<Palette class="size-4 shrink-0 text-primary" />
					<div class="flex min-w-0 flex-1 flex-col gap-0.5">
						<DialogTitle class="text-[17px] leading-tight font-semibold text-foreground">
							Settings
						</DialogTitle>
						<DialogDescription class="text-xs text-muted-foreground">
							Customize the appearance of the viewer.
						</DialogDescription>
					</div>
					<DialogClose
						render={(partProps) => (
							<Button
								{...partProps}
								variant="ghost"
								size="icon-xs"
								class="size-[26px] shrink-0 text-muted-foreground hover:text-foreground"
							>
								<X class="size-[15px]" />
								<span class="sr-only">Close</span>
							</Button>
						)}
					/>
				</DialogHeader>

				<ThemeSelect />

				<Show when={theme() === "custom"}>
					<InheritSelect />
				</Show>

				<ColorPaletteViewer />

				<div class="flex justify-end">
					<Button
						onClick={() => props.onOpenChange(false)}
						class="h-auto px-5 py-[9px] text-[13px] font-semibold"
					>
						Done
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
