"use client";

import Badge, { type BadgeColor } from "@/components/Badge";
import FadeIn from "@/components/FadeIn";
import {
  StepColumn,
  timeClass,
  toOption,
  tretinoin,
  type Option,
} from "@/components/RoutineBuilder";
import { cleanserOptions, productGroups } from "@/data/products";

// What Michael uses, on the About page. Same tiles as the TLDR's routine
// builder, but fixed: nothing to pick.

const cleanser = toOption(
  cleanserOptions.find((p) => p.name === "CeraVe Renewing SA Cleanser")!,
);
const sunscreen = toOption(
  productGroups
    .flatMap((g) => g.products)
    .find((p) => p.name === "CeraVe Invisible Mineral Sunscreen SPF 50")!,
);
// The one Michael uses. The guide itself keeps its own Tretinoin photo.
const myTretinoin: Option = {
  ...tretinoin,
  image: "/images/tretinoin-cream-padagis.jpg",
  bg: "bg-white",
};
// Not one of the guide's recommendations, so it's only listed here.
const snailCream: Option = {
  name: "COSRX Advanced Snail 92 All in One Cream",
  short: "COSRX Snail 92 Cream",
  image: "/images/cosrx-snail-92-cream.jpg",
  bg: "bg-white",
  href: "https://www.amazon.com/dp/B01LEJ5MSK",
};

function Names({ color, names }: { color: BadgeColor; names: string[] }) {
  return (
    <div className="flex flex-wrap gap-2 text-base font-medium">
      {names.map((name) => (
        <Badge key={name} color={color} className="px-3 py-1">
          {name}
        </Badge>
      ))}
    </div>
  );
}

export default function MyRoutine() {
  return (
    // Same faint diagonal lines as the routine builder's band in the TLDR.
    <section className="bg-[image:repeating-linear-gradient(315deg,var(--stripe)_0,var(--stripe)_1px,transparent_0,transparent_50%)] bg-[size:10px_10px] px-6 py-20 [--stripe:rgb(24_24_27/0.05)] sm:py-24 lg:px-8 dark:[--stripe:rgb(255_255_255/0.05)]">
      <div className="mx-auto max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl sm:text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-balance text-sky-600 sm:text-4xl dark:text-sky-400">
            What I currently use
          </h2>
          <p className="mt-6 text-lg font-medium text-pretty text-zinc-700 sm:text-xl/8 dark:text-zinc-300">
            This is what works for my skin, so you don&apos;t have to copy it
            exactly.
          </p>
        </FadeIn>
        <FadeIn className="mt-16">
          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-16 lg:max-w-7xl lg:grid-cols-3 lg:gap-8">
            <StepColumn
              number={1}
              label="Cleanse"
              accent="amber"
              className="lg:pt-36"
              tiles={[cleanser]}
            >
              <Names color="amber" names={[cleanser.short]} />
            </StepColumn>
            <StepColumn
              number={2}
              label="Treat"
              accent="sky"
              // The label above the tile fills the rest of the stagger.
              className="lg:pt-10"
              time="At night"
              tiles={[myTretinoin]}
            >
              <Names color="sky" names={["Tretinoin 0.05%"]} />
            </StepColumn>
            <StepColumn
              number={3}
              label="Protect"
              accent="emerald"
              className=""
              tiles={[snailCream, sunscreen]}
            >
              <div className="space-y-4">
                <div>
                  <p className={timeClass}>Morning</p>
                  <Names
                    color="emerald"
                    names={[snailCream.short, sunscreen.short]}
                  />
                </div>
                <div>
                  <p className={timeClass}>Night</p>
                  <Names color="emerald" names={[snailCream.short]} />
                </div>
              </div>
            </StepColumn>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
