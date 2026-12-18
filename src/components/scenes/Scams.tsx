import Image from "next/image";
import Badge from "@/components/Badge";
import FadeIn from "@/components/FadeIn";
import SectionBanner from "@/components/SectionBanner";

// Not a step, so this section's accent is orange (same as the "bad" highlights
// in the TLDR). Laid out as a scannable grid (photo, verdict, name, why)
// instead of the blog-style text of the other sections, to signal the main
// routine is over.

type Scam = {
  name: string;
  verdict: string;
  body: string;
  /** Optional photo (4:5 product shot) above the text. */
  image?: string;
};

const scams: Scam[] = [
  {
    name: "Vitamin C serums",
    verdict: "Overpriced",
    body: "Vitamin C products aren't useless, they're just often overpriced. SkinCeuticals C E Ferulic is the gold standard and a good product, but at $185 for a 1 oz bottle, the price point is unacceptable. Vitamin C also oxidizes easily once it's exposed to air, light, and heat, and turns orange when it goes bad. Many also contain ingredients that make them orange from the start, so you can't tell if yours was fresh when you bought it or if it oxidized soon after.",
  },
  {
    name: "Clarins Double Serum",
    verdict: "Useless",
    body: "Around $140 a bottle for a long list of plant extracts, no vitamin C, and added fragrance.",
    image: "/images/clarins-double-serum.jpg",
  },
];

export default function Scams() {
  return (
    <section id="scams" className="scroll-mt-[72px]">
      <SectionBanner color="orange" title="Scams/useless products">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-semibold tracking-tight text-balance text-orange-600 sm:text-5xl dark:text-orange-400">
            What should I avoid wasting money on?
          </h2>
        </FadeIn>

        {/* 3 across on desktop (fewer are kept at that size and centered), 1 on mobile. */}
        <FadeIn className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-20 lg:max-w-none lg:grid-cols-[repeat(auto-fit,calc((100%-4rem)/3))] lg:justify-center">
          {scams.map((item) => (
            <article key={item.name} className="flex flex-col items-start">
              {item.image && (
                // Same tile frame as the other images: rounded, shadow, inset ring.
                <div className="relative mb-8 aspect-4/5 w-full overflow-hidden rounded-xl bg-white shadow-lg">
                  <Image
                    alt={item.name}
                    src={item.image}
                    fill
                    sizes="(min-width: 1024px) 400px, (min-width: 672px) 672px, 100vw"
                    className="object-cover dark:brightness-85"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />
                </div>
              )}
              <Badge color="orange" className="text-lg">
                {item.verdict}
              </Badge>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-800 dark:text-zinc-200">
                {item.name}
              </h3>
              <p className="mt-4 text-lg/8 text-zinc-700 dark:text-zinc-400">
                {item.body}
              </p>
            </article>
          ))}
        </FadeIn>
      </div>
      </SectionBanner>
    </section>
  );
}
