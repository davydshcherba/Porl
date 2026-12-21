import Link from "next/link";
import { Wordmark } from "../brand/mark";
import { Tour } from "./tour";

export default function Onboarding() {
  return (
    <main className="mx-auto grid min-h-svh max-w-screen-2xl grid-rows-[auto_32svh_1fr] gap-6 p-4 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-0">
      <header className="px-2 pt-2 md:px-[12%] md:pt-10">
        <Link href="/" className="inline-flex text-[1.375rem]"><Wordmark /></Link>
      </header>
      <div
        aria-hidden="true"
        className="rounded-workspace bg-[#d4d4d8] bg-[url(/bg-clouds.webp)] bg-cover bg-center md:col-start-2 md:row-span-2 md:row-start-1 md:bg-[position:70%_50%]"
      />
      <Tour />
    </main>
  );
}
