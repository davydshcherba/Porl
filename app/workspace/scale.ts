import { useLayoutEffect, useState } from "react";

// * Every length in the product is in rem and globals.css scales the root font size, so the whole
// * interface follows one number. The graph canvas is laid out in plain numbers, which cannot
// * read the stylesheet. This hook puts those numbers on the same scale.

const read = () =>
  parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

/**
 * The page scale as a factor of the 16px base: 1 on a phone, 0.8 on a laptop. It follows the
 * window, because the root size changes when the window crosses 901px. It is undefined for the
 * first render, which runs before the page can say.
 */
export function useRootScale() {
  const [scale, setScale] = useState<number>();
  useLayoutEffect(() => {
    const sync = () => setScale(read());
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);
  return scale;
}
