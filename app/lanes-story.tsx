"use client";

import { useEffect, useRef, type ReactNode } from "react";

const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
const easeInOut = "cubic-bezier(0.77, 0, 0.175, 1)";

/**
 * The picture of a board on the landing page. Without motion it is a still: one
 * card hangs between In progress and Done. With motion allowed the card starts in
 * its slot and makes that trip once, when the panel is half in view.
 *
 * The still is the end state, so the page stays complete without scripts.
 */
export function LanesStory({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = panel.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = root.querySelector<HTMLElement>("[data-flying]");
    const slot = root.querySelector<HTMLElement>("[data-slot]");
    const cursor = root.querySelector<HTMLElement>("[data-grab]");
    if (!card || !slot || !cursor) return;

    // * offsetLeft and offsetTop are the card's resting box, whatever transform it wears.
    const gap = () => {
      const from = slot.getBoundingClientRect();
      const box = root.getBoundingClientRect();
      return {
        x: from.left - box.left - root.clientLeft - card.offsetLeft,
        y: from.top - box.top - root.clientTop - card.offsetTop,
      };
    };
    const frames = ({ x, y }: { x: number; y: number }): Keyframe[] => {
      const slotPose = `translate(${x}px, ${y}px) rotate(0deg)`;
      return [
        // Appears in its slot, is held for a beat, then travels and tilts.
        { transform: slotPose, opacity: 0, offset: 0, easing: easeOut },
        { transform: slotPose, opacity: 1, offset: 0.1 },
        { transform: slotPose, opacity: 1, offset: 0.22, easing: easeInOut },
        { transform: "translate(0px, 0px) rotate(6deg)", opacity: 1, offset: 1 },
      ];
    };

    const fly = card.animate(frames(gap()), { duration: 1100, fill: "both" });
    const point = cursor.animate(
      [
        { opacity: 0, transform: "translate(0.75rem, 0.75rem)" },
        { opacity: 1, transform: "translate(0, 0)" },
      ],
      { duration: 220, delay: 120, easing: easeOut, fill: "both" },
    );
    // * Paused at the start pose, so the card is already in its slot when it scrolls into view.
    fly.pause();
    point.pause();

    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        // The window may have been resized since the page loaded.
        (fly.effect as KeyframeEffect).setKeyframes(frames(gap()));
        fly.play();
        point.play();
        // Hand the card back to its stylesheet once it lands, so no layer stays behind.
        fly.finished
          .then(() => {
            fly.cancel();
            point.cancel();
          })
          .catch(() => {});
      },
      { threshold: 0.5 },
    );
    watch.observe(root);

    return () => {
      watch.disconnect();
      fly.cancel();
      point.cancel();
    };
  }, []);

  return (
    <div ref={panel} className={className} aria-hidden="true">
      {children}
    </div>
  );
}
