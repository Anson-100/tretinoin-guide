import Badge from "@/components/Badge";
import FadeIn from "@/components/FadeIn";
import ProductCards, { type Product } from "@/components/ProductCards";
import SectionBanner from "@/components/SectionBanner";

// Step 3 = Protect, so this section's accent is emerald (hero step color).

// Product cards at the bottom of the section (same tiles as Cleansers),
// split into groups: daytime all-in-one, separate products, nighttime.
const productGroups: { title: string; intro: string; products: Product[] }[] = [
  {
    title: "Daytime, all in one",
    intro:
      "Moisturizers with SPF built in so step 3 is a single product in the morning.",
    products: [
      {
        label: "Best all-around option",
        name: "CeraVe AM Facial Moisturizing Lotion",
        info: "Moisturizer and broad-spectrum sunscreen in one. Comes in SPF 30 or 50.",
        image: "/images/cerave-am-spf30.jpg",
        // Tile opens SPF 30; the button opens SPF 50.
        href: "https://www.amazon.com/dp/B00F97FHAW?th=1",
        otherLinks: [
          {
            label: "SPF 50 version",
            href: "https://www.amazon.com/dp/B0CTTDLQF3?th=1",
          },
        ],
      },
      {
        label: "Lighter option",
        name: "CeraVe Ultra-Light Moisturizing Lotion SPF 30",
        info: "A lightweight daily moisturizer with broad-spectrum SPF 30, so step 3 is one product.",
        image: "/images/cerave-ultra-light-lotion-spf30.jpg",
        href: "https://www.amazon.com/CeraVe-Ultra-Light-Lotion-Moisturizer-Sunscreen/dp/B077TQR6ZW",
      },
    ],
  },
  {
    title: "Separate products",
    intro:
      "If you'd rather keep moisturizer and sunscreen separate, use these two together in the morning. The gel works well on its own at night, too.",
    products: [
      {
        label: "Moisturizer by itself",
        name: "CeraVe Ultra-Light Moisturizing Gel",
        info: "A weightless, fast-absorbing gel with ceramides, niacinamide, and hyaluronic acid. No SPF, so pair it with a sunscreen.",
        image: "/images/cerave-ultra-light-moisturizing-gel.jpg",
        href: "https://www.amazon.com/CeraVe-Ultra-Light-Moisturizing-Moisturizer-Niacinamide/dp/B0C7HHKH3G?th=1",
      },
      {
        label: "Sunscreen by itself",
        name: "CeraVe Invisible Mineral Sunscreen SPF 50",
        info: "A mineral sunscreen made to go on without a white cast, with ceramides and niacinamide.",
        image: "/images/cerave-invisible-mineral-sunscreen.jpg",
        href: "https://www.amazon.com/CeraVe-Invisible-Sunscreen-Sensitive-Niacinamide/dp/B0FXNHDWM7?th=1",
      },
    ],
  },
  {
    title: "Nighttime",
    intro:
      "Lightweight moisturizers for before you go to bed. If your skin is dry at the end of the day, which is good possibility, apply these before or after applying tretinoin at night. Pair one of these with one of the daytime options above.",
    products: [
      {
        label: "For extra moisture at night",
        name: "CeraVe Hydrating HA Water Gel",
        info: "A hydrating gel with hyaluronic acid and ceramides.",
        image: "/images/cerave-ha-water-gel.png",
        href: "https://www.amazon.com/CeraVe-Hydrating-Hyaluronic-Water-Moisturizer/dp/B0GP36H691",
      },
      {
        label: "For nighttime",
        name: "CeraVe PM Facial Moisturizing Lotion",
        info: "An ultra-lightweight night moisturizer with ceramides, niacinamide, and hyaluronic acid.",
        image: "/images/cerave-pm-lotion.png",
        href: "https://www.amazon.com/CeraVe-Facial-Moisturizing-Lotion-Lightweight/dp/B00365DABC?th=1",
      },
    ],
  },
];

// Numbered list, like the retinoid effects list.
const protectPoints = [
  {
    title: "Humectants.",
    body: "These are for pulling moisture into the outer skin layer from the air and deeper parts of the skin. Glycerin and hyaluronic acid are the two most common.",
  },
  {
    title: "Occlusives.",
    body: "Occlusives prevent moisture from escaping from the skin. Dimethicone and petrolatum are most common. ",
  },
  {
    title: "Emollients.",
    body: "Emollients fill the gaps between skin cells, making skin smoother and softer. Some, like ceramides, are the same fats your skin barrier is made of, so they help repair it. Common ones include cetearyl alcohol, squalane, and ceramides.",
  },
];

const headingClass =
  // mt-16 always, except directly under a <Badge> (the badge has the gap).
  "mt-16 [[data-badge]+&]:mt-0 text-3xl font-semibold tracking-tight text-pretty text-zinc-800 dark:text-zinc-200";

