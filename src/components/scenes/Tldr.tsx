import FadeIn from "@/components/FadeIn";
import RotatingWords from "@/components/RotatingWords";
import RoutineBuilder from "@/components/RoutineBuilder";
import SectionBanner from "@/components/SectionBanner";

// Words that cycle on the first line of the heading.
const goals = ["Looksmaxxing?", "Anti-aging?", "Acne?", "New to skincare?"];

export default function Tldr() {
  return (
    // Last section: at least a screen tall (minus the navbar) so the page can
    // scroll far enough for its title bar to sit right under the navbar.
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
            <p className="mt-6 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              {/* Good habits in blue (sky), bad ones in orange. */}
              Nothing will make your skin look good if you aren&apos;t drinking
              enough{" "}
              <span className="text-sky-600 dark:text-sky-400">water</span>,
              getting decent{" "}
              <span className="text-sky-600 dark:text-sky-400">sleep</span>,{" "}
              <span className="text-sky-600 dark:text-sky-400">
                eating clean
              </span>
              , avoiding excessive amounts of{" "}
              <span className="text-orange-600 dark:text-orange-400">
                drugs and alcohol
              </span>
              , and avoiding{" "}
              <span className="text-orange-600 dark:text-orange-400">
                vitamin and mineral deficiencies
              </span>
              .
            </p>
            <p className="mt-6 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              The skin is the largest organ in your body, weighing around 8 lbs
              in most people, and everything you are doing right and doing wrong
              will show up in your complexion. Take care of your health and your
              skin and it will take care of you.
            </p>
          </FadeIn>
          {/* Pick a product per step and see what the routine looks like. */}
          <FadeIn className="mx-auto mt-20 max-w-2xl text-center sm:mt-24">
            <p className="text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              Build a skincare routine from the list below. For step 2, there
              isn&apos;t much reason to deviate from Tretinoin, or Differin as
              a plan B. This should always be the nucleus of your skincare
              routine.
            </p>
            <p className="mt-6 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              You can substitute in different products for steps 1 and 3,
              depending on what your preferences are, but building a routine
              out of the products below is a great way to create an S-tier
              skincare routine that is easy to stick with and make part of
              your lifestyle.
            </p>
          </FadeIn>
          <FadeIn className="mt-16">
            <RoutineBuilder />
          </FadeIn>
        </div>
      </div>
      </SectionBanner>
    </section>
  );
}
