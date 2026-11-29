import Badge from "@/components/Badge";
import FadeIn from "@/components/FadeIn";
import SectionBanner from "@/components/SectionBanner";

// Step 3 = Protect, so this section's accent is emerald (hero step color).

// Numbered list, like the retinoid effects list.
const protectPoints = [
  {
    title: "Lorem ipsum.",
    body: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Maiores impedit perferendis suscipit eaque.",
  },
  {
    title: "Dolor sit.",
    body: "Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo.",
  },
  {
    title: "Amet consectetur.",
    body: "Ac tincidunt sapien vehicula erat auctor pellentesque rhoncus. Et magna sit morbi lobortis.",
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
            Aliquet nec orci mattis amet quisque ullamcorper neque, nibh sem. At
            arcu, sit dui mi, nibh dui, diam eget aliquam. Quisque id at vitae
            feugiat egestas.
          </p>

          {/* ── Moisturizers ── */}
          <Badge color="emerald" className="mt-16 mb-4">
            Moisturizers
          </Badge>
          <h3 className={headingClass}>Maiores impedit perferendis?</h3>
          <p className="mt-6">
            Id orci tellus laoreet id ac. Dolor, aenean leo, ac etiam consequat
            in. Convallis arcu ipsum urna nibh.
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
          </ol>

          {/* ── Sunscreen ── */}
          <Badge color="emerald" className="mt-16 mb-4">
            Sunscreen
          </Badge>
          <h3 className={headingClass}>Suscipit eaque iste dolor?</h3>
          <p className="mt-6">
            Pharetra, euismod vitae interdum mauris enim, consequat vulputate
            nibh. Maecenas pellentesque id sed tellus mauris, ultrices mauris.
          </p>
          <p className="mt-6">
            Tincidunt enim cursus ridiculus mi. Pellentesque nam sed nullam sed
            diam turpis ipsum eu a sed convallis diam.
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
