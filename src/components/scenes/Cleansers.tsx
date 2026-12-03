import Image from "next/image";
import { HandThumbDownIcon, HandThumbUpIcon } from "@heroicons/react/24/solid";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/20/solid";
import Badge from "@/components/Badge";
import FadeIn from "@/components/FadeIn";
import SectionBanner from "@/components/SectionBanner";

// Step 1 = Cleanse, so this section's accent is amber (hero step color).

const cleanserPoints = [
  {
    title: "Chemical exfoliation.",
    good: true,
    body: "This is the process of exfoliating with a chemical that loosens and breaks up the dead skin cells that shouldn't be there. This is the best way to go about exfoliating the skin on face and neck without causing damage.",
  },
  {
    title: "Mechanical exfoliation.",
    good: false,
    body: "This is the process of exfoliating with an abrasive material to remove dirt and loosen up dead skin cells clinging to the skin's outer surface. This absolutely causes damage to the skin on your face and neck and any cleanser with exfoliating beads or the word 'scrub' on the label should be avoided because they are basically liquid sandpaper. ",
  },
];

// Product cards at the bottom of the section.
const cleanserOptions = [
  {
    label: "Mildest option",
    name: "CeraVe Hydrating Facial Cleanser",
    info: "A non-foaming cleanser with ceramides and hyaluronic acid. About as gentle as it gets.",
    image: "/images/cerave-hydrating-facial-cleanser.jpg",
    href: "https://www.amazon.com/CeraVe-Hydrating-Facial-Cleanser-Fragrance/dp/B01MSSDEPK?th=1",
  },
  {
    label: "Mild, with an exfoliant",
    name: "CeraVe Renewing SA Cleanser",
    info: "Contains salicylic acid, a chemical exfoliant, while still being mild.",
    image: "/images/cerave-renewing-sa-cleanser-bottle.jpg",
    href: "https://www.amazon.com/dp/B00U1YCRD8",
  },
  {
    label: "If you wear makeup",
    name: "CeraVe Hydrating Foaming Oil Cleanser",
    info: "An oil-infused cleanser that foams up and breaks down makeup and sunscreen.",
    image: "/images/cerave-foaming-oil-cleanser.jpg",
    href: "https://www.amazon.com/dp/B0C7J7CWBN",
  },
];

const headingClass =
  // mt-16 always, except directly under a <Badge> (the badge has the gap).
  "mt-16 [[data-badge]+&]:mt-0 text-3xl font-semibold tracking-tight text-pretty text-zinc-800 dark:text-zinc-200";

