import Image from "next/image";
import FadeInNow from "@/components/FadeInNow";

const steps = [
  {
    number: 1,
    label: "Cleanse",
    color: "text-amber-600 dark:text-amber-400",
    tile: "bg-amber-100/50 dark:bg-amber-950/40",
    ring: "ring-amber-600/20 dark:ring-amber-400/20",
    image: null,
    // Lowest tile — steps rise left to right.
    column: "pt-16 sm:pt-80 lg:pt-36 xl:pt-80",
  },
  {
    number: 2,
    label: "Treat",
    color: "text-sky-600 dark:text-sky-400",
    // bg matches the photo's backdrop.
    tile: "bg-[#d0d4d8]",
    ring: "ring-gray-900/10 dark:ring-white/10",
    // Phones: zoomed in 2x on the left side so the label is readable.
    // sm and up: square photo shown whole.
    image: {
      src: "/images/tretinoin-cream.jpg",
      alt: "Tretinoin cream tube and box",
    },
    column: "pt-8 sm:pt-52 lg:pt-36",
  },
  {
    number: 3,
    label: "Protect",
    color: "text-emerald-600 dark:text-emerald-400",
    tile: "bg-emerald-100/50 dark:bg-emerald-950/40",
    ring: "ring-emerald-600/20 dark:ring-emerald-400/20",
    image: null,
    column: "pt-0",
  },
];

function StepTile({
  number,
  label,
  color,
  tile,
  ring,
  image,
}: {
  number: number;
  label: string;
  color: string;
  tile: string;
  ring: string;
  image: { src: string; alt: string } | null;
}) {
  return (
    <div className="">
      {/* Picture: the product for this step, or a quiet "?" in the
          step's color when it's up to you (gray looked like a broken image). */}
      <div
        className={`relative flex aspect-2/3  w-full items-center justify-center overflow-hidden rounded-xl shadow-lg ${tile}`}
      >
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            preload
            sizes="(min-width: 640px) 176px, 60vw"
            className="origin-[4%_50%] scale-[1.33] object-cover object-[4%_50%] sm:scale-100 sm:object-contain"
          />
        ) : (
          <span
            role="img"
            aria-label="Your choice"
            className={`text-5xl font-medium opacity-70 select-none sm:text-7xl ${color}`}
          >
            ?
          </span>
        )}
        <div
          className={`pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ${ring}`}
        />
      </div>
      <div className="mt-3 flex items-baseline gap-1.5 sm:mt-4 sm:gap-2">
        <span
          className={`text-3xl font-semibold tracking-tight sm:text-6xl ${color}`}
        >
          {number}
        </span>
        <span className="text-lg font-semibold text-zinc-900 sm:text-xl dark:text-zinc-100">
          {label}
        </span>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    // At least a full screen tall so the next section never peeks in below.
    <section id="top" className="relative isolate min-h-lvh">
      <div className="overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pt-36 pb-32 sm:pt-60 lg:px-8 lg:pt-32">
          <div className="mx-auto max-w-2xl gap-x-14 lg:mx-0 lg:flex lg:max-w-none lg:items-center">
            <div className="relative w-full lg:max-w-xl lg:shrink-0 xl:max-w-2xl">
              <FadeInNow className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <h1 className="text-5xl font-semibold tracking-tight text-pretty text-zinc-900 sm:text-7xl dark:text-zinc-100">
                  Tretinoin
                </h1>
                <span className="text-lg font-medium text-zinc-700 sm:text-2xl dark:text-zinc-300">
                  <span className="sr-only">Pronounced </span>/ TRET-ih-no-in /
                </span>
              </FadeInNow>
              <FadeInNow delay={0.1}>
                <p className="mt-8 text-lg font-medium text-pretty text-zinc-700 sm:max-w-md sm:text-xl/8 lg:max-w-none dark:text-zinc-300">
                  <span className="text-sky-600 dark:text-sky-400">
                    New to skincare? Looksmaxxing? Anti-aging? Acne?
                  </span>{" "}
                  Whatever your goals are with skincare, learning about
                  Tretinoin and building a skincare routine around it is likely
                  the solution you are looking for.
                </p>
              </FadeInNow>
            </div>

            {/* Step tiles: shrink to fit on mobile so nothing is cropped; fixed w-44 from sm up. */}
            <div className="mt-14 flex justify-center gap-4 sm:-mt-44 sm:justify-start sm:gap-8 sm:pl-20 lg:mt-0 lg:pl-0">
              {steps.map((step, i) => (
                <FadeInNow
                  key={step.number}
                  delay={0.15 + i * 0.1}
                  className={`max-w-44 min-w-0 flex-1 sm:w-44 sm:flex-none ${step.column}`}
                >
                  <StepTile
                    number={step.number}
                    label={step.label}
                    color={step.color}
                    tile={step.tile}
                    ring={step.ring}
                    image={step.image}
                  />
                </FadeInNow>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
