import FadeIn from "@/components/FadeIn";
import SectionBanner from "@/components/SectionBanner";

export default function Conclusion() {
  return (
    // Last section: at least a screen tall (minus the navbar) so the page can
    // scroll far enough for its title bar to sit right under the navbar.
    <section
      id="conclusion"
      className="flex min-h-[calc(100lvh-72px)] scroll-mt-[72px] flex-col has-[[data-collapsed]]:min-h-0"
    >
      <SectionBanner title="Conclusion">
      <div className="flex flex-1 items-center px-6 lg:px-8">
        <div className="mx-auto max-w-2xl py-24 sm:py-32">
          <FadeIn className="text-center">
            <p className="text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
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
        </div>
      </div>
      </SectionBanner>
    </section>
  );
}
