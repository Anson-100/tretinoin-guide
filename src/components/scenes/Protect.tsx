import Badge from "@/components/Badge";
import FadeIn from "@/components/FadeIn";
import ProductCards from "@/components/ProductCards";
import { productGroups } from "@/data/products";
import SectionBanner from "@/components/SectionBanner";
import SunProtection from "@/components/SunProtection";

// Step 3 = Protect, so this section's accent is emerald (hero step color).

// Numbered list, like the retinoid effects list.
const protectPoints = [
  {
    title: "Humectants.",
    body: "These are for pulling moisture into the outer skin layer from the air and deeper parts of the skin. Glycerin and hyaluronic acid are the two most common.",
  },
  {
    title: "Occlusives.",
    body: (
      <>
        Occlusives prevent moisture from escaping from the skin. Dimethicone and
        petrolatum are most common. You have probably heard of pure petrolatum
        under the name{" "}
        <a
          href="https://www.youtube.com/watch?v=KYctq8FliK4"
          target="_blank"
          rel="noopener noreferrer"
          className="text-zinc-800 underline decoration-emerald-600 decoration-2 underline-offset-4 hover:decoration-emerald-700 dark:text-zinc-200 dark:decoration-emerald-400 dark:hover:decoration-emerald-300"
        >
          Vaseline
        </a>
        . It has many, many uses and is one of the best skincare products of all
        time.
      </>
    ),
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
      <SectionBanner step={3} title="Moisturizers/sunscreen">
        <div className="px-6 py-24 sm:py-32 lg:px-8">
          <FadeIn className="mx-auto max-w-3xl text-lg/8 text-zinc-700 dark:text-zinc-300">
            <h2 className="text-4xl font-semibold tracking-tight text-pretty text-emerald-600 sm:text-5xl dark:text-emerald-400">
              Are we almost done? What do I need to know about moisturizers and
              sunscreen?
            </h2>
            <p className="mt-8 text-xl/8 dark:text-zinc-300">
              You can either buy a separate product for a moisturizer and
              sunscreen or you can buy something that contains both. A lot of
              sunscreens contain moisturizers anyway, so this may be a good
              option for many people.
            </p>
            <p className="mt-6">
              If you get a separate sunscreen, you can find a nice lightweight
              moisturizer and use it for both morning and night. If you use an
              all-in-one sunscreen moisturizer for the morning, adding in a
              nighttime moisturizer is often a good idea.
            </p>
            {/* ── Moisturizers ── */}
            <Badge id="moisturizers" color="emerald" className="mt-16 mb-4">
              Moisturizers
            </Badge>
            <h3 className={headingClass}>What do moisturizers do?</h3>
            <p className="mt-6">
              Moisturizers are meant to restore moisture to dry skin and/or
              prevent moisture loss. Dry skin doesn&apos;t look good and is
              prone to irritation, sun damage, and inflammation. There are 3
              main types of ingredients in moisturizers that get the job done:
              humectants, emollients, and occlusives. Some moisturizers have all
              3, some don&apos;t.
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
              <span className="text-zinc-800 dark:text-zinc-200">Lotions</span>{" "}
              are a great place to start because they often contain all 3 types
              of moisturizing ingredients listed above.{" "}
              <span className="text-zinc-800 dark:text-zinc-200">Gels</span> are
              lighter weight and easier to apply, but often don&apos;t contain
              emollients.{" "}
              <span className="text-zinc-800 dark:text-zinc-200">Creams</span>{" "}
              are denser in texture and usually contain more oils and
              occlusives, so they&apos;re more protective and feel heavier. If
              you see some other type of product you like, try it out, provided
              it isn&apos;t full of fragrances.
            </p>
            <p className="mt-6">
              Most moisturizer-plus-SPF combos are lotions. You can find gels
              and creams with sunscreen too, but they&apos;re less common.
            </p>
            {/* ── Sunscreen ── */}
            <Badge id="sunscreen" color="emerald" className="mt-16 mb-4">
              Sunscreen
            </Badge>
            <h3 className={headingClass}>What does sunscreen do?</h3>
            <p className="mt-6">
              Sunscreen blocks or absorbs UV rays from sunlight before they can
              damage your skin. UV damage is the main cause of visible skin
              aging: wrinkles, dark spots, uneven texture, and loss of firmness.
            </p>
            <p className="mt-6">
              <span className="text-zinc-800 dark:text-zinc-200">
                There are two types of UV rays.
              </span>{" "}
              UVB rays burn the skin. UVA rays go deeper and cause most of the
              long-term aging and they get through clouds and windows.
              That&apos;s why you want a sunscreen labeled &ldquo;broad
              spectrum,&rdquo; which means it protects against both.
            </p>
            <p className="mt-6">
              This matters even more on Tretinoin. Tretinoin makes your skin
              more sensitive to the sun, and skipping sunscreen undoes much of
              the progress it makes. Use a broad-spectrum SPF 30 or higher every
              morning, even on cloudy days.
            </p>
            <SunProtection className="mt-10" />
            <h3 className={headingClass}>
              I&apos;ve heard sunscreen is unnecessary or even bad for you. Is
              there any truth to this?
            </h3>
            <p className="mt-6">
              Let&apos;s start with the facts. Sunlight damages the skin and
              causes aging and this isn&apos;t debated or controversial.
              Sunscreen is a layer of protection against that damage, so wearing
              it makes sense.
            </p>
            <p className="mt-6">
              <span className="text-zinc-800 dark:text-zinc-200">
                There are 2 types of sunscreens.
              </span>{" "}
              Mineral sunscreens, made with zinc oxide or titanium dioxide, sit
              on top of your skin and block a lot of the harmful UV rays.
              Chemical sunscreens form a very light film on the skin and absorb
              the rays before they penetrate deeper. These include ingredients
              like avobenzone, oxybenzone, homosalate, and octocrylene. The
              concern is that some of these ingredients get absorbed into the
              bloodstream, which is also not controversial.
            </p>
            <p className="mt-6">
              The controversy is over whether those absorbed ingredients
              actually cause harm. The FDA hasn&apos;t found them unsafe, but
              has asked manufacturers for more safety data. Meanwhile, the
              benefits of sunscreen are proven: long-term studies show daily use
              reduces skin cancer, including melanoma.
            </p>
            <h3 className={headingClass}>
              So why not just use a mineral sunscreen to be safe?
            </h3>
            <p className="mt-6">
              This is definitely an option. The downside is that a lot of
              mineral sunscreens leave a white cast and can feel thick or
              chalky. Some are decent though. The CeraVe Invisible Mineral
              Sunscreen SPF 50 is one I like a lot; it goes on light and
              doesn&apos;t leave a white cast.
            </p>
            <p className="mt-6">
              As mentioned previously, this information is meant to give you the
              facts needed to form a mental model, which will help you make the
              best decision for you and filter information effectively if you
              decide to do more research.
            </p>
            {/* ── Sunshine ── */}
            <Badge id="sunshine" color="emerald" className="mt-16 mb-4">
              Sunshine
            </Badge>
            <h3 className={headingClass}>Do I need to avoid sunlight?</h3>
            <p className="mt-6">
              No. Tretinoin doesn&apos;t turn you into a vampire. In the
              beginning, it may be good to avoid spending an entire day at the
              beach. However, if you must, just make sure to use sunscreen,
              reapply when necessary, and have a source of shade.
            </p>
            <p className="mt-6 italic">
              I have found that, even when totally consistent with my skincare
              and having everything dialed in, my complexion can still look a
              bit uneven if I don&apos;t get a little sun here and there (with
              sunscreen, of course). An hour or two of sunlight can work wonders
              and is often the only way to really unlock the full potential of
              my complexion (this isn&apos;t advice; just a personal anecdote).
            </p>
            <h3 className={headingClass}>Some good options</h3>
            <p className="mt-6">
              The simplest route is a moisturizer with SPF built in, so step 3
              is a single product in the morning. If you&apos;d rather keep them
              separate, pair a moisturizer with a sunscreen. Any of these will
              work well alongside Tretinoin.
            </p>
          </FadeIn>

          {productGroups.map((group) => (
            <div key={group.title}>
              {/* Group heading + note in the text column, then its tiles. */}
              <FadeIn className="mx-auto mt-20 max-w-3xl text-lg/8 text-zinc-700 dark:text-zinc-300">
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
      </SectionBanner>
    </section>
  );
}
