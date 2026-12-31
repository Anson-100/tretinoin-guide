import Image from "next/image";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/20/solid";
import FadeIn from "@/components/FadeIn";

export type Product = {
  label: string;
  name: string;
  info: string;
  image: string;
  /** The whole tile links here. */
  href: string;
  /** Other versions (e.g. a higher SPF): small buttons that sit above the tile link. */
  otherLinks?: { label: string; href: string }[];
};

// Full class strings per section color so Tailwind can see them.
// Cards are always white, so no dark: variants; -700 text for contrast on white.
const accents = {
  amber: {
    label: "text-amber-700",
    pill: "text-amber-700 ring-amber-700/20",
    fade: "from-amber-100 via-amber-50/80",
    focus: "focus-visible:outline-amber-700",
  },
  sky: {
    label: "text-sky-700",
    pill: "text-sky-700 ring-sky-700/20",
    fade: "from-sky-100 via-sky-50/80",
    focus: "focus-visible:outline-sky-700",
  },
  emerald: {
    label: "text-emerald-700",
    pill: "text-emerald-700 ring-emerald-700/20",
    fade: "from-emerald-100 via-emerald-50/80",
    focus: "focus-visible:outline-emerald-700",
  },
};

/**
 * Product recommendation tiles: photo with the info inside it, linking to
 * Amazon. Wider than the text column. Accent = the section's step color.
 */
export default function ProductCards({
  products,
  color,
  className = "mt-16 sm:mt-20",
}: {
  products: Product[];
  color: keyof typeof accents;
  /** Spacing above the grid. */
  className?: string;
}) {
  const accent = accents[color];
  // Tiles are always the size of a 3-across row (same as Cleansers). With fewer
  // than 3, the columns keep that width and the row is centered. Mobile: 1 column.
  const columns =
    products.length >= 3
      ? "lg:max-w-7xl lg:grid-cols-3"
      : "lg:max-w-7xl lg:grid-cols-[repeat(auto-fit,calc((100%-4rem)/3))] lg:justify-center";
  const pillBase =
    "flex items-center gap-x-1.5 rounded-full bg-white/90 px-3 py-1 text-lg font-semibold shadow-sm ring-1";

  return (
    <FadeIn
      className={`mx-auto grid max-w-2xl auto-rows-fr grid-cols-1 gap-8 ${columns} ${className}`}
    >
      {products.map((product) => (
        <article
          key={product.name}
          className="group relative isolate flex flex-col justify-end overflow-hidden rounded-xl bg-white px-8 pt-80 pb-8 shadow-lg touch:max-sm:pt-88 sm:pt-96 dark:brightness-85"
        >
          <Image
            alt={product.name}
            src={product.image}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 672px) 672px, 100vw"
            // Hover/keyboard focus: photo zooms in slightly, except when on an "other version" button.
            // Touch screens: photo sits at the top, clear of the taller text block.
            className="-z-10 object-contain touch:object-top transition-transform duration-300 ease-out group-focus-within:scale-105 group-hover:scale-105 group-has-[[data-other-link]:focus]:scale-100 group-has-[[data-other-link]:hover]:scale-100"
          />
          {/* "Amazon link" pill that fades in on hover/focus. Touch screens get the one below the info instead. */}
          <span
            aria-hidden="true"
            className={`touch:hidden pointer-events-none absolute top-4 right-4 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-other-link]:focus]:opacity-0 group-has-[[data-other-link]:hover]:opacity-0 ${pillBase} ${accent.pill}`}
          >
            <ArrowTopRightOnSquareIcon className="size-5" />
            Amazon link
          </span>
          {/* Short tinted fade so the dark text stays readable over the product. */}
          <div
            className={`absolute inset-0 -z-10 bg-linear-to-t from-15% via-30% to-transparent to-45% ${accent.fade}`}
          />
          {/* Same ring as the hero step tiles. */}
          <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />

          <p className={`text-lg font-semibold ${accent.label}`}>
            {product.label}
          </p>
          <h4 className="mt-1 text-xl font-semibold text-zinc-900">
            {/* The span stretches the link over the whole tile. */}
            <a
              href={product.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${product.name} on Amazon (opens in a new tab)`}
              className="focus:outline-none"
            >
              <span className="absolute inset-0" />
              {product.name}
            </a>
          </h4>
          <p className="mt-2 text-lg/7 text-zinc-700">{product.info}</p>
          {/* Touch screens can't hover, so the link is always spelled out there. */}
          <span
            aria-hidden="true"
            className={`mouse:hidden pointer-events-none mt-4 self-start ${pillBase} ${accent.pill}`}
          >
            <ArrowTopRightOnSquareIcon className="size-5" />
            Amazon link
          </span>

          {/* Other versions: top-left corner (keeps the text low and readable),
              above the stretched tile link (z-10) so clicking one opens that
              version instead of the main product. */}
          {product.otherLinks && (
            // Hidden until the tile is hovered/focused, like the "Amazon link" pill.
            // Touch screens can't hover, so there it stays visible (and tappable).
            <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-3 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 mouse:pointer-events-none mouse:opacity-0">
              {product.otherLinks.map((link) => (
                <a
                  key={link.href}
                  data-other-link
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${product.name}, ${link.label}, on Amazon (opens in a new tab)`}
                  className={`hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 ${pillBase} ${accent.pill} ${accent.focus}`}
                >
                  <ArrowTopRightOnSquareIcon
                    aria-hidden="true"
                    className="size-5"
                  />
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </article>
      ))}
    </FadeIn>
  );
}
