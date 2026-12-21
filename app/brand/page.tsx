import Link from "next/link";
import { Mark, Wordmark } from "./mark";
import { EmptyTasks, LoadingState } from "./states";

export default function BrandPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <nav className="flex items-center justify-between">
        <Link href="/" className="text-xl"><Wordmark /></Link>
      </nav>
      <h1 className="mt-16 mb-6 text-2xl font-medium">Brand mark</h1>
      <div className="grid divide-y-[0.0625rem] divide-divider overflow-hidden rounded-workspace border-[0.0625rem] border-divider bg-surface sm:grid-cols-3 sm:divide-x-[0.0625rem] sm:divide-y-0">
        {[
          ["Primary", <Mark key="primary" className="size-20" />],
          ["Empty state", <EmptyTasks key="empty" />],
          ["Loading", <LoadingState key="loading" />],
        ].map(([label, sample]) => (
          <figure key={String(label)} className="grid grid-rows-[1fr_auto] p-5">
            <div className="grid min-h-56 place-items-center">{sample}</div>
            <figcaption className="font-mono text-xs text-muted">{label}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
