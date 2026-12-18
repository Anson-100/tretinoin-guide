import FadeIn from "@/components/FadeIn";
import RotatingWords from "@/components/RotatingWords";
import RoutineBuilder from "@/components/RoutineBuilder";
import SectionBanner from "@/components/SectionBanner";

// Words that cycle on the first line of the heading.
const goals = ["Looksmaxxing?", "Anti-aging?", "Acne?", "New to skincare?"];

export default function Tldr() {
  return (
    // At least a screen tall (minus the navbar) so the heading stands alone.
    <section
      id="tldr"
      className="flex min-h-[calc(100lvh-72px)] scroll-mt-[72px] flex-col has-[[data-collapsed]]:min-h-0"
    >
      <SectionBanner title="TLDR">
      <div className="flex flex-1 items-center px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl py-24 sm:py-32">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-7xl dark:text-zinc-100">
              <RotatingWords
                words={goals}
                className="mb-2 text-sky-600 sm:mb-4 dark:text-sky-400"
              />
              Use Tretinoin.
            </h2>
            <p className="mt-6 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              Remember, it makes your skin sensitive to the sun, especially in
              the beginning. This is not something to be taken lightly.
            </p>
          </FadeIn>
          {/* Pick a product per step and see what the routine looks like. */}
          <FadeIn className="mt-20 sm:mt-24">
            <RoutineBuilder />
          </FadeIn>
        </div>
      </div>
      </SectionBanner>
    </section>
  );
}
