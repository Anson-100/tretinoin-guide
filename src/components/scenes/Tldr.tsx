import FadeIn from "@/components/FadeIn";
import RotatingWords from "@/components/RotatingWords";
import ScrollToTopLink from "@/components/ScrollToTopLink";
import SectionBanner from "@/components/SectionBanner";

// Words that cycle on the first line of the heading.
const goals = ["Looksmaxxing?", "Anti-aging?", "Acne?", "New to skincare?"];

export default function Tldr() {
  return (
    // Last section: at least a screen tall (minus the navbar) so the page can
    // scroll far enough for its title bar to sit right under the navbar.
    <section
      id="tldr"
      className="flex min-h-[calc(100lvh-72px)] scroll-mt-[72px] flex-col"
    >
      <SectionBanner title="TLDR/conclusion" />
      <div className="flex flex-1 items-center px-6 lg:px-8">
        <div className="mx-auto max-w-2xl py-24 sm:py-32">
          <FadeIn className="text-center">
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-7xl dark:text-zinc-100">
              <RotatingWords
                words={goals}
                className="mb-2 text-sky-600 sm:mb-4 dark:text-sky-400"
              />
              Use Tretinoin.
            </h2>
            <p className="mt-10 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              {/* Good habits in blue (sky), bad ones in orange. */}
              Skincare goes hand in hand with the rest of your health. Nothing
              will make your skin look good if you aren&apos;t drinking enough{" "}
              <span className="text-sky-600 dark:text-sky-400">water</span>,
              getting decent{" "}
              <span className="text-sky-600 dark:text-sky-400">sleep</span>,
              eating relatively{" "}
              <span className="text-sky-600 dark:text-sky-400">clean</span>, and
              avoiding excessive amounts of{" "}
              <span className="text-orange-600 dark:text-orange-400">
                drugs and alcohol
              </span>
              , or if you have{" "}
              <span className="text-orange-600 dark:text-orange-400">
                vitamin and mineral deficiencies
              </span>
              .
            </p>
            <p className="mt-6 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              The skin is the largest organ in your body, weighing around 8 lbs
              in most people, and everything you are doing right and doing wrong
              will show up in your complexion.
            </p>
            {/* <p className="mt-8 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
              Tretinoin is a powerful product that requires a prescription and
              anyone who uses it needs to exercise caution. Discuss with your
              prescriber and do your own research. A Tretinoin-based skincare
              routine needs to be supported with a gentle cleanser and a
              moisturizer and a sunscreen.
            </p> */}
            {/* <p className="mt-8 text-lg font-medium text-pretty text-zinc-700 sm:text-lg/8 dark:text-zinc-300">
              <ScrollToTopLink>Scroll to the top</ScrollToTopLink> and read the
              whole thing from top to bottom if you want a true software update
              for your brain regarding the topic of skincare.
            </p> */}
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
