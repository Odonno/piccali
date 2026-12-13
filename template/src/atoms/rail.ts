import { createAtom } from "@tanstack/store";
import { INLINE_BACKGROUND_STORAGE_KEY } from "@/constants/storage/rail";

const readStoredInlineBackground = () =>
	localStorage.getItem(INLINE_BACKGROUND_STORAGE_KEY) === "true";

/** Inline background steps into every scenario card, persisted across reloads. */
export const inlineBackgroundAtom = createAtom(readStoredInlineBackground());

export const setInlineBackground = (inline: boolean) => {
	localStorage.setItem(INLINE_BACKGROUND_STORAGE_KEY, String(inline));
	inlineBackgroundAtom.set(inline);
};
