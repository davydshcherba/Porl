"use client";

import { ArrowLeft, ArrowRight } from "../icons";
import { useRouter } from "next/navigation";
import { useState } from "react";
import s from "./tour.module.css";

const steps = [
  {
    title: "Welcome to PORL",
    text: "See how your team’s tasks connect and which ones you can start today.",
  },
  {
    title: "Connect tasks",
    text: "Suppose testing depends on a new login form. Draw an arrow from building the form to testing it.",
  },
  {
    title: "Find the next task",
    text: "Select a blocked task to see what’s holding it up. Once the form is done, testing unlocks automatically.",
  },
];

export function Tour() {
  const [index, setIndex] = useState(0);
  const [back, setBack] = useState(false);
  const router = useRouter();
  const last = index === steps.length - 1;
  const go = (next: number) => {
    setBack(next < index);
    setIndex(next);
  };

  return (
    <section className="flex flex-col justify-center px-2 pb-5 md:px-[12%] md:pb-20">
      <div aria-live="polite" aria-atomic="true">
        <div key={index} className={s.step} data-back={back}>
          <p className="font-mono text-xs text-muted">
            0{index + 1} / 0{steps.length}
          </p>
          <h1 className="mt-5 text-balance font-display text-[clamp(2rem,4vw,4rem)] leading-[1.08] font-semibold tracking-tight">
            {steps[index].title}
          </h1>
          <p className="mt-5 max-w-sm text-pretty leading-relaxed text-muted">
            {steps[index].text}
          </p>
        </div>
      </div>
      <div className="mt-9 flex items-center gap-4">
        <button
          className="ui-control cursor-pointer bg-ink text-canvas hover:bg-muted"
          onClick={() => (last ? router.push("/") : go(index + 1))}
        >
          {last ? "Finish" : "Continue"}
          <ArrowRight className="ui-icon" aria-hidden="true" />
        </button>
        {index > 0 && (
          <button
            className={`ui-control cursor-pointer text-muted hover:text-ink ${s.back}`}
            onClick={() => go(index - 1)}
          >
            <ArrowLeft className="ui-icon" aria-hidden="true" />
            Back
          </button>
        )}
      </div>
    </section>
  );
}
