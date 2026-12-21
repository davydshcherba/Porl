import { useLayoutEffect, useState } from "react";

// * workspace.css sets every length in rem and scales the root font size, so the whole workspace
// * follows one number. The graph canvas is laid out in plain numbers, which cannot read the
// * stylesheet. These two helpers put those numbers on the same scale.

/** A length drawn in px at the base scale, as rem. */
export const rem = (px: number) => px / 16 + "rem";

const read = () =>
  parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

/**
 * Puts the page at the workspace scale while the workspace is on screen, and returns that scale
 * as a factor of the 16px base: 1 on a phone, 0.8 on a laptop. It is undefined for the first
 * render, which runs before the page can say.
 *
 * The root is marked from an effect, not from a selector on .workspace: the router keeps the
 * previous page in the document, hidden, and its effects are cleaned up when it is hidden. A
 * selector would keep matching it, and the landing page would stay small after a visit.
 */
export function useWorkspaceScale() {
  const [scale, setScale] = useState<number>();
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.ui = "workspace";
    const sync = () => setScale(read());
    sync();
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("resize", sync);
      delete root.dataset.ui;
    };
  }, []);
  return scale;
}