export default function Cleansers() {
  return (
    <section id="cleansers" className="scroll-mt-[72px]">
      <SectionBanner step={1} title="Cleansers" />
      <div className="px-6 py-24 sm:py-32 lg:px-8">
        <FadeIn className="mx-auto max-w-3xl text-lg/8 text-zinc-700 dark:text-zinc-400">
          <h2 className="text-4xl font-semibold tracking-tight text-pretty text-amber-600 sm:text-5xl dark:text-amber-400">
            What cleanser product should I use?
          </h2>

          <p className="mt-8 text-xl/8 dark:text-zinc-300">
            No need to get fancy here. Just go to Walmart or Walgreens and buy
            something made by CeraVe. This brand specifically leaves added
            fragrances out of their products. This is good because they
            don&apos;t serve a purpose and there is no requirement to list what
            fragrances are made of, which means they could be harmful. The
            objective is to fill in the blank for step 1 with a cleanser from a
            major brand that is gentle and not harsh on your skin.
          </p>
          <p className="mt-8 text-xl/8 dark:text-zinc-300">
            Neutrogena and Laroche Posay have decent cleanser products but some
            of them contain added fragrance. Avoid brands like Clean & Clear and
            St. Ives. Their products are usually harsh, full of fragrances, and
            among the worst options available.
          </p>

          <h3 className={headingClass}>
            How do cleansers work? How do I use them?
          </h3>
          <p className="mt-6">
            Cleansers are meant to remove dirt, oil, and sunscreen from your
            skin. Some also contain ingredients that exfoliate, which means to
            remove dead skin cells from the outer layer of the skin.
          </p>
          <p className="mt-6">
            The key word when cleansing the skin on the face and neck is
            &ldquo;gentle&rdquo;. Relaxed, circular motions with the tips of
            your fingers. No scrubbing, no abrasive loofah, no products with
            scrubbing beads or{" "}
            <a
              href="https://www.youtube.com/shorts/ZzYfnfhxhOo"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-800 underline decoration-amber-600/40 decoration-1 underline-offset-4 hover:decoration-amber-600 dark:text-zinc-300 dark:decoration-amber-400/40 dark:hover:decoration-amber-400"
            >
              crushed up walnut shells (yes, seriously)
            </a>
            . This is the equivalent of trying to remove dirt or debris from
            your car with steel wool or sandpaper. More on that below.
          </p>

          <Badge color="amber" className="mt-16 mb-4">
            Exfoliants
          </Badge>
          <h3 className={headingClass}>
            Do I need a cleanser that also exfoliates?
          </h3>
          <p className="mt-6">
            It is up to you. Tretinoin loosens the bonds between dead cells and
            the skin&apos;s outer surface so they should wash away with any good
            cleanser, whether or not it contains exfoliants.
          </p>
          <p className="mt-6">
            As mentioned above, just make sure to stick with something gentle
            and mild in the beginning so you don&apos;t confuse the irritation
            from Tretinoin with irritation from your cleanser. It is probably a
            good idea to stick with something mild long term, as well.{" "}
            <span className="text-zinc-800 dark:text-zinc-300">
              {" "}
              Remember, you don&apos;t cleanse your way to beautiful, glowy
              skin.
            </span>{" "}
            This step is simply meant to set the stage for the next two.
          </p>
          <p className="mt-6">
            The one thing you do need to watch out for is the type of exfoliant.
            Exfoliating cleansers exfoliate in one of two ways: chemical
            exfoliation and mechanical exfoliation. Products containing
            mechanical exfoliants are abrasive and harmful to the skin on your
            face and neck and are borderline criminal.
          </p>
          <ul role="list" className="mt-8 max-w-xl space-y-8">
            {cleanserPoints.map((point) => (
              <li key={point.title} className="flex items-start gap-x-3">
                {point.good ? (
                  <HandThumbUpIcon
                    aria-label="Recommended"
                    className="mt-1 size-6 flex-none text-emerald-600 dark:text-emerald-400"
                  />
                ) : (
                  <HandThumbDownIcon
                    aria-label="Avoid"
                    className="mt-1 size-6 flex-none text-red-600 dark:text-red-400"
                  />
                )}
                <span>
                  <strong className="text-xl font-semibold text-zinc-800 dark:text-zinc-200">
                    {point.title}
                  </strong>{" "}
                  {point.body}
                </span>
              </li>
            ))}
          </ul>

          <h3 className={headingClass}>Some good options</h3>
          <p className="mt-6">
            Given how mild these options are, any of them will work for just
            about anyone, regardless of their situation, provided they have a
            good moisturizer for step 3.
          </p>
        </FadeIn>

        {/* Product cards: wider than the text column, info sits inside the photo. */}
        <FadeIn className="mx-auto mt-16 grid max-w-2xl auto-rows-fr grid-cols-1 gap-8 sm:mt-20 lg:max-w-7xl lg:grid-cols-3">
          {cleanserOptions.map((option) => (
            <article
              key={option.name}
              className="group relative isolate flex flex-col justify-end overflow-hidden rounded-xl bg-white px-8 shadow-lg pt-80 dark:brightness-85 pb-8 sm:pt-96"
            >
              <Image
                alt={option.name}
                src={option.image}
                fill
                sizes="(min-width: 1024px) 400px, (min-width: 672px) 672px, 100vw"
                // Hover/keyboard focus: photo zooms in slightly.
                className="-z-10 object-contain transition-transform duration-300 ease-out group-focus-within:scale-105 group-hover:scale-105"
              />
              {/* "Amazon link" pill that fades in on hover/focus. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 right-4 flex items-center gap-x-1.5 rounded-full bg-white/90 px-3 py-1 text-lg font-semibold text-amber-700 opacity-0 shadow-sm ring-1 ring-amber-700/20 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
              >
                <ArrowTopRightOnSquareIcon className="size-5" />
                Amazon link
              </span>
              {/* Short amber fade so the dark text stays readable over the bottle. */}
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-amber-100 from-15% via-amber-50/80 via-30% to-transparent to-45%" />
              {/* Same ring as the hero step tiles. */}
              <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />

              {/* Card is always white, so no dark: variants; amber-700 for contrast on white. */}
              <p className="text-lg font-semibold text-amber-700">
                {option.label}
              </p>
              <h4 className="mt-1 text-xl font-semibold text-zinc-900">
                {/* The span stretches the link over the whole tile. */}
                <a
                  href={option.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${option.name} on Amazon (opens in a new tab)`}
                  className="focus:outline-none"
                >
                  <span className="absolute inset-0" />
                  {option.name}
                </a>
              </h4>
              <p className="mt-2 text-lg/7 text-zinc-700">{option.info}</p>
            </article>
          ))}
        </FadeIn>
      </div>
    </section>
  );
}
