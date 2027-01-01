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
        <div className="flex flex-1 flex-col">
          <div className="px-6 pt-24 pb-20 sm:pt-32 sm:pb-24 lg:px-8">
            <FadeIn className="mx-auto max-w-2xl text-center">
              <h2 className="text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-7xl dark:text-zinc-100">
                <RotatingWords
                  words={goals}
                  className="mb-2 text-sky-600 sm:mb-4 dark:text-sky-400"
                />
                Use Tretinoin.
              </h2>
              {/* Left-aligned on phones so the lines share an edge; centered from sm up. */}
              <p className="mt-6 text-left text-lg font-medium text-pretty text-zinc-700 sm:text-center sm:text-xl/8 dark:text-zinc-300">
                Remember, Tretinoin makes your skin sensitive to the sun,
                especially in the beginning. This is not something to be taken
                lightly.
              </p>
              <p className="mt-6 text-left text-lg font-medium text-pretty text-zinc-700 sm:text-center sm:text-xl/8 dark:text-zinc-300">
                {/* Good habits in blue (sky), bad ones in orange. */}
                Nothing will make your skin look good if you aren&apos;t
                drinking enough{" "}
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
              <p className="mt-6 text-left text-lg font-medium text-pretty text-zinc-700 sm:text-center sm:text-xl/8 dark:text-zinc-300">
                The skin is the largest organ in your body, weighing around 8
                lbs in most people, and everything you are doing right and doing
                wrong will show up in your complexion. Take care of your health
                and your skin and it will take care of you.
              </p>
            </FadeIn>
          </div>
          {/* Pick a product per step and see what the routine looks like.
              Full-width band of faint diagonal lines sets it apart from the
              text above. */}
          <div className="flex-1 bg-[image:repeating-linear-gradient(315deg,var(--stripe)_0,var(--stripe)_1px,transparent_0,transparent_50%)] bg-[size:10px_10px] px-6 py-20 [--stripe:rgb(24_24_27/0.05)] sm:py-24 lg:px-8 dark:[--stripe:rgb(255_255_255/0.05)]">
            <div className="mx-auto max-w-7xl">
              <FadeIn className="mx-auto max-w-2xl text-center">
                <h3 className="text-2xl font-semibold tracking-tight text-balance text-sky-600 sm:text-3xl dark:text-sky-400">
                  Build a skincare routine from the list below
                </h3>
                <p className="mt-6 text-left text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
                  For step 2, there isn&apos;t much reason to deviate from
                  Tretinoin (or Differin as a plan B). This should always be the
                  nucleus of your skincare routine.
                </p>
                <p className="mt-6 text-left text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
                  You can always substitute in different products for steps 1
                  and 3, depending on what your preferences are, and Tretinoin
                  or Differin doesn&apos;t always have to be the only product you use
                  for step 2. The point is to keep the routine simple and easy
                  to maintain, especially in the beginning, so you can monitor
                  the effects of Tretinoin, since it is quite strong.
                </p>
              </FadeIn>
              <FadeIn className="mt-16">
                <RoutineBuilder />
              </FadeIn>
            </div>
          </div>
        </div>
      </SectionBanner>
    </section>
  );
}