export default function Protect() {
  return (
    <section id="protect" className="scroll-mt-[72px]">
      <SectionBanner step={3} title="Moisturizers/sunscreen" />
      <div className="px-6 py-24 sm:py-32 lg:px-8">
        <FadeIn className="mx-auto max-w-3xl text-lg/8 text-zinc-700 dark:text-zinc-400">
          <h2 className="text-4xl font-semibold tracking-tight text-pretty text-emerald-600 sm:text-5xl dark:text-emerald-400">
            Are we almost done? What do I need to know about moisturizers and
            sunscreen?
          </h2>
          <p className="mt-8 text-xl/8 dark:text-zinc-300">
            You can either buy a separate product for a moisturizer and
            sunscreen or you can buy something that contains both. A lot of
            sunscreens contain moisturizers anyway, so this may be a good option
            for many people.
          </p>
          {/* ── Moisturizers ── */}
          <Badge color="emerald" className="mt-16 mb-4">
            Moisturizers
          </Badge>
          <h3 className={headingClass}>What do moisturizers do?</h3>
          <p className="mt-6">
            Moisturizers are meant to restore moisture to dry skin and/or
            prevent moisture loss. Dry skin doesn&apos;t look good and is prone
            to irritation, sun damage, and inflammation. There are 3 main types
            of ingredients in moisturizers that get the job done: humectants,
            emollients, and occlusives. Some moisturizers have all 3, some
            don&apos;t.
          </p>
          <ol role="list" className="mt-8 max-w-xl space-y-8">
            {protectPoints.map((point, i) => (
              <li key={point.title} className="flex items-baseline gap-x-3">
                <span className="w-5 flex-none text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                  {i + 1}
                </span>
                <span>
                  <strong className="text-xl font-semibold text-zinc-800 dark:text-zinc-200">
                    {point.title}
                  </strong>{" "}
                  {point.body}
                </span>
              </li>
            ))}
          </ol>{" "}
          <h3 className={headingClass}>
            What kind of moisturizer is best? Lotion, gel, or cream?
          </h3>
          <p className="mt-6">
            This is where some experimentation will come into play.{" "}
            <span className="text-zinc-800 dark:text-zinc-300">Lotions</span>{" "}
            are a great place to start because they often contain all 3 types of
            moisturizing ingredients listed above.{" "}
            <span className="text-zinc-800 dark:text-zinc-300">Gels</span> are
            lighter weight and easier to apply, but often don&apos;t contain
            emollients.{" "}
            <span className="text-zinc-800 dark:text-zinc-300">Creams</span> are
            denser in texture and usually contain more oils and occlusives, so
            they&apos;re more protective and feel heavier. If you see some other
            type of product you like, try it out, provided it isn&apos;t full of
            fragrances.
          </p>
          <p className="mt-6">
            Most moisturizer-plus-SPF combos are lotions. You can find gels and
            creams with sunscreen too, but they&apos;re less common.
          </p>
          {/* ── Sunscreen ── */}
          <Badge color="emerald" className="mt-16 mb-4">
            Sunscreen
          </Badge>
          <h3 className={headingClass}>What does sunscreen do?</h3>
          <p className="mt-6">
            Sunscreen blocks or absorbs UV rays from sunlight before they can
            damage your skin. UV damage is the main cause of visible skin aging:
            wrinkles, dark spots, uneven texture, and loss of firmness.
          </p>
          <p className="mt-6">
            <span className="text-zinc-800 dark:text-zinc-300">
              There are two types of UV rays.
            </span>{" "}
            UVB rays burn the skin. UVA rays go deeper and cause most of the
            long-term aging and they get through clouds and windows. That&apos;s
            why you want a sunscreen labeled &ldquo;broad spectrum,&rdquo; which
            means it protects against both.
          </p>
          <p className="mt-6">
            This matters even more on tretinoin. Tretinoin makes your skin more
            sensitive to the sun, and skipping sunscreen undoes much of the
            progress it makes. Use a broad-spectrum SPF 30 or higher every
            morning, even on cloudy days.
          </p>
          <h3 className={headingClass}>
            I&apos;ve heard sunscreen is unnecessary or even bad for you. Is
            there any truth to this?
          </h3>
          <p className="mt-6">
            Let&apos;s start with the facts. Sunlight damages the skin and
            causes aging and this isn&apos;t debated or controversial. Sunscreen
            is a layer of protection against that damage, so wearing it makes
            sense.
          </p>
          <p className="mt-6">
            <span className="text-zinc-800 dark:text-zinc-300">
              There are 2 types of sunscreens.
            </span>{" "}
            Mineral sunscreens, made with zinc oxide or titanium dioxide, sit on
            top of your skin and block a lot of the harmful UV rays. Chemical
            sunscreens form a very light film on the skin and absorb the rays
            before they penetrate deeper. These include ingredients like
            avobenzone, oxybenzone, homosalate, and octocrylene. The concern is
            that some of these ingredients get absorbed into the bloodstream,
            which is also not controversial.
          </p>
          <p className="mt-6">
            The controversy is over whether those absorbed ingredients actually
            cause harm. The FDA hasn&apos;t found them unsafe, but has asked
            manufacturers for more safety data. Meanwhile, the benefits of
            sunscreen are proven: long-term studies show daily use reduces skin
            cancer, including melanoma.
          </p>
          <h3 className={headingClass}>
            So why not just use a mineral sunscreen to be safe?
          </h3>
          <p className="mt-6">
            This is definitely an option. The downside is that mineral
            sunscreens often leave a white cast and can feel thick or chalky.
            Tinted versions help a lot with the white cast.
          </p>
          <p className="mt-6">
            This information is meant to give you the facts needed to form a
            mental model, which will help you make the best decision for you and
            filter information effectively if you decide to do more research.
          </p>
          <h3 className={headingClass}>Some good options</h3>
          <p className="mt-6">
            The simplest route is a moisturizer with SPF built in, so step 3 is
            a single product. If you&apos;d rather keep them separate, pair a
            moisturizer with a sunscreen. Any of these will work well alongside
            Tretinoin.
          </p>
        </FadeIn>

        {productGroups.map((group) => (
          <div key={group.title}>
            {/* Group heading + note in the text column, then its tiles. */}
            <FadeIn className="mx-auto mt-20 max-w-3xl text-lg/8 text-zinc-700 dark:text-zinc-400">
              <h4 className="text-2xl font-semibold tracking-tight text-pretty text-zinc-800 dark:text-zinc-200">
                {group.title}
              </h4>
              <p className="mt-4">{group.intro}</p>
            </FadeIn>
            <ProductCards
              products={group.products}
              color="emerald"
              className="mt-10"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
