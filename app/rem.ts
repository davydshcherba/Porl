/**
 * A length drawn in px at the base scale, as rem. The product is set in rem, so the root font
 * size scales all of it (see globals.css). Use this where a size is a number in code, such as
 * the size of an icon.
 */
export const rem = (px: number) => px / 16 + "rem";
